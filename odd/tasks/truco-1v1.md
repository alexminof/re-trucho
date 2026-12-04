# Truco Argentino 1v1 — feature

Objective: a playable, Argentine-flavored offline Truco Argentino for one human vs the machine (1v1, mano a mano), running in the browser on PC and Android.
Branch: `main` (new repo). Delivery: work-unit commits.
Test runner: Vitest (`npm test`).

## Specs

- S1. Game: Truco Argentino, modalidad **1 vs 1 (mano a mano)** as the first stage.
- S2. Offline first. The rules engine must be pure and UI/network-free so online can be added later without rewriting rules.
- S3. Runs on PC and Android through the browser ("web + TypeScript"), no install required.
- S4. Includes a rules section that explains the truco rules, card values and how to play: "una seccion donde explica las reglas del truco los valores de las cartas etc".
- S5. Friendly UI that "se sienta bien argentino": voseo, cantos ("¿Querés?", "¡Envido!", "¡La primera!"), a table mood. The reference screenshot is an idea, not a pixel target: "el arte no tiene que ser igual solo es una idea de como me gustaria".
- S6. Spanish 40-card deck with correct truco hierarchy and envido values.
- S7. Match to 30 points (standard). A 15-point short game is a future option.
- S8. Card faces and UI copy in Argentine Spanish (product copy); code identifiers and comments in English.

### Rule assumptions (v1 — confirm with the user)
- A1. Trick order: the round-one mano plays first; the winner of a round leads the next.
- A2. Ties (parda): round 1 parda -> round 2 winner takes the hand; round 2 parda -> round 1 winner takes it; one win each plus a parda -> mano wins; all parda -> mano wins.
- A3. Falta envido value = 30 - (higher score). Isolated in one function so it is easy to change.
- A4. Envido only before the first card of the hand is played; truco may be called at any time.

## Tasks

- T1. Card domain: deck, truco strength, envido value/tanto. [done — 81c3c22]
- T2. Hand resolution (bazas, pardas, mano). [done — 81c3c22]
- T3. Match state machine: envido, truco/retruco/vale cuatro, quiero/no quiero, fold, scoring to 30. [done]
- T4. Simple AI opponent (envido, truco and card play heuristics). [done]
- T5. Table UI with cantos, live log and rules section. [done]
- T6. Offline single-file executable (`Truco Argentino.html`). [done]
- T7. (future) Online with WebSockets, reusing the engine.

## Log

- L1 (user, verbatim): "estoy queriendo diseñar un juego de cartas, uno del famoso truco argentino y otro de el uno, queria desarrolarlo para jugar de forma offline y online desde pc y android, que tenga interfaz amigable y que sea vea similar a la foto"
- L2 (user, verbatim): "es para aprender y jugar con amigos, hagamos solo el juego del truco, el arte no tiene que ser igual solo es una idea de como me gustaria, si es muy dificil hacerlo onlinne hagamoslo offline, con una seccion donde explica las reglas del truco los valores de las cartas etc, yo quiero que el juego se sienta bien argentino"
- L3 (user, verbatim): "1 vs 1 primero"
- Decision: new repo at `C:\Users\minoa\Documents\truco-argentino`; the current workspace is an unrelated Java project.
- Decision: web + TypeScript + Vite; Vitest for the rules engine.
- Evidence: `npm test` green for T1 and T2 (20 tests); `tsc --noEmit` clean.
- Commit `81c3c22` holds T1+T2 on `main` (fresh repo, first commit).
- T3-T6 built: full match engine, AI, UI and single-file build. Verified live in the browser (envido, truco/retruco/vale cuatro, quiero/no quiero, bazas, scoring).
- Evidence: 28 tests green (incl. a 5x full-match AI simulation that ends at 30 without stalling); `npm run build` emits a 21.5 KB `Truco Argentino.html` with 0 external imports.
- Assumptions A1-A4 confirmed by the user ("sisi usa esas reglas por defecto").
- Next: T7 online is optional and reuses the same engine.
- L4 (user, verbatim): "agrega estas modificaciones al proyecto" + attached `truco-argentino-v2.zip` and `Truco Argentino.html`.
- Integrated the v2 visual layer: `src/ui/art.ts` (Don Cacho, tanteador de fósforos, mate, café, fileteado), `src/ui/cardart.ts` (baraja SVG + dorso con Sol de Mayo), `src/fonts/` (Lobster, Caveat, OFL), rewritten `styles.css` and `render.ts`, updated README. Engine, AI and `main.ts` were identical and left untouched.
- Evidence: 28 tests green; `tsc` clean; build = 176.76 KB single file (matches the attached HTML). Verified live in the browser: new table renders and playing a card passes the turn to the AI.
- L5 (user, verbatim): "puedes agregar estos formatos al juego, cambia el don pacho por ese personaje y ponle de nombre el leon" + inline reference image (comic lion + deck). No image files were attached, only the inline reference.
- Replaced the rival: `rivalAvatar` in `src/ui/art.ts` now draws El León as an inline comic SVG (golden spiked mane, tan face, ears, asymmetric confident brows, muzzle, red bandana) with neutral and "hablando" (open mouth) states. Circular frame/API unchanged.
- Rebranded display copy: `RIVAL_NAME = 'El León'` in `render.ts`; engine display strings in `game.ts` and the `bubbleFor` regex now say "El León" instead of "La máquina" (verified no tests assert those strings).
- Evidence: `tsc --noEmit` clean; 28 tests green; verified live in the browser at 260px close-up (names + scoreboard show "El León", lion renders in both base state and the speaking branch is wired).
- L6 (user, verbatim): "agrega estas fotos exactas a la app, acomoda la imagen del leon, que este encuadrado donde esta el nombre, actualmente tapa la zona de los puntos, al terminar subilo al github con el nombre, re-trucho" + attached `cartas-png.zip` and two portrait PNGs.
- Added the exact art: 40 card PNGs (400×600) in `src/assets/cards/`, extracted from the zip; portraits `src/assets/presi-neutral.png` / `presi-hablando.png` (512×512). `src/ui/cardimages.ts` maps each card to its embedded data URL via `import.meta.glob`; `render.ts` renders card faces as `<img>`. `art.ts#rivalAvatar` now returns the neutral/speaking portrait by state.
- Framing: new `.avatar-img` (object-fit cover, face centered) inside the existing circular ring; verified via getBoundingClientRect that the rival avatar does not intersect either score card. Build inlines 42 `data:image/png` assets (40 cards + 2 portraits) with 0 external refs.
- Evidence: `tsc` clean; 28 tests green; built single file 1.38 MB; served the build and confirmed every `<img>` decodes (avatar 512×512, cards 400×600) with no console errors.
