# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-22T10:55:46Z | P1 | RED | `npm run test:unit -- tests/unit/domain/action-result.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/unit/domain/action-result.test.ts | cca0f60+ |
| 2 | 2026-12-22T10:56:10Z | P1 | GREEN | `npm run test:unit -- tests/unit/domain/action-result.test.ts` | exit 0 · 0 fallan, 3 pasan (vitest) | ActionResult AT-33 un error con código del catálogo da ese código y su mensaje; ActionResult AT-33 un código desconocido o un mensaje crudo da error internal_e… | cca0f60+ |
| 3 | 2026-12-22T10:56:22Z | P1 | CHECK | `npm run test:unit -- tests/unit/domain/action-result.test.ts` | exit 0 · 0 fallan, 3 pasan (vitest) | ActionResult AT-33 un error con código del catálogo da ese código y su mensaje; ActionResult AT-33 un código desconocido o un mensaje crudo da error internal_e… | cca0f60+ |
| 4 | 2026-12-22T10:57:29Z | P2 | RED | `npm run test:unit -- tests/unit/actions/move-ticket.test.ts` | exit 1 · 5 fallan, 0 pasan (vitest) | moveTicket AT-33 moveTicket llama a move_ticket con el cliente de usuario y revalida; moveTicket AT-33 moveTicket devuelve false sin error cuando la función no… | 3eea39c+ |
| 5 | 2026-12-22T10:58:03Z | P2 | GREEN | `npm run test:unit -- tests/unit/actions/move-ticket.test.ts` | exit 0 · 0 fallan, 5 pasan (vitest) | moveTicket AT-33 moveTicket llama a move_ticket con el cliente de usuario y revalida; moveTicket AT-33 moveTicket devuelve false sin error cuando la función no… | 3eea39c+ |
| 6 | 2026-12-22T11:01:40Z | P2 | CHECK | `npm run test:unit -- tests/unit/actions/move-ticket.test.ts` | exit 0 · 0 fallan, 5 pasan (vitest) | moveTicket AT-33 moveTicket llama a move_ticket con el cliente de usuario y revalida; moveTicket AT-33 moveTicket devuelve false sin error cuando la función no… | 3eea39c+ |
| 7 | 2026-12-22T11:02:10Z | P3 | RED | `npm run test:unit -- tests/unit/actions/move-ticket.test.ts` | exit 1 · 2 fallan, 5 pasan (vitest) | moveTicket TP-10 moveTicket sin sesión devuelve forbidden sin validar, sin crear el cliente y sin llamar a la base de datos; moveTicket TP-10 moveTicket con un… | 055fad3+ |
| 8 | 2026-12-22T11:02:31Z | P3 | GREEN | `npm run test:unit -- tests/unit/actions/move-ticket.test.ts` | exit 0 · 0 fallan, 7 pasan (vitest) | moveTicket AT-33 moveTicket llama a move_ticket con el cliente de usuario y revalida; moveTicket AT-33 moveTicket devuelve false sin error cuando la función no… | 055fad3+ |
| 9 | 2026-12-22T11:03:38Z | P3 | CHECK | `npm run test:unit -- tests/unit/actions/move-ticket.test.ts` | exit 0 · 0 fallan, 7 pasan (vitest) | moveTicket AT-33 moveTicket llama a move_ticket con el cliente de usuario y revalida; moveTicket AT-33 moveTicket devuelve false sin error cuando la función no… | 055fad3+ |
