# Truco Argentino (1v1)

Truco Argentino mano a mano contra El León, jugable en el navegador (PC, Android, iPhone/iPad y online).

## ▶ Jugá ahora (un clic)

**https://alexminof.github.io/re-trucho/**

Ese link es el juego completo: se abre en el navegador y, en Android o iPhone,
se puede **instalar** para jugar a pantalla completa y sin conexión. No hace
falta descargar nada ni compilar.

- **PC**: abrí el link (o descargá el HTML y hacé doble clic).
  [Descargar `Truco-Argentino.html`](https://github.com/alexminof/re-trucho/releases/latest) desde Releases.
- **Android (Chrome)**: abrí el link → menú ⋮ → *Instalar app* / *Agregar a pantalla de inicio*.
- **iPhone/iPad (Safari)**: abrí el link → **Compartir** → *Agregar a pantalla de inicio*.
  Queda como una app con su ícono, pantalla completa y funciona offline.
- **Online 1v1**: necesita el servidor desplegado (ver abajo); el link de Pages
  solo sirve el modo local.

## Jugar sin instalar nada (offline, un solo archivo)

```bash
npm install
npm run build
```

Eso genera **`Truco Argentino.html`** (un solo archivo, ~1,5 MB, todo adentro:
cartas, retratos y tipografías). Hacé **doble clic** y jugás en el navegador, sin
conexión y sin servidor.

- En **PC**: doble clic al archivo.
- En **Android**: copiá el archivo al teléfono y abrilo con Chrome, o subilo a
  cualquier hosting estático gratuito y abrí el link.
- En **iOS**: los archivos locales no se abren bien desde Safari; usá el link de
  GitHub Pages e instalalo desde *Compartir → Agregar a pantalla de inicio*.

## Modo online 1v1

El modo online agrega un **servidor autoritativo** (Node + WebSocket) que guarda
la partida real y a cada jugador le envía solo lo que puede ver: sus cartas y la
mano del rival como dorsos. Nunca se filtran las cartas del otro, y el servidor
valida cada jugada.

**Desde el link de Pages/PWA** (Android, iPhone, PC) el cliente apunta solo al
servidor desplegado en `wss://re-trucho.onrender.com/ws`. Si lo desplegás en otro
host, cambialo sin recompilar abriendo el juego con
`?servidor=wss://tu-host/ws` (queda guardado), o compilá con
`VITE_WS_URL=wss://tu-host/ws` (variable de repo en GitHub Actions).

```bash
npm run build          # genera docs/index.html (lo sirve el server)
npm run build:server   # compila el servidor a server/dist/index.js
npm start              # http://localhost:8787
```

Abrí dos pestañas en `http://localhost:8787`, elegí **Online 1v1**, creá una sala
en una y uníte con el código en la otra.

### Deploy del servidor

El sitio de GitHub Pages es **estático** y no puede correr WebSockets: sirve para
el modo local. Para el online hay que desplegar el server (incluye
`render.yaml`):

1. En [Render](https://render.com) → **New → Blueprint** y elegí este repo.
2. Render lee `render.yaml`, corre `npm ci && npm run build && npm run build:server`
   y arranca `npm start`.
3. Compartí la URL del servicio de Render (sirve el juego **y** el WebSocket en
   el mismo origen).

> Nota: en el plan free de Render la instancia se duerme por inactividad; la
> primera conexión puede tardar ~30 s en despertar.

## Desarrollo

```bash
npm run dev          # servidor de desarrollo con recarga en vivo
npm test             # tests del motor, la IA y la perspectiva online
npm run build        # build de producción + archivo único + docs/
npm run build:server # compila el servidor online
npm run typecheck    # chequea tipos de src y server
```

## Estructura

- `src/core/` — motor de reglas puro (sin UI ni red).
  - `cards.ts`, `truco-strength.ts`, `envido.ts`, `hand-resolution.ts`, `game.ts`
- `src/ai/ai.ts` — oponente automático.
- `src/net/` — protocolo, perspectiva (ocultar manos) y cliente WebSocket.
- `src/ui/render.ts` — mesa, cantos y reglamento.
- `src/ui/screens.ts` — menú de inicio y lobby online.
- `src/ui/cardart.ts` — dorso con Sol de Mayo, defs y utilidades SVG.
- `src/ui/cardimages.ts` — mapa de las 40 cartas PNG a su URL embebida.
- `src/ui/art.ts` — retratos de El León, tanteador de fósforos, mate, café y fileteado.
- `src/assets/cards/` — baraja española de 40 cartas en PNG (400×600).
- `src/assets/` — retratos de El León (neutral y hablando, 512×512).
- `src/fonts/` — Lobster y Caveat (licencia OFL).
- `src/main.ts` — cableado y bucle de turnos (local y online).
- `server/index.ts` — servidor autoritativo (HTTP estático + WebSocket, salas).
- `docs/` — build que sirven GitHub Pages y el server (incluye manifest e íconos PWA).
- `public/` — manifest PWA, service worker (offline) e íconos de instalación.
- `odd/tasks/` — especificación y tareas del proyecto.

## Reglas

La partida es a 30 puntos. Envido antes de la primera carta; truco, retruco y
vale cuatro en cualquier turno. Las reglas completas están dentro del juego,
en el botón **📖 Reglamento**.
