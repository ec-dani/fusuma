# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-21T16:04:23Z | P1 | RED | `npm run test:db -- tests/db/harness/harness.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/db/harness/harness.test.ts | 2392199+ |
| 2 | 2026-12-21T16:04:43Z | P1 | GREEN | `npm run test:db -- tests/db/harness/harness.test.ts` | exit 0 · 0 fallan, 1 pasan (vitest) | Arnés de pruebas DB (C-02) TP-20 el arnés recrea la base y expone el entorno local | 2392199+ |
| 3 | 2026-12-21T16:23:39Z | P1 | CHECK | `npm run test:db -- tests/db/harness/harness.test.ts` | exit 0 · 0 fallan, 1 pasan (vitest) | Arnés de pruebas DB (C-02) TP-20 el arnés recrea la base y expone el entorno local | 53dee4b+ |
