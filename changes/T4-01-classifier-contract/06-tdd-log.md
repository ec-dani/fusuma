# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-20T23:33:40Z | P1 | RED | `npm run test:unit -- tests/unit/classifier/contract-input.test.ts tests/unit/classifier/contract-purity.test.ts` | exit 1 · 1 fallan, 0 pasan, 1 ficheros con error (vitest) | Pureza del contrato del clasificador (ARCHITECTURE §4, C-06) TP-22 no importa AI SDK, Next, server-only ni módulos de Node | 42fbcc1+ |
| 2 | 2026-12-20T23:33:57Z | P1 | GREEN | `npm run test:unit -- tests/unit/classifier/contract-input.test.ts tests/unit/classifier/contract-purity.test.ts` | exit 0 · 0 fallan, 3 pasan (vitest) | Contrato del clasificador: entrada (C-06, RF-07) TP-22 copia solo asunto y cuerpo de un ticket con más campos; Contrato del clasificador: entrada (C-06, RF-07)… | 147b320+ |
| 3 | 2026-12-20T23:34:18Z | P1 | REFACTOR | `npm run test:unit -- tests/unit/classifier/contract-input.test.ts tests/unit/classifier/contract-purity.test.ts` | exit 0 · 0 fallan, 3 pasan (vitest) · typecheck ok, lint ok | Contrato del clasificador: entrada (C-06, RF-07) TP-22 copia solo asunto y cuerpo de un ticket con más campos; Contrato del clasificador: entrada (C-06, RF-07)… | 1ac1083+ |
| 4 | 2026-12-20T23:35:45Z | P1 | CHECK | `npm run test:unit -- tests/unit/classifier/contract-input.test.ts tests/unit/classifier/contract-purity.test.ts` | exit 0 · 0 fallan, 3 pasan (vitest) | Contrato del clasificador: entrada (C-06, RF-07) TP-22 copia solo asunto y cuerpo de un ticket con más campos; Contrato del clasificador: entrada (C-06, RF-07)… | 1ac1083+ |
