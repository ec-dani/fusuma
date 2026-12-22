# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-22T18:07:09Z | P1 | RED | `npm run test:unit -- tests/unit/classifier/live-purity.test.ts tests/unit/classifier/live-call.test.ts` | exit 1 · 2 fallan, 5 pasan (vitest) | Intento real: la llamada a AI SDK AT-06 cada llamada, también la de un reintento, lleva gateway.disallowPromptTraining a true y ningún parámetro de muestreo; P… | 9d71ba7+ |
| 2 | 2026-12-22T18:07:36Z | P1 | GREEN | `npm run test:unit -- tests/unit/classifier/live-purity.test.ts tests/unit/classifier/live-call.test.ts` | exit 0 · 0 fallan, 7 pasan (vitest) | Intento real: la llamada a AI SDK AT-06 envía sistema, un mensaje de usuario escapado y los parámetros fijados; Intento real: la llamada a AI SDK AT-06 cada ll… | 63d12da+ |
| 3 | 2026-12-22T18:09:18Z | P1 | CHECK | `npm run test:unit -- tests/unit/classifier/live-purity.test.ts tests/unit/classifier/live-call.test.ts` | exit 0 · 0 fallan, 7 pasan (vitest) | Intento real: la llamada a AI SDK AT-06 envía sistema, un mensaje de usuario escapado y los parámetros fijados; Intento real: la llamada a AI SDK AT-06 cada ll… | e700075 |
