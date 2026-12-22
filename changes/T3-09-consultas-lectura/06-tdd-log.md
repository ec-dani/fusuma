# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-22T10:42:30Z | P1 | RED | `npm run test:unit -- tests/unit/tickets/read` | exit 1 · 0 fallan, 0 pasan, 3 ficheros con error (vitest) | tests/unit/tickets/read/errors.test.ts, tests/unit/tickets/read/mappers.test.ts, tests/unit/tickets/read/purity.test.ts | 91a9b2e+ |
