# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-22T14:50:50Z | P1 | RED | `npm run test:unit -- tests/unit/domain/dates.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/unit/domain/dates.test.ts | c7b4033+ |
| 2 | 2026-12-22T14:51:00Z | P1 | GREEN | `npm run test:unit -- tests/unit/domain/dates.test.ts` | exit 0 · 0 fallan, 5 pasan (vitest) | formatDateTime TP-11 formatDateTime muestra 12:00 UTC de enero como 13:00 y de julio como 14:00; formatDateTime TP-11 los instantes a uno y otro lado de los ca… | c7b4033+ |
| 3 | 2026-12-22T14:51:42Z | P1 | CHECK | `npm run test:unit -- tests/unit/domain/dates.test.ts` | exit 0 · 0 fallan, 5 pasan (vitest) | formatDateTime TP-11 formatDateTime muestra 12:00 UTC de enero como 13:00 y de julio como 14:00; formatDateTime TP-11 los instantes a uno y otro lado de los ca… | c7b4033+ |
