# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-21T19:40:25Z | P1 | RED | `npm run test:unit -- tests/unit/classifier/live-call.test.ts tests/unit/classifier/live-purity.test.ts` | exit 1 · 2 fallan, 0 pasan, 1 ficheros con error (vitest) | Pureza del intento real (ARCHITECTURE §4) AT-06 live.ts importa solo lo previsto; Pureza del intento real (ARCHITECTURE §4) AT-06 provider-options.ts no import… | 78befc4+ |
| 2 | 2026-12-21T19:42:10Z | P1 | GREEN | `npm run test:unit -- tests/unit/classifier/live-call.test.ts tests/unit/classifier/live-purity.test.ts` | exit 0 · 0 fallan, 6 pasan (vitest) | Intento real: la llamada a AI SDK AT-06 envía sistema, un mensaje de usuario escapado y los parámetros fijados; Intento real: la llamada a AI SDK AT-06 un acie… | 466762f+ |
| 3 | 2026-12-21T19:44:55Z | P1 | CHECK | `npm run test:unit -- tests/unit/classifier/live-call.test.ts tests/unit/classifier/live-purity.test.ts` | exit 0 · 0 fallan, 6 pasan (vitest) | Intento real: la llamada a AI SDK AT-06 envía sistema, un mensaje de usuario escapado y los parámetros fijados; Intento real: la llamada a AI SDK AT-06 un acie… | 466762f+ |
