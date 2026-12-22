# Plan · T2-09 · Job de CI con base de datos

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza `state.md`. El progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

La prueba HT-30 (`scripts/harness/test/ci-db.test.ts`) sigue el patrón de HT-29: lee el texto de `db.yml` con `checkDb(texto, referencia)`, sin dependencias nuevas (DP-15). Se escribe primero la prueba, en casos pequeños cada uno con su RED, y después `db.yml` hasta ponerlos en verde. Todo es de nivel U (texto del workflow); el run real en GitHub lo cubre la tarea P3 (HV-06), tras el push que confirma Dani. Las pruebas locales de `tests/db/` no cambian; si hiciera falta ejecutarlas, con el candado `.worktrees/.db-lock`.

## 2. Tareas

### P1 · `checkDb` y su fichero real `db.yml`

- **Depende de:** —
- **Ficheros:** `scripts/harness/test/ci-db.test.ts`, `.github/workflows/db.yml`
- **Pruebas:** HT-30
- **Comando:** `node --test scripts/harness/test/ci-db.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.7
- **Hecho cuando:** `ci-db.test.ts` tiene, cada uno con su RED: (1) la prueba del fichero real exige `supabase/setup-cli@v3` con `version: 3.7.0` y la CLI antes de todos los `run`, que son `npm ci`, `supabase start`, `supabase db reset`, `npm run test:db` en ese orden (RED de CA-1) y `db.yml` los añade (GREEN); (2) job `db`, `cache: npm`, `node-version: 24`, versiones de checkout y setup-node iguales a `harness.yml`, permisos solo `contents: read`, `persist-credentials: false`, `timeout-minutes: 20`, disparadores sin filtro de rutas, `github.event_name` en el grupo de concurrencia y el `ref` del checkout de `quality.yml` (CA-2); (3) sin `secrets.`, `AI_GATEWAY`, `ANTHROPIC`, `OPENAI`, `env:`, `continue-on-error`, `supabase link`, `db push`, `--linked` ni `--db-url` (CA-3). Los títulos empiezan por `HT-30`.

### P2 · Casos defectuosos de `checkDb` y conservación de los otros workflows

- **Depende de:** P1
- **Ficheros:** `scripts/harness/test/ci-db.test.ts`
- **Pruebas:** HT-30, TP-19
- **Comando:** `node --test scripts/harness/test/ci-db.test.ts scripts/harness/test/ci-quality.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.7
- **Hecho cuando:** la prueba usa un texto bueno de referencia y textos defectuosos (sin `db reset`, pasos desordenados, otra versión de la CLI, `env:`, secreto, `continue-on-error`, `--linked`, filtro de rutas, sin `pull_request`, permisos más amplios, otro nombre de job, CLI con `latest`, CLI después de `supabase start`, `ref` del checkout distinto) y `checkDb` devuelve un fallo por cada defecto (CA-4); una prueba exige que `harness.yml` conserve `harness-consistency` y `harness-ready` y que `quality.yml` conserve su job `quality` (CA-5); se comprueba que TP-19 recorre también este fichero (sin `.only`, `.skip` ni `.todo`). Se comprueba por mutación que cada caso falla si se quita su regla de `checkDb`.

### P3 · Evidencia remota de HV-06

- **Depende de:** P1, P2
- **Ficheros:** `changes/T2-09-ci-db-job/07-verification.md`
- **Pruebas:** AT-41, HV-06, VER-09
- **Comando:** `gh run list --workflow db --branch t2-09-ci-db-job --limit 1`
- **TDD:** no aplica: verificación en GitHub, sin código nuevo
- **DoD:** §2
- **Hecho cuando:** tras el push de la rama (que Dani confirma), el run de `db` está en verde con los cuatro pasos y la salida literal de `gh run view`, con la duración y sin claves en el log, se anota con `note` y en `07-verification.md`. El ruleset de `main` (CA-7, VER-09) lo añade Dani tras el primer run en verde y su confirmación va a `08-completion.md` en `completion`.


### P4 · Endurecer `checkDb` (hallazgo I2 del code-reviewer)

- **Depende de:** P2
- **Ficheros:** `scripts/harness/test/ci-db.test.ts`
- **Pruebas:** HT-30
- **Comando:** `node --test scripts/harness/test/ci-db.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.7
- **Hecho cuando:** `checkDb` rechaza (cada uno con su RED) `pull_request_target`, cualquier `uses:` que no sea `actions/checkout`, `actions/setup-node` o `supabase/setup-cli`, y un segundo bloque `permissions:` anidado; `db.yml` real sigue cumpliendo.

## 3. Orden y paralelismo

P1, P2, P3 y P4 (P4 nace de la revisión). Sin paralelismo: P2 amplía el mismo fichero de pruebas que P1 y P3 necesita la rama empujada y el PR.

## 4. Riesgos del plan

- Un paso de Supabase falla solo en el runner (puertos, Docker, tiempo): se corrige la causa en un commit nuevo; no se desactiva nada. Si el arranque pasa de unos 6 minutos se anota como trabajo nuevo (DA-2).
- `supabase db reset` en el runner falla por la versión de la CLI: se ajusta la versión fijada en `db.yml` y en HT-30 a la vez.
- El check `db` no aparece hasta que corre una vez: Dani lo añade al ruleset después del primer run en verde.
- Una prueba que dependa del texto exacto del YAML se rompe con un cambio de formato: `checkDb` usa expresiones tolerantes a espacios, como `checkQuality`.

## 5. Definition of Done aplicable

§2 y §3.7 (operación), sin despliegue. La fusión no espera a otras tareas, pero sí al check `db` en verde en el PR.

## 6. Revisión previa

`spec-reviewer`: «cambios necesarios» con un bloqueante (R1, `security_review` sin decisión) y observaciones; resueltos: R1 (impacto corregido y DA-6), O1 (AT-41 solo en CA-6), O2 (CA-5 reformulado), O3 (P3 con evidencia en `07-verification.md`), O4 (CLI antes de los `run` y casos de `latest` y orden), O5 (DA-3 sobre la etiqueta mutable, `ref` del checkout en CA-2, DD-4 matizado), O6 (coste del doble reset en DA-1), O7 (TP-19 en P2) y O10 (duración en CA-6). O8 se acepta: CA-2 queda agrupado, el plan lo parte en RED separados.
