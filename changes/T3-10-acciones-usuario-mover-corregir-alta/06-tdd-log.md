# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-22T10:55:46Z | P1 | RED | `npm run test:unit -- tests/unit/domain/action-result.test.ts` | exit 1 · 0 fallan, 0 pasan, 1 ficheros con error (vitest) | tests/unit/domain/action-result.test.ts | cca0f60+ |
| 2 | 2026-12-22T10:56:10Z | P1 | GREEN | `npm run test:unit -- tests/unit/domain/action-result.test.ts` | exit 0 · 0 fallan, 3 pasan (vitest) | ActionResult AT-33 un error con código del catálogo da ese código y su mensaje; ActionResult AT-33 un código desconocido o un mensaje crudo da error internal_e… | cca0f60+ |
| 3 | 2026-12-22T10:56:22Z | P1 | CHECK | `npm run test:unit -- tests/unit/domain/action-result.test.ts` | exit 0 · 0 fallan, 3 pasan (vitest) | ActionResult AT-33 un error con código del catálogo da ese código y su mensaje; ActionResult AT-33 un código desconocido o un mensaje crudo da error internal_e… | cca0f60+ |
