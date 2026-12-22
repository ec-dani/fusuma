# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-22T17:37:18Z | P1 | RED | `npm run test:unit -- tests/unit/components/manual-ticket-form.test.ts` | exit 1 · 9 fallan, 0 pasan (vitest) | ManualTicketFormView AT-12 el formulario tiene los cuatro campos con label asociado y los límites de RF-23; ManualTicketFormView AT-12 el formulario no tiene s… | dba4d45+ |
| 2 | 2026-12-22T17:38:40Z | P1 | GREEN | `npm run test:unit -- tests/unit/components/manual-ticket-form.test.ts` | exit 0 · 0 fallan, 9 pasan (vitest) | ManualTicketFormView AT-12 el formulario tiene los cuatro campos con label asociado y los límites de RF-23; ManualTicketFormView AT-12 el formulario no tiene s… | dba4d45+ |
| 3 | 2026-12-22T17:38:53Z | P1 | CHECK | `npm run test:unit -- tests/unit/components/manual-ticket-form.test.ts` | exit 0 · 0 fallan, 9 pasan (vitest) | ManualTicketFormView AT-12 el formulario tiene los cuatro campos con label asociado y los límites de RF-23; ManualTicketFormView AT-12 el formulario no tiene s… | dba4d45+ |
