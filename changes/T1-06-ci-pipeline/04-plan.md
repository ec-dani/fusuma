# Plan · T1-06 · Pipeline de CI

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación.

## 1. Estrategia

La prueba HT-29 (`scripts/harness/test/ci-quality.test.ts`, de CHG-008) ya lee `quality.yml` con `checkQuality`. Se amplía primero la prueba, en casos pequeños, cada uno con su RED, y después `quality.yml` hasta ponerlas en verde. Sin dependencias nuevas: la prueba usa `node:test` y expresiones sobre el texto. La comprobación remota (HV-05) y el ruleset (VER-09, HV-04) se registran como evidencia en `07-verification.md` y `08-completion.md`, porque necesitan la rama empujada y el PR. Todo es nivel U (harness) más REV.

## 2. Tareas

### P1 · Pasos nuevos de `quality.yml`: test:unit, build y audit
- **Depende de:** —
- **Ficheros:** `scripts/harness/test/ci-quality.test.ts`, `.github/workflows/quality.yml`
- **Pruebas:** TP-02, TP-14, TP-19, HT-29
- **Comando:** `node --test scripts/harness/test/ci-quality.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.7
- **Hecho cuando:** `ci-quality.test.ts` tiene, escritos en este orden y cada uno con su RED: (1) la lista esperada de `run` pasa a siete pasos y la prueba del fichero real falla (RED de CA-1) hasta que `quality.yml` añade `npm run test:unit`, `npm run build` y `npm audit --audit-level=high` en ese orden (GREEN); (2) `checkQuality` falla si hay `env:` en cualquier parte (RED de CA-3), con el ejemplo bueno sin `env:`; (3) casos defectuosos de CA-2: sin `test:unit`, sin `build`, sin audit, audit con `--audit-level=moderate`, audit con `|| true`; (4) `timeout-minutes` es 15 en `quality.yml` (CA-4, DD-5); (5) una prueba lee `harness.yml` y exige sus jobs `harness-consistency` y `harness-ready` (CA-6, ya existe de CHG-008 y se conserva). Los casos defectuosos de CA-5 (sin `pull_request`, permisos más amplios, `secrets.` y pasos desordenados) y varios de CA-2 ya los cubre `checkQuality` y pasarán a la primera: son pruebas de caracterización añadidas junto a los RED reales (la lista de siete pasos, el `env:` y el timeout), y el registro TDD lo dirá así. Antes de cerrar P1 se ejecutan en local `npm run test:unit`, `npm run build` y `npm audit --audit-level=high` y se anota la salida con `note` (mitigación de R-A, R-B y R-C). Los títulos empiezan por `HT-29` o `TP-14`/`TP-02` según el criterio. La suite del harness entera sigue en verde (CA-6).

### P2 · Evidencia remota de HV-05, VER-09 y HV-04
- **Depende de:** P1
- **Ficheros:** `changes/T1-06-ci-pipeline/08-completion.md`
- **Pruebas:** HV-05, VER-09, HV-04
- **Comando:** `gh run list --workflow quality --branch t1-06-ci-pipeline --limit 1`
- **TDD:** no aplica: verificación en GitHub, sin código nuevo
- **DoD:** §2
- **Hecho cuando:** el run de `quality` en el PR de T1-06 está en verde con los siete pasos y la salida literal de `gh run view` va a `08-completion.md`; queda anotado que Dani debe marcar `quality` obligatorio en el ruleset de `main` si aún no lo está, con la confirmación de Dani cuando la dé (CA-8).

### P3 · Prueba con título TP-14 para la auditoría
- **Depende de:** P1
- **Ficheros:** `scripts/harness/test/ci-quality.test.ts`
- **Pruebas:** TP-14, HT-29
- **Comando:** `node --test scripts/harness/test/ci-quality.test.ts`
- **TDD:** no aplica: HC-08 exige una prueba cuyo título empiece por `TP-14`, y la comprobación de la auditoría ya existe en P1 y pasa; se separa en una prueba propia sin cambiar su contenido
- **DoD:** §2
- **Hecho cuando:** existe «TP-14 HT-29 quality.yml ejecuta `npm audit --audit-level=high` sin anularlo» que lee el fichero real y falla si el paso falta, baja el nivel o lleva `|| true`; la prueba «TP-02 HT-29 …» conserva el resto.

### P4 · Concurrencia por evento para que ningún run de `quality` quede cancelado
- **Depende de:** P1
- **Ficheros:** `scripts/harness/test/ci-quality.test.ts`, `.github/workflows/quality.yml`
- **Pruebas:** TP-02, HT-29
- **Comando:** `node --test scripts/harness/test/ci-quality.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.7
- **Hecho cuando:** hallazgo tras abrir el PR 20: cada push lanza dos runs de `quality` (eventos `push` y `pull_request`) con el mismo grupo de concurrencia y `cancel-in-progress`, así que uno queda `cancelled` sobre el mismo commit y, al ser `quality` check obligatorio, GitHub bloquea la fusión. `checkQuality` exige que el grupo de `concurrency` incluya `github.event_name` (RED: el fichero real no lo tiene; defecto de ejemplo «grupo sin evento»), `quality.yml` lo incluye (GREEN) y se mantiene `cancel-in-progress: true` para cancelar solo runs antiguos del mismo evento y rama. No cambia ningún criterio de aceptación.

## 3. Orden y paralelismo

P1, P3, P4 y después P2 (P2 ya está hecha porque solo necesitaba el push). Sin paralelismo: P2 necesita la rama empujada y el PR, que Dani confirma.

## 4. Riesgos del plan

- `npm audit --audit-level=high` falla por una vulnerabilidad existente: se anota y se resuelve en un cambio `deps` aparte (DA-2); el PR no se fusiona hasta entonces.
- `test:unit` o `build` fallan en el runner de Linux y no en Windows (rutas, saltos de línea): se corrige la causa; no se desactiva nada ni se baja el nivel (HC-13).
- El run tarda más de lo previsto: se ajusta `timeout-minutes` y se anota la duración real en `08-completion.md`.

## 5. Definition of Done aplicable

§2 y §3.7 (operación), con la excepción de que el cambio no se despliega. La fusión no espera a otras tareas.

## 6. Revisión previa

`spec-reviewer`: «listo para aprobación», sin bloqueantes y con 4 observaciones importantes y 5 menores, todas resueltas en esta versión: O1 y O2 (casos de CA-5 y CA-6 en P1, con aviso de caracterización), O3 (`timeout-minutes: 15` en CA-4), O4 (ejecución local previa en P1), O5 (frase de discovery), O6 (coma en HARNESS_SPEC), O7 (DA-1 duplicada eliminada; queda DA-1 sobre la auditoría), O8 (VER-09 en §2) y O9 (nota sobre el nivel U de TP-02 y TP-14).
