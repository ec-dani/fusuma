# Plan · T4-10 · Script de evaluación `eval:classifier`

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza `state.md`. El progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Todo son pruebas unitarias (Vitest, proyecto `unit`) sin red, sin base de datos y sin el modelo real: las métricas y los criterios con datos construidos a mano, el runner con un clasificador que graba sus llamadas, y el comando con un clasificador inyectado y los ficheros de `tests/fixtures/`. Orden de dentro hacia fuera: la referencia del pool (P1), las métricas (P2), los criterios (P3), la ejecución (P4), el informe impreso (P5) y, al final, el comando que lo une (P6). Cada tarea tiene su RED con una prueba que falla porque el módulo o el fichero aún no existe. Los títulos de las pruebas empiezan por `AT-38` o `AT-39` (la parte de script). `npm run eval:classifier` con el modelo real no se ejecuta en ninguna tarea.

## 2. Tareas

### P1 · Referencia del pool `pool-expected.json`

- **Depende de:** ninguna
- **Ficheros:** `tests/fixtures/pool-expected.json`, `tests/unit/classifier/eval/pool-expected.test.ts`
- **Pruebas:** AT-39
- **Comando:** `npm run test:unit -- tests/unit/classifier/eval/pool-expected.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-1 en verde. RED: el fichero no existe. La prueba lee la tabla de la §3 de `analisis/06-revision-emails.md` (R, F, I, A) y `data/emails.json`.

### P2 · Métricas del informe

- **Depende de:** ninguna
- **Ficheros:** `src/server/classifier/eval/types.ts`, `src/server/classifier/eval/metrics.ts`, `tests/unit/classifier/eval/metrics.test.ts`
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
- **Hecho cuando:** CA-6, CA-9 y CA-10 en verde: una llamada por caso, de una en una y en orden, solo `subject` y `body`, avisos contados desde el destino de log y parada por `config_error`.

### P5 · Informe impreso sin contenido

- **Depende de:** P2, P3, P4
- **Ficheros:** `src/server/classifier/eval/report.ts`, `tests/unit/classifier/eval/report.test.ts`
- **Pruebas:** AT-38
- **Comando:** `npm run test:unit -- tests/unit/classifier/eval/report.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-11 en verde: el texto del informe contiene métricas, veredicto, interrupción y coste (o «no calculado»), y no contiene ningún asunto, cuerpo ni motivo.

### P6 · Comando `eval:classifier`

- **Depende de:** P1, P3, P4, P5
- **Ficheros:** `src/server/classifier/eval/datasets.ts`, `scripts/eval-classifier.ts`, `package.json`, `README.md`, `tests/unit/classifier/eval/cli.test.ts`, `tests/unit/classifier/eval/not-in-ci.test.ts`
- **Pruebas:** AT-38, AT-39
- **Comando:** `npm run test:unit -- tests/unit/classifier/eval/cli.test.ts tests/unit/classifier/eval/not-in-ci.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-12, CA-13 y CA-15 en verde. `datasets.ts` carga y valida con Zod los tres ficheros; el comando usa `parseClassifierConfig` y `createClassifier`; el README documenta cómo ejecutarlo (lo lanza Dani) sin resultados.

## 3. Orden y paralelismo

P1 → P2 → P3 → P4 → P5 → P6, en serie (una tarea en curso por cambio). P1 y P2 no dependen entre sí; P3 y P4 solo dependen de P2 y podrían ir en cualquier orden, pero comparten el directorio y se hacen seguidas.

## 4. Riesgos del plan

| Riesgo | Qué se hará |
| --- | --- |
| La tabla de `06-revision-emails.md` cambia de formato y la prueba de P1 no la reconoce | La prueba falla con un mensaje que nombra la fila; se ajusta el lector, no el fichero de referencia. |
| `eval-classifier.ts` importa algo con `server-only` y rompe fuera de Next | Solo `config/schema` y `classifier/`; una prueba importa el módulo con `tsx` fuera de Next (P6). |
| Una prueba termina llamando al modelo real | El clasificador siempre se inyecta; CA-15 y la revisión comprueban que ninguna prueba construye `createLiveClassifier` sin un `generate` simulado. |
| El README choca con otro carril | Se añade un párrafo propio al final de la sección de scripts; el conflicto se resuelve en el rebase. |

## 5. Definition of Done aplicable

§2 (lista común) y §3.3 (servicios y clasificador). Excepciones de §4: ninguna. Sin migraciones ni interfaz.

## 6. Revisión previa

Pendiente: lo rellena el resultado del `spec-reviewer`.
