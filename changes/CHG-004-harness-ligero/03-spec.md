# Especificación · CHG-004 · Harness ligero: dos niveles de tarea y una sola aprobación

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Que cada tarea cueste lo que su riesgo pide: un recorrido corto y un solo fichero de definición para las tareas de bajo riesgo, el recorrido completo solo para base de datos, seguridad, autenticación, IA y el propio harness, y una sola aprobación de Dani por tarea que únicamente se repite si cambian los criterios de aceptación ([01-discovery.md](01-discovery.md)). Se mantienen TDD con evidencia, gates de CI, `code-reviewer`, `security-reviewer` donde toca y ningún push sin permiso. La regla nueva está en HARNESS_SPEC §3.6, §3.3.8, §4.3 y §5.

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| HR-05 | La aprobación aprueba los criterios de aceptación (su hash), no el plan ni `docs/`. | Modificado | HARNESS_SPEC §2 |
| HR-04 | Solo Dani saca un cambio de `awaiting-approval`. | Existente | HARNESS_SPEC §2 |
| HR-06 | Código de producción de una tarea con TDD solo tras un RED registrado. | Existente | HARNESS_SPEC §2 |
| HR-08 | Las guardas fallan en cerrado. | Existente | HARNESS_SPEC §2 |
| HR-25 | Push y PR con puerta. | Existente | HARNESS_SPEC §7 |
| HR-47 | Límite residual: tras la aprobación, el plan puede cambiar de alcance sin que lo vea Dani. | Nuevo | HARNESS_SPEC §13 |
| HC-01 | El historial no salta fases; admite el recorrido ligero y la promoción. | Modificado | HARNESS_SPEC §5 |
| HC-02, HC-04, HC-05 | Secciones, criterios con prueba y gramática del plan, también para la especificación ligera con plan embebido. | Modificado | HARNESS_SPEC §5 |
| HC-06 | Aprobación válida si el hash de criterios coincide; las aprobaciones antiguas se validan como hasta ahora, sin documentos. | Modificado | HARNESS_SPEC §5 |
| HC-16 | Solo `docs` y `harness` suben la versión de un documento compartido. | Modificado | HARNESS_SPEC §5 |
| HC-19 | Las tareas del estado deben estar en el plan; el plan puede tener más. | Modificado | HARNESS_SPEC §5 |
| HC-21 | Un cambio de nivel ligero no toca rutas sensibles, no cita un SEC crítico y no es de tipo `harness`. | Nuevo | HARNESS_SPEC §5 |
| HT-22 a HT-26 | Pruebas del nivel ligero, del hash de criterios, de la edición del plan, de HC-19 y HC-16, y de la compatibilidad con cambios existentes. | Nuevo | HARNESS_SPEC §12 |
| HT-02, HT-06, HT-13, HV-03 | Ampliadas para el recorrido por nivel, el nuevo hash, HC-16 por tipo y la coherencia de las instrucciones. | Modificado | HARNESS_SPEC §12 |

## 3. Criterios de aceptación

Los CA-1 a CA-10 los prueban casos nuevos de la suite del harness (TP-19, con el id HT en el título). CA-11 es de revisión (REV-03, que valida HV-03), con comando y salida literal en `07-verification.md`.

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado un cambio nuevo, cuando se crea con `new` sin `--level`, entonces su nivel es completo si el tipo es `harness` o si es una tarea de F2 o F4 (`T2-xx`, `T4-xx`) y ligero en el resto, y `state.md` lleva `level`; cuando se pasa `--level light` con tipo `harness`, `new` falla citando HC-21; y un `state.md` sin `level` se trata como nivel completo en todas las comprobaciones. | TP-19 (HT-22) | U |
| CA-2 | Dado un cambio ligero, cuando se crea, entonces solo existe `03-spec.md` (plantilla ligera), la fase inicial y el primer registro del historial son `specification`, `advance` comprueba HC-02 a HC-05, HC-16 y HC-21, guarda la solicitud y pasa a `awaiting-approval` sin crear `01`, `02` ni `04`, y el resto del recorrido (aprobación, implementation, verification, completion, done) es el de hoy. | TP-19 (HT-22) | U |
| CA-3 | Dado un cambio ligero cuya especificación lista en «Ficheros» una ruta sensible (`supabase/**`, `src/server/supabase/**`, `src/server/actions/**`, `src/proxy.ts`, `src/server/classifier/**`) o cita un SEC crítico, cuando se ejecuta `advance`, entonces falla con HC-21 y el comando `promote`; y cuando se ejecuta `promote <id>`, entonces el nivel pasa a completo, la fase vuelve a `discovery`, se crean `01`, `02` y `04` desde sus plantillas, el fichero ligero se conserva como `03-spec-light.md` sin que lo lea ninguna comprobación, y `promote` falla si el cambio ya pidió aprobación. | TP-19 (HT-22) | U |
| CA-4 | Dado un cambio de nivel completo (o sin `level`), cuando recorre sus fases, entonces el recorrido, los artefactos y las comprobaciones de salida de cada fase son los de la v1.4, salvo lo que cambian los demás CA. | TP-19 (HT-02) | U |
| CA-5 | Dado un cambio aprobado, cuando se modifica el plan, una sección de la especificación distinta de los criterios, un documento de `docs/` (también por un rebase que trae líneas de otro cambio) o la línea `Estado` de un documento, entonces la aprobación sigue válida (HC-06 en verde, el hook no bloquea producción); cuando se modifica un criterio de aceptación (texto, prueba o nivel), se añade o se quita uno, entonces la aprobación deja de ser válida con el motivo «los criterios de aceptación han cambiado desde la aprobación» y el hook bloquea producción; y el hash es el mismo con LF o CRLF. | TP-19 (HT-23) | U |
| CA-6 | Dado un cambio en `implementation` o `verification`, cuando se edita `04-plan.md` (completo) o `03-spec.md` (en ambos niveles), entonces el hook lo permite; cuando se edita `01-discovery.md` o `02-impact.md`, en `awaiting-approval` o en `completion`, entonces lo deniega como hoy; y cuando se cambian los criterios, `reopen --to specification`, `advance` y la aprobación de Dani devuelven la aprobación a un estado válido. | TP-19 (HT-23, HT-24) | U |
| CA-7 | Dado un cambio en implementación al que el plan le añade una tarea (por ejemplo, para corregir un hallazgo del revisor), cuando se ejecuta `task start` de la nueva tarea, entonces se añade a `state.md` y se puede completar su ciclo TDD sin `reopen`; HC-19 acepta que el plan tenga tareas que el estado aún no tiene y rechaza una tarea del estado que ya no está en el plan; `advance` a `verification` falla mientras alguna tarea del plan no esté `done` (también las que nunca se iniciaron); y desde `verification`, HC-19 exige que todas las tareas del plan estén en el estado. | TP-19 (HT-24, HT-25) | U |
| CA-8 | Dado un cambio de tipo `docs` o `harness`, cuando modifica un documento normativo sin subir su versión, entonces HC-16 falla como hoy; dado un cambio de otro tipo con campo `level`, cuando sube la versión de la línea `Estado` de un documento normativo, entonces HC-16 falla indicando que la sube la consolidación y que su §7 debe poner `pendiente`; dado un cambio sin campo `level`, entonces HC-16 no exige ni prohíbe la subida; y en ningún caso HC-16 ni la validez de la aprobación miran el contenido de un documento de `docs/` más allá de su lista en la §7. | TP-19 (HT-25) | U |
| CA-9 | Dado un cambio creado antes de este (sin `level`, con aprobación o solicitud que tienen `plan_sha256` no vacío), cuando se ejecutan `status`, `check`, el hook de escritura y `approve`, entonces siguen funcionando: la aprobación es válida mientras su especificación y su plan completos no cambien, un cambio en un documento de `docs/` no la invalida, y una solicitud pendiente antigua se aprueba con `approve` y queda con el formato antiguo. La prueba usa un `state.md` y un `05-approval.md` con el formato de la v1.4. | TP-19 (HT-26) | U |
| CA-10 | Dado el harness tras el cambio, cuando se ejecutan las pruebas de la puerta, entonces `advance` sigue sin salir de `awaiting-approval`, `APRUEBO` solo aprueba en la fase y con el hash correctos y no desde una sesión no interactiva, `approve` sin TTY falla, `git push` y `gh pr create` se deniegan antes de la aprobación y fusionar se deniega siempre (HT-03, HT-04, HT-05, HT-19 de hoy, sin cambios en sus expectativas). | TP-19 (HT-03, HT-04, HT-05, HT-19) | U |
| CA-11 | Dadas las instrucciones para agentes, cuando se buscan las reglas de aprobación, niveles y versión, entonces `CLAUDE.md`, las skills `dev-flow` (SKILL, `phases.md` y plantillas), `sdd-workflow`, `tdd-workflow`, `implementation`, `verification` y `code-review`, los subagentes, `.claude/rules/change-records.md`, `changes/README.md` y los mensajes del CLI dicen lo mismo que HARNESS_SPEC §3.6, §4.3 y HC-16: dos niveles con su regla, una sola aprobación ligada a los criterios, el plan se ajusta sin reabrir, `spec-reviewer` solo en el nivel completo, y solo `docs` y `harness` suben la versión. Ninguna dice que cualquier cambio de la especificación o del plan invalida la aprobación. | REV-03 (HV-03: `git grep -n -i -E "aprobaci|reopen|versi|spec-reviewer" -- CLAUDE.md .claude changes/README.md scripts/harness/lib` y lectura de cada coincidencia) | REV |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | `level` es un campo **opcional** de `state.md`; su ausencia es el nivel completo y marca «cambio anterior a la v1.5». | Los cambios ya creados (T1-05, T2-01, T3-01) siguen siendo válidos sin editarlos, y el campo sirve además para saber qué regla de HC-16 se aplica. | Campo obligatorio con migración de los `state.md` existentes: obligaría a tocar carpetas y worktrees ajenos. |
| DD-2 | El nivel ligero salta `discovery`, `impact` y `planning` y su especificación lleva el plan embebido (sección «3. Tareas», misma gramática de §3.3.4). | Es lo que pidió Dani (un fichero, menos fases) y reutiliza el parser y todas las comprobaciones del plan. | Mantener las fases con ficheros cortos: sigue costando tres `advance` y tres confirmaciones. |
| DD-3 | El hash que Dani aprueba es el de la sección de criterios de aceptación de `03-spec.md` (en ambos niveles), normalizado según §3.3.8. `request_spec_sha256` y `spec_sha256` guardan ese hash; `plan_sha256` y `docs_sha256` quedan vacíos en lo nuevo. | Lo que Dani decide al aprobar es qué comportamiento se entregará; el plan es cómo, y puede ajustarse (DA-2). Mantener los campos vacíos evita cambiar el parser de `05-approval.md` y de `state.md`. | Hash de especificación y plan completos (lo pedido literalmente como mínimo): cualquier ajuste del plan reabre. Hash del documento de `docs/`: es la causa de las reaprobaciones por rebase. |
| DD-4 | Una aprobación o solicitud con `plan_sha256` no vacío es **antigua** y se valida por los hashes completos de `03-spec.md` y `04-plan.md`, sin mirar `docs_sha256`. | Los cambios existentes no pueden reaprobarse por un cambio de proceso; mirar `docs` es justo lo que se quita. | Reaprobar todo lo abierto al fusionar. |
| DD-5 | La edición de `03-spec.md` y `04-plan.md` se permite en `implementation` y `verification`; lo que protege la aprobación es el hash de criterios, no el bloqueo de escritura. | El bloqueo por fase impedía justo los ajustes que ahora son válidos, y el hash ya invalida lo que sí necesita reaprobación. | Mantener el bloqueo y relajar solo el hash: obligaría a `reopen` para mover un fichero del plan. |
| DD-6 | `task start` sincroniza las tareas del plan con `state.md`: añade las nuevas como `pending`, quita las `pending` que ya no están y falla si una tarea iniciada o hecha desaparece del plan. | Permite añadir la tarea de un hallazgo sin comando nuevo ni reapertura, y mantiene el historial TDD atribuible. | Comando `plan-sync` aparte: un paso más que olvidar. |
| DD-7 | La versión de los documentos compartidos la suben solo los cambios `docs` y `harness`; los demás ponen `pendiente` en su §7 y la consolidación la sube (DA-7). Sin tooling nuevo (ni sección en el índice, ni lista de excepciones). | Elimina el choque de los carriles en la línea `Estado`. Reutiliza la idea de CHG-003 sin su endurecimiento. | Hash sobre el diff propio y pendientes en `changes/INDEX.md` (CHG-003): más código y más superficie que mantener. |
| DD-8 | Las ediciones de `docs/` de este cambio se hacen en la fase de especificación, antes de pedir la aprobación. | Este cambio corre con el harness de hoy: tocar `docs/` después invalidaría su propia aprobación. | Editar `docs/` en implementación. |

## 5. Contratos

No usa ni cambia contratos C-01 a C-10. Cambia contratos internos del harness, definidos en HARNESS_SPEC: el formato de `state.md` (campo `level`, §3.3.1), el de la especificación ligera (§3.3.2), la fórmula de los hashes (§3.3.8), la validez de la aprobación (§4.3) y las reglas HC-01, HC-02, HC-04 a HC-06, HC-16, HC-19 y HC-21 (§5).

## 6. Fuera de alcance

- Quitar o debilitar TDD, `verify`, CI, `code-reviewer`, `security-reviewer`, HR-04, HR-25, los canales de §4.2 o las reglas de §8.2.
- Cambiar los worktrees o los cambios de los carriles en marcha, o consolidar sus versiones: la consolidación es un cambio `docs` posterior (DA-7).
- Clasificar las tareas del backlog una a una, o añadir una columna de nivel a TASK_BREAKDOWN.
- Automatizar la promoción de una tarea ligera con reformateo del contenido (DA-5).
- Cancelar CHG-003 o borrar su rama: lo decide Dani; este cambio solo reutiliza ideas.
- Firma de la aprobación (HD-05).
- Aligerar `07-verification.md` y `08-completion.md`: siguen igual en ambos niveles.
- Actualizar TEST_PLAN: TP-19 cita «HT-01 a HT-21»; HT-22 a HT-26 entran en la suite sin tocar TEST_PLAN (es un documento en disputa entre carriles) y su texto se pondrá al día en la consolidación (DA-7).

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/HARNESS_SPEC.md` | v1.4 | v1.5 | §1 y §2 (HR-05); §3.1 y §3.2 (recorrido ligero y promoción); §3.3.1, §3.3.2, §3.3.4, §3.3.5 y §3.3.8 (campo `level`, especificación ligera, hash de criterios, compatibilidad); §3.6 nueva (niveles); §4.1 y §4.3 (solicitud y validez); §5 (HC-01, HC-02, HC-04 a HC-06, HC-16, HC-19 y HC-21 nueva); §6 (`new --level`, `promote`, `task start`); §11 (zona de definición); §12 (HT-22 a HT-26, HT-02, HT-06, HT-13, HV-03); §13 (HR-47, HR-44). |
| `docs/DEFINITION_OF_DONE.md` | v1.2 | v1.3 | §2.1: un contrato cambiado se registra en la §7 de la especificación; la versión del documento la sube la consolidación, salvo en un cambio `docs` o `harness`. |
| `docs/process/DEV_FLOW.md` | v1.3 | v1.4 | §1 y §3: dos niveles y una sola aprobación; §2 (quién revisa en cada nivel); nueva sección de qué reabre y qué no. |

## 8. Decisiones abiertas

> **DA-1.** ¿Cómo se decide el nivel de una tarea? **Propuesta:** por defecto, completo si el tipo es `harness` o la tarea es de F2 (base de datos y autenticación) o F4 (IA), y ligero en el resto; además HC-21 impide mecánicamente que sea ligera una tarea cuyo plan toque `supabase/**`, `src/server/supabase/**`, `src/server/actions/**`, `src/proxy.ts` o `src/server/classifier/**` o cuya especificación cite un SEC crítico, y siempre se puede elegir completo con `--level full`. Alternativa: columna «nivel» en TASK_BREAKDOWN por tarea (más explícito, pero obliga a clasificar el backlog entero y a mantenerlo).

> **DA-2.** ¿Qué cubre el hash de la aprobación? **Propuesta:** solo la sección de criterios de aceptación de la especificación (DD-3): lo aprobado es qué comportamiento se entrega, con su prueba y su nivel. Alternativa: especificación y plan completos (es lo mínimo que pedía el encargo): más estricta, pero un ajuste de redacción del plan o una tarea añadida por un hallazgo del revisor vuelve a pedir `APRUEBO`.

> **DA-3.** ¿Cómo siguen válidos los cambios ya creados? **Propuesta:** DD-1 y DD-4: sin `level` es completo; la aprobación o solicitud antigua se valida por especificación y plan completos sin mirar `docs/`; HC-16 no exige ni prohíbe la versión para ellos. Los carriles que ya subieron la versión de un documento resolverán a mano, una última vez, el conflicto de la línea `Estado` al fusionar. Alternativa: aplicarles ya el hash de criterios (necesita reescribir sus aprobaciones, que solo Dani puede firmar).

> **DA-4.** ¿Se quita HC-19 o se relaja? **Propuesta:** se relaja (CA-7): sigue comprobando que el registro TDD es coherente (una tarea en curso, un CHECK por tarea hecha, aprobación presente desde implementation, índice igual al generado), que toda tarea del estado está en el plan y, desde `verification`, que toda tarea del plan está en el estado. Se quita solo la igualdad estricta de listas, que era la que obligaba a reabrir. Alternativa: quitar HC-19 entero; se perdería la protección contra un `state.md` o un registro TDD editados a mano (HR-02, HR-03).

> **DA-5.** ¿Cómo se pasa de ligero a completo? **Propuesta:** `promote <id>` solo antes de pedir la aprobación (CA-3): conserva el fichero ligero como `03-spec-light.md` para que lo reaproveches a mano. Si ya había aprobación y el alcance resulta sensible, es un cambio de alcance: `cancel` y cambio nuevo. Alternativa: `promote` que reescriba solo el contenido (más código para un caso raro).

> **DA-6.** ¿Este cambio necesita `security-reviewer`? Relaja una guarda (HR-05) aunque no toca ningún SEC. **Propuesta:** no; `code-reviewer` revisa con una lista explícita (HR-04, HR-25, §4.2 y §8.2 intactos, HC-06 sigue fallando en cerrado, la compatibilidad con aprobaciones antiguas no abre un hueco) y `state.md` queda en `security_review: not-required`. Alternativa: marcarlo `required` para que `security-reviewer` lo revise también.

> **DA-7.** ¿Quién sube la versión de los documentos compartidos y cuándo? **Propuesta:** un cambio `docs` de consolidación que abre el coordinador al cerrar cada oleada de TASK_BREAKDOWN §2 (o antes, si lo pides): busca las filas «pendiente» de la §7 de los cambios cerrados, aplica un solo `v<n+1>` por documento y lo registra en su línea `Estado`. Sin comando nuevo. Los cambios `harness` también pueden subirla, como este. Alternativa: un comando `consolidate` del CLI (se puede añadir después si resulta pesado).

> **DA-8.** Los cambios de tipo `deps`, `docs`, `fix`, `chore` y `refactor`: ¿pueden ser ligeros? **Propuesta:** sí, salvo que HC-21 diga lo contrario; `docs` sigue subiendo versión (DD-7). Solo `harness` es siempre completo. Alternativa: completo también para `deps` (toca `package.json` y el audit).
