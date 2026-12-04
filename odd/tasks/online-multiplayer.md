# Online 1v1 — Truco Argentino

Objetivo: modo multijugador 1v1 real por internet, con servidor autoritativo que
oculta las manos, sobre el mismo motor puro ya existente.
Branch: master. Delivery: commit único de feature (luego slices si excede).
Runner: `npm test` (vitest) + `npm run build:server` (tsc + esbuild).

## Specs

- S1. El juego ofrece un menú de inicio con dos caminos: **Local (vs El León)** y
  **Online 1v1**. El modo local conserva el comportamiento actual sin cambios.
- S2. El modo online usa un **servidor autoritativo** Node + WebSocket. El estado
  real de la partida vive en el server; el cliente nunca lo recalcula.
- S3. Crear sala devuelve un **código** corto; un segundo jugador se une con ese
  código y la partida arranca cuando ambos están presentes.
- S4. Cada jugador recibe solo su **perspectiva**: sus 3 cartas visibles y la mano
  rival representada por la cantidad de dorsos (nunca sus valores). Las cartas
  jugadas son públicas (boca arriba) y los tantos de envido se revelan solo al
  "quiero".
- S5. El servidor valida que la acción la envíe el jugador al que le toca
  (turno o respuesta pendiente) y la aplique el motor puro (`applyAction`).
- S6. Al terminar una mano el servidor avanza solo (`nextHand`) pasado un breve
  delay; al terminar la partida ofrece revancha.
- S7. Si un jugador se desconecta, el rival ve "rival desconectado" y puede
  reconectarse con un token guardado en la sesión.

## Tasks

- T1. `src/net/protocol.ts` — tipos de mensajes cliente/servidor. (inline)
- T2. `src/net/perspective.ts` — `toPerspective`, `swapSides`, ocultar mano rival
  y localización de mensajes por perspectiva. (inline)
- T3. `src/net/perspective.test.ts` — pruebas de ocultamiento, swap y mensajes.
- T4. `server/index.ts` — HTTP estático + WebSocket, salas, validación, timers,
  reconexión.
- T5. `src/net/client.ts` — cliente WS con reconexión.
- T6. `src/ui/screens.ts` — menú y lobby.
- T7. `src/main.ts` — orquestación de modos local/online.
- T8. Build server (`esbuild`) + scripts + `render.yaml` + `ws` dep.
- T9. Rebuild del single-file, docs y verificación local con dos clientes.

## Log

- L1 (user, verbatim): "sisi ademas agrega el onlinne"
- Decisión de arquitectura: el usuario eligió **B) Servidor Node + WebSocket**
  (árbitro real que oculta manos) por sobre P2P.
- Nota: el deploy del server en Render/Railway requiere la cuenta del usuario; el
  código, config y verificación local quedan completos acá.
- L2 (implementación): `src/net/protocol.ts` (tipos), `src/net/perspective.ts`
  (`toPerspective`/`swapSides`/`localizeMessages`), `src/net/client.ts` (WS +
  reconexión), `src/ui/screens.ts` (menú/lobby), `src/main.ts` (modos),
  `server/index.ts` (HTTP estático + WS autoritativo, salas, validación, timers,
  reconexión), `scripts/build-server.mjs`, `tsconfig.server.json`, `render.yaml`.
- Evidencia local (server en :8787, dos pestañas reales): host crea sala, guest
  se une, cada uno ve sus 3 cartas y el rival como 3 dorsos (`rivalImgs=0`, sin
  fuga). Intercambio real: host juega 7 de espadas → guest la ve en la mesa y
  responde 10 de bastos → baza "Ganás la baza". Mensajes del guest traducidos:
  "El León juega 7 de espadas" / "Jugás 10 de bastos". Tests: 33 verdes.
- Pendiente de infra: deploy del server en Render (cuenta del usuario) para que
  el modo online esté vivo en una URL pública. GitHub Pages queda como espejo
  estático (solo modo local).

