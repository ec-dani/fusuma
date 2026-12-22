# Plan · CHG-011 · CI: la concurrencia del workflow harness distingue push y pull request

> Fase 4. Especificación: [03-spec.md](03-spec.md).

## 1. Estrategia

Cambio de una línea en `harness.yml` guiado por una prueba. P1 escribe la prueba de nivel U (HT-31) y la ve fallar contra el workflow actual; P2 cambia el grupo de concurrencia y la deja en verde. HV-07 (REV-03) es manual y se hace en completion con el PR.

## 2. Tareas

### P1 · Prueba HT-31 de la concurrencia
- **Depende de:** ninguna
- **Ficheros:** `scripts/harness/test/ci-quality.test.ts`
- **Pruebas:** TP-19, HT-31
- **Comando:** `node --test --test-name-pattern="HT-31" scripts/harness/test/ci-quality.test.ts`
- **TDD:** obligatorio
- **Ciclo:** RED solo en la prueba de CA-1 (el fichero real sin el grupo con evento); las de CA-2 (texto de ejemplo), CA-3 (conservación) y CA-4 (HARNESS_SPEC ya lo describe desde la especificación) son de salvaguarda y pasan desde el principio, así que `tdd red` se registra sobre la de CA-1. RED: la prueba `TP-19 HT-31 …` lee `.github/workflows/harness.yml` y falla porque el grupo es solo por rama; añade además las pruebas con textos de ejemplo (grupo solo por rama, sin `cancel-in-progress`) y la de conservación de jobs y de los grupos de `quality.yml` y `db.yml`
- **DoD:** §2 y §3 (harness)
- **Hecho cuando:** existe `checkHarnessConcurrency(texto)` exportada en la prueba, las pruebas de texto de ejemplo pasan y la del fichero real falla por la razón correcta (grupo sin evento).

### P2 · Concurrencia por evento y rama en `harness.yml`
- **Depende de:** P1
- **Ficheros:** `.github/workflows/harness.yml`
- **Pruebas:** TP-19, HT-31, REV-03 (HV-07, manual en completion)
- **Comando:** `node --test scripts/harness/test/ci-quality.test.ts`
- **TDD:** obligatorio
- **Ciclo:** GREEN: `group: harness-${{ github.event_name }}-${{ github.head_ref || github.ref_name }}`; REFACTOR: comentario del motivo junto al grupo
- **DoD:** §2 y §3 (harness)
- **Hecho cuando:** `ci-quality.test.ts` pasa entero y `harness.yml` solo cambia en esa línea y su comentario.

## 3. Orden y paralelismo

P1 y P2 en secuencia; no hay paralelismo (un solo fichero de prueba y uno de workflow).

## 4. Riesgos del plan

- El gate `harness-tests` aún no existe (llega con CHG-009), así que `verify` ejecuta la suite del harness completa. Se ejecuta con el candado `.worktrees/.db-lock` si lanza el gate de base de datos.
- Si HV-07 descubre otro fallo de `harness-consistency`, se anota como trabajo nuevo (DA-3) y los checks no se hacen obligatorios.

## 5. Definition of Done aplicable

§2 (común) y §3 de los cambios `harness`. CI en verde en el PR antes de darlo por verificado (§2.5, tras CHG-009).

## 6. Revisión previa

`spec-reviewer`: cambios necesarios en la primera pasada. R1 (REV-07 mal citado en CA-4 y CA-5): CA-4 pasa a TP-19/HT-31 y CA-5 cita REV-03 y HV-07. R2 (ids y versión frente a CHG-009): DA-4. O1 (CA-5 admite `harness-ready` en rojo): aplicada. O2 (solo CA-1 es RED): aplicada en P1. O3 (comando acotado con `--test-name-pattern`): aplicada en P1. O4 (quién publica la evidencia): DA-1. O5 (TP-19 no se toca): aceptada. O6 (CA-3 es salvaguarda): aceptada.
