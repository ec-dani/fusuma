# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-22T23:13:30Z | P1 | RED | `npm run test:unit -- tests/unit/components/retry-classification-view.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/unit/components/retry-classification-view.test.ts | 116cf68+ |
| 2 | 2026-12-22T23:14:39Z | P1 | GREEN | `npm run test:unit -- tests/unit/components/retry-classification-view.test.ts` | exit 0 · 0 fallan, 7 pasan (vitest) | canRetry AT-10 el botón solo se pinta al administrador en un ticket pendiente o fallido; RetryClassificationView AT-10 el botón dice «Reintentar clasificación»… | 116cf68+ |
| 3 | 2026-12-22T23:14:51Z | P1 | CHECK | `npm run test:unit -- tests/unit/components/retry-classification-view.test.ts` | exit 0 · 0 fallan, 7 pasan (vitest) | canRetry AT-10 el botón solo se pinta al administrador en un ticket pendiente o fallido; RetryClassificationView AT-10 el botón dice «Reintentar clasificación»… | 116cf68+ |
