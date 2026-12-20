# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-20T12:45:46Z | P1 | RED | `npm run test:unit -- tests/unit/domain/enums.test.ts tests/unit/domain/categories.test.ts` | exit 1 · 0 fallan, 0 pasan, 2 ficheros con error (vitest) | tests/unit/domain/categories.test.ts, tests/unit/domain/enums.test.ts | e0488aa+ |
| 2 | 2026-12-20T12:46:05Z | P1 | GREEN | `npm run test:unit -- tests/unit/domain/enums.test.ts tests/unit/domain/categories.test.ts` | exit 0 · 0 fallan, 10 pasan (vitest) | Categorías del dominio (DOMAIN_MODEL §2) TP-11 los códigos son los cuatro de DOMAIN_MODEL §2, en orden; Categorías del dominio (DOMAIN_MODEL §2) TP-11 z.enum a… | 3f1272e+ |
