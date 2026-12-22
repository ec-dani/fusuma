# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-22T03:08:05Z | P1 | RED | `npm run test:unit -- tests/unit/classifier/eval/pool-expected.test.ts` | exit 1 · 5 fallan, 0 pasan (vitest) | pool-expected.json AT-39 la referencia tiene los 50 ids de data/emails.json y ninguno más; pool-expected.json AT-39 cada correo tiene una de las cuatro categor… | 58457e7+ |
