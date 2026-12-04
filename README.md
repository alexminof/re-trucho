# Truco Argentino (1v1)

Truco Argentino mano a mano contra El León, jugable en el navegador (PC y Android).

## Jugar sin instalar nada

```bash
npm install
npm run build
```

Eso genera **`Truco Argentino.html`** (un solo archivo, ~1,4 MB, todo adentro: cartas, retratos y tipografías).
Hacé **doble clic** y jugás en el navegador, sin conexión y sin servidor.

- En **PC**: doble clic al archivo.
- En **Android**: copiá el archivo al teléfono y abrilo con Chrome, o subilo a
  cualquier hosting estático gratuito y abrí el link.

## Desarrollo

```bash
npm run dev     # servidor de desarrollo con recarga en vivo
npm test        # tests del motor de reglas y de la IA
npm run build   # build de producción + archivo único
```

## Estructura

- `src/core/` — motor de reglas puro (sin UI ni red).
  - `cards.ts`, `truco-strength.ts`, `envido.ts`, `hand-resolution.ts`, `game.ts`
- `src/ai/ai.ts` — oponente automático.
- `src/ui/render.ts` — mesa, cantos y reglamento.
- `src/ui/cardart.ts` — dorso con Sol de Mayo, defs y utilidades SVG.
- `src/ui/cardimages.ts` — mapa de las 40 cartas PNG a su URL embebida.
- `src/ui/art.ts` — retratos de El León, tanteador de fósforos, mate, café y fileteado.
- `src/assets/cards/` — baraja española de 40 cartas en PNG (400×600).
- `src/assets/` — retratos de El León (neutral y hablando, 512×512).
- `src/fonts/` — Lobster y Caveat (licencia OFL).
- `src/main.ts` — cableado y bucle de turnos.
- `odd/tasks/` — especificación y tareas del proyecto.

## Reglas

La partida es a 30 puntos. Envido antes de la primera carta; truco, retruco y
vale cuatro en cualquier turno. Las reglas completas están dentro del juego,
en el botón **📖 Reglamento**.
