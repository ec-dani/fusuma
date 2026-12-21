# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-21T16:04:23Z | P1 | RED | `npm run test:db -- tests/db/harness/harness.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/db/harness/harness.test.ts | 2392199+ |
| 2 | 2026-12-21T16:04:43Z | P1 | GREEN | `npm run test:db -- tests/db/harness/harness.test.ts` | exit 0 · 0 fallan, 1 pasan (vitest) | Arnés de pruebas DB (C-02) TP-20 el arnés recrea la base y expone el entorno local | 2392199+ |
| 3 | 2026-12-21T16:23:39Z | P1 | CHECK | `npm run test:db -- tests/db/harness/harness.test.ts` | exit 0 · 0 fallan, 1 pasan (vitest) | Arnés de pruebas DB (C-02) TP-20 el arnés recrea la base y expone el entorno local | 53dee4b+ |
| 4 | 2026-12-21T16:32:05Z | P2 | RED | `npx vitest run --project db --project unit tests/db/seed.test.ts tests/unit/seed/seed-script.test.ts` | exit 1 · 1 fallan, 0 pasan, 1 ficheros con error (vitest) | Script de seed AT-41 el script carga sin server-only ni next y exige sus variables | 70a9b8c+ |
| 5 | 2026-12-21T16:39:14Z | P2 | GREEN | `npx vitest run --project db --project unit tests/db/seed.test.ts tests/unit/seed/seed-script.test.ts` | exit 0 · 0 fallan, 4 pasan (vitest) | Script de seed AT-41 el script carga sin server-only ni next y exige sus variables; Seed de usuarios demo y categorías AT-41 tras el seed hay 5 usuarios, 5 per… | 70a9b8c+ |
| 6 | 2026-12-21T16:44:02Z | P2 | CHECK | `npx vitest run --project db --project unit tests/db/seed.test.ts tests/unit/seed/seed-script.test.ts` | exit 0 · 0 fallan, 4 pasan (vitest) | Script de seed AT-41 el script carga sin server-only ni next y exige sus variables; Seed de usuarios demo y categorías AT-41 tras el seed hay 5 usuarios, 5 per… | 70a9b8c+ |
| 7 | 2026-12-21T16:50:10Z | P3 | RED | `npm run test:db -- tests/db/harness/harness.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/db/harness/harness.test.ts | 44c94ba+ |
| 8 | 2026-12-21T16:56:03Z | P3 | GREEN | `npm run test:db -- tests/db/harness/harness.test.ts` | exit 0 · 0 fallan, 3 pasan (vitest) | Arnés de pruebas DB (C-02) TP-20 el arnés recrea la base y expone el entorno local; Arnés de pruebas DB (C-02) TP-20 tras el arranque están los cinco usuarios … | 44c94ba+ |
| 9 | 2026-12-21T16:59:41Z | P3 | CHECK | `npm run test:db -- tests/db/harness/harness.test.ts` | exit 0 · 0 fallan, 3 pasan (vitest) | Arnés de pruebas DB (C-02) TP-20 el arnés recrea la base y expone el entorno local; Arnés de pruebas DB (C-02) TP-20 tras el arranque están los cinco usuarios … | 44c94ba+ |
