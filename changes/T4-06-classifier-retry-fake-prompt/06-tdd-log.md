# Registro TDD

> Solo lo escribe el CLI (`tdd red|green|refactor`, `task done`). Nadie edita las filas anteriores.

| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-21T16:01:55Z | P1 | RED | `npm run test:unit -- tests/unit/classifier/retry-schedule.test.ts tests/unit/classifier/retry-purity.test.ts` | exit 1 · 1 fallan, 0 pasan, 1 ficheros con error (vitest) | Pureza de los reintentos (ARCHITECTURE §4) AT-09 solo importa el contrato | d018303+ |
| 2 | 2026-12-21T16:02:32Z | P1 | GREEN | `npm run test:unit -- tests/unit/classifier/retry-schedule.test.ts tests/unit/classifier/retry-purity.test.ts` | exit 0 · 0 fallan, 10 pasan (vitest) | Pureza de los reintentos (ARCHITECTURE §4) AT-09 no importa nada fuera de la carpeta del clasificador; Política de reintentos: llamadas y esperas AT-09 un acie… | 9f81015+ |
| 3 | 2026-12-21T16:02:45Z | P1 | REFACTOR | `npm run test:unit -- tests/unit/classifier/retry-schedule.test.ts tests/unit/classifier/retry-purity.test.ts` | exit 0 · 0 fallan, 10 pasan (vitest) · typecheck ok, lint ok | Pureza de los reintentos (ARCHITECTURE §4) AT-09 no importa nada fuera de la carpeta del clasificador; Política de reintentos: llamadas y esperas AT-09 un acie… | 9f81015+ |
| 4 | 2026-12-21T16:03:41Z | P1 | CHECK | `npm run test:unit -- tests/unit/classifier/retry-schedule.test.ts tests/unit/classifier/retry-purity.test.ts` | exit 0 · 0 fallan, 10 pasan (vitest) | Pureza de los reintentos (ARCHITECTURE §4) AT-09 no importa nada fuera de la carpeta del clasificador; Política de reintentos: llamadas y esperas AT-09 un acie… | 9f81015+ |
