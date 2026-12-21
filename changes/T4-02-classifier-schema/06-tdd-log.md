# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-21T09:01:38Z | P1 | RED | `npm run test:unit -- tests/unit/classifier/schema-shape.test.ts tests/unit/classifier/schema-purity.test.ts` | exit 1 · 1 fallan, 0 pasan, 1 ficheros con error (vitest) | Pureza del esquema del clasificador (ARCHITECTURE §4) AT-08 solo importa zod y las categorías del dominio | 0e1b682+ |
| 2 | 2026-12-21T09:01:48Z | P1 | GREEN | `npm run test:unit -- tests/unit/classifier/schema-shape.test.ts tests/unit/classifier/schema-purity.test.ts` | exit 0 · 0 fallan, 3 pasan (vitest) | Pureza del esquema del clasificador (ARCHITECTURE §4) AT-08 solo importa zod y las categorías del dominio; Esquema de salida del clasificador: forma (AI_SPECIF… | ce175d9+ |
| 3 | 2026-12-21T09:02:35Z | P1 | CHECK | `npm run test:unit -- tests/unit/classifier/schema-shape.test.ts tests/unit/classifier/schema-purity.test.ts` | exit 0 · 0 fallan, 3 pasan (vitest) | Pureza del esquema del clasificador (ARCHITECTURE §4) AT-08 solo importa zod y las categorías del dominio; Esquema de salida del clasificador: forma (AI_SPECIF… | 0de5f49+ |
| 4 | 2026-12-21T09:02:43Z | P2 | RED | `npm run test:unit -- tests/unit/classifier/schema-confidence.test.ts` | exit 1 · 1 fallan, 2 pasan (vitest) | Esquema de salida del clasificador: confianza (RF-30) AT-07 redondea la confianza a 3 decimales | 840c6c7+ |
| 5 | 2026-12-21T09:02:55Z | P2 | GREEN | `npm run test:unit -- tests/unit/classifier/schema-confidence.test.ts` | exit 0 · 0 fallan, 3 pasan (vitest) | Esquema de salida del clasificador: confianza (RF-30) AT-07 redondea la confianza a 3 decimales; Esquema de salida del clasificador: confianza (RF-30) AT-08 ac… | 40e5f28+ |
| 6 | 2026-12-21T09:03:40Z | P2 | CHECK | `npm run test:unit -- tests/unit/classifier/schema-confidence.test.ts` | exit 0 · 0 fallan, 3 pasan (vitest) | Esquema de salida del clasificador: confianza (RF-30) AT-07 redondea la confianza a 3 decimales; Esquema de salida del clasificador: confianza (RF-30) AT-08 ac… | 1785300+ |
