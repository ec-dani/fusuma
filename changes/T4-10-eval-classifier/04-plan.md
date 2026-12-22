# Plan · T4-10 · Script de evaluación `eval:classifier`

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza `state.md`. El progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Todo son pruebas unitarias (Vitest, proyecto `unit`) sin red, sin base de datos y sin el modelo real: las métricas y los criterios con datos construidos a mano, el runner con un clasificador que graba sus llamadas, y el comando con un clasificador inyectado y los ficheros de `tests/fixtures/`. Orden de dentro hacia fuera: la referencia del pool (P1), las métricas (P2), los criterios (P3), la ejecución (P4), el informe impreso (P5), la carga de los conjuntos (P6) y, al final, el comando que lo une (P7). Cada tarea tiene su RED con una prueba que falla porque el módulo o el fichero aún no existe. Los títulos de las pruebas empiezan por `AT-38` o `AT-39` (la parte de script). `npm run eval:classifier` con el modelo real no se ejecuta en ninguna tarea.

## 2. Tareas

### P1 · Referencia del pool `pool-expected.json`

- **Depende de:** —
- **Ficheros:** `tests/fixtures/pool-expected.json`, `tests/unit/classifier/eval/pool-table.ts`, `tests/unit/classifier/eval/pool-expected.test.ts`
- **Pruebas:** AT-39
- **Comando:** `npm run test:unit -- tests/unit/classifier/eval/pool-expected.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-1 en verde. RED: el fichero no existe. El lector de la tabla de la §3 de `analisis/06-revision-emails.md` (R, F, I, A → códigos) vive en `tests/unit/classifier/eval/pool-table.ts`, y el fichero se genera con él, no a mano.

### P2 · Métricas del informe

- **Depende de:** —
- **Ficheros:** `src/server/classifier/eval/types.ts`, `src/server/classifier/eval/metrics.ts`, `tests/unit/classifier/eval/helpers.ts`, `tests/unit/classifier/eval/metrics.test.ts`
- **Pruebas:** AT-38
- **Comando:** `npm run test:unit -- tests/unit/classifier/eval/metrics.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-2, CA-3, CA-4, CA-5 y CA-14 en verde: acierto, matriz con columna `error`, lista de fallos, señalados, salidas inválidas, reintentos, percentiles por rango más cercano, tokens y coste.

### P3 · Criterios de AI_SPECIFICATION §9

- **Depende de:** P2
- **Ficheros:** `src/server/classifier/eval/criteria.ts`, `tests/unit/classifier/eval/criteria.test.ts`
- **Pruebas:** AT-38, AT-39
- **Comando:** `npm run test:unit -- tests/unit/classifier/eval/criteria.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-7 y CA-8 en verde, incluidos los casos límite (29/32, 28/32, 45/50, 44/50, inyección o `MAIL-017` fallados con el resto acertado).

### P4 · Ejecución de la evaluación

- **Depende de:** P2
- **Ficheros:** `src/server/classifier/eval/runner.ts`, `tests/unit/classifier/eval/runner.test.ts`
- **Pruebas:** AT-38
- **Comando:** `npm run test:unit -- tests/unit/classifier/eval/runner.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-6, CA-9 y CA-10 en verde: una llamada por caso, de una en una y en orden, solo `subject` y `body`, avisos contados desde el destino de log (con `createClassifier` y `deps.generate` simulado que devuelve avisos, `deps.sink`) y parada por `config_error`; el contexto de cada llamada es `{ ticketId: <id del caso> }`.

### P5 · Informe impreso sin contenido

- **Depende de:** P2, P3, P4
- **Ficheros:** `src/server/classifier/eval/report.ts`, `tests/unit/classifier/eval/report.test.ts`
- **Pruebas:** AT-38
- **Comando:** `npm run test:unit -- tests/unit/classifier/eval/report.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-11 en verde: el texto del informe contiene métricas, veredicto, interrupción y coste (o «no calculado»), y no contiene ningún asunto, cuerpo ni motivo.

### P6 · Carga y validación de los conjuntos

- **Depende de:** P1
- **Ficheros:** `src/server/classifier/eval/datasets.ts`, `tests/unit/classifier/eval/datasets.test.ts`
- **Pruebas:** AT-38, AT-39
- **Comando:** `npm run test:unit -- tests/unit/classifier/eval/datasets.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-13 en la parte de carga: se cargan `classifier-cases.json` (32 casos, con `kind` y categoría), `data/emails.json` y `pool-expected.json` con Zod, y un fichero malformado da un error que nombra el fichero y el id, sin copiar el texto.

### P7 · Comando `eval:classifier`

- **Depende de:** P1, P3, P4, P5, P6
- **Ficheros:** `scripts/eval-classifier.ts`, `package.json`, `README.md`, `tests/unit/classifier/eval/cli.test.ts`, `tests/unit/classifier/eval/not-in-ci.test.ts`
- **Pruebas:** AT-38, AT-39
- **Comando:** `npm run test:unit -- tests/unit/classifier/eval/cli.test.ts tests/unit/classifier/eval/not-in-ci.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-12, CA-13 y CA-15 en verde. El comando usa `parseClassifierConfig` y `createClassifier`; una prueba lo ejecuta con `tsx` y un `--set` inválido y comprueba salida 2 sin error de `server-only`; el README documenta cómo ejecutarlo (lo lanza Dani) sin resultados.

### P8 · Hallazgos de la revisión (M1 y M2)

- **Depende de:** P5, P7
- **Ficheros:** `scripts/eval-classifier.ts`, `src/server/classifier/eval/report.ts`, `tests/unit/classifier/eval/report.test.ts`, `tests/unit/classifier/eval/cli.test.ts`
- **Pruebas:** AT-38
- **Comando:** `npm run test:unit -- tests/unit/classifier/eval/report.test.ts tests/unit/classifier/eval/cli.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** un error inesperado sale por stderr solo con su nombre y no con su mensaje (SEC-13, M1 del code-reviewer y S3 del security-reviewer); la línea de coste avisa de que es parcial cuando hay llamadas sin tokens informados (M2).

## 3. Orden y paralelismo

P1 → P2 → P3 → P4 → P5 → P6 → P7 → P8, en serie (una tarea en curso por cambio). P1 y P2 no dependen entre sí; P3 y P4 solo dependen de P2 y podrían ir en cualquier orden, pero comparten el directorio y se hacen seguidas.

## 4. Riesgos del plan

| Riesgo | Qué se hará |
| --- | --- |
| La tabla de `06-revision-emails.md` cambia de formato y la prueba de P1 no la reconoce | La prueba falla con un mensaje que nombra la fila; se ajusta el lector, no el fichero de referencia. |
| `eval-classifier.ts` importa algo con `server-only` y rompe fuera de Next | Solo `config/schema` y `classifier/`; una prueba ejecuta el comando con `tsx` fuera de Next (P7). |
| Una prueba termina llamando al modelo real | El clasificador siempre se inyecta; CA-15 y la revisión comprueban que ninguna prueba construye `createLiveClassifier` sin un `generate` simulado. |
| El README choca con otro carril | Se añade un párrafo propio al final de la sección de scripts; el conflicto se resuelve en el rebase. |

## 5. Definition of Done aplicable

§2 (lista común) y §3.3 (servicios y clasificador). Excepciones de §4: ninguna. Sin migraciones ni interfaz.

## 6. Revisión previa

`spec-reviewer`: cambios necesarios, todos aplicados.

- R1 (`Depende de: —`), R2 (el umbral por defecto es 0,7, no 0,8), R3 (una sola fila de `pool-expected.json` en TEST_PLAN §7) y R4 (señalados = 100 · señalados / éxitos, estrictamente menor que el umbral): corregidos.
- O1 (acierto en porcentaje, criterio sin redondear), O2 (percentil con enteros y casos n = 1 y n = 7), O3 (P6 partida en carga de datos y comando), O4 (prueba del comando con `tsx`), O5 (`--env-file-if-exists` en CA-15 y reenvío a stderr en CA-6), O6 (cómo se prueba el aviso y contexto `{ ticketId }`), O7 (`security_review: required`), O8 (la referencia del pool se genera con el lector de la tabla) y O9 (campo `kind`): aplicadas.
- Preguntas para Dani: el coste opcional por precios (DA-1) y que `config_error` interrumpa la ejecución (DA-2) ya son decisiones abiertas de `03-spec.md`.
