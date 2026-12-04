import type { Action, MatchState } from '../core/game';
import type { Player } from '../core/hand-resolution';

export type Seat = Player;

// Cliente -> Servidor
export type ClientMsg =
  | { t: 'create' }
  | { t: 'join'; code: string }
  | { t: 'reconnect'; code: string; token: string }
  | { t: 'action'; action: Action }
  | { t: 'rematch' }
  | { t: 'ping' };

// Servidor -> Cliente
export type ServerMsg =
  | { t: 'created'; code: string; seat: Seat; token: string }
  | { t: 'joined'; code: string; seat: Seat; token: string }
  | { t: 'waiting' }
  | { t: 'start' }
  | { t: 'state'; view: MatchState }
  | { t: 'opponentLeft' }
  | { t: 'opponentBack' }
  | { t: 'error'; message: string }
  | { t: 'pong' };
