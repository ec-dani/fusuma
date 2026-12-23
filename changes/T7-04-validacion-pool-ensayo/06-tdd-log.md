# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-23T08:37:34Z | P1 | RED | `npm run test:unit -- tests/unit/scripts/compare-pool.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/unit/scripts/compare-pool.test.ts | 39de67e+ |
| 2 | 2026-12-23T08:38:07Z | P1 | GREEN | `npm run test:unit -- tests/unit/scripts/compare-pool.test.ts` | exit 0 · 0 fallan, 15 pasan (vitest) | script compare:pool: criterio del pool AT-39 50 de 50 con MAIL-017 en acceso y Nuevo sale con 0 y CUMPLE; script compare:pool: criterio del pool AT-39 45 de 50… | e625837+ |
| 3 | 2026-12-23T08:38:17Z | P1 | REFACTOR | `npm run test:unit -- tests/unit/scripts/compare-pool.test.ts` | exit 0 · 0 fallan, 15 pasan (vitest) · typecheck ok, lint ok | script compare:pool: criterio del pool AT-39 50 de 50 con MAIL-017 en acceso y Nuevo sale con 0 y CUMPLE; script compare:pool: criterio del pool AT-39 45 de 50… | e625837+ |
| 4 | 2026-12-23T08:39:13Z | P1 | CHECK | `npm run test:unit -- tests/unit/scripts/compare-pool.test.ts` | exit 0 · 0 fallan, 15 pasan (vitest) | script compare:pool: criterio del pool AT-39 50 de 50 con MAIL-017 en acceso y Nuevo sale con 0 y CUMPLE; script compare:pool: criterio del pool AT-39 45 de 50… | ff1e0aa |
| 5 | 2026-12-23T09:59:59Z | P2 | CHECK | `npm run compare:pool` | exit 0 | — | b0bb4e9+ |
| 6 | 2026-12-23T10:26:03Z | P3 | RED | `npm run test:unit -- tests/unit/scripts/compare-pool.test.ts` | exit 1 · 1 fallan, 14 pasan (vitest) | script compare:pool: criterio del pool AT-39 la matriz coloca cada confusión en su fila esperada y su columna obtenida | 9134d42+ |
| 7 | 2026-12-23T10:26:47Z | P3 | GREEN | `npm run test:unit -- tests/unit/scripts/compare-pool.test.ts` | exit 0 · 0 fallan, 15 pasan (vitest) | script compare:pool: criterio del pool AT-39 50 de 50 con MAIL-017 en acceso y Nuevo sale con 0 y CUMPLE; script compare:pool: criterio del pool AT-39 45 de 50… | 9134d42+ |
| 8 | 2026-12-23T10:27:36Z | P3 | REFACTOR | `npm run test:unit -- tests/unit/scripts/compare-pool.test.ts` | exit 0 · 0 fallan, 15 pasan (vitest) · typecheck ok, lint ok | script compare:pool: criterio del pool AT-39 50 de 50 con MAIL-017 en acceso y Nuevo sale con 0 y CUMPLE; script compare:pool: criterio del pool AT-39 45 de 50… | 9134d42+ |
| 9 | 2026-12-23T10:30:03Z | P3 | CHECK | `npm run test:unit -- tests/unit/scripts/compare-pool.test.ts` | exit 0 · 0 fallan, 15 pasan (vitest) | script compare:pool: criterio del pool AT-39 50 de 50 con MAIL-017 en acceso y Nuevo sale con 0 y CUMPLE; script compare:pool: criterio del pool AT-39 45 de 50… | 2fce52b |
