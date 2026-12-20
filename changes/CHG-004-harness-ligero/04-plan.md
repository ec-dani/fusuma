# Plan · CHG-004 · Harness ligero: dos niveles de tarea y una sola aprobación

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Este fichero no cambia tras la aprobación: el progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Todo el trabajo es TypeScript del harness con pruebas `node:test` en `scripts/harness/test/` (nivel U). Las ediciones de `docs/` ya están hechas en la fase de especificación (DD-8), así que durante la implementación no se toca ningún documento de `docs/` y la aprobación de este cambio, que tiene el formato antiguo, no se invalida.

Como este cambio corre con el propio harness que modifica, el orden evita auto-invalidarse:

1. P1 a P6 añaden lo nuevo (nivel, especificación ligera, tareas, zonas, HC-16) sin cambiar cómo se valida la aprobación.
2. P7 hace la validación de aprobaciones antiguas sin mirar `docs/` (el formato de este mismo cambio), antes de tocar el hash.
3. P8 introduce el hash de criterios para solicitudes y aprobaciones nuevas; las antiguas siguen valiendo por P7.
4. P9 deja las instrucciones para agentes coherentes (sin TDD, con su comando de comprobación).

Cada tarea deja la suite completa del harness en verde. Cada prueba nueva empieza por `TP-19` y lleva el id HT de HARNESS_SPEC §12 en el título, para que HC-08 la encuentre. Los casos que cambian de expectativa (HT-06, HT-13) se actualizan en la tarea que cambia el comportamiento.

## 2. Tareas

### P1 · Nivel en el modelo de estado y en las fases

- **Depende de:** —
- **Ficheros:** `scripts/harness/lib/model.ts`, `scripts/harness/lib/state.ts`, `scripts/harness/lib/checks.ts`, `scripts/harness/test/units.test.ts`
- **Pruebas:** TP-19
- **Comando:** `node --test scripts/harness/test/units.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** `state.md` admite `level` opcional (`light`, `full`; otro valor falla con HC-01), un `state.md` sin `level` se lee como nivel completo y se escribe sin añadirlo; hay una función de fases por nivel (ligero: `specification → awaiting-approval`), la transición `specification → discovery` (`promote`) es válida y HC-01 admite el historial ligero (empieza en `specification`) y la promoción (CA-1, CA-2, CA-4).

### P2 · Especificación ligera con plan embebido

- **Depende de:** P1
- **Ficheros:** `scripts/harness/lib/model.ts`, `scripts/harness/lib/artifacts.ts`, `scripts/harness/lib/checks.ts`, `.claude/skills/dev-flow/templates/03-spec-light.md`, `scripts/harness/test/units.test.ts`
- **Pruebas:** TP-19
- **Comando:** `node --test scripts/harness/test/units.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** existe la plantilla `03-spec-light.md` con las seis secciones de HARNESS_SPEC §3.3.2; `parseSpec` y `loadPlan` leen en un cambio ligero los criterios de la sección «2.», las tareas de la «3.» (misma gramática de §3.3.4) y los documentos de la «5.»; HC-02, HC-04 y HC-05 comprueban esa especificación y rechazan la plantilla sin rellenar; en nivel completo el comportamiento no cambia (CA-2, CA-4).

### P3 · `new --level`, avance ligero, HC-21 y `promote`

- **Depende de:** P2
- **Ficheros:** `scripts/harness/cli.ts`, `scripts/harness/lib/checks.ts`, `scripts/harness/lib/catalog.ts`, `scripts/harness/lib/model.ts`, `scripts/harness/test/flow.test.ts`, `scripts/harness/test/units.test.ts`
- **Pruebas:** TP-19
- **Comando:** `node --test scripts/harness/test/flow.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** `new` fija el nivel por defecto (completo para `harness`, `T2-xx` y `T4-xx`; ligero en el resto), acepta `--level`, rechaza `--level light` con tipo `harness`, crea solo `03-spec.md` ligero en `specification` y escribe `level`; `advance` desde `specification` ligero comprueba HC-02 a HC-05, HC-16 y HC-21, guarda la solicitud y pasa a `awaiting-approval`; HC-21 falla con ruta sensible o SEC crítico y propone `promote`; `promote` crea `01`, `02` y `04`, conserva `03-spec-light.md`, deja `level: full` y falla tras pedir la aprobación; `reopen` ligero solo admite `specification` (CA-1, CA-2, CA-3).

### P4 · Sincronización de tareas y HC-19 relajada

- **Depende de:** P1
- **Ficheros:** `scripts/harness/lib/tdd.ts`, `scripts/harness/lib/checks.ts`, `scripts/harness/cli.ts`, `scripts/harness/test/flow.test.ts`, `scripts/harness/test/repo.test.ts`
- **Pruebas:** TP-19
- **Comando:** `node --test scripts/harness/test/flow.test.ts scripts/harness/test/repo.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** `task start` añade a `state.md` las tareas nuevas del plan, quita las `pending` que ya no están y falla si falta una iniciada o hecha; `advance` a `verification` exige todas las tareas del plan en `done`; HC-19 acepta un plan con más tareas que el estado en `implementation`, rechaza una tarea del estado que no está en el plan y, desde `verification`, una tarea del plan que no está en el estado, y conserva el resto de sus comprobaciones; una tarea añadida para un hallazgo recorre RED, GREEN y `task done` sin `reopen` (CA-7).

### P5 · Edición del plan y la especificación tras la aprobación, y mensajes por nivel

- **Depende de:** P3
- **Ficheros:** `scripts/harness/lib/zones.ts`, `scripts/harness/lib/hooks.ts`, `scripts/harness/lib/status.ts`, `scripts/harness/lib/model.ts`, `scripts/harness/test/units.test.ts`, `scripts/harness/test/repo.test.ts`
- **Pruebas:** TP-19
- **Comando:** `node --test scripts/harness/test/units.test.ts scripts/harness/test/repo.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** el hook permite escribir `03-spec.md` y `04-plan.md` en `implementation` y `verification`, y los deniega en `awaiting-approval` y `completion`; `01` y `02` siguen denegados después de `planning`; en un cambio ligero `03-spec.md` se escribe desde `specification`; los mensajes de denegación ya no dicen que cualquier cambio de la especificación o del plan invalida la aprobación y distinguen criterios de aceptación; `status`, `NEXT_ACTION` y la salida de `SessionStart` describen el recorrido del nivel (CA-6).

### P6 · HC-16 por tipo de cambio y por presencia de `level`

- **Depende de:** P1
- **Ficheros:** `scripts/harness/lib/checks.ts`, `scripts/harness/test/repo.test.ts`
- **Pruebas:** TP-19
- **Comando:** `node --test scripts/harness/test/repo.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** HC-16 exige subir la versión en `docs` y `harness`, falla en cualquier otro tipo con `level` que la suba (con un mensaje que dice que la sube la consolidación y que la §7 pone `pendiente`), y no exige ni prohíbe nada en un cambio sin `level`; la comprobación de documentos listados y modificados no cambia (CA-8).

### P7 · Aprobaciones antiguas: validación sin `docs/`

- **Depende de:** P1
- **Ficheros:** `scripts/harness/lib/approval.ts`, `scripts/harness/lib/checks.ts`, `scripts/harness/test/flow.test.ts`, `scripts/harness/test/repo.test.ts`
- **Pruebas:** TP-19
- **Comando:** `node --test scripts/harness/test/flow.test.ts scripts/harness/test/repo.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** una aprobación o solicitud con `plan_sha256` no vacío es antigua y se valida por los hashes completos de `03-spec.md` y `04-plan.md`, sin comprobar `docs_sha256`: un cambio en un documento de `docs/` o un rebase que lo toca ya no la invalida y un cambio del plan sí; `approve` sobre una solicitud antigua pendiente conserva el formato antiguo; los tests de HT-06 se actualizan a esta expectativa y se añaden los de HT-26 con un `state.md` y un `05-approval.md` en formato v1.4 (CA-9).

### P8 · Hash de criterios de aceptación para solicitudes y aprobaciones nuevas

- **Depende de:** P7, P3
- **Ficheros:** `scripts/harness/lib/approval.ts`, `scripts/harness/lib/artifacts.ts`, `scripts/harness/lib/checks.ts`, `scripts/harness/cli.ts`, `scripts/harness/lib/state.ts`, `scripts/harness/test/flow.test.ts`, `scripts/harness/test/units.test.ts`
- **Pruebas:** TP-19
- **Comando:** `node --test scripts/harness/test/flow.test.ts scripts/harness/test/units.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** `advance` guarda como solicitud solo el hash de la sección de criterios (normalizada, sin comentarios HTML) y deja los otros dos vacíos; `approve`, `reject`, `reopen` y `hash` trabajan con él; la aprobación nueva es válida mientras los criterios no cambien (aunque cambien el plan, otra sección, `docs/` o un rebase traiga líneas ajenas) y deja de serlo, con el motivo «los criterios de aceptación han cambiado desde la aprobación», si cambian, se añaden o se quitan; el hash es igual con LF y CRLF; tras `reopen`, `advance` y una nueva aprobación vuelve a ser válida; HC-19 pide en `awaiting-approval` el hash de criterios y `requested_at` en solicitudes nuevas y los tres hashes en las antiguas; HT-03, HT-04, HT-05 y HT-19 siguen en verde sin cambiar sus expectativas (CA-5, CA-6, CA-10).

### P9 · Instrucciones para agentes coherentes con los dos niveles

- **Depende de:** P8
- **Ficheros:** `CLAUDE.md`, `.claude/skills/dev-flow/SKILL.md`, `.claude/skills/dev-flow/phases.md`, `.claude/skills/dev-flow/templates/04-plan.md`, `.claude/skills/dev-flow/templates/03-spec.md`, `.claude/skills/dev-flow/templates/state.md`, `.claude/skills/sdd-workflow/SKILL.md`, `.claude/skills/tdd-workflow/SKILL.md`, `.claude/skills/implementation/SKILL.md`, `.claude/skills/verification/SKILL.md`, `.claude/skills/code-review/SKILL.md`, `.claude/agents/spec-reviewer.md`, `.claude/agents/code-reviewer.md`, `.claude/rules/change-records.md`, `changes/README.md`, `.github/pull_request_template.md`
- **Pruebas:** REV-03
- **Comando:** `node scripts/harness/cli.ts check --change CHG-004`
- **TDD:** no aplica: son instrucciones en Markdown sin comportamiento ejecutable; la prueba es la revisión REV-03 con la búsqueda de CA-11 y `check` en verde.
- **DoD:** §2
- **Hecho cuando:** la búsqueda `git grep -n -i -E "aprobaci|reopen|versi|spec-reviewer" -- CLAUDE.md .claude changes/README.md .github scripts/harness/lib` no deja ninguna frase que contradiga HARNESS_SPEC §3.6, §4.3 y HC-16: dos niveles con su regla de decisión y `promote`, una sola aprobación ligada a los criterios de aceptación, plan que se ajusta sin reabrir (incluida la tarea de un hallazgo del revisor), `spec-reviewer` solo en el nivel completo, versión de `docs/` solo en `docs` y `harness`, y `code-reviewer` con la lista de la puerta de DA-6; los mensajes del CLI y de los hooks coinciden (CA-11).

## 3. Orden y paralelismo

Orden de ejecución: P1, P2, P3, P4, P5, P6, P7, P8, P9. P4, P6 y P7 solo dependen de P1, pero no se paralelizan: una sola tarea en curso por cambio (§3.5 de HARNESS_SPEC) y todas tocan `checks.ts`. P7 va antes de P8 para que la aprobación de este cambio, con formato antiguo, siga siendo válida cuando cambie el hash. P9 va el último para que las instrucciones describan lo que ya existe.

## 4. Riesgos del plan

- **Auto-invalidación:** el cambio se ejecuta con el harness que modifica. Mitigación: P7 antes de P8; no se editan `03-spec.md`, `04-plan.md` ni `docs/` tras la solicitud; si un hook deniega una escritura por un efecto de la propia implementación, se para, se anota con `note` y se pregunta a Dani (HR-43 es suyo, no mío).
- **Pruebas de la tarea:** una prueba nueva de una tarea posterior que ya exista en el fichero de pruebas puede contar para el RED o el GREEN de una anterior. Mitigación: las pruebas de cada tarea se escriben en esa tarea, no antes, y cada GREEN deja el fichero completo en verde.
- **Regresión en los carriles:** romper la lectura de un `state.md` o de una aprobación antigua. Mitigación: HT-26 con un caso en formato v1.4, y HT-01, HT-02, HT-03 y HT-19 sin cambios de expectativa.
- **Alcance:** la cantidad de cambios en `checks.ts`. Mitigación: tareas pequeñas, cada una con su comando y la suite entera en verde antes de `task done`; lo que no entre se anota como trabajo nuevo.
- **Ficheros auxiliares no previstos:** HC-17 los exige justificados en `07-verification.md` §6; no se amplía el alcance sin `reopen`.

## 5. Definition of Done aplicable

§2 (lista común) en todas las tareas y §3.5 (scripts) en las de código del harness, que es lo más parecido que hay a una condición por tipo para TypeScript sin dependencias. Excepciones: ninguna de §4. Los gates de `verify` que aplican son `harness` y los que existan en `package.json`; la suite se ejecuta con `node --test "scripts/harness/test/*.test.ts"` también en CI.

## 6. Revisión previa

<!-- RELLENAR tras el spec-reviewer -->
