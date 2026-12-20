# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-20T11:48:47Z | P1 | RED | `npm run test:unit -- tests/unit/test-infra.test.ts tests/unit/vitest-config.test.ts` | exit 1 · 3 fallan, 2 pasan (vitest) | Configuración de Vitest, proyecto unit TP-20 unit excluye los worktrees de .worktrees/; Configuración de Vitest, proyecto unit TP-20 unit rechaza .only y no re… | 3f1b3c2+ |
| 2 | 2026-12-20T11:49:01Z | P1 | GREEN | `npm run test:unit -- tests/unit/test-infra.test.ts tests/unit/vitest-config.test.ts` | exit 0 · 0 fallan, 5 pasan (vitest) | Infraestructura de pruebas, nivel U TP-20 el proyecto unit de Vitest ejecuta pruebas; Configuración de Vitest, proyecto unit TP-20 unit solo recoge *.test.ts d… | a8e543e+ |
| 3 | 2026-12-20T11:49:08Z | P1 | REFACTOR | `npm run test:unit -- tests/unit/test-infra.test.ts tests/unit/vitest-config.test.ts` | exit 0 · 0 fallan, 5 pasan (vitest) · typecheck ok, lint ok | Infraestructura de pruebas, nivel U TP-20 el proyecto unit de Vitest ejecuta pruebas; Configuración de Vitest, proyecto unit TP-20 unit solo recoge *.test.ts d… | 5e8b531 |
| 4 | 2026-12-20T11:49:33Z | P1 | CHECK | `npm run test:unit -- tests/unit/test-infra.test.ts tests/unit/vitest-config.test.ts` | exit 0 · 0 fallan, 5 pasan (vitest) | Infraestructura de pruebas, nivel U TP-20 el proyecto unit de Vitest ejecuta pruebas; Configuración de Vitest, proyecto unit TP-20 unit solo recoge *.test.ts d… | 5e8b531+ |
| 5 | 2026-12-20T11:50:29Z | P2 | RED | `npm run test:db -- tests/db/test-infra.test.ts` | exit 1 · 1 fallan, 1 pasan (vitest) | Infraestructura de pruebas, nivel DB TP-20 el proyecto db ejecuta sus ficheros en serie | 107e829+ |
| 6 | 2026-12-20T11:50:46Z | P2 | GREEN | `npm run test:db -- tests/db/test-infra.test.ts` | exit 0 · 0 fallan, 2 pasan (vitest) | Infraestructura de pruebas, nivel DB TP-20 el proyecto db ejecuta pruebas sin abrir conexión; Infraestructura de pruebas, nivel DB TP-20 el proyecto db ejecuta… | 4190edc+ |
