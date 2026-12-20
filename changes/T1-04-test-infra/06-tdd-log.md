# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-20T11:48:47Z | P1 | RED | `npm run test:unit -- tests/unit/test-infra.test.ts tests/unit/vitest-config.test.ts` | exit 1 · 3 fallan, 2 pasan (vitest) | Configuración de Vitest, proyecto unit TP-20 unit excluye los worktrees de .worktrees/; Configuración de Vitest, proyecto unit TP-20 unit rechaza .only y no re… | 3f1b3c2+ |
