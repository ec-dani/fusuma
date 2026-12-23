# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-23T02:32:37Z | P1 | RED | `npm run test:db -- tests/db/schema/tp-04-service-role-grants.test.ts` | exit 1 · 4 fallan, 0 pasan (vitest) | TP-04 service_role recibe SELECT en tickets y SELECT, INSERT y UPDATE en profiles y categories (escenario A); TP-04 service_role no tiene TRUNCATE y no escribe… | 599bf01+ |
| 2 | 2026-12-23T02:34:39Z | P1 | GREEN | `npm run test:db -- tests/db/schema/tp-04-service-role-grants.test.ts` | exit 0 · 0 fallan, 4 pasan (vitest) | TP-04 service_role recibe SELECT en tickets y SELECT, INSERT y UPDATE en profiles y categories (escenario A); TP-04 service_role no tiene TRUNCATE y no escribe… | 599bf01+ |
| 3 | 2026-12-23T02:35:33Z | P1 | REFACTOR | `npm run test:db -- tests/db/schema/tp-04-service-role-grants.test.ts` | exit 0 · 0 fallan, 4 pasan (vitest) · typecheck ok, lint ok | TP-04 service_role recibe SELECT en tickets y SELECT, INSERT y UPDATE en profiles y categories (escenario A); TP-04 service_role no tiene TRUNCATE y no escribe… | 599bf01+ |
| 4 | 2026-12-23T02:37:22Z | P1 | CHECK | `npm run test:db -- tests/db/schema/tp-04-service-role-grants.test.ts` | exit 0 · 0 fallan, 4 pasan (vitest) | TP-04 service_role recibe SELECT en tickets y SELECT, INSERT y UPDATE en profiles y categories (escenario A); TP-04 service_role no tiene TRUNCATE y no escribe… | 599bf01+ |
| 5 | 2026-12-23T02:45:15Z | P2 | CHECK | `npm run test:db` | exit 0 | — | 5fddf98+ |
