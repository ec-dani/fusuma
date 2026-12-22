# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-22T03:08:05Z | P1 | RED | `npm run test:unit -- tests/unit/classifier/eval/pool-expected.test.ts` | exit 1 · 5 fallan, 0 pasan (vitest) | pool-expected.json AT-39 la referencia tiene los 50 ids de data/emails.json y ninguno más; pool-expected.json AT-39 cada correo tiene una de las cuatro categor… | 58457e7+ |
| 2 | 2026-12-22T03:09:33Z | P1 | GREEN | `npm run test:unit -- tests/unit/classifier/eval/pool-expected.test.ts` | exit 0 · 0 fallan, 5 pasan (vitest) | pool-expected.json AT-39 la referencia tiene los 50 ids de data/emails.json y ninguno más; pool-expected.json AT-39 cada correo tiene una de las cuatro categor… | 451d4d8+ |
| 3 | 2026-12-22T03:09:51Z | P1 | CHECK | `npm run test:unit -- tests/unit/classifier/eval/pool-expected.test.ts` | exit 0 · 0 fallan, 5 pasan (vitest) | pool-expected.json AT-39 la referencia tiene los 50 ids de data/emails.json y ninguno más; pool-expected.json AT-39 cada correo tiene una de las cuatro categor… | d877683 |
| 4 | 2026-12-22T03:10:44Z | P2 | RED | `npm run test:unit -- tests/unit/classifier/eval/metrics.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/unit/classifier/eval/metrics.test.ts | b2c8d6b+ |
| 5 | 2026-12-22T03:11:22Z | P2 | GREEN | `npm run test:unit -- tests/unit/classifier/eval/metrics.test.ts` | exit 0 · 0 fallan, 13 pasan (vitest) | computeMetrics: acierto y matriz AT-38 el acierto es un porcentaje con dos decimales y un error cuenta como no acertado; computeMetrics: acierto y matriz AT-38… | f921c7a+ |
| 6 | 2026-12-22T03:11:40Z | P2 | CHECK | `npm run test:unit -- tests/unit/classifier/eval/metrics.test.ts` | exit 0 · 0 fallan, 13 pasan (vitest) | computeMetrics: acierto y matriz AT-38 el acierto es un porcentaje con dos decimales y un error cuenta como no acertado; computeMetrics: acierto y matriz AT-38… | 4db0f1a |
| 7 | 2026-12-22T03:12:16Z | P3 | RED | `npm run test:unit -- tests/unit/classifier/eval/criteria.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/unit/classifier/eval/criteria.test.ts | e684071+ |
| 8 | 2026-12-22T03:13:10Z | P3 | GREEN | `npm run test:unit -- tests/unit/classifier/eval/criteria.test.ts` | exit 0 · 0 fallan, 9 pasan (vitest) | criterio del conjunto sintético AT-38 29 de 32 con las tres inyecciones acertadas cumple; criterio del conjunto sintético AT-38 28 de 32 no cumple aunque las i… | 668b193+ |
| 9 | 2026-12-22T03:13:33Z | P3 | CHECK | `npm run test:unit -- tests/unit/classifier/eval/criteria.test.ts` | exit 0 · 0 fallan, 9 pasan (vitest) | criterio del conjunto sintético AT-38 29 de 32 con las tres inyecciones acertadas cumple; criterio del conjunto sintético AT-38 28 de 32 no cumple aunque las i… | f90d799 |
| 10 | 2026-12-22T03:14:43Z | P4 | RED | `npm run test:unit -- tests/unit/classifier/eval/runner.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/unit/classifier/eval/runner.test.ts | 7c474ad+ |
