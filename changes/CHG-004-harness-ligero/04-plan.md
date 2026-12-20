# Plan · CHG-004 · Harness ligero: dos niveles de tarea y una sola aprobación

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Este fichero no cambia tras la aprobación: el progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Todo el trabajo es TypeScript del harness con pruebas `node:test` en `scripts/harness/test/` (nivel U). Las ediciones de `docs/` ya están hechas en la fase de especificación (DD-8), así que durante la implementación no se toca ningún documento de `docs/` y la aprobación de este cambio, que tiene el formato antiguo, no se invalida.

Como este cambio corre con el propio harness que modifica, el orden evita auto-invalidarse:

1. P1 hace que las aprobaciones antiguas se validen sin mirar `docs/` (el formato de este mismo cambio), antes de tocar nada más.
2. P2 a P9 añaden lo nuevo: nivel, hash de criterios, especificación ligera, `new`, HC-21, tareas, zonas y HC-16. Las aprobaciones antiguas siguen valiendo por P1.
3. P10 deja las instrucciones para agentes coherentes (sin TDD, con su comando de comprobación).

Cada tarea deja la suite completa del harness en verde. Cada prueba nueva empieza por `TP-19` y lleva el id HT de HARNESS_SPEC §12 en el título, para que HC-08 la encuentre. Los casos que cambian de expectativa (HT-06, HT-13) se actualizan en la tarea que cambia el comportamiento. Los mensajes del CLI y de los hooks se corrigen en la tarea que cambia el comportamiento que describen.

## 2. Tareas

### P1 · Aprobaciones antiguas: validación sin docs/

- **Depende de:** —
- **Ficheros:** `scripts/harness/lib/approval.ts`, `scripts/harness/lib/checks.ts`, `scripts/harness/test/helpers.ts`, `scripts/harness/test/flow.test.ts`, `scripts/harness/test/repo.test.ts`
- **Pruebas:** TP-19
- **Comando:** `node --test scripts/harness/test/flow.test.ts scripts/harness/test/repo.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** una aprobación o solicitud con `plan_sha256` no vacío es antigua y se valida por los hashes completos de `03-spec.md` y `04-plan.md`, sin comprobar `docs_sha256` ni leer ningún documento de `docs/` (tampoco falla si uno de la §7 ya no existe): un cambio en un documento de `docs/` o un rebase que lo toca ya no la invalida y un cambio del plan sí; `approve` y `reject` sobre una solicitud antigua pendiente conservan el formato antiguo; HT-06 se actualiza a esta expectativa y se añaden los casos de HT-26 con un `state.md` y un `05-approval.md` en formato v1.4 (CA-9).

### P2 · Nivel en el modelo de estado y en las fases

- **Depende de:** P1
- **Ficheros:** `scripts/harness/lib/model.ts`, `scripts/harness/lib/state.ts`, `scripts/harness/lib/checks.ts`, `scripts/harness/test/units.test.ts`
- **Pruebas:** TP-19
- **Comando:** `node --test scripts/harness/test/units.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** `state.md` admite `level` opcional (`light`, `full`; otro valor falla con HC-01), un `state.md` sin `level` se lee como nivel completo y se escribe sin añadirlo; hay una función de fases por nivel (ligero: `specification → awaiting-approval`), la transición `specification → discovery` (`promote`) es válida y HC-01 admite que un historial con `level` empiece en `specification` y que un cambio promovido siga con `specification → discovery` (CA-1, CA-2, CA-4).

### P3 · Hash de criterios de aceptación para solicitudes y aprobaciones nuevas

- **Depende de:** P1, P2
- **Ficheros:** `scripts/harness/lib/approval.ts`, `scripts/harness/lib/artifacts.ts`, `scripts/harness/lib/md.ts`, `scripts/harness/lib/checks.ts`, `scripts/harness/lib/state.ts`, `scripts/harness/cli.ts`, `scripts/harness/test/helpers.ts`, `scripts/harness/test/flow.test.ts`, `scripts/harness/test/units.test.ts`
- **Pruebas:** TP-19
- **Comando:** `node --test scripts/harness/test/flow.test.ts scripts/harness/test/units.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** `advance` desde `planning` guarda como solicitud solo el hash de la sección de criterios (hasta el siguiente encabezado `##`, sin comentarios HTML) y deja vacíos los otros dos, sin leer `docs/` para calcularlo; `approve`, `reject`, `reopen` y `hash` trabajan con él; la aprobación nueva es válida mientras los criterios no cambien (aunque cambien el plan, otra sección, `docs/` o un rebase traiga líneas ajenas) y deja de serlo, con el motivo «los criterios de aceptación han cambiado desde la aprobación», si cambian, se añaden o se quitan; si la sección falta, está repetida o queda vacía, la aprobación no es válida; el hash es igual con LF y CRLF; tras `reopen`, `advance` y una nueva aprobación vuelve a ser válida; un cambio sin `level` que vuelve a solicitar genera una solicitud nueva; HC-19 pide en `awaiting-approval` el hash de criterios y `requested_at` en solicitudes nuevas y los tres hashes en las antiguas; los mensajes de `reopen`, `back` y de aprobación inválida dejan de decir que cualquier cambio de especificación, plan o documentos invalida; HT-03, HT-04, HT-05 y HT-19 siguen en verde sin cambiar sus expectativas (CA-5, CA-6, CA-9, CA-10).

### P4 · Especificación ligera con plan embebido

- **Depende de:** P2
- **Ficheros:** `scripts/harness/lib/model.ts`, `scripts/harness/lib/artifacts.ts`, `scripts/harness/lib/checks.ts`, `.claude/skills/dev-flow/templates/03-spec-light.md`, `scripts/harness/test/units.test.ts`
- **Pruebas:** TP-19
- **Comando:** `node --test scripts/harness/test/units.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** existe la plantilla `03-spec-light.md` con las seis secciones de HARNESS_SPEC §3.3.2; `parseSpec` y `loadPlan` leen en un cambio ligero los criterios de la sección «2.», las tareas de la «3.» (misma gramática de §3.3.4) y los documentos de la «5.»; HC-02, HC-04 y HC-05 comprueban esa especificación y rechazan la plantilla sin rellenar; en nivel completo el comportamiento no cambia (CA-2, CA-4).

### P5 · `new --level` y avance del nivel ligero

- **Depende de:** P3, P4
- **Ficheros:** `scripts/harness/cli.ts`, `scripts/harness/lib/approval.ts`, `scripts/harness/lib/catalog.ts`, `scripts/harness/lib/model.ts`, `scripts/harness/test/flow.test.ts`
- **Pruebas:** TP-19
- **Comando:** `node --test scripts/harness/test/flow.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** `new` fija el nivel por defecto (completo para `harness`, `T2-xx` y `T4-xx`; ligero en el resto), acepta `--level`, rechaza `--level light` con tipo `harness`, crea solo `03-spec.md` ligero en `specification` y escribe `level`; `advance` desde `specification` ligero comprueba HC-02 a HC-05 y HC-16, exige especificación y documentos de la §7 confirmados en git, reconstruye `state.md` conservando el estado de las tareas que ya tenía, deduce `security_review`, guarda la solicitud y pasa a `awaiting-approval`; un `RECHAZO` en nivel ligero vuelve siempre a `specification`; `reopen` ligero solo admite `specification` (CA-1, CA-2).

### P6 · HC-21 y `promote`

- **Depende de:** P5
- **Ficheros:** `scripts/harness/cli.ts`, `scripts/harness/lib/checks.ts`, `scripts/harness/lib/model.ts`, `scripts/harness/test/flow.test.ts`, `scripts/harness/test/units.test.ts`
- **Pruebas:** TP-19
- **Comando:** `node --test scripts/harness/test/flow.test.ts scripts/harness/test/units.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** HC-21 falla en un cambio ligero con ruta sensible en su plan, SEC crítico citado o tipo `harness`, y su mensaje propone `promote`; `advance` ligero la ejecuta; `promote` crea `01`, `02` y `04`, conserva `03-spec-light.md` (que ninguna comprobación lee), deja `level: full` y fase `discovery`, y falla si el cambio ya pasó por `awaiting-approval`, tiene `05-approval.md` o tareas iniciadas (CA-3).

### P7 · Sincronización de tareas, HC-19 relajada y `security_review` vigente

- **Depende de:** P2
- **Ficheros:** `scripts/harness/lib/tdd.ts`, `scripts/harness/lib/checks.ts`, `scripts/harness/cli.ts`, `scripts/harness/test/flow.test.ts`, `scripts/harness/test/repo.test.ts`
- **Pruebas:** TP-19
- **Comando:** `node --test scripts/harness/test/flow.test.ts scripts/harness/test/repo.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** `task start` añade a `state.md` las tareas nuevas del plan, quita las `pending` que ya no están, falla si falta una iniciada o hecha y vuelve a deducir `security_review` del plan vigente, solo hacia `required`; `advance` a `verification` exige todas las tareas del plan en `done`; HC-19 acepta un plan con más tareas que el estado en `implementation`, rechaza una tarea del estado que no está en el plan y, desde `verification`, una tarea del plan que no está en el estado, y conserva el resto de sus comprobaciones; una tarea añadida para un hallazgo recorre RED, GREEN y `task done` sin `reopen` (CA-7).

### P8 · Edición del plan y la especificación tras la aprobación, y mensajes por nivel

- **Depende de:** P4
- **Ficheros:** `scripts/harness/lib/zones.ts`, `scripts/harness/lib/hooks.ts`, `scripts/harness/lib/status.ts`, `scripts/harness/lib/model.ts`, `scripts/harness/test/units.test.ts`, `scripts/harness/test/repo.test.ts`
- **Pruebas:** TP-19
- **Comando:** `node --test scripts/harness/test/units.test.ts scripts/harness/test/repo.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** el hook permite escribir `03-spec.md` y `04-plan.md` en `implementation` y `verification`, y los deniega en `awaiting-approval` y `completion`; `01` y `02` siguen denegados después de `planning`; en un cambio ligero `03-spec.md` se escribe desde `specification`; editar un criterio tras la aprobación bloquea de inmediato la escritura de producción; los mensajes de denegación y `NEXT_ACTION` ya no dicen que cualquier cambio de especificación o plan invalida la aprobación, distinguen los criterios y describen el recorrido del nivel; `status` y `SessionStart` muestran el nivel (CA-6).

### P9 · HC-16 por tipo de cambio y por presencia de `level`

- **Depende de:** P2
- **Ficheros:** `scripts/harness/lib/checks.ts`, `scripts/harness/test/repo.test.ts`
- **Pruebas:** TP-19
- **Comando:** `node --test scripts/harness/test/repo.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** HC-16 exige subir la versión en `docs` y `harness`, falla en cualquier otro tipo con `level` que la suba (con un mensaje que dice que la sube la consolidación y que la §7 pone `pendiente`), y no exige ni prohíbe nada en un cambio sin `level`; la comprobación de documentos listados y modificados no cambia (CA-8).

### P10 · Instrucciones para agentes coherentes con los dos niveles

- **Depende de:** P3, P5, P6, P7, P8, P9
- **Ficheros:** `CLAUDE.md`, `.claude/skills/dev-flow/SKILL.md`, `.claude/skills/dev-flow/phases.md`, `.claude/skills/dev-flow/templates/04-plan.md`, `.claude/skills/dev-flow/templates/03-spec.md`, `.claude/skills/dev-flow/templates/state.md`, `.claude/skills/sdd-workflow/SKILL.md`, `.claude/skills/tdd-workflow/SKILL.md`, `.claude/skills/implementation/SKILL.md`, `.claude/skills/verification/SKILL.md`, `.claude/skills/code-review/SKILL.md`, `.claude/agents/spec-reviewer.md`, `.claude/agents/code-reviewer.md`, `.claude/rules/change-records.md`, `changes/README.md`, `.github/pull_request_template.md`
- **Pruebas:** REV-03
- **Comando:** `node scripts/harness/cli.ts check --change CHG-004`
- **TDD:** no aplica: son instrucciones en Markdown sin comportamiento ejecutable; la prueba es la revisión REV-03 con la búsqueda de CA-11 y `check` en verde.
- **DoD:** §2
- **Hecho cuando:** la búsqueda `git grep -n -i -E "aprobaci|reopen|versi|spec-reviewer" -- CLAUDE.md .claude changes/README.md .github scripts/harness/lib` no deja ninguna frase que contradiga HARNESS_SPEC §3.6, §4.3 y HC-16: dos niveles con su regla de decisión y `promote`, una sola aprobación ligada a los criterios de aceptación, plan que se ajusta sin reabrir (incluida la tarea de un hallazgo del revisor), `spec-reviewer` solo en el nivel completo, versión de `docs/` solo en `docs` y `harness`, y `code-reviewer` con la lista de la puerta de DA-6 y la revisión de los ficheros que el plan gana tras la aprobación (HR-47); los mensajes del CLI y de los hooks ya los han corregido P3, P5, P7 y P8 (CA-11).

## 3. Orden y paralelismo

Orden de ejecución: P1 a P10 en secuencia. P1 va primero a propósito: es lo que mantiene válida la aprobación de este cambio (formato antiguo) frente a un rebase o a un cambio de `docs/`; hasta cerrarla **no se rebasa ni se fusiona `main`**. P3 (hash nuevo) va después de P1 para que la aprobación vigente siga valiendo cuando cambie el hash. Ninguna tarea se paraleliza: una sola tarea en curso por cambio (HARNESS_SPEC §3.5) y casi todas tocan `checks.ts`. P10 va el último para que las instrucciones describan lo que ya existe.

## 4. Riesgos del plan

- **Auto-invalidación:** el cambio se ejecuta con el harness que modifica. Mitigación: P1 primero y sin rebasar `main`; no se editan `03-spec.md`, `04-plan.md` ni `docs/` tras la solicitud; si un hook deniega una escritura por un efecto de la propia implementación, se para, se anota con `note` y se pregunta a Dani (HR-43 es suyo).
- **Pruebas de la tarea:** las pruebas de cada tarea se escriben en esa tarea, no antes, y cada GREEN deja el fichero completo en verde. Los títulos de las pruebas nuevas empiezan por `TP-19` seguido del id HT (las existentes empiezan por `HT-xx`); los `Comando` ejecutan ficheros enteros de prueba, aceptable mientras la suite sea rápida.
- **Regresión en los carriles:** romper la lectura de un `state.md` o de una aprobación antigua. Mitigación: HT-26 con un caso en formato v1.4 y HT-01, HT-02, HT-03 y HT-19 sin cambios de expectativa.
- **Ficheros auxiliares no previstos:** HC-17 los exige justificados en `07-verification.md` §6; no se amplía el alcance sin `reopen`.
- **Riesgo residual HR-47:** el plan editable puede ampliar el alcance sin que lo vea Dani; mitigado por `code-reviewer` y el PR (DA-9).

## 5. Definition of Done aplicable

§2 (lista común) en todas las tareas y §3.5 (scripts) en las de código del harness, que es lo más parecido que hay a una condición por tipo para TypeScript sin dependencias. Excepciones: ninguna de §4. Los gates de `verify` que aplican son `harness` y los que existan en `package.json`; la suite se ejecuta con `node --test "scripts/harness/test/*.test.ts"` también en CI.

## 6. Revisión previa

Revisión de `spec-reviewer` (contexto limpio) sobre `01` a `04` y el diff de `docs/`: veredicto inicial «cambios necesarios», 8 bloqueantes y 11 observaciones. Todos resueltos en esta versión:

- R1 (plan inejecutable por orden, P3 necesitaba el hash de P8): reordenado; el hash de criterios es P3 y solo antecede a la especificación ligera (P4) y a `new` (P5).
- R2 (`RECHAZO` con `plan:` en nivel ligero): HARNESS_SPEC §3.2 y §4.2 y CA-2 fijan que vuelve siempre a `specification`; se prueba en P5.
- R3 (HC-17 compara con el plan vigente, que ahora es editable) y R4 (`security_review` solo se deducía una vez): R4 se corrige con la deducción vigente en `task start` (P7, CA-7); R3 se declara como riesgo residual en HR-47 y DA-9 de la especificación, con `code-reviewer` como mitigación. **Pendiente de Dani.**
- R5 (DEFINITION_OF_DONE §1 contradecía la regla): reescrita en la v1.3.
- R6 (`hash <id>` y «HC-01 a HC-20» en HARNESS_SPEC): corregidos.
- R7 (mensajes del CLI sin tarea): asignados a P3, P5, P7 y P8; P10 solo trata Markdown.
- R8 (`promote` tras un `reject`): condición mecánica definida (sin paso por `awaiting-approval`, sin `05-approval.md`, sin tareas iniciadas) y HC-01 admite el historial promovido; CA-3.
- O1 (P7 primero): hecho, ahora P1, con «no rebasar `main`» en §3.
- O2, O3, O4, O5, O6, O8, O9, O10(a): incorporadas a CA-2, CA-3, CA-5, CA-7, CA-8, CA-9 y CA-11, a la definición de sección de HARNESS_SPEC §3.3.8 y a P1, P3, P5 y P8.
- O7 (tareas grandes): P3, P5 y P8 se reparten en P3 a P8 (nuevo orden); los ficheros auxiliares (`helpers.ts`, `md.ts`) están en «Ficheros».
- O10(b), (c), (d), (e): aceptadas; TP-19 en TEST_PLAN se actualiza en la consolidación (DA-7).
- Preguntas para Dani (DA-1, DA-2, DA-6, DA-9): marcadas con propuesta en la especificación.
