# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-22T17:37:18Z | P1 | RED | `npm run test:unit -- tests/unit/components/manual-ticket-form.test.ts` | exit 1 · 9 fallan, 0 pasan (vitest) | ManualTicketFormView AT-12 el formulario tiene los cuatro campos con label asociado y los límites de RF-23; ManualTicketFormView AT-12 el formulario no tiene s… | dba4d45+ |
| 2 | 2026-12-22T17:38:40Z | P1 | GREEN | `npm run test:unit -- tests/unit/components/manual-ticket-form.test.ts` | exit 0 · 0 fallan, 9 pasan (vitest) | ManualTicketFormView AT-12 el formulario tiene los cuatro campos con label asociado y los límites de RF-23; ManualTicketFormView AT-12 el formulario no tiene s… | dba4d45+ |
| 3 | 2026-12-22T17:38:53Z | P1 | CHECK | `npm run test:unit -- tests/unit/components/manual-ticket-form.test.ts` | exit 0 · 0 fallan, 9 pasan (vitest) | ManualTicketFormView AT-12 el formulario tiene los cuatro campos con label asociado y los límites de RF-23; ManualTicketFormView AT-12 el formulario no tiene s… | dba4d45+ |
| 4 | 2026-12-22T17:39:43Z | P2 | RED | `npm run test:unit -- tests/unit/app/admin-ticket-new-page.test.ts` | exit 1 · 4 fallan, 0 pasan (vitest) | página /admin/tickets/new AT-12 un administrador ve el título y el formulario de alta; página /admin/tickets/new AT-12 un responsable va a su tablero sin ver e… | bdb5184+ |
| 5 | 2026-12-22T17:40:00Z | P2 | GREEN | `npm run test:unit -- tests/unit/app/admin-ticket-new-page.test.ts` | exit 0 · 0 fallan, 4 pasan (vitest) | página /admin/tickets/new AT-12 un administrador ve el título y el formulario de alta; página /admin/tickets/new AT-12 un responsable va a su tablero sin ver e… | bdb5184+ |
| 6 | 2026-12-22T17:40:11Z | P2 | CHECK | `npm run test:unit -- tests/unit/app/admin-ticket-new-page.test.ts` | exit 0 · 0 fallan, 4 pasan (vitest) | página /admin/tickets/new AT-12 un administrador ve el título y el formulario de alta; página /admin/tickets/new AT-12 un responsable va a su tablero sin ver e… | bdb5184+ |
| 7 | 2026-12-22T17:58:33Z | P3 | CHECK | `npm run test:e2e:db -- tests/e2e-db/manual-ticket.spec.ts` | exit 0 | — | 0c95ac0+ |
