# Truco Argentino (1v1)

Truco Argentino mano a mano contra la máquina, jugable en el navegador (PC y Android).

## Desarrollo

```bash
npm install
npm run dev     # servidor de desarrollo
npm test        # tests del motor de reglas
npm run build   # build de producción
```

## Estructura

- `src/core/` — motor de reglas puro (sin UI ni red).
- `src/main.ts` — punto de entrada (UI en construcción).
- `odd/tasks/` — especificación y tareas del proyecto.
