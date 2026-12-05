import type { Action, MatchState } from '../core/game';
import type { ClientMsg, ServerMsg, Seat } from './protocol';

export interface OnlineHandlers {
  onStatus(message: string): void;
  onView(view: MatchState): void;
  onStart(): void;
  onOpponentLeft(): void;
  onOpponentBack(): void;
  onError(message: string): void;
}

const STORAGE_KEY = 'truco-online-session';
const SERVER_KEY = 'truco-online-server';

// Server used by the hosted static build (GitHub Pages cannot run WebSockets).
// Override with ?servidor=wss://host/ws or VITE_WS_URL at build time.
const HOSTED_SERVER = 'wss://re-trucho.onrender.com/ws';

export function onlineSupported(): boolean {
  return typeof window !== 'undefined' && location.protocol !== 'file:';
}

function storedServer(): string | null {
  try {
    const fromQuery = new URLSearchParams(location.search).get('servidor');
    if (fromQuery) {
      localStorage.setItem(SERVER_KEY, fromQuery);
      return fromQuery;
    }
    return localStorage.getItem(SERVER_KEY);
  } catch {
    return null;
  }
}

function isWsUrl(value: string): boolean {
  return /^wss?:\/\/\S+$/i.test(value);
}

export function onlineServerUrl(): string {
  const stored = storedServer();
  if (stored && isWsUrl(stored)) return stored;

  const env = (import.meta.env.VITE_WS_URL as string | undefined)?.trim();
  if (env && isWsUrl(env)) return env;
  if (import.meta.env.DEV) return 'ws://localhost:8787/ws';
  if (location.hostname.endsWith('github.io')) return HOSTED_SERVER;

  const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${location.host}/ws`;
}

function wsUrl(): string {
  return onlineServerUrl();
}

interface SavedSession {
  code: string;
  token: string;
}

function loadSaved(): SavedSession | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedSession;
    if (parsed && parsed.code && parsed.token) return parsed;
  } catch {
    /* ignore */
  }
  return null;
}

function saveSession(s: SavedSession | null): void {
  try {
    if (s) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    else sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

export class OnlineSession {
  private ws: WebSocket | null = null;
  private readonly handlers: OnlineHandlers;
  private code: string | null = null;
  private token: string | null = null;
  seat: Seat | null = null;
  private manualClose = false;
  private attempts = 0;
  private ping: number | null = null;

  get roomCode(): string | null {
    return this.code;
  }

  constructor(handlers: OnlineHandlers) {
    this.handlers = handlers;
  }

  connect(): void {
    this.manualClose = false;
    let ws: WebSocket;
    try {
      ws = new WebSocket(wsUrl());
    } catch {
      this.handlers.onError('No se pudo abrir la conexión.');
      return;
    }
    this.ws = ws;

    ws.onopen = () => {
      this.attempts = 0;
      const saved = loadSaved();
      if (saved) {
        this.code = saved.code;
        this.token = saved.token;
        this.send({ t: 'reconnect', code: saved.code, token: saved.token });
        this.handlers.onStatus('Reconectando…');
      } else {
        this.handlers.onStatus('Conectado. Creá una sala o unite con un código.');
      }
      if (this.ping === null) {
        this.ping = window.setInterval(() => this.send({ t: 'ping' }), 25_000);
      }
    };

    ws.onmessage = (ev) => {
      let msg: ServerMsg;
      try {
        msg = JSON.parse(String(ev.data)) as ServerMsg;
      } catch {
        return;
      }
      this.handle(msg);
    };

    ws.onclose = () => {
      if (this.ping !== null) {
        window.clearInterval(this.ping);
        this.ping = null;
      }
      if (this.manualClose) return;
      this.reconnect();
    };

    ws.onerror = () => {
      /* onclose se encarga */
    };
  }

  private reconnect(): void {
    if (this.manualClose || !this.code || !this.token) return;
    if (this.attempts >= 6) {
      this.handlers.onError('Se perdió la conexión con el servidor.');
      return;
    }
    this.attempts += 1;
    this.handlers.onStatus(`Reconectando… (${this.attempts})`);
    const delay = Math.min(1000 * this.attempts, 5000);
    window.setTimeout(() => {
      if (!this.manualClose) this.connect();
    }, delay);
  }

  private send(msg: ClientMsg): void {
    const ws = this.ws;
    if (ws && ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(msg));
  }

  private handle(msg: ServerMsg): void {
    switch (msg.t) {
      case 'created':
        this.seat = msg.seat;
        this.code = msg.code;
        this.token = msg.token;
        saveSession({ code: msg.code, token: msg.token });
        this.handlers.onStatus(`Sala creada. Código: ${msg.code}`);
        break;
      case 'joined':
        this.seat = msg.seat;
        this.code = msg.code;
        this.token = msg.token;
        saveSession({ code: msg.code, token: msg.token });
        this.handlers.onStatus('Te uniste. Arranca la partida.');
        break;
      case 'waiting':
        this.handlers.onStatus(this.code ? `Sala ${this.code}: esperando rival…` : 'Esperando rival…');
        break;
      case 'start':
        this.handlers.onStart();
        break;
      case 'state':
        this.handlers.onView(msg.view);
        break;
      case 'opponentLeft':
        this.handlers.onOpponentLeft();
        break;
      case 'opponentBack':
        this.handlers.onOpponentBack();
        break;
      case 'error':
        // Sesión inválida: limpiamos y volvemos a dejar elegir.
        if (/sala|reconectar/i.test(msg.message)) {
          saveSession(null);
          this.code = null;
          this.token = null;
          this.seat = null;
        }
        this.handlers.onError(msg.message);
        break;
      case 'pong':
        break;
    }
  }

  create(): void {
    this.handlers.onStatus('Creando sala…');
    this.send({ t: 'create' });
  }

  join(code: string): void {
    const clean = code.trim().toUpperCase();
    if (!clean) return;
    this.handlers.onStatus('Uniéndose…');
    this.send({ t: 'join', code: clean });
  }

  sendAction(action: Action): void {
    this.send({ t: 'action', action });
  }

  rematch(): void {
    this.send({ t: 'rematch' });
  }

  close(): void {
    this.manualClose = true;
    if (this.ping !== null) {
      window.clearInterval(this.ping);
      this.ping = null;
    }
    this.ws?.close();
    this.ws = null;
  }
}
