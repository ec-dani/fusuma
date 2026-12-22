# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-22T16:00:22Z | P1 | RED | `npm run test:unit -- tests/unit/scripts/import-emails.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/unit/scripts/import-emails.test.ts | e28bbd0+ |
| 2 | 2026-12-22T16:06:26Z | P1 | GREEN | `npm run test:unit -- tests/unit/scripts/import-emails.test.ts` | exit 0 · 0 fallan, 5 pasan (vitest) | script import:emails AT-04 CLI: construye su cliente de sistema, importa con el servicio y sale con 0; script import:emails AT-04 CLI: un config_error del serv… | e28bbd0+ |
| 3 | 2026-12-22T16:06:53Z | P1 | CHECK | `npm run test:unit -- tests/unit/scripts/import-emails.test.ts` | exit 0 · 0 fallan, 5 pasan (vitest) | script import:emails AT-04 CLI: construye su cliente de sistema, importa con el servicio y sale con 0; script import:emails AT-04 CLI: un config_error del serv… | e28bbd0+ |
| 4 | 2026-12-22T16:18:31Z | P2 | RED | `npm run test:db -- tests/db/tickets/import-cli.test.ts` | exit 1 · 1 fallan, 0 pasan (vitest) | script import:emails contra la base real AT-04 CLI con la base: sobre una base vacía deja los mismos tickets y el mismo informe de recuentos que el servicio de… | 3deb076+ |
| 5 | 2026-12-22T16:38:54Z | P2 | GREEN | `npm run test:db -- tests/db/tickets/import-cli.test.ts` | exit 0 · 0 fallan, 1 pasan (vitest) | script import:emails contra la base real AT-04 CLI con la base: sobre una base vacía deja los mismos tickets y el mismo informe de recuentos que el servicio de… | 3deb076+ |
| 6 | 2026-12-22T16:49:50Z | P2 | CHECK | `npm run test:db -- tests/db/tickets/import-cli.test.ts` | exit 0 · 0 fallan, 1 pasan (vitest) | script import:emails contra la base real AT-04 CLI con la base: sobre una base vacía deja los mismos tickets y el mismo informe de recuentos que el servicio de… | 3deb076+ |
| 7 | 2026-12-22T16:54:18Z | P3 | RED | `npm run test:unit -- tests/unit/scripts/import-emails-docs.test.ts` | exit 1 · 1 fallan, 0 pasan (vitest) | documentación del script import:emails AT-04 CLI: package.json define import:emails y el README documenta su uso, variables y códigos de salida | 7931159+ |
| 8 | 2026-12-22T16:54:54Z | P3 | GREEN | `npm run test:unit -- tests/unit/scripts/import-emails-docs.test.ts` | exit 0 · 0 fallan, 1 pasan (vitest) | documentación del script import:emails AT-04 CLI: package.json define import:emails y el README documenta su uso, variables y códigos de salida | 7931159+ |
| 9 | 2026-12-22T16:55:09Z | P3 | CHECK | `npm run test:unit -- tests/unit/scripts/import-emails-docs.test.ts` | exit 0 · 0 fallan, 1 pasan (vitest) | documentación del script import:emails AT-04 CLI: package.json define import:emails y el README documenta su uso, variables y códigos de salida | 7931159+ |
