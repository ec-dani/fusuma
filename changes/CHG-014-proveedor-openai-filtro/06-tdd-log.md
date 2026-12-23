# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-23T01:15:50Z | P1 | RED | `npm run test:unit -- tests/unit/classifier/live-purity.test.ts tests/unit/classifier/live-call.test.ts -t "AT-06"` | exit 1 · 2 fallan, 4 pasan (vitest) | Intento real: la llamada a AI SDK AT-06 cada llamada, también la de un reintento, lleva gateway.disallowPromptTraining a true, only a openai y ningún parámetro… | aa2c581+ |
| 2 | 2026-12-23T01:19:31Z | P1 | GREEN | `npm run test:unit -- tests/unit/classifier/live-purity.test.ts tests/unit/classifier/live-call.test.ts -t "AT-06"` | exit 0 · 0 fallan, 6 pasan (vitest) | Intento real: la llamada a AI SDK AT-06 envía sistema, un mensaje de usuario escapado y los parámetros fijados; Intento real: la llamada a AI SDK AT-06 cada ll… | a532668+ |
| 3 | 2026-12-23T01:20:03Z | P1 | REFACTOR | `npm run test:unit -- tests/unit/classifier/live-purity.test.ts tests/unit/classifier/live-call.test.ts -t "AT-06"` | exit 0 · 0 fallan, 6 pasan (vitest) · typecheck ok, lint ok | Intento real: la llamada a AI SDK AT-06 envía sistema, un mensaje de usuario escapado y los parámetros fijados; Intento real: la llamada a AI SDK AT-06 cada ll… | c1c0032 |
| 4 | 2026-12-23T01:23:27Z | P1 | CHECK | `npm run test:unit -- tests/unit/classifier/live-purity.test.ts tests/unit/classifier/live-call.test.ts -t "AT-06"` | exit 0 · 0 fallan, 6 pasan (vitest) | Intento real: la llamada a AI SDK AT-06 envía sistema, un mensaje de usuario escapado y los parámetros fijados; Intento real: la llamada a AI SDK AT-06 cada ll… | c1c0032+ |
| 5 | 2026-12-23T01:26:22Z | P2 | RED | `npm run test:unit -- tests/unit/classifier/live-errors.test.ts` | exit 1 · 4 fallan, 38 pasan (vitest) | Intento real: errores del SDK y del Gateway AT-09 400 con el filtro de contenido del proveedor se traduce al código esperado; Intento real: errores del SDK y d… | e815890+ |
| 6 | 2026-12-23T01:27:41Z | P2 | GREEN | `npm run test:unit -- tests/unit/classifier/live-errors.test.ts` | exit 0 · 0 fallan, 42 pasan (vitest) | Intento real: la salida inválida o filtrada AT-09 texto que no es JSON o no cumple el esquema es invalid_output, con los tokens del error; Intento real: la sal… | 305b57a+ |
