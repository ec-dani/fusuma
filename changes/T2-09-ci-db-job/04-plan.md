# Plan · T2-09 · Job de CI con base de datos

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza `state.md`. El progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

La prueba HT-30 (`scripts/harness/test/ci-db.test.ts`) sigue el patrón de HT-29: lee el texto de `db.yml` con `checkDb(texto, referencia)`, sin dependencias nuevas (DP-15). Se escribe primero la prueba, en casos pequeños cada uno con su RED, y después `db.yml` hasta ponerlos en verde. Todo es de nivel U (texto del workflow); el run real en GitHub lo cubre la tarea P3 (HV-06), tras el push que confirma Dani. Las pruebas locales de `tests/db/` no cambian; si hiciera falta ejecutarlas, con el candado `.worktrees/.db-lock`.

## 2. Tareas

### P1 · `checkDb` y su fichero real `db.yml`

- **Depende de:** —
- **Ficheros:** `scripts/harness/test/ci-db.test.ts`, `.github/workflows/db.yml`
- **Pruebas:** AT-41, HT-30
- **Comando:** `node --test scripts/harness/test/ci-db.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.7
- **Hecho cuando:** `ci-db.test.ts` tiene, cada uno con su RED: (1) la prueba del fichero real exige `supabase/setup-cli@v3` con `version: 3.7.0` y los `run` `npm ci`, `supabase start`, `supabase db reset`, `npm run test:db` en ese orden (RED de CA-1) y `db.yml` los añade (GREEN); (2) job `db`, `cache: npm`, `node-version: 24`, versiones de checkout y setup-node iguales a `harness.yml`, permisos solo `contents: read`, `persist-credentials: false`, `timeout-minutes: 20`, disparadores sin filtro de rutas y `github.event_name` en el grupo de concurrencia (CA-2); (3) sin `secrets.`, `AI_GATEWAY`, `ANTHROPIC`, `OPENAI`, `env:`, `continue-on-error`, `supabase link`, `db push`, `--linked` ni `--db-url` (CA-3). Los títulos empiezan por `AT-41` o `HT-30`.

### P2 · Casos defectuosos de `checkDb` y conservación de los otros workflows

- **Depende de:** P1
- **Ficheros:** `scripts/harness/test/ci-db.test.ts`
- **Pruebas:** HT-30, TP-19
- **Comando:** `node --test scripts/harness/test/ci-db.test.ts scripts/harness/test/ci-quality.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.7
- **Hecho cuando:** la prueba usa un texto bueno de referencia y textos defectuosos (sin `db reset`, pasos desordenados, otra versión de la CLI, `env:`, secreto, `continue-on-error`, `--linked`, filtro de rutas, sin `pull_request`, permisos más amplios, otro nombre de job) y `checkDb` devuelve un fallo por cada defecto (CA-4); una prueba exige que `harness.yml` conserve `harness-consistency` y `harness-ready` y que `quality.yml` conserve su job `quality` (CA-5). Se comprueba por mutación que cada caso falla si se quita su regla de `checkDb`.

### P3 · Evidencia remota de HV-06 y ruleset

- **Depende de:** P1, P2
- **Ficheros:** `changes/T2-09-ci-db-job/08-completion.md`
- **Pruebas:** HV-06, VER-09
- **Comando:** `gh run list --workflow db --branch t2-09-ci-db-job --limit 1`
- **TDD:** no aplica: verificación en GitHub, sin código nuevo
- **DoD:** §2
- **Hecho cuando:** tras el push y el PR (que Dani confirma), el run de `db` está en verde con los cuatro pasos y la salida literal de `gh run view` va a `08-completion.md`; queda anotado que Dani debe añadir `db` como check obligatorio en el ruleset de `main` y su confirmación cuando la dé (CA-6, CA-7).


## 3. Orden y paralelismo

P1, P2 y después P3. Sin paralelismo: P2 amplía el mismo fichero de pruebas que P1 y P3 necesita la rama empujada y el PR.

## 4. Riesgos del plan

- Un paso de Supabase falla solo en el runner (puertos, Docker, tiempo): se corrige la causa en un commit nuevo; no se desactiva nada. Si el arranque pasa de unos 6 minutos se anota como trabajo nuevo (DA-2).
- `supabase db reset` en el runner falla por la versión de la CLI: se ajusta la versión fijada en `db.yml` y en HT-30 a la vez.
- El check `db` no aparece hasta que corre una vez: Dani lo añade al ruleset después del primer run en verde.
- Una prueba que dependa del texto exacto del YAML se rompe con un cambio de formato: `checkDb` usa expresiones tolerantes a espacios, como `checkQuality`.

## 5. Definition of Done aplicable

§2 y §3.7 (operación), sin despliegue. La fusión no espera a otras tareas, pero sí al check `db` en verde en el PR.

## 6. Revisión previa

Pendiente: se pasa `spec-reviewer` antes de solicitar la aprobación.
