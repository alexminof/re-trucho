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

- T1. Card domain: deck, truco strength, envido value/tanto. [done]
- T2. Hand resolution (bazas, pardas, mano). [done]
- T3. Match state machine: envido, truco/retruco/vale cuatro, quiero/no quiero, scoring to 30.
- T4. Simple AI opponent.
- T5. Table UI with cantos + rules section.
- T6. Offline persistence (PWA).
- T7. (future) Online with WebSockets, reusing the engine.

## Log

- L1 (user, verbatim): "estoy queriendo diseñar un juego de cartas, uno del famoso truco argentino y otro de el uno, queria desarrolarlo para jugar de forma offline y online desde pc y android, que tenga interfaz amigable y que sea vea similar a la foto"
- L2 (user, verbatim): "es para aprender y jugar con amigos, hagamos solo el juego del truco, el arte no tiene que ser igual solo es una idea de como me gustaria, si es muy dificil hacerlo onlinne hagamoslo offline, con una seccion donde explica las reglas del truco los valores de las cartas etc, yo quiero que el juego se sienta bien argentino"
- L3 (user, verbatim): "1 vs 1 primero"
- Decision: new repo at `C:\Users\minoa\Documents\truco-argentino`; the current workspace is an unrelated Java project.
- Decision: web + TypeScript + Vite; Vitest for the rules engine.
- Evidence: `npm test` green for T1 and T2.
