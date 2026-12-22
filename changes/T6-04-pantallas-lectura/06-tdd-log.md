# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-22T14:53:20Z | P1 | RED | `npm run test:unit -- tests/unit/app/admin/parse-filters.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/unit/app/admin/parse-filters.test.ts | c2d7de3+ |
| 2 | 2026-12-22T14:53:51Z | P1 | GREEN | `npm run test:unit -- tests/unit/app/admin/parse-filters.test.ts` | exit 0 · 0 fallan, 10 pasan (vitest) | parseAdminFilters AT-24 parseAdminFilters: los valores válidos dan el TicketFilters equivalente; parseAdminFilters AT-24 parseAdminFilters: sin parámetros devu… | 30dc39d+ |
| 3 | 2026-12-22T14:55:19Z | P1 | CHECK | `npm run test:unit -- tests/unit/app/admin/parse-filters.test.ts` | exit 0 · 0 fallan, 10 pasan (vitest) | parseAdminFilters AT-24 parseAdminFilters: los valores válidos dan el TicketFilters equivalente; parseAdminFilters AT-24 parseAdminFilters: sin parámetros devu… | 393a0ac |
| 4 | 2026-12-22T14:56:12Z | P5 | RED | `npm run test:unit -- tests/unit/components/admin/filter-form.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/unit/components/admin/filter-form.test.ts | 3d13f5a+ |
| 5 | 2026-12-22T14:57:22Z | P5 | GREEN | `npm run test:unit -- tests/unit/components/admin/filter-form.test.ts` | exit 0 · 0 fallan, 5 pasan (vitest) | FilterForm AT-24 es un form GET a /admin con selectores y casillas con su label; FilterForm AT-24 cada selector ofrece «Todos» y las opciones de getFilterOptio… | 920720a+ |
| 6 | 2026-12-22T14:58:13Z | P5 | CHECK | `npm run test:unit -- tests/unit/components/admin/filter-form.test.ts` | exit 0 · 0 fallan, 5 pasan (vitest) | FilterForm AT-24 es un form GET a /admin con selectores y casillas con su label; FilterForm AT-24 cada selector ofrece «Todos» y las opciones de getFilterOptio… | 912fafb |
| 7 | 2026-12-22T14:59:09Z | P6 | RED | `npm run test:unit -- tests/unit/components/admin/summary-table.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/unit/components/admin/summary-table.test.ts | 410c72c+ |
| 8 | 2026-12-22T14:59:38Z | P6 | GREEN | `npm run test:unit -- tests/unit/components/admin/summary-table.test.ts` | exit 0 · 0 fallan, 4 pasan (vitest) | SummaryTable AT-25 la tabla tiene caption y cabeceras de columna y de fila; SummaryTable AT-25 hay una fila por responsable, con ceros y el nombre escapado; Su… | 3160ad7+ |
| 9 | 2026-12-22T15:00:38Z | P6 | CHECK | `npm run test:unit -- tests/unit/components/admin/summary-table.test.ts` | exit 0 · 0 fallan, 4 pasan (vitest) | SummaryTable AT-25 la tabla tiene caption y cabeceras de columna y de fila; SummaryTable AT-25 hay una fila por responsable, con ceros y el nombre escapado; Su… | ab70472 |
| 10 | 2026-12-22T17:37:35Z | P4 | RED | `npm run test:unit -- tests/unit/components/admin/ticket-table.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/unit/components/admin/ticket-table.test.ts | daa7043+ |
