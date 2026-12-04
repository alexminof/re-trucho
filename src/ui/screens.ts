import { sharedDefs, solSvg } from './cardart';
import { fileteado, mateSvg } from './art';
import type { Seat } from '../net/protocol';

export function iosInstallHint(): string {
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const standalone =
    (navigator as Navigator & { standalone?: boolean }).standalone === true ||
    window.matchMedia('(display-mode: standalone)').matches;
  if (!isIOS || standalone) return '';
  return `<p class="install-hint"><span class="install-hint-icon">📲</span>Para jugar a pantalla completa, tocá <b>Compartir</b> y elegí <b>Agregar a pantalla de inicio</b>.</p>`;
}

export function renderMenu(online: boolean): string {
  return `
  <div class="app">
    ${sharedDefs()}
    <header class="topbar">
      <div class="logo">
        <span class="logo-sol">${solSvg(52)}</span>
        <span class="logo-text">
          <span class="l-truco">Truco</span>
          <span class="l-arg">Argentino</span>
        </span>
      </div>
      <div class="meta"><span>Mano a mano</span></div>
    </header>
    <div class="fil-row">${fileteado('fileteado')}</div>

    <section class="menu">
      <h1 class="menu-title">¿Cómo querés jugar?</h1>
      <div class="menu-grid">
        <button class="menu-card" data-act="modeLocal">
          <span class="menu-card-title">Local</span>
          <span class="menu-card-sub">Contra El León, sin conexión</span>
        </button>
        <button class="menu-card${online ? '' : ' disabled'}" data-act="modeOnline" ${
          online ? '' : 'aria-disabled="true"'
        }>
          <span class="menu-card-title">Online 1v1</span>
          <span class="menu-card-sub">${
            online ? 'Jugá con un amigo por código' : 'Necesita conexión / servidor'
          }</span>
        </button>
      </div>
      <div class="menu-deco">${mateSvg()}</div>
      ${
        online
          ? ''
          : '<p class="menu-note">El modo online solo funciona desde el servidor (no abriendo el archivo).</p>'
      }
      ${iosInstallHint()}
      <div class="btn-row center"><button class="btn link" data-act="rules">Reglamento</button></div>
    </section>
    <div class="baldosas" aria-hidden="true"></div>
  </div>`;
}

export interface LobbyState {
  status: string;
  code?: string | null;
  seat?: Seat | null;
  error?: string | null;
}

export function renderLobby(s: LobbyState): string {
  const hasRoom = Boolean(s.code && s.seat);
  return `
  <div class="app">
    ${sharedDefs()}
    <header class="topbar">
      <div class="logo">
        <span class="logo-sol">${solSvg(52)}</span>
        <span class="logo-text">
          <span class="l-truco">Truco</span>
          <span class="l-arg">Online</span>
        </span>
      </div>
    </header>
    <div class="fil-row">${fileteado('fileteado')}</div>

    <section class="lobby">
      <p class="lobby-status">${s.status}</p>
      ${s.error ? `<p class="lobby-error">${s.error}</p>` : ''}

      ${
        hasRoom
          ? `<div class="room-code-box">
               <span class="room-code-label">Código de sala</span>
               <span class="room-code">${s.code}</span>
               <span class="room-code-hint">Pasale el código a tu rival para que se una.</span>
             </div>`
          : `<div class="lobby-actions">
               <button class="btn primary" data-act="createRoom">Crear sala</button>
               <div class="lobby-join">
                 <input id="room-code" class="room-input" type="text" maxlength="5" inputmode="latin"
                   autocomplete="off" autocapitalize="characters" placeholder="CÓDIGO" aria-label="Código de sala" />
                 <button class="btn" data-act="joinRoom">Unirme</button>
               </div>
             </div>`
      }

      <div class="btn-row center">
        <button class="btn link" data-act="toMenu">Volver</button>
        <button class="btn link" data-act="rules">Reglamento</button>
      </div>
    </section>
    <div class="baldosas" aria-hidden="true"></div>
  </div>`;
}
