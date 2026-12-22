# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-22T19:19:09Z | P1 | RED | `npm run test:unit -- tests/unit/domain/format.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/unit/domain/format.test.ts | b221639+ |
| 2 | 2026-12-22T19:19:32Z | P1 | GREEN | `npm run test:unit -- tests/unit/domain/format.test.ts` | exit 0 · 0 fallan, 3 pasan (vitest) | formatConfidence AT-22 formatConfidence muestra dos decimales con coma; formatConfidence AT-22 formatConfidence redondea 0,823 a 0,82 y 0,695 a 0,70 (límite de… | b221639+ |
| 3 | 2026-12-22T19:24:30Z | P1 | CHECK | `npm run test:unit -- tests/unit/domain/format.test.ts` | exit 0 · 0 fallan, 3 pasan (vitest) | formatConfidence AT-22 formatConfidence muestra dos decimales con coma; formatConfidence AT-22 formatConfidence redondea 0,823 a 0,82 y 0,695 a 0,70 (límite de… | b221639+ |
