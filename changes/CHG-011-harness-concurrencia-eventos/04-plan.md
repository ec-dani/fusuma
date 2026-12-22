# Plan · CHG-011 · CI: la concurrencia del workflow harness distingue push y pull request

> Fase 4. Especificación: [03-spec.md](03-spec.md).

## 1. Resumen

Dos tareas con TDD: primero la prueba HT-31 (que falla con el workflow actual) y después el cambio de una línea en `harness.yml`.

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
- **Pruebas:** TP-19, HT-31
- **Comando:** `node --test scripts/harness/test/ci-quality.test.ts`
- **TDD:** obligatorio
- **Ciclo:** GREEN: `group: harness-${{ github.event_name }}-${{ github.head_ref || github.ref_name }}`; REFACTOR: comentario del motivo junto al grupo
- **DoD:** §2 y §3 (harness)
- **Hecho cuando:** `ci-quality.test.ts` pasa entero y `harness.yml` solo cambia en esa línea y su comentario.

## 3. Orden y paralelismo

P1 y P2 en secuencia.

## 4. Verificación y entrega

`verify CHG-011` (gate `harness`; el gate `harness-tests` solo existe tras CHG-009, así que aquí corre la suite a mano con `npm run test:harness` y se anota). Revisión con `code-reviewer`. En completion, con permiso expreso de Dani: push, PR y HV-07 (salida de `gh run list` en un comentario del PR, DA-1). Después, Dani decide el ruleset (DA-2).

## 5. Riesgos

El paso de `verify` completo en Windows tarda; se ejecuta con el candado `.worktrees/.db-lock` si lanza el gate de base de datos.
