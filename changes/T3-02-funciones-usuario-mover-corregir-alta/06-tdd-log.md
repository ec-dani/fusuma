# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-22T02:48:03Z | P1 | RED | `npm run test:db -- tests/db/functions/at-20-move-ticket.test.ts tests/db/functions/at-32-user-functions.test.ts tests/db/schema/at-41-migrations.test.ts tests/db/security/tp-04-catalog.test.ts` | exit 1 · 6 fallan, 3 pasan (vitest) | move_ticket AT-20 el responsable mueve su ticket y queda un evento status_changed con su usuario; move_ticket AT-20 mover al mismo estado no cambia nada ni cre… | b5a8859+ |
| 2 | 2026-12-22T02:52:08Z | P1 | GREEN | `npm run test:db -- tests/db/functions/at-20-move-ticket.test.ts tests/db/functions/at-32-user-functions.test.ts tests/db/schema/at-41-migrations.test.ts tests/db/security/tp-04-catalog.test.ts` | exit 0 · 0 fallan, 9 pasan (vitest) | move_ticket AT-20 el responsable mueve su ticket y queda un evento status_changed con su usuario; move_ticket AT-20 mover al mismo estado no cambia nada ni cre… | d753f8d+ |
