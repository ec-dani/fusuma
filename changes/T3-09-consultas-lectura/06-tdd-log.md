# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-22T10:42:30Z | P1 | RED | `npm run test:unit -- tests/unit/tickets/read` | exit 1 · 0 fallan, 0 pasan, 3 ficheros con error (vitest) | tests/unit/tickets/read/errors.test.ts, tests/unit/tickets/read/mappers.test.ts, tests/unit/tickets/read/purity.test.ts | 91a9b2e+ |
| 2 | 2026-12-22T10:43:42Z | P1 | GREEN | `npm run test:unit -- tests/unit/tickets/read` | exit 0 · 0 fallan, 14 pasan (vitest) | ReadError y unwrap AT-24 un error de la base se traduce a un error genérico sin copiar su mensaje; ReadError y unwrap AT-24 sin error devuelve los datos; ReadE… | 0588e15+ |
| 3 | 2026-12-22T10:46:46Z | P1 | CHECK | `npm run test:unit -- tests/unit/tickets/read` | exit 0 · 0 fallan, 14 pasan (vitest) | ReadError y unwrap AT-24 un error de la base se traduce a un error genérico sin copiar su mensaje; ReadError y unwrap AT-24 sin error devuelve los datos; ReadE… | 869a535 |
| 4 | 2026-12-22T10:47:51Z | P2 | RED | `npm run test:unit -- tests/unit/tickets/read/filters.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/unit/tickets/read/filters.test.ts | 6b89b6d+ |
| 5 | 2026-12-22T10:49:07Z | P2 | GREEN | `npm run test:unit -- tests/unit/tickets/read/filters.test.ts` | exit 0 · 0 fallan, 17 pasan (vitest) | parseFilters AT-24 acepta los filtros válidos, solos y combinados; parseFilters AT-24 un estado desconocido da invalid_input; parseFilters AT-24 una categoría … | c1b3083+ |
| 6 | 2026-12-22T10:49:44Z | P2 | CHECK | `npm run test:unit -- tests/unit/tickets/read/filters.test.ts` | exit 0 · 0 fallan, 17 pasan (vitest) | parseFilters AT-24 acepta los filtros válidos, solos y combinados; parseFilters AT-24 un estado desconocido da invalid_input; parseFilters AT-24 una categoría … | e7b6b13 |
| 7 | 2026-12-22T10:51:47Z | P3 | RED | `npm run test:unit -- tests/unit/tickets/read/board.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/unit/tickets/read/board.test.ts | 5fd4e50+ |
| 8 | 2026-12-22T10:53:34Z | P3 | GREEN | `npm run test:unit -- tests/unit/tickets/read/board.test.ts` | exit 0 · 0 fallan, 5 pasan (vitest) | getBoard AT-19 devuelve las cuatro columnas en el orden de BOARD_COLUMNS aunque falten estados; getBoard AT-19 conserva dentro de cada columna el orden recibid… | 9a32c59+ |
| 9 | 2026-12-22T11:15:21Z | P3 | CHECK | `npm run test:unit -- tests/unit/tickets/read/board.test.ts` | exit 0 · 0 fallan, 5 pasan (vitest) | getBoard AT-19 devuelve las cuatro columnas en el orden de BOARD_COLUMNS aunque falten estados; getBoard AT-19 conserva dentro de cada columna el orden recibid… | ace7b35 |
| 10 | 2026-12-22T11:16:23Z | P4 | RED | `npm run test:unit -- tests/unit/tickets/read/list.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/unit/tickets/read/list.test.ts | c406285+ |
| 11 | 2026-12-22T11:17:44Z | P4 | GREEN | `npm run test:unit -- tests/unit/tickets/read/list.test.ts` | exit 0 · 0 fallan, 13 pasan (vitest) | listTickets: validación antes de consultar AT-24 un estado desconocido da invalid_input y no llama al cliente; listTickets: validación antes de consultar AT-24… | c10a0f9+ |
