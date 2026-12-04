import { createServer } from 'node:http';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { randomUUID } from 'node:crypto';
import { WebSocketServer, WebSocket } from 'ws';
import { applyAction, createMatch } from '../src/core/game';
import type { Action, MatchState } from '../src/core/game';
import type { Player } from '../src/core/hand-resolution';
import type { ClientMsg, Seat, ServerMsg } from '../src/net/protocol';
import { toPerspective } from '../src/net/perspective';

const PORT = Number(process.env.PORT ?? 8787);
const HAND_DELAY_MS = 1800;
const RECONNECT_MS = 120_000;

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

interface Room {
  code: string;
  state: MatchState | null;
  conns: { A?: WebSocket; B?: WebSocket };
  tokens: { A: string; B?: string };
  started: boolean;
  handTimer: NodeJS.Timeout | null;
  cleanupTimer: NodeJS.Timeout | null;
}

const rooms = new Map<string, Room>();
const bindings = new WeakMap<WebSocket, { room: Room; seat: Seat }>();

function other(p: Player): Player {
  return p === 'A' ? 'B' : 'A';
}

function newCode(): string {
  for (;;) {
    let code = '';
    for (let i = 0; i < 5; i++) {
      code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
    }
    if (!rooms.has(code)) return code;
  }
}

function send(ws: WebSocket | undefined, msg: ServerMsg): void {
  if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg));
}

function sendView(room: Room, seat: Seat): void {
  if (!room.state) return;
  send(room.conns[seat], { t: 'state', view: toPerspective(room.state, seat) });
}

function broadcast(room: Room): void {
  sendView(room, 'A');
  sendView(room, 'B');
}

function actorOf(state: MatchState): Seat | 'any' | null {
  if (state.phase === 'matchOver') return null;
  if (state.phase === 'handOver') return 'any';
  if (state.hand.pending) return state.hand.pending.awaiting;
  return state.hand.turn;
}

function scheduleHand(room: Room): void {
  if (!room.state || room.state.phase !== 'handOver') return;
  if (room.handTimer) return;
  room.handTimer = setTimeout(() => {
    room.handTimer = null;
    if (!room.state || room.state.phase !== 'handOver') return;
    room.state = applyAction(room.state, { type: 'nextHand' });
    broadcast(room);
  }, HAND_DELAY_MS);
}

function clearCleanup(room: Room): void {
  if (room.cleanupTimer) {
    clearTimeout(room.cleanupTimer);
    room.cleanupTimer = null;
  }
}

function scheduleCleanup(room: Room): void {
  clearCleanup(room);
  room.cleanupTimer = setTimeout(() => {
    rooms.delete(room.code);
  }, RECONNECT_MS);
}

function bind(ws: WebSocket, room: Room, seat: Seat): void {
  room.conns[seat] = ws;
  bindings.set(ws, { room, seat });
}

function handleCreate(ws: WebSocket): void {
  const code = newCode();
  const room: Room = {
    code,
    state: null,
    conns: {},
    tokens: { A: randomUUID() },
    started: false,
    handTimer: null,
    cleanupTimer: null,
  };
  rooms.set(code, room);
  bind(ws, room, 'A');
  send(ws, { t: 'created', code, seat: 'A', token: room.tokens.A });
  send(ws, { t: 'waiting' });
}

function handleJoin(ws: WebSocket, codeRaw: string): void {
  const code = (codeRaw ?? '').toUpperCase().trim();
  const room = rooms.get(code);
  if (!room) {
    send(ws, { t: 'error', message: 'No existe esa sala.' });
    return;
  }
  if (room.conns.B) {
    send(ws, { t: 'error', message: 'La sala ya está completa.' });
    return;
  }
  clearCleanup(room);
  room.tokens.B = randomUUID();
  bind(ws, room, 'B');
  if (!room.started || !room.state) {
    room.state = createMatch();
    room.started = true;
  }
  send(room.conns.A, { t: 'start' });
  send(ws, { t: 'joined', code, seat: 'B', token: room.tokens.B });
  send(ws, { t: 'start' });
  broadcast(room);
}

function handleReconnect(ws: WebSocket, codeRaw: string, token: string): void {
  const code = (codeRaw ?? '').toUpperCase().trim();
  const room = rooms.get(code);
  if (!room) {
    send(ws, { t: 'error', message: 'La sala ya no existe.' });
    return;
  }
  let seat: Seat | null = null;
  if (token && token === room.tokens.A) seat = 'A';
  else if (token && token === room.tokens.B) seat = 'B';
  if (!seat) {
    send(ws, { t: 'error', message: 'No se pudo reconectar.' });
    return;
  }
  attachReconnected(ws, room, seat);
}

function attachReconnected(ws: WebSocket, room: Room, seat: Seat): void {
  clearCleanup(room);
  bind(ws, room, seat);
  send(room.conns[other(seat)], { t: 'opponentBack' });
  if (room.state) {
    send(ws, { t: 'start' });
    sendView(room, seat);
  } else {
    send(ws, { t: 'waiting' });
  }
}

function handleAction(ws: WebSocket, action: Action): void {
  const info = bindings.get(ws);
  if (!info) return;
  const { room, seat } = info;
  if (!room.state || !action || typeof action.type !== 'string') return;
  if (action.type === 'nextHand') return; // lo maneja el server

  const actor = actorOf(room.state);
  if (actor === null) return;
  if (actor !== 'any' && actor !== seat) {
    send(ws, { t: 'error', message: 'No es tu turno.' });
    return;
  }

  const next = applyAction(room.state, action);
  if (next === room.state) return; // acción inválida para el motor
  room.state = next;
  broadcast(room);
  scheduleHand(room);
}

function handleRematch(ws: WebSocket): void {
  const info = bindings.get(ws);
  if (!info) return;
  const { room } = info;
  if (!room.state || room.state.phase !== 'matchOver') return;
  room.state = createMatch();
  broadcast(room);
}

function handleDisconnect(ws: WebSocket): void {
  const info = bindings.get(ws);
  if (!info) return;
  const { room, seat } = info;
  const cur = room.conns[seat];
  if (cur !== ws) return; // ya fue reemplazado por una reconexión
  delete room.conns[seat];
  const opp = other(seat);
  if (room.conns[opp]) send(room.conns[opp], { t: 'opponentLeft' });
  scheduleCleanup(room);
}

function handleMessage(ws: WebSocket, raw: string): void {
  let msg: ClientMsg;
  try {
    msg = JSON.parse(raw) as ClientMsg;
  } catch {
    return;
  }
  switch (msg.t) {
    case 'create':
      handleCreate(ws);
      break;
    case 'join':
      handleJoin(ws, msg.code);
      break;
    case 'reconnect':
      handleReconnect(ws, msg.code, msg.token);
      break;
    case 'action':
      handleAction(ws, msg.action);
      break;
    case 'rematch':
      handleRematch(ws);
      break;
    case 'ping':
      send(ws, { t: 'pong' });
      break;
  }
}

// --- HTTP: sirve el build de docs/ (juego + PWA) + healthcheck + WebSocket ---
const DOCS_DIR = join(process.cwd(), 'docs');

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
};

function cacheControlFor(rel: string): string {
  if (rel === 'index.html' || rel.endsWith('sw.js') || rel.endsWith('.webmanifest')) {
    return 'no-cache';
  }
  return 'public, max-age=3600';
}

const indexHtml = (() => {
  const p = join(DOCS_DIR, 'index.html');
  return existsSync(p) ? readFileSync(p) : Buffer.from('<h1>Falta docs/index.html</h1>');
})();

function sendHtml(res: import('node:http').ServerResponse): void {
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' });
  res.end(indexHtml);
}

const httpServer = createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');

  if (url.pathname === '/healthz') {
    res.writeHead(200, { 'content-type': 'text/plain' });
    res.end('ok');
    return;
  }

  let pathname: string;
  try {
    pathname = decodeURIComponent(url.pathname);
  } catch {
    res.writeHead(400, { 'content-type': 'text/plain' });
    res.end('bad request');
    return;
  }
  if (pathname.endsWith('/')) pathname += 'index.html';

  const rel = pathname.replace(/^\/+/, '');
  const abs = join(DOCS_DIR, rel);
  if (!abs.startsWith(DOCS_DIR)) {
    res.writeHead(403, { 'content-type': 'text/plain' });
    res.end('forbidden');
    return;
  }

  if (existsSync(abs) && statSync(abs).isFile()) {
    const type = MIME[extname(abs).toLowerCase()] ?? 'application/octet-stream';
    res.writeHead(200, { 'content-type': type, 'cache-control': cacheControlFor(rel) });
    res.end(readFileSync(abs));
    return;
  }

  // Cualquier otra ruta cae al juego (SPA).
  sendHtml(res);
});

const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

wss.on('connection', (ws) => {
  ws.on('message', (data) => handleMessage(ws, data.toString()));
  ws.on('close', () => handleDisconnect(ws));
  ws.on('error', () => handleDisconnect(ws));
});

httpServer.listen(PORT, () => {
  console.log(`Truco online escuchando en http://localhost:${PORT} (ws /ws)`);
});
