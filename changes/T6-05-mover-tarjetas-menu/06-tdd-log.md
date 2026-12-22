# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-22T20:03:45Z | P1 | RED | `npm run test:unit -- tests/unit/components/board/board-moves.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/unit/components/board/board-moves.test.ts | 5d57de2+ |
| 2 | 2026-12-22T20:05:33Z | P1 | GREEN | `npm run test:unit -- tests/unit/components/board/board-moves.test.ts` | exit 0 · 0 fallan, 8 pasan (vitest) | applyMove AT-20 mover una tarjeta la pasa a la columna destino con los recuentos nuevos y en el orden del tablero; applyMove AT-20 con la misma fecha de recepc… | 5d57de2+ |
| 3 | 2026-12-22T20:05:59Z | P1 | CHECK | `npm run test:unit -- tests/unit/components/board/board-moves.test.ts` | exit 0 · 0 fallan, 8 pasan (vitest) | applyMove AT-20 mover una tarjeta la pasa a la columna destino con los recuentos nuevos y en el orden del tablero; applyMove AT-20 con la misma fecha de recepc… | 5d57de2+ |
| 4 | 2026-12-22T20:12:01Z | P2 | RED | `npm run test:unit -- tests/unit/components/board/move-menu.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/unit/components/board/move-menu.test.ts | 01a8510+ |
| 5 | 2026-12-22T20:20:07Z | P2 | GREEN | `npm run test:unit -- tests/unit/components/board/move-menu.test.ts` | exit 0 · 0 fallan, 4 pasan (vitest) | MoveMenuView AT-21 el menú ofrece los otros tres estados con su etiqueta y nunca el actual; MoveMenuView AT-21 desde Resuelto se puede mover a cualquier otro e… | 01a8510+ |
| 6 | 2026-12-22T20:21:53Z | P2 | CHECK | `npm run test:unit -- tests/unit/components/board/move-menu.test.ts` | exit 0 · 0 fallan, 4 pasan (vitest) | MoveMenuView AT-21 el menú ofrece los otros tres estados con su etiqueta y nunca el actual; MoveMenuView AT-21 desde Resuelto se puede mover a cualquier otro e… | 01a8510+ |
| 7 | 2026-12-22T21:15:22Z | P3 | RED | `npm run test:unit -- tests/unit/components/board` | exit 1 · 1 fallan, 19 pasan, 1 ficheros con error (vitest) | BoardView con acciones de tarjeta AT-19 el HTML del servidor sigue llevando el contenido de las tarjetas y la ranura de acciones va dentro de cada tarjeta | 853e1f3 |
| 8 | 2026-12-22T21:16:20Z | P3 | GREEN | `npm run test:unit -- tests/unit/components/board` | exit 0 · 0 fallan, 21 pasan (vitest) | applyMove AT-20 mover una tarjeta la pasa a la columna destino con los recuentos nuevos y en el orden del tablero; applyMove AT-20 con la misma fecha de recepc… | 853e1f3+ |
| 9 | 2026-12-22T21:16:38Z | P3 | CHECK | `npm run test:unit -- tests/unit/components/board` | exit 0 · 0 fallan, 21 pasan (vitest) | applyMove AT-20 mover una tarjeta la pasa a la columna destino con los recuentos nuevos y en el orden del tablero; applyMove AT-20 con la misma fecha de recepc… | 853e1f3+ |
| 10 | 2026-12-22T22:12:48Z | P4 | RED | `npm run test:e2e:db -- tests/e2e-db/move-card.spec.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (playwright) | (error global de Playwright) | 23cd675+ |
