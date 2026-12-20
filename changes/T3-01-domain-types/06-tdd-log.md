# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-20T12:45:46Z | P1 | RED | `npm run test:unit -- tests/unit/domain/enums.test.ts tests/unit/domain/categories.test.ts` | exit 1 · 0 fallan, 0 pasan, 2 ficheros con error (vitest) | tests/unit/domain/categories.test.ts, tests/unit/domain/enums.test.ts | e0488aa+ |
| 2 | 2026-12-20T12:46:05Z | P1 | GREEN | `npm run test:unit -- tests/unit/domain/enums.test.ts tests/unit/domain/categories.test.ts` | exit 0 · 0 fallan, 10 pasan (vitest) | Categorías del dominio (DOMAIN_MODEL §2) TP-11 los códigos son los cuatro de DOMAIN_MODEL §2, en orden; Categorías del dominio (DOMAIN_MODEL §2) TP-11 z.enum a… | 3f1272e+ |
| 3 | 2026-12-20T12:46:22Z | P1 | REFACTOR | `npm run test:unit -- tests/unit/domain/enums.test.ts tests/unit/domain/categories.test.ts` | exit 0 · 0 fallan, 10 pasan (vitest) · typecheck ok, lint ok | Categorías del dominio (DOMAIN_MODEL §2) TP-11 los códigos son los cuatro de DOMAIN_MODEL §2, en orden; Categorías del dominio (DOMAIN_MODEL §2) TP-11 z.enum a… | ca4cafc |
| 4 | 2026-12-20T12:48:53Z | P1 | CHECK | `npm run test:unit -- tests/unit/domain/enums.test.ts tests/unit/domain/categories.test.ts` | exit 0 · 0 fallan, 10 pasan (vitest) | Categorías del dominio (DOMAIN_MODEL §2) TP-11 los códigos son los cuatro de DOMAIN_MODEL §2, en orden; Categorías del dominio (DOMAIN_MODEL §2) TP-11 z.enum a… | ca4cafc+ |
| 5 | 2026-12-20T12:49:59Z | P2 | RED | `npm run test:unit -- tests/unit/domain/labels.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/unit/domain/labels.test.ts | ca4cafc+ |
| 6 | 2026-12-20T12:51:00Z | P2 | GREEN | `npm run test:unit -- tests/unit/domain/labels.test.ts` | exit 0 · 0 fallan, 8 pasan (vitest) | Etiquetas en español (DATA_MODEL §2, RNF-12) TP-11 roles; Etiquetas en español (DATA_MODEL §2, RNF-12) TP-11 orígenes del ticket; Etiquetas en español (DATA_MO… | f32459d+ |
| 7 | 2026-12-20T12:51:31Z | P2 | REFACTOR | `npm run test:unit -- tests/unit/domain/labels.test.ts` | exit 0 · 0 fallan, 8 pasan (vitest) · typecheck ok, lint ok | Etiquetas en español (DATA_MODEL §2, RNF-12) TP-11 roles; Etiquetas en español (DATA_MODEL §2, RNF-12) TP-11 orígenes del ticket; Etiquetas en español (DATA_MO… | b52c5c3 |
| 8 | 2026-12-20T12:53:26Z | P2 | CHECK | `npm run test:unit -- tests/unit/domain/labels.test.ts` | exit 0 · 0 fallan, 8 pasan (vitest) | Etiquetas en español (DATA_MODEL §2, RNF-12) TP-11 roles; Etiquetas en español (DATA_MODEL §2, RNF-12) TP-11 orígenes del ticket; Etiquetas en español (DATA_MO… | b52c5c3+ |
| 9 | 2026-12-20T12:54:01Z | P3 | RED | `npm run test:unit -- tests/unit/domain/board.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/unit/domain/board.test.ts | b52c5c3+ |
