# HARNESS_SPEC: flujo de desarrollo controlado para agentes

| | |
| --- | --- |
| Estado | Borrador v1.15, 22/12/2026 (CHG-010: el gate `db` ejecuta en local solo las pruebas de base de datos de la tarea y deja la suite completa al job `db` de la CI, §6.2; `scripts/harness/**` ya no lo activa; `--full-db`; HT-36, HT-37; HV-10). v1.14, 22/12/2026 (T6-03 con T2-14: `e2e.yml` con el job `e2e` y `bundle.yml` con el job `bundle`, §10; HT-34, HT-35; HV-09). v1.13, 22/12/2026 (CHG-009: gate `harness-tests` y `--full-harness` en `verify`, §6.2 y §6.3; la suite completa del harness es de la CI y «CI en verde» condiciona la verificación; §10 lo remite a §6.3; HT-32, HT-33, HV-08; los permisos de push no cambian). v1.12, 22/12/2026 (CHG-011: la concurrencia de `harness.yml` incluye el evento, §10; HT-31; HV-07). v1.11, 22/12/2026 (T2-09: `db.yml` con el job `db` de pruebas de base de datos en CI, §10; HT-30; HV-06). v1.10, 21/12/2026 (T1-06: `quality.yml` añade `test:unit`, build y `npm audit --audit-level=high`, §10; HT-29 modificado; HV-05). v1.9, 21/12/2026 (CHG-008: workflow `quality.yml` con typecheck, lint y `format:check` en CI, §10; HT-29, HV-04). v1.8, 21/12/2026 (CHG-007: HR-47 recoge el riesgo residual aceptado en CHG-004). v1.7, 21/12/2026 (CHG-006: `back` también vuelve de `done` a `verification` mientras el PR no está fusionado, §3.2, §4.3 y §6; `done` significa «PR abierto y listo para fusionar»; ayuda de HC-09 en `done`; HT-27 remite a HT-28 para `done`; HT-28). v1.6, 20/12/2026 (CHG-005: `back` también vuelve de `completion` a `verification` para reverificar tras integrar `main`, §3.2, §4.3 y §6; HC-09 sin cambio de regla y con ayuda que lo indica; HT-27). v1.5, 20/12/2026 (CHG-004, harness ligero: dos niveles de tarea, §3.6; una sola aprobación ligada a los criterios de aceptación, HR-05, §3.3.8 y §4.3, sin hash de `docs/`; el plan y la especificación se ajustan sin reabrir, §11; HC-19 relajada; HC-16 por tipo; HC-21 nueva; HT-22 a HT-26; HR-47). v1.4, 20/12/2026 (CHG-002: §3.5 con una sola ruta de worktree, `.worktrees/<id>`). v1.3, 19/12/2026 (CHG-001: §3.5 admite el worktree dentro del repositorio, en `.worktrees/<id>`). v1.2, 19/12/2026 (T1-09: §1 y §4.4 con el arranque real, BI-01; HD-03 superada; HR-25 con lista blanca MCP de Supabase y de Vercel (de Vercel, 12 nombres exactos; regla de PR solo para GitHub) y HT-20; `.gitattributes` y `changes/README.md` en la zona harness; HV en el catálogo §3.4; HT-09 en Windows; HT-17 con umbral por plataforma; HC-08 cuenta `scripts/harness/test/` en cambios harness y HT-21; HV-03 nueva; formato de HD-01. v1.1: kit por excepción de Dani, HD-01; push y PR con puerta, HR-25; trabajo en paralelo, §3.5) |
| Fuentes | [DEFINITION_OF_DONE](DEFINITION_OF_DONE.md) · [IMPLEMENTATION_PLAN](IMPLEMENTATION_PLAN.md) §5, §6.4, DP-02, DP-08, DP-15 · [TASK_BREAKDOWN](TASK_BREAKDOWN.md) §1 · [TEST_PLAN](TEST_PLAN.md) · documentación oficial de Claude Code citada al final |
| Documentos relacionados | [DEV_FLOW](process/DEV_FLOW.md) · `CLAUDE.md` · `.claude/skills/dev-flow/SKILL.md` |

Este documento especifica el **harness**: el conjunto de reglas, ficheros de estado, comprobaciones automáticas, hooks de Claude Code y jobs de CI que obligan a que cada implementación siga las ocho fases de [DEV_FLOW](process/DEV_FLOW.md), con especificación y plan aprobados por Dani antes de escribir código y con TDD durante la implementación. La implementación viene en el propio kit (`scripts/harness/`, `.claude/settings.json`, `.githooks/` y `.github/workflows/harness.yml`), escrita por excepción autorizada por Dani (HD-01), confirmada en `main` con la base inicial del repositorio y validada en T1-09 (§4.4). Cualquier cambio posterior del harness es un cambio de tipo `harness` (HR-09) que mantiene este documento y la implementación de acuerdo.

## 1. Objetivos y no objetivos

| Objetivo | Cómo se consigue |
| --- | --- |
| Ninguna línea de producción sin especificación y plan aprobados | Puerta de aprobación ligada a los criterios de aceptación por hash (§4) y bloqueo de escritura por zonas (§7, §11) |
| La aprobación solo puede darla una persona | Dos canales que el modelo no puede accionar: el prompt de Dani y una CLI que exige terminal interactiva (§4.2) |
| TDD comprobable | Registro RED → GREEN → REFACTOR ejecutado por el CLI, no escrito a mano (§3.3.6), y bloqueo de código de producción sin RED previo (§7) |
| El estado vive en el repositorio | Carpeta por cambio en `changes/`, versionada; el contexto de cada sesión se reconstruye desde ella (§3, §7) |
| Todo lo comprobable mecánicamente, comprobado | 21 comprobaciones `HC-xx` ejecutadas al avanzar de fase, en los hooks, en los git hooks y en CI (§5) |
| El coste del flujo es proporcional al riesgo de la tarea | Dos niveles (§3.6): ligero, con un solo fichero de definición y sin `spec-reviewer`; completo, para base de datos, seguridad, autenticación, IA y el harness. Una sola aprobación por tarea (§4.3) |
| Nada sale del equipo sin aprobación | `git push` solo tras la aprobación, PR solo en `completion`, fusionar nunca (HR-25, §8, §9) |
| Varios cambios a la vez sin mezclarse | Un cambio por rama y por worktree; cada sesión ve y protege solo el suyo (§3.5) |

**No objetivos.** El harness no sustituye la revisión humana del PR, no decide sobre el contenido de una especificación y no es una barrera de seguridad frente a un agente que intente evadirlo a propósito: es una barrera frente a la deriva y el error (§13).

## 2. Principios

| Id | Principio |
| --- | --- |
| HR-01 | Un cambio es la unidad de trabajo: una tarea del backlog (`T<fase>-<nº>`) o un cambio no planificado (`CHG-<nnn>`), con una rama, una carpeta en `changes/` y un PR. |
| HR-02 | El estado del cambio se guarda en ficheros versionados. Nada que haga falta para continuar el trabajo vive solo en la conversación. |
| HR-03 | Las transiciones de fase las hace el CLI del harness tras comprobar los criterios de salida. Nadie edita la fase a mano. |
| HR-04 | La transición `awaiting-approval → implementation` solo la puede provocar Dani. Ninguna skill, subagente ni comando que el modelo pueda ejecutar la produce. |
| HR-05 | La aprobación aprueba un contenido concreto: los criterios de aceptación de la especificación (su hash, §3.3.8). Si cambian, la aprobación deja de valer. El plan, el resto de la especificación y los documentos de `docs/` pueden cambiar sin reaprobar: un rebase, una subida de versión o un ajuste del plan no reabren el cambio. |
| HR-06 | El código de producción de una tarea con TDD obligatorio solo se escribe después de un RED registrado por el CLI. |
| HR-07 | Toda comprobación que se pueda automatizar se automatiza y se ejecuta en al menos dos sitios: localmente (CLI, hook o git hook) y en CI. CI es la fuente de verdad. |
| HR-08 | Las guardas fallan en cerrado: ante un error interno, el hook deniega la escritura en zonas controladas y explica cómo seguir. |
| HR-09 | El propio harness (reglas, skills, hooks, scripts, workflows) solo cambia mediante un cambio de tipo `harness` aprobado. |
| HR-10 | Las especificaciones de `docs/` mandan sobre el código y sobre este harness. Si chocan, se para y se pide decisión a Dani. |

## 3. Modelo de estado

### 3.1 Registro de cambios

| Elemento | Convención | Ejemplo |
| --- | --- | --- |
| Id de cambio | Tarea del backlog: `T<fase>-<nn>`. Cambio no planificado: `CHG-<nnn>` correlativo. | `T3-04`, `CHG-007` |
| Carpeta | `changes/<id>-<slug>/`, slug en minúsculas, inglés, kebab-case, ≤ 40 caracteres. | `changes/T3-04-assign-confirm/` |
| Rama | `<id en minúsculas>-<slug>` (DEFINITION_OF_DONE §1). | `t3-04-assign-confirm` |
| Cambio activo | El de la rama actual. En `main` no hay cambio activo. | |
| Índice | `changes/INDEX.md`, generado por el CLI; nunca se edita a mano. | |

Tipos de cambio (`type`): `feature`, `fix`, `refactor`, `docs`, `harness`, `deps` y `chore`. `deps` es el único que puede modificar dependencias después de T1-02 (DP-15). `harness` es el único que puede modificar la zona de harness (HR-09).

Ficheros de una carpeta de cambio:

| Fichero | Fase que lo crea | Quién lo escribe |
| --- | --- | --- |
| `state.md` | `new` | Solo el CLI |
| `01-discovery.md` | discovery (solo nivel completo) | Claude |
| `02-impact.md` | impact (solo nivel completo) | Claude |
| `03-spec.md` | specification. En el nivel ligero lleva también el plan (§3.6) | Claude |
| `04-plan.md` | planning (solo nivel completo) | Claude |
| `05-approval.md` | awaiting-approval → implementation | Solo los canales humanos (§4.2) |
| `06-tdd-log.md` | implementation | Solo el CLI |
| `07-verification.md` | verification | Claude, salvo el bloque generado (§3.3.7), que escribe el CLI |
| `08-completion.md` | completion | Claude |

### 3.2 Fases y transiciones

```mermaid
stateDiagram-v2
    [*] --> discovery: harness new
    discovery --> impact: advance
    impact --> specification: advance
    specification --> planning: advance
    planning --> awaiting_approval: advance (solicitud)
    awaiting_approval --> implementation: APRUEBO (Dani)
    awaiting_approval --> specification: RECHAZO (Dani)
    implementation --> verification: advance
    verification --> implementation: back
    completion --> verification: back
    verification --> completion: advance
    completion --> done: advance
    done --> verification: back (PR sin fusionar)
    implementation --> specification: reopen
    verification --> specification: reopen
    done --> [*]
```

| De | A | Quién | Comando | Comprobaciones (§5) |
| --- | --- | --- | --- | --- |
| — | discovery | Claude | `new` | Id libre, rama creada desde `main` actualizado |
| discovery | impact | Claude | `advance` | HC-01, HC-02 (01) |
| impact | specification | Claude | `advance` | HC-02 (02), HC-03 |
| specification | planning | Claude | `advance` | HC-02 (03), HC-03, HC-16 (los documentos listados existen y tienen la versión subida) |
| planning | awaiting-approval | Claude | `advance` | HC-02 (04), HC-03, HC-04, HC-05, HC-21. Guarda la solicitud con el hash de criterios (§3.3.8) |
| awaiting-approval | implementation | **Dani** | `APRUEBO <id>` o `approve` | HC-06 contra la solicitud |
| awaiting-approval | specification o planning (en el nivel ligero, siempre `specification`) | **Dani** | `RECHAZO <id>: <motivo>` | Ninguna; el motivo queda en `05-approval.md` |
| implementation | verification | Claude | `advance` | Todas las tareas `done`; HC-08 |
| verification | implementation | Claude | `back` | Ninguna. La aprobación sigue valiendo |
| completion | verification | Claude | `back` | Ninguna. La aprobación sigue valiendo y `08-completion.md` se conserva. Se usa para volver a ejecutar `verify` sobre el código integrado tras un rebase o un merge de `main` (§4.3) |
| verification | completion | Claude | `advance` | HC-09, HC-10, todos los criterios de aceptación con evidencia |
| completion | done | Claude | `advance` | HC-02 (08), HC-11 |
| done | verification | Claude | `back` | Solo si el PR no está fusionado: el `state.md` del cambio en `origin/main` (o `main` si no hay remoto) no existe o no está en `done`; sin rama base, falla en cerrado. La aprobación, `07-verification.md` y `08-completion.md` se conservan. Se usa para reverificar tras integrar `main` (§4.3) |
| awaiting-approval, implementation, verification, completion | specification o planning | Claude o Dani | `reopen --to <fase> --reason "…"` | Borra la solicitud. Se usa cuando cambian los criterios de aceptación (con otros cambios del plan o de la especificación no hace falta, §4.3) y, desde `awaiting-approval`, cuando Dani responde con comentarios en lugar de `APRUEBO`/`RECHAZO` |
| cualquiera | cancelled | Claude, a petición de Dani | `cancel --reason "…"` | Ninguna |

**Recorrido del nivel ligero** (§3.6). Empieza en `specification` y salta `discovery`, `impact` y `planning`; el resto es igual:

| De | A | Quién | Comando | Comprobaciones (§5) |
| --- | --- | --- | --- | --- |
| — | specification | Claude | `new --level light` | Id libre, rama creada desde `main` actualizado. El historial empieza en `specification` |
| specification | awaiting-approval | Claude | `advance` | HC-02, HC-03, HC-04, HC-05, HC-16 y HC-21 sobre `03-spec.md`. Guarda la solicitud con el hash de criterios |
| specification | discovery | Claude | `promote` | Solo antes de pedir la aprobación y solo en nivel ligero: pasa el cambio a nivel completo (§3.6) |

`done` significa «PR abierto y listo para fusionar», no «fusionado»: HC-20 lo exige en la rama para fusionar y después de la fusión no se escribe en `main`. Un cambio fusionado ya no sale de `done`.

`reopen` desde un cambio ligero solo admite `--to specification`. El resto de transiciones (aprobación, `back`, `advance` hasta `done`, `cancel`) son las de la tabla anterior.

`blocked` no es una fase: es una marca (`block --reason` / `unblock`) que conserva la fase y aparece en el índice y en el contexto de cada sesión.

### 3.3 Formatos

Todos los artefactos son Markdown. Los campos que lee el CLI usan formatos estrictos y pequeños para que el parser no necesite dependencias.

#### 3.3.1 `state.md`

Frontmatter YAML plano (`clave: valor`, sin anidar, sin listas) con estos campos:

| Campo | Valores |
| --- | --- |
| `id`, `title`, `type`, `branch` | Según §3.1 |
| `level` | `light` o `full` (§3.6). **Opcional**: si falta, el cambio es de nivel completo y anterior a la v1.5 (no se le aplica la regla nueva de HC-16 ni la de HC-21). Lo escribe `new` y lo cambia `promote` |
| `source` | `backlog` o `ad-hoc` |
| `phase` | `discovery`, `impact`, `specification`, `planning`, `awaiting-approval`, `implementation`, `verification`, `completion`, `done`, `cancelled` |
| `blocked`, `blocked_reason` | `true`/`false` y texto |
| `security_review` | `required` o `not-required`. Lo fija `advance` desde impact (y, en el nivel ligero, desde `specification`); `task start` y `advance` a `verification` lo vuelven a deducir del plan vigente y solo lo suben a `required`, nunca lo bajan: `required` si el impacto cita un SEC crítico o el plan toca `supabase/**`, `src/server/supabase/**`, `src/server/actions/**`, `src/proxy.ts` o `src/server/classifier/**` |
| `current_task` | Id de tarea del plan en curso (`P3`) o vacío |
| `request_spec_sha256`, `request_plan_sha256`, `request_docs_sha256`, `requested_at` | Solicitud de aprobación (§4.1). Desde la v1.5, `request_spec_sha256` es el hash de los criterios de aceptación (§3.3.8) y los otros dos hashes quedan vacíos; una solicitud con `request_plan_sha256` no vacío es **antigua** (§4.3) |
| `created_at`, `updated_at` | ISO 8601 UTC |

Cuerpo, generado por el CLI: `## Tareas` (tabla id, título, estado, último registro TDD), `## Historial` (fecha, de, a, actor, nota) y `## Bitácora` (notas añadidas con `note`: decisiones tomadas, siguiente paso, bloqueos).

Estados de tarea: `pending → in-progress → red → green → done`. Tras `green` se admite un nuevo `red` (otro caso de prueba de la misma tarea). Una tarea con `TDD: no aplica` pasa de `in-progress` a `done`.

#### 3.3.2 Secciones obligatorias

Cada artefacto tiene secciones `##` obligatorias. Una sección está completa si tiene contenido distinto de la plantilla y no contiene el marcador `RELLENAR`. Se admite `No aplica: <motivo>` con un motivo de al menos 10 caracteres.

| Artefacto | Secciones obligatorias |
| --- | --- |
| `01-discovery.md` | Qué se quiere cambiar · Por qué · Problema que resuelve · Origen · Fuera de alcance · Preguntas abiertas |
| `02-impact.md` | Requisitos · Arquitectura · Modelo de datos · Seguridad · Clasificador IA · Funcionalidades afectadas · Dependencias y contratos · Riesgos · Skills aplicadas |
| `03-spec.md` | 1. Objetivo · 2. Requisitos · 3. Criterios de aceptación · 4. Decisiones de diseño · 5. Contratos · 6. Fuera de alcance · 7. Documentos de especificación afectados · 8. Decisiones abiertas |
| `03-spec.md` (nivel ligero) | 1. Objetivo · 2. Criterios de aceptación · 3. Tareas · 4. Fuera de alcance · 5. Documentos de especificación afectados · 6. Decisiones abiertas |
| `04-plan.md` | 1. Estrategia · 2. Tareas · 3. Orden y paralelismo · 4. Riesgos del plan · 5. Definition of Done aplicable · 6. Revisión previa |
| `07-verification.md` | 1. Quality gates · 2. Criterios de aceptación · 3. Definition of Done · 4. Revisión de código · 5. Revisión de seguridad · 6. Ficheros fuera del alcance del plan |
| `08-completion.md` | 1. Resumen · 2. Documentación actualizada · 3. Trazabilidad · 4. Estado del proyecto · 5. Desviaciones · 6. Trabajo nuevo propuesto · 7. Pull request |

#### 3.3.3 Especificación (`03-spec.md`)

- **Especificación ligera (§3.6)**: las mismas reglas, con las secciones de su fila de §3.3.2; la sección «Criterios de aceptación» es la «2.» y la «Documentos de especificación afectados» la «5.», y la sección «3. Tareas» sigue la gramática de §3.3.4. En lo que sigue, «§3» y «§7» de la especificación se leen por el título de sus secciones.
- **§3 Criterios de aceptación**: tabla `| Id | Criterio | Prueba | Nivel |`. `Id` es `CA-<n>`, local al cambio. `Criterio` sigue *Dado / Cuando / Entonces*. `Prueba` es un id existente (`AT-xx`, `TP-xx`, `VER-xx`) o uno nuevo que la §7 añade a TEST_PLAN. `Nivel` es U, DB, E2E, EVAL, SMOKE o REV.
- **§7 Documentos de especificación afectados**: tabla `| Documento | Versión anterior | Versión nueva | Cambio |`, con la ruta entre comillas invertidas (`` `docs/DATA_MODEL.md` ``), o `Ninguno.` En un cambio que no es `docs` ni `harness`, «Versión nueva» es `pendiente`: la versión la sube la consolidación (HC-16, DA-7 de CHG-004).
- **§8 Decisiones abiertas**: cada una como bloque `> **DA-<n>.** <pregunta> **Propuesta:** <opción recomendada y motivo>`. Aprobar la especificación aprueba las propuestas; para otra opción, Dani rechaza y la indica.

#### 3.3.4 Plan (`04-plan.md`)

Cada tarea es un encabezado `### P<n> · <título>` seguido de esta lista exacta:

```text
- **Depende de:** — | P1, P2
- **Ficheros:** `ruta o glob`, `ruta o glob`
- **Pruebas:** AT-43, TP-15
- **Comando:** `npm run test:unit -- tests/unit/config.test.ts`
- **TDD:** obligatorio | no aplica: <motivo>
- **DoD:** §2, §3.3
- **Hecho cuando:** <condición verificable>
```

`Comando` ejecuta solo las pruebas de la tarea. Es obligatorio si `TDD: obligatorio`; si no aplica, es la comprobación que demuestra `Hecho cuando`. El progreso no se marca en el plan: el progreso vive en `state.md`.

**El plan se ajusta sin reabrir.** Tras la aprobación el plan (`04-plan.md`, o la sección «3. Tareas» de la especificación ligera) puede cambiar mientras no cambien los criterios de aceptación (HR-05): añadir una tarea (por ejemplo, para corregir un hallazgo del revisor), partir una, cambiar sus ficheros o sus comandos. `task start` sincroniza `state.md` con el plan (§6). No se puede quitar ni renombrar una tarea ya iniciada. HC-17 sigue exigiendo justificar los ficheros que el plan no lista; ampliar el alcance de lo que Dani aprobó es cambiar un criterio y, por tanto, reabrir (HR-47).

#### 3.3.5 Aprobación (`05-approval.md`)

Frontmatter con la decisión vigente y, en el cuerpo, la tabla `## Historial` con todas las decisiones anteriores:

| Campo | Contenido |
| --- | --- |
| `change` | Id del cambio |
| `decision` | `approved` o `rejected` |
| `approver` | `git config user.name` de la máquina donde se aprueba |
| `channel` | `prompt` o `cli` |
| `at` | ISO 8601 UTC |
| `spec_sha256`, `plan_sha256`, `docs_sha256` | Hashes aprobados. Desde la v1.5, `spec_sha256` es el hash de los criterios de aceptación y los otros dos van vacíos; una aprobación con `plan_sha256` no vacío es **antigua** (§4.3) |
| `reason` | Obligatorio si `rejected` |

#### 3.3.6 Registro TDD (`06-tdd-log.md`)

Tabla que solo crece: `| # | Fecha (UTC) | Tarea | Paso | Comando | Salida | Pruebas | Commit |`. `Paso` es `RED`, `GREEN`, `REFACTOR` o `CHECK` (tareas sin TDD). `Salida` resume código de salida y recuento de pruebas fallidas y pasadas. `Commit` es el `HEAD` corto, con `+` si el árbol estaba sucio.

#### 3.3.7 Bloque generado de verificación

El CLI escribe los resultados de `verify` en `07-verification.md` entre `<!-- harness:gates:start -->` y `<!-- harness:gates:end -->`: tabla de gates (gate, comando, resultado, duración), commit verificado y si el árbol estaba limpio. Nadie más edita ese bloque.

#### 3.3.8 Normalización y hashes

Antes de calcular un SHA-256 se normaliza el texto: UTF-8 sin BOM, fines de línea LF y un único salto final. La normalización evita que `core.autocrlf` en Windows invalide aprobaciones.

**Hash de aprobación (desde la v1.5).** Es el SHA-256 del texto normalizado de la sección «Criterios de aceptación» de `03-spec.md` (la «3.» en el nivel completo, la «2.» en el ligero): desde la línea siguiente al encabezado hasta el siguiente encabezado de nivel `##` (los `###` interiores forman parte de ella), sin comentarios HTML. Si la sección falta, está repetida o queda vacía, el hash no se calcula y la aprobación no es válida (HR-08). Cubre cada criterio con su texto, su prueba y su nivel: cambiar, añadir o quitar un criterio lo cambia; nada más del cambio lo afecta. No hay hash del plan ni de `docs/` (HR-05).

**Hash antiguo (anterior a la v1.5).** Una solicitud o aprobación con `plan_sha256` no vacío guarda el SHA-256 normalizado de `03-spec.md` completo en `spec_sha256`, el de `04-plan.md` completo en `plan_sha256` y uno de los documentos de la §7 en `docs_sha256`. Se sigue validando por los dos primeros, exactamente como en la v1.4, y **`docs_sha256` ya no se comprueba**. Una solicitud antigua pendiente se aprueba con el formato antiguo, para que su aprobación sea coherente con ella; toda solicitud o aprobación nueva usa el hash de criterios.

Documentos **normativos**: PRODUCT_SPEC, FUNCTIONAL_REQUIREMENTS, DOMAIN_MODEL, ARCHITECTURE, DATA_MODEL, AI_SPECIFICATION, SECURITY_SPEC, ACCEPTANCE_TESTS, TEST_PLAN, DEFINITION_OF_DONE, IMPLEMENTATION_PLAN, DEPLOYMENT_PLAN, HARNESS_SPEC y `docs/process/DEV_FLOW.md`. Documentos **de registro**, que se actualizan al cerrar y no forman parte del hash: TASK_BREAKDOWN, TRACEABILITY_MATRIX, README y `changes/INDEX.md`.

### 3.4 Catálogo de identificadores

HC-03 comprueba que todo id citado en un artefacto existe en su documento de definición. El catálogo se construye leyendo las tablas de estos documentos (primera columna con el id):

| Prefijo | Documento que lo define |
| --- | --- |
| RF, RNF | FUNCTIONAL_REQUIREMENTS |
| INV, RN | DOMAIN_MODEL |
| AD | ARCHITECTURE |
| SEC | SECURITY_SPEC §10 |
| AT | ACCEPTANCE_TESTS |
| TP, VER, REV | TEST_PLAN §3 |
| C, DP, IC, IR | IMPLEMENTATION_PLAN |
| T | TASK_BREAKDOWN |
| D, R, A | `analisis/` (04-decisiones, 05-riesgos, 03-ambiguedades-y-supuestos) |
| HR, HC, HD, HT, HV | HARNESS_SPEC |

Un id nuevo solo es válido si la §7 de la especificación del cambio añade el documento que lo define.

### 3.5 Ramas y trabajo en paralelo

- **Una rama por cambio, siempre distinta de `main`.** `new` crea la rama `<id en minúsculas>-<slug>` desde `origin/main` (o `main`) y la carpeta del cambio. El tipo del cambio (`feature`, `fix`, `docs`…) va en `state.md`; la rama admite además un prefijo opcional `feature/`, `fix/`, `docs/`… si alguien la crea a mano. En `main` no se escribe (HR-22), no se confirma (pre-commit y HR-23) y no se empuja (HR-23, pre-push y protección de GitHub).
- **Un cambio por worktree.** Para trabajar en varios cambios a la vez, cada uno va en su worktree, siempre en `.worktrees/<id>` con el id en minúsculas: `new <id> <slug> --type <tipo> --worktree .worktrees/<id>` ([DEV_FLOW](process/DEV_FLOW.md) §8). El CLI acepta cualquier ruta; la convención es de proceso. `.worktrees/` está ignorada en `.gitignore` y en la configuración de ESLint; TypeScript no recorre carpetas que empiezan por punto ([MVP_SCOPE](MVP_SCOPE.md) §6.1). Cada sesión de Claude Code se abre en su worktree; los hooks calculan rama y cambio desde el `cwd` de la sesión y desde la ruta del fichero, así que cada sesión solo puede escribir en su cambio y deniega las carpetas de los demás (zona «Otros cambios», §11).
- **La aprobación se da en la sesión del cambio.** `APRUEBO <id>` solo funciona en una sesión cuyo worktree contiene la carpeta de ese cambio.
- **Dentro de un cambio, una tarea en curso.** El plan puede declarar tareas paralelizables (§3 del plan), pero el CLI admite una sola tarea en curso por cambio: el registro TDD tiene que poder atribuir cada RED y GREEN. Los subagentes se usan para investigar y revisar (`spec-reviewer`, `code-reviewer`, `security-reviewer`), no para implementar tareas en paralelo dentro del mismo cambio. Para paralelizar implementación, se parte el trabajo en varios cambios.
- **`changes/INDEX.md` en paralelo.** Cada rama regenera su índice. Al integrar `main` en una rama, un conflicto en el índice se resuelve con `node scripts/harness/cli.ts index` (HC-19 lo comprueba).

### 3.6 Niveles de tarea

Cada cambio tiene un nivel (`level` en `state.md`, §3.3.1) que decide cuánto proceso lleva. Lo que protege (TDD con RED y GREEN, gates de `verify` y de CI, `code-reviewer`, `security-reviewer` cuando `security_review` es `required`, HR-04, HR-25) es igual en los dos.

| | Ligero | Completo |
| --- | --- | --- |
| Para | Tareas de bajo riesgo: interfaz, utilidades, configuración, documentación, pruebas, scripts | Base de datos, RLS y funciones de Postgres, seguridad, autenticación y sesión, Server Actions, clasificador de IA y el propio harness |
| Fases | `specification → awaiting-approval → implementation → verification → completion → done` | Las ocho (§3.2) |
| Definición | Un solo fichero, `03-spec.md`, con los criterios y el plan (§3.3.2) | `01` a `04`, con `spec-reviewer` antes de la puerta |
| Aprobación | Una vez, ligada a los criterios (§4.3) | Igual |

**Cómo se decide.** `new` fija el nivel: completo si el tipo es `harness` o el id es de una tarea de F2 o F4 (`T2-xx`, `T4-xx`), ligero en el resto; `--level light|full` lo elige explícitamente, salvo que un tipo `harness` no puede ser ligero. HC-21 impide después, mecánicamente, que sea ligero un cambio cuyas tareas listen rutas de `SENSITIVE_GLOBS` (`supabase/**`, `src/server/supabase/**`, `src/server/actions/**`, `src/proxy.ts`, `src/server/classifier/**`) o cuya especificación cite un SEC crítico (§3.3.1); en ese caso `advance` se niega y propone `promote`. La duda se resuelve hacia el nivel completo.

**`promote <id>`** pasa un cambio ligero a completo, solo si está en `specification`, no ha pasado nunca por `awaiting-approval` (sin `05-approval.md` ni solicitud en el historial) y no tiene tareas iniciadas: pone `level: full`, devuelve la fase a `discovery`, crea `01`, `02` y `04` desde las plantillas y conserva el fichero ligero como `03-spec-light.md` (que ninguna comprobación lee) para reaprovechar su contenido. Si la aprobación ya se pidió o hay tareas iniciadas, el alcance ha cambiado: se cancela y se abre un cambio nuevo. HC-01 admite que un historial con `level` empiece en `specification`, y que un cambio promovido siga con `specification → discovery`.

**Cambios anteriores a la v1.5.** Un `state.md` sin `level` es de nivel completo y sigue el recorrido de siempre; no se edita.

**Versión de los documentos compartidos.** Los carriles en paralelo chocaban en la línea `Estado` de los mismos documentos. Solo los cambios de tipo `docs` y `harness` suben la versión de un documento de `docs/`; los demás listan el documento en su §7 con «Versión nueva» = `pendiente` y no tocan la línea `Estado` (HC-16). Un cambio `docs` de consolidación, que abre el coordinador al cerrar cada oleada, reúne los pendientes y sube una sola versión por documento.

## 4. Puerta de aprobación

### 4.1 Solicitud

`advance` (desde `planning` en el nivel completo, desde `specification` en el ligero) comprueba las HC de §3.2, calcula el hash de los criterios de aceptación (§3.3.8) y lo guarda en `state.md` como solicitud. Exige que la especificación, el plan y los documentos listados estén confirmados en git (`git status --porcelain` vacío para esas rutas), para que lo aprobado sea exactamente lo que hay en el repositorio. Después, Claude presenta el resumen de la skill `dev-flow` y termina su turno.

### 4.2 Canales humanos

| Canal | Cómo | Por qué el modelo no puede usarlo |
| --- | --- | --- |
| `prompt` | Dani escribe en Claude Code un mensaje que es exactamente `APRUEBO <id>` o `RECHAZO <id>: <motivo>`. El hook `UserPromptSubmit` lo detecta y llama al CLI. | `UserPromptSubmit` solo se dispara con un prompt de la persona. El hook rechaza la aprobación en sesiones no interactivas (`CLAUDE_CODE_ENTRYPOINT` que empieza por `sdk`, como `claude -p`); los permisos y HR-23 deniegan lanzar `claude` desde Bash e invocar `cli.ts hook`, `approve` o `reject` desde el modelo. |
| `cli` | Dani ejecuta en su terminal `node scripts/harness/cli.ts approve <id>` (o `reject`). Muestra el resumen y los hashes y pide teclear el id para confirmar. | Exige `stdin` y `stdout` interactivos (TTY); la herramienta Bash de Claude Code no lo es. Además, los permisos deniegan el comando. |

Ambos canales comprueban que la fase es `awaiting-approval` y que el hash actual coincide con la solicitud (o, en una solicitud antigua, que coinciden sus dos hashes). Si no coinciden, no aprueban y explican que Claude debe volver a solicitar. Al aprobar: escriben `05-approval.md`, pasan la fase a `implementation` y, en el canal `prompt`, devuelven a Claude el contexto «Dani aprobó `<id>`». Al rechazar: guardan el motivo y devuelven la fase a `specification` (o a `planning` si el motivo empieza por `plan:`; en el nivel ligero no existe `planning`, así que vuelve siempre a `specification`).

Mensajes que **no** aprueban: cualquier otro texto, aunque diga «ok», «adelante», «aprobado» o «apruebo» sin el id. La skill `dev-flow` lo recuerda en cada solicitud.

### 4.3 Validez

Una aprobación es válida (HC-06) si `decision: approved`, el canal es `prompt` o `cli`, `approver` no está vacío y el hash de los criterios de aceptación (§3.3.8) coincide con el de `03-spec.md`. Una aprobación antigua (`plan_sha256` no vacío) es válida si coinciden los hashes completos de `03-spec.md` y `04-plan.md`. No mira ningún documento de `docs/`.

**Una sola aprobación por tarea.** Solo se pide otra cuando cambian los criterios de aceptación: el hash deja de coincidir, HC-06 falla, el hook de escritura bloquea la zona de producción y el camino es `reopen --to specification`, `advance` y un nuevo `APRUEBO`. No la invalidan un rebase o un merge de `main`, un cambio de versión o de contenido de un documento de `docs/`, un ajuste del plan, una tarea añadida para corregir un hallazgo del revisor ni cualquier otra sección de la especificación. `back` tampoco la toca. Si un cambio en `completion` integra `main`, HC-09 falla porque el bloque de gates ya no corresponde al código: el camino es `back <id>` (a `verification`), `verify <id>` sobre el `HEAD` integrado y `advance`, sin reabrir ni pedir otra aprobación. Si el cambio ya está en `done` con el PR sin fusionar, el camino es el mismo con un `advance` más: `back <id>` (de `done` a `verification`), `verify <id>`, `advance` a `completion` y `advance` a `done`. El riesgo de que un ajuste del plan amplíe el alcance sin que Dani lo vea es HR-47.

### 4.4 Arranque

El kit trae el CLI, los hooks y los git hooks, así que la puerta es mecánica desde la primera tarea. El arranque previsto era instalar el kit dentro de T1-09 (copiarlo sin confirmar, confirmarlo tras `APRUEBO T1-09`). Por decisión de Dani del 19/12/2026 (BI-01 de la revisión de arranque, `REVISION_ARRANQUE.md`), el kit entró en `main` en el commit cero junto con las especificaciones y el esqueleto de Next.js, fuera de la puerta. El arranque real es:

1. Commit cero en `main` con el kit, los git hooks confirmados ejecutables (`git add --chmod=+x .githooks/*`) y `.gitattributes` con `eol=lf`; primer push de Dani.
2. Dani ejecuta `node scripts/harness/cli.ts install` después del primer push (el `pre-push` rechaza empujar a `main`). Sin el bit de ejecución confirmado, en un clon de Linux o macOS los hooks no se ejecutan hasta que `install` les da permisos; `install` lo restaura.
3. Desde ese momento, todo cambio pasa por la puerta, empezando por T1-09, que **valida** el kit en lugar de instalarlo: suite HT en verde en Windows y en CI, ajustes de las guardas detectados en la revisión de arranque y evidencia manual de HV-01 y HV-02. HC-07 no se ve afectada: CI compara cada rama con `origin/main`, que ya contiene el kit.

**Plan B.** Si el hook `UserPromptSubmit` no funciona en la máquina de Dani (HV-01 falla), Dani aprueba con el canal `cli` desde su terminal: `node scripts/harness/cli.ts approve T1-09`. No existe aprobación a mano: el canal `manual` de versiones anteriores de este documento se ha retirado porque el kit ya trae los dos canales, y HC-06 lo rechaza.

## 5. Comprobaciones mecánicas

| Id | Qué comprueba | Dónde corre | Bloquea |
| --- | --- | --- | --- |
| HC-01 | La carpeta, el id, la rama y el frontmatter de `state.md` son coherentes; la fase es válida; el historial no salta fases (§3.2). En el nivel ligero el historial empieza en `specification` y admite `specification → discovery` (`promote`); `level`, si está, es `light` o `full`. | advance, pre-commit, CI | Sí |
| HC-02 | El artefacto de la fase tiene todas sus secciones completas (§3.3.2), sin `RELLENAR`. En el nivel ligero, `03-spec.md` con las secciones de su fila. | advance, CI | Sí |
| HC-03 | Todos los ids citados existen en el catálogo (§3.4). | advance, CI | Sí |
| HC-04 | Cada `CA` de la especificación tiene su prueba en alguna tarea del plan (en el ligero, la sección «3. Tareas» de la misma especificación), y cada prueba del plan existe o se declara nueva en la §7. | advance, CI | Sí |
| HC-05 | El plan cumple la gramática (§3.3.4); las dependencias existen y no forman ciclos; toda tarea con TDD obligatorio tiene comando; `DoD` cita secciones existentes de DEFINITION_OF_DONE. | advance, CI | Sí |
| HC-06 | La aprobación es válida (§4.3): el hash de los criterios de aceptación coincide o, si es antigua, coinciden los hashes completos de especificación y plan. No mira `docs/`. | hook de escritura, pre-commit, CI | Sí |
| HC-07 | En la historia de la rama, un commit con `05-approval.md` en `decision: approved` es anterior al primer commit que toca producción, pruebas, configuración o harness. La vigencia de esa aprobación la comprueba HC-06 (tras un `reopen`, el código ya confirmado no se reescribe). | CI | Sí |
| HC-08 | Cada tarea con TDD obligatorio tiene en `06-tdd-log.md` un RED seguido de un GREEN, y el último registro de cada tarea está en verde; las pruebas AT y TP de nivel U, DB o E2E de la tarea existen en `tests/` con su id al inicio del título (en un cambio de tipo `harness`, también cuentan las de `scripts/harness/test/`, donde viven las pruebas del harness). | advance, CI | Sí |
| HC-09 | El bloque de verificación registra todos los gates aplicables en verde, con árbol limpio, sobre el `HEAD` actual o sobre un commit tras el cual solo han cambiado `changes/**` y documentos de registro. | advance, CI | Sí |
| HC-10 | En `07-verification.md` §4 (y §5 si `security_review: required`) el **último** «Veredicto:» es `aprobado` y no queda ninguna casilla `- [ ]` (hallazgo sin resolver). | advance, CI | Sí |
| HC-11 | Al cerrar una tarea del backlog: su ficha en TASK_BREAKDOWN tiene `**Estado:** hecha`; `changes/INDEX.md` coincide con lo que genera `index`; los requisitos nuevos de la §2 de la especificación aparecen en TRACEABILITY_MATRIX. | advance, CI | Sí |
| HC-12 | Títulos de commit y de PR: `tipo(ámbito): descripción [<id>]` (DP-08), con ámbito obligatorio y el id del cambio de la rama. Se admiten `fixup!`, `squash!`, `Revert` y merges. | commit-msg, CI | Sí |
| HC-13 | El diff no debilita pruebas: no añade `.only`, `.skip`, `.todo`, `xit`, `xdescribe` ni `test.fixme` en ficheros de prueba, ni `--passWithNoTests` en ningún fichero que no sea Markdown, y no borra ficheros de prueba sin justificarlo en `07-verification.md` §6. | pre-commit, CI | Sí |
| HC-14 | Ninguna migración ya presente en `main` se modifica ni se borra (DP-02). | pre-commit, CI | Sí |
| HC-15 | Si cambian `package.json` o `package-lock.json`: versiones exactas, sin `^` ni `~`, y si cambian las dependencias (o el lockfile) el cambio es de tipo `deps` o es T1-02 (DP-15). | pre-commit, CI | Sí |
| HC-16 | Los documentos normativos modificados en la rama coinciden con los listados en la §7 de la especificación. En un cambio de tipo `docs` o `harness`, cada uno sube la versión de su línea `Estado` (DEFINITION_OF_DONE §2.1). En cualquier otro tipo con `level` en `state.md`, la versión **no** se sube (la sube la consolidación, §3.6) y la §7 pone `pendiente`. En un cambio sin `level` (anterior a la v1.5) la subida ni se exige ni se prohíbe. | advance, CI | Sí |
| HC-17 | Los ficheros modificados fuera de los `Ficheros` del plan están justificados uno a uno en `07-verification.md` §6. | advance, CI | Sí |
| HC-18 | El diff no contiene secretos: valores de `sb_secret_`, `sb_publishable_` fuera de `.env.example`, claves de AI Gateway, bloques de clave privada ni ficheros `.env*` distintos de `.env.example`. | pre-commit, CI | Sí |
| HC-19 | Los ficheros que solo escribe el CLI (`state.md`, `05-approval.md`, `06-tdd-log.md`, `INDEX.md`, bloque generado) tienen un formato que el CLI reconoce y son coherentes entre sí: una sola tarea en curso, registro TDD numerado y sin tareas desconocidas, aprobación presente desde `implementation`, solicitud (el hash de criterios y `requested_at`) presente en `awaiting-approval` e índice igual al que genera `index`. Las tareas de `state.md` son las del plan en `awaiting-approval`; desde `implementation`, toda tarea de `state.md` está en el plan (el plan puede tener más, §3.3.4); desde `verification`, toda tarea del plan está en `state.md`. | pre-commit, CI | Sí |
| HC-20 | El cambio está en fase `done`. | CI (job `harness-ready`) | Sí, para fusionar |
| HC-21 | Un cambio de nivel ligero no es de tipo `harness`, ninguna tarea de su plan lista una ruta de `SENSITIVE_GLOBS` (§3.6) y su especificación no cita un SEC crítico. Si falla, el mensaje propone `promote` (antes de la solicitud) o abrir un cambio nuevo de nivel completo. | advance, CI | Sí |

HC-13 a HC-18 repiten en CI reglas que el lint de T1-03 y la DoD ya piden. Se mantienen porque comprueban el proceso, no el código, y porque el lint se puede desactivar con un comentario y estas no.

## 6. CLI del harness

Un único punto de entrada, `node scripts/harness/cli.ts <comando>`, escrito en TypeScript que Node 24 ejecuta directamente (eliminación de tipos), sin dependencias de npm, para que funcione antes de T1-02 y en Windows (ver HD-02). T1-02 añade el alias `npm run harness -- <comando>`.

| Comando | Qué hace |
| --- | --- |
| `new <id> <slug> --type <tipo> [--level light\|full] [--title "…"] [--worktree <ruta>]` | Crea la rama desde `origin/main` (o `main`) y la carpeta desde las plantillas de `.claude/skills/dev-flow/templates/`; fase `discovery` (nivel completo) o `specification` con la plantilla ligera (nivel ligero). El nivel por defecto es el de §3.6. Para `CHG`, asigna el siguiente número y exige `--title`. Para una tarea del backlog toma el título de su ficha. Con `--worktree`, crea la rama en un worktree nuevo (§3.5). Exige el árbol sin cambios confirmables. |
| `status [<id>] [--brief] [--json]` | Rama, cambio activo, fase, tarea en curso, bloqueos, siguiente acción y últimas notas. `--brief` cabe en 2.000 caracteres y es lo que inyecta `SessionStart`. |
| `advance <id>` | Comprueba los criterios de salida de la fase (§3.2) y avanza. Nunca sale de `awaiting-approval`. |
| `back <id>` | Vuelve atrás sin tocar la aprobación: `verification → implementation`, `completion → verification` y, si el PR no está fusionado (§3.2), `done → verification`. Desde cualquier otra fase, o desde un `done` ya fusionado, falla con HC-01. |
| `reopen <id> --to specification\|planning --reason "…"` | Retrocede e invalida la aprobación. |
| `block <id> --reason "…"`, `unblock <id>`, `cancel <id> --reason "…"` | Marcas de bloqueo y cancelación. |
| `note <id> "…"` | Añade una línea a la bitácora de `state.md`. |
| `promote <id>` | Pasa un cambio ligero a nivel completo (§3.6). Solo antes de pedir la aprobación. |
| `task start <id> <P>` / `task done <id> <P>` | Inicia una tarea (dependencias en `done`, ninguna otra en curso) o la cierra (último registro en verde). Antes de iniciar, sincroniza `state.md` con el plan: añade como `pending` las tareas nuevas, quita las `pending` que ya no están y falla si falta del plan una tarea iniciada o hecha. `advance` a `verification` exige además que toda tarea del plan esté `done`, también las que nunca se iniciaron. |
| `tdd red\|green\|refactor <id> <P>` | Ejecuta el `Comando` de la tarea y registra el paso (§6.1). |
| `verify <id> [--full-harness] [--full-db]` | Ejecuta los gates aplicables (§6.2) y escribe el bloque generado. `--full-harness` añade la suite completa del harness (§6.3); `--full-db` hace que el gate `db` ejecute la suite completa de base de datos. |
| `approve <id>` / `reject <id> --reason "…"` | Canal `cli` (§4.2). Exige TTY. |
| `hash <id>` | Muestra el hash actual de los criterios de aceptación y, en un cambio con aprobación o solicitud antigua, los hashes completos de especificación y plan. |
| `check [--change <id>] [--staged] [--ci --base <ref>] [--ready]` | Ejecuta las HC aplicables y lista los fallos con su id y cómo corregirlos. Código de salida 1 si alguna falla. |
| `index` | Regenera `changes/INDEX.md`. |
| `hook <evento>` | Punto de entrada de los hooks de Claude Code (§7): lee JSON por `stdin` y responde según el contrato de hooks. |
| `check-commit-msg <fichero>` · `pre-push` | Entradas de los git hooks `commit-msg` y `pre-push` (§9). |
| `install` | Activa los git hooks (`core.hooksPath .githooks`). Lo ejecuta Dani una vez por clon. |

### 6.1 Semántica de los pasos TDD

| Paso | Precondición | Éxito si | Efecto |
| --- | --- | --- | --- |
| RED | Tarea `in-progress` o `green` | El comando sale con código distinto de 0 y, si el ejecutor es Vitest o Playwright (detectado en el comando), su informe JSON muestra al menos una prueba o fichero de prueba de la tarea en fallo. Un comando que no encuentra pruebas no cuenta. | Tarea `red`; habilita la zona de producción |
| GREEN | Tarea `red` | El comando sale con 0 y las pruebas de la tarea aparecen como pasadas | Tarea `green` |
| REFACTOR | Tarea `green` | El comando de la tarea, `typecheck` y `lint` (si existen) salen con 0 | Se queda en `green` |
| CHECK | `task done`: tarea sin TDD en `in-progress`, o con TDD en `green` | El comando sale con 0 (con TDD, además, pruebas de la tarea en verde) | Tarea `done`; es el último registro de la tarea |

Las pruebas «de la tarea» son las de los ficheros de prueba de su campo `Ficheros` o las que empiezan por uno de sus ids de `Pruebas`. Un fichero de prueba de la tarea que falla al importar cuenta como RED (es el caso típico: el módulo aún no existe). Con un ejecutor no reconocido, el CLI decide por el código de salida y descarta las salidas sin pruebas. Un RED que falla por un error de sintaxis del propio fichero de prueba no se distingue mecánicamente de uno legítimo; lo revisa `code-reviewer` (§13).

### 6.2 Gates de `verify`

| Gate | Comando | Aplica cuando |
| --- | --- | --- |
| typecheck | `npm run typecheck` | Existe el script |
| lint | `npm run lint` | Existe el script |
| format | `npm run format:check` | Existe el script |
| unit | `npm run test:unit` | Existe el script |
| db | `npm run test:db -- <ficheros>` (la suite completa con `--full-db` o en los casos de la selección completa) | Existe el script y la rama toca `supabase/**`, `src/server/**`, `scripts/**` salvo `scripts/harness/**`, o `tests/db/**`, y la selección no es vacía |
| e2e | `npm run test:e2e` | Existe el script y la rama toca `src/app/**`, `src/components/**`, `src/proxy.ts`, `src/server/actions/**` o `tests/e2e/**` |
| build | `npm run build` | Existe el script |
| audit | `npm audit --audit-level=high` | Existe `package-lock.json` |
| harness-tests | `node --test <ficheros seleccionados>` (§6.3) | Existe `scripts/harness/test/` y la rama toca `scripts/harness/**` o `.github/workflows/**`, o se pasa `--full-harness` |
| harness | `node scripts/harness/cli.ts check --change <id>` | Siempre |

**Pruebas de base de datos (CHG-010).** En local, el gate `db` ejecuta solo las pruebas de `tests/db/**/*.test.ts` relacionadas con la rama. «Cambiados» son todos los ficheros de la rama frente a `main`, y la selección es el cierre hacia atrás: una prueba se selecciona si ella misma cambió o si importa, directa o transitivamente, un fichero cambiado (un auxiliar de `tests/db/**` o un módulo de `src/`). Los imports se resuelven sin extensión (`.ts`, `.tsx`, `/index.ts`) y el alias `@/` se resuelve a `src/` (`tsconfig.json`). Se ejecuta la suite completa cuando la rama toca `supabase/**`, `tests/db/harness/**`, `scripts/seed.ts`, `scripts/seed/**`, `vitest.config.ts`, `package.json`, `package-lock.json` o `tsconfig.json`, o cuando se pasa `verify <id> --full-db`: ahí un fallo puede salir en pruebas ajenas a la tarea. El gate aplica si y solo si hay un disparador (`supabase/**`, `src/server/**`, `scripts/**` salvo `scripts/harness/**`, o `tests/db/**`) y la selección no es vacía o se pide `--full-db`; si no, queda en «no aplica» y lo cubre el job `db` de la CI. La salida de `verify` lista las pruebas omitidas en local. La suite completa es responsabilidad del job `db` (T2-09), obligatorio en `main`: ningún cambio llega a `main` sin ella, y un fallo suyo se corrige con `back`. Cobertura asumida: una prueba que dependa de un cambio por una vía que el import estático no ve (un import dinámico, datos) solo la verá la CI.

Un gate que aún no existe (antes de T1-03, T1-04 o T2-09) se registra como «no disponible» y no falla. EVAL y SMOKE no son gates de `verify`: las tareas que los necesitan los declaran como prueba con evidencia manual (DEFINITION_OF_DONE §3.6, §3.7).

### 6.3 Verificación local y CI (CHG-009)

Reparto de responsabilidades. El motivo es el coste: en Windows las pruebas pesadas del harness (`repo.test.ts`, `flow.test.ts`) tardan unos 25 s por prueba y repetir en local lo que la CI ya ejecuta entero en Linux no añade garantía.

- **Local (`verify`).** Los gates de §6.2. El gate `harness-tests` ejecuta `node --test` solo sobre las pruebas del harness *seleccionadas* para la rama (abajo). Es parte de lo rápido y de lo relacionado con el cambio.
- **CI.** El job `harness-consistency` (§10) ejecuta siempre la suite completa, `node --test "scripts/harness/test/*.test.ts"`. Es la responsabilidad de la CI y no cambia.
- **Suite completa en local.** Opcional: `npm run test:harness` o `verify <id> --full-harness`, que añade el gate aunque la rama no toque el harness. Nunca es obligatoria para verificar.

**Selección (`harness-tests`).** El gate aplica si la rama toca `scripts/harness/**` o `.github/workflows/**`, o si se pide `--full-harness`. Ejecuta: (1) las *ligeras* (`units.test.ts`, `suite.test.ts`, `ci-quality.test.ts`: no lanzan el CLI por caso); y (2) cualquier otro fichero de `scripts/harness/test/` (hoy `repo.test.ts` y `flow.test.ts`) si la rama lo añade o modifica, o si importa, directa o transitivamente por rutas relativas, un fichero que la rama cambia. Un fichero de prueba nuevo es pesado por defecto. La selección depende solo de los ficheros cambiados, para que local y CI (HC-09) coincidan. `verify` lista las pruebas omitidas y que las ejecuta la CI. Cobertura asumida: un cambio solo en `verify.ts`, `checks.ts`, `cli.ts` o `hooks.ts`, o solo en `.claude/**` (`.claude/settings.json` lo lee `flow`), no selecciona `repo` ni `flow` (no los importan de forma estática), y esos casos (p. ej. HT-11, HT-27, HT-28) los ve la CI. La selección es la misma en CI y en local porque depende solo de los ficheros cambiados; HC-09 comprueba que `harness-tests` conste y esté en `ok` si aplica.

**CI en verde.** `verify` en verde y el permiso de Dani habilitan el push; una vez abierto el PR, el cambio no se da por verificado ni se presenta como listo para fusionar hasta que `quality` y `harness-consistency` estén en verde y, tras `done`, también `harness-ready` (HC-20 exige `done`, §10). Mientras algún check esté pendiente o en rojo, se informa «PR abierto, CI pendiente» o «CI en rojo». El estado se lee con `gh pr checks` o `gh run list`/`gh run view`, una vez por iteración y sin sondear en bucle.

**Si la CI falla.** Se itera sobre la misma rama y el mismo PR: se reproduce el fallo en local con el fichero de prueba que falló (`node --test <fichero>`), se vuelve con `back` (de `done` o `completion` a `verification`, o a `implementation` si hay que cambiar código), se corrige con TDD, `verify`, `advance` y se agrupan las correcciones en un solo push.

**Sin pushes a ciegas.** Antes de pedir permiso de push, `verify` y `check --change` en verde sobre el último commit. La petición dice qué se verificó en local y qué solo cubre la CI.

**Los permisos de push no cambian.** `git push` sigue siendo `ask` y pasa por HR-25 y el git hook `pre-push` (§8, §9): cada push, también cada iteración tras una CI en rojo, necesita el permiso expreso de Dani, salvo que Dani indique otra cosa por escrito. Lo mismo para `gh pr create`.

## 7. Hooks de Claude Code

Registrados en `.claude/settings.json` en forma *exec* (`"command": "node"` con `args`), que funciona en Windows sin Git Bash. Todos llaman a `node ${CLAUDE_PROJECT_DIR}/scripts/harness/cli.ts hook <evento>` y calculan rama y cambio activo a partir del campo `cwd` de la entrada (y, en escrituras, de la ruta del fichero), no del directorio de inicio, para funcionar en worktrees.

| Id | Evento y matcher | Comportamiento | Si falla |
| --- | --- | --- | --- |
| HR-20 | `SessionStart` (`startup\|resume\|clear\|compact`) | Inyecta `status --brief` como `additionalContext`: rama, cambio, fase, tarea, bloqueos, siguiente acción, últimas notas. Así el estado sobrevive a la compactación y a sesiones nuevas. | Mensaje al usuario; no bloquea |
| HR-21 | `UserPromptSubmit` | Si el prompt es `APRUEBO <id>` o `RECHAZO <id>: …`, ejecuta el canal `prompt` (§4.2) y devuelve el resultado como `additionalContext` y `systemMessage`. En cualquier otro prompt, si hay cambio activo, añade una línea con su fase. | Mensaje al usuario; la aprobación no se registra |
| HR-22 | `PreToolUse` (`Write\|Edit\|MultiEdit\|NotebookEdit`) | Clasifica la ruta por zonas (§11) y deniega con `permissionDecision: "deny"` y un motivo accionable si la fase, la aprobación o el estado de la tarea no lo permiten. Deniega también editar el bloque generado de `07-verification.md`, los `.env*` (salvo `.env.example`) y `.claude/settings.local.json`. | **Deniega** en zonas controladas (HR-08) |
| HR-23 | `PreToolUse` (`Bash\|PowerShell`) | Analiza el comando (secuencias, tuberías, `$(…)`, `bash -c`, `env`, `xargs`, `npx`…) y deniega, como defensa en profundidad, las intenciones de §8.2 en cualquier variante, cualquier mención de `cli.ts … approve\|reject\|hook`, y las escrituras por shell (redirecciones, `tee`, `cp`, `mv`, `rm`, `sed -i`…) a rutas que HR-22 denegaría. | Permite y avisa (la barrera real son §8, los git hooks y CI) |
| HR-25 | `PreToolUse` (`Bash\|PowerShell` y `mcp__.*`) | **Push y PR con puerta.** `git push` solo desde la rama del cambio activo, sin forzar, nunca a `main`, y con el cambio en `implementation` o posterior y aprobación válida. `gh pr create`/`ready`, `gh api` de escritura sobre `pulls` y las herramientas MCP equivalentes, solo en `completion` o `done` con aprobación válida. Fusionar o aprobar PR (CLI, API o MCP), escribir ramas o ficheros por la API de GitHub y las operaciones remotas de Supabase o Vercel, nunca. Las herramientas MCP de Supabase y de Vercel se tratan como **lista blanca de lectura**: de Supabase pasan las que empiezan por `list_`, `get_`, `search_` o `fetch` y `generate_typescript_types`; de Vercel, solo estas, por su nombre exacto (revisadas una a una sobre el catálogo del plugin el 19/12/2026, T1-09): `search_vercel_documentation`, `list_project_domains`, `list_deployments`, `get_deployment`, `list_deployment_events`, `get_git_deployment_context`, `get_runtime_errors`, `get_runtime_logs`, `list_ai_gateway_models`, `get_ai_gateway_model`, `list_security_vulnerabilities` y `get_security_vulnerability`. Quedan fuera `get_project`, `list_projects`, `get_team` y `list_teams` porque el objeto proyecto o equipo de la API puede traer secretos (URL de deploy hooks, clave de `protectionBypass`, valores de variables `plain`, `inviteCode`). Cualquier otra, incluidas las que el plugin añada en el futuro, se deniega; añadir un nombre exige un cambio `harness`. Las reglas de crear o editar PR solo se aplican a servidores de GitHub, para que una herramienta de Supabase o Vercel nunca se salte su lista blanca. Además, `git push` y `gh pr create` están en `ask` (§8.2): Dani confirma cada uno. | **Deniega** |
| HR-24 | `Stop` | Si hay cambio activo en `implementation` o `verification` y `check --change <id>` encuentra incoherencias de estado (tarea en curso sin registro, gates sin ejecutar tras modificar código al cerrar verificación), bloquea una vez con el motivo. Respeta `stop_hook_active` para no entrar en bucle. En `awaiting-approval` nunca bloquea. | Permite |

El motivo de cada denegación nombra la regla (`HR-22`), el estado actual y el comando que desbloquea, por ejemplo: «Bloqueado por el harness (HR-22): T3-04 está en `planning`; el código de producción necesita especificación y plan aprobados. Siguiente paso: completar el plan y `advance` para solicitar aprobación.»

## 8. Permisos de Claude Code

Están en `.claude/settings.json`, junto a los hooks. Las reglas `deny` ganan a `ask` y `ask` a `allow`; las `ask` piden confirmación a Dani también en modo auto.

### 8.1 Lectura denegada

`Read(**/.env)`, `Read(**/.env.local)`, `Read(**/.env.*.local)`, `Read(**/.env.production*)`, `Read(**/.env.development*)` y `Read(**/.env.test*)`. `.env.example` queda legible. La escritura de esos ficheros la deniega HR-22.

### 8.2 Comandos y herramientas

| Lista | Reglas |
| --- | --- |
| `deny` | Saltar git hooks (`git commit` con `--no-verify` o `-n`; `git push --no-verify`), en cualquier posición; `git push` forzado (`--force*`, `-f`, `+refspec`), con `--mirror`, `--all` o `--delete`, o a `main` (`… main`, `…:main`, `refs/heads/main`); cambiar `core.hooksPath` (`git config`, `git -c`); lanzar Claude Code (`claude`, `npx claude`, `npx @anthropic-ai/claude-code`); `approve`, `reject` y `hook` del CLI (directo o con `npm run harness --`); `gh pr merge`, `gh pr review … --approve`; `supabase db push`, `supabase link`, `supabase … --linked`, `supabase … --db-url`; `vercel` y `npx vercel`; las herramientas MCP de GitHub que fusionan o escriben ficheros (`merge_pull_request`, `push_files`, `create_or_update_file`, `delete_file`). Cada intención se escribe con todas las variantes de posición que admite la sintaxis de permisos (por ejemplo `Bash(git commit --no-verify*)` y `Bash(git commit * --no-verify*)`) y HT-09 prueba las variantes contra HR-23 |
| `ask` | `git push` (siempre), `gh pr create`, `gh pr ready`, `gh api` sobre `pulls`, las herramientas MCP que crean o editan PR, `npm install`/`i`/`uninstall` con paquetes, `git reset --hard`, `git clean`, `git rebase` y `rm -rf` |
| `allow` | `node scripts/harness/cli.ts *` (salvo lo denegado), `npm run *`, `npm ci`, `npx vitest *`, `npx playwright test *`, `supabase start`/`stop`/`status`/`db reset`/`migration new`/`gen types`, `git status`, `diff`, `log`, `show`, `add`, `commit`, `switch`, `fetch` |

Además, `permissions.disableBypassPermissionsMode: "disable"` impide arrancar en modo `bypassPermissions`.

Las reglas de Bash no son una frontera de seguridad: no detienen el mismo programa invocado de otra forma. Por eso HR-23 y HR-25 analizan además el comando completo, los git hooks repiten las reglas de push (§9), la protección de `main` en GitHub impide empujar o fusionar sin PR, y HR-07 exige que CI repita cada comprobación.

## 9. Git hooks

En `.githooks/`, activados con `install`. Scripts de shell mínimos que llaman al CLI, compatibles con el `sh` de Git for Windows.

| Hook | Ejecuta |
| --- | --- |
| `pre-commit` | `check --staged`: rechaza commits en `main` o en ramas que no son de un cambio; HC-01; si hay producción, pruebas, configuración o harness en el índice, exige fase `implementation` o posterior y HC-06 con la aprobación ya confirmada en `HEAD` (adelanta HC-07); HC-13, HC-14, HC-15, HC-18 y HC-19 |
| `commit-msg` | `check-commit-msg`: HC-12 sobre el mensaje, con el id de la rama |
| `pre-push` | `pre-push`: rechaza empujar a `main` y borrar ramas remotas; exige que la rama sea de un cambio en `implementation` o posterior con aprobación válida (HR-25), y ejecuta `check` del cambio |

Dani puede saltarse un git hook con `--no-verify` en una emergencia (y CI lo detecta igual); Claude no puede (§8.2, HR-23).

## 10. CI

Workflow `.github/workflows/harness.yml`, independiente de los de calidad para no editar el mismo fichero en paralelo. En cada `pull_request` y `push` a ramas distintas de `main`, sin secretos y con `contents: read`:

| Job | Ejecuta | Check obligatorio en `main` |
| --- | --- | --- |
| `harness-consistency` | `node --test "scripts/harness/test/*.test.ts"` (pruebas del propio harness) y `check --ci --base origin/main`: todas las HC aplicables a la fase en que está el cambio, HC-07 y el título del PR (HC-12) | Sí |
| `harness-ready` | `check --ci --ready --base origin/main`: lo anterior más HC-20 | Sí. Un PR en borrador puede estar en rojo aquí hasta que el cambio llega a `done` |

La concurrencia de `harness.yml` agrupa por evento y rama (`harness-${{ github.event_name }}-${{ github.head_ref || github.ref_name }}`), como `quality.yml` y `db.yml`: un run de `push` y uno de `pull_request` de la misma rama no se cancelan entre sí, y dos pushes seguidos sí (CHG-011, HT-31). Necesita `fetch-depth: 0` para HC-07 y HC-14, y la rama en `HARNESS_BRANCH` porque el checkout de un PR deja `HEAD` separado. El título del PR llega por la variable `PR_TITLE`, nunca interpolado en el script. La suite completa del harness es responsabilidad de este job y no de `verify` (§6.3). Los gates de calidad no se duplican aquí: el workflow `.github/workflows/quality.yml` (CHG-008, HT-29) ejecuta en el job `quality`, sin secretos y con `contents: read`, `npm ci`, `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run test:unit`, `npm run build` y `npm audit --audit-level=high` (T1-06, en ese orden, sin `env:` ni variables), con los mismos disparadores que `harness.yml`. El workflow `.github/workflows/db.yml` (T2-09, HT-30) ejecuta en el job `db`, con `contents: read`, sin secretos ni `env:` y con `timeout-minutes: 20`, `npm ci`, la instalación de la CLI de Supabase (`supabase/setup-cli@v3`, versión 3.7.0), `supabase start`, `supabase db reset` y `npm run test:db` (que recrea la base otra vez y siembra con el mismo código que `npm run seed`), en ese orden y con los mismos disparadores; solo usa las claves locales que genera la pila del runner. El workflow `.github/workflows/e2e.yml` (T6-03, HT-34) ejecuta en el job `e2e`, con `contents: read`, sin secretos, sin `env:` y con `timeout-minutes: 30`, `npm ci`, la CLI de Supabase (`supabase/setup-cli@v3`, versión 3.7.0), `supabase start`, `supabase db reset`, `npx playwright install --with-deps chromium`, `npm run test:e2e` y `npm run test:e2e:db`, en ese orden y con los mismos disparadores; `playwright.db.config.ts` toma las claves de `supabase status` (TEST_PLAN §2.1) y, si una prueba falla, un paso `if: failure()` sube `test-results/` con `actions/upload-artifact@v4`, la única acción ajena a `checkout`, `setup-node` y `setup-cli`. El workflow `.github/workflows/bundle.yml` (T2-14, HT-35) ejecuta en el job `bundle`, con `contents: read`, sin secretos ni `env:` y con `timeout-minutes: 15`, `npm ci`, la generación al azar de centinelas para `SUPABASE_SECRET_KEY` y `AI_GATEWAY_API_KEY` en `$GITHUB_ENV`, `npm run build` y `npx tsx scripts/check-bundle-secrets.ts` (AT-36), en ese orden y con los mismos disparadores. El ruleset de `main` (VER-09) debe incluir los checks `quality`, `db`, `e2e` y `bundle`; los marca Dani y los comprueban HV-04, HV-06 y HV-09.

## 11. Zonas de ficheros

| Zona | Rutas | Escritura permitida a Claude cuando |
| --- | --- | --- |
| Solo CLI | `changes/*/state.md`, `changes/*/05-approval.md`, `changes/*/06-tdd-log.md`, `changes/INDEX.md`, bloque generado de `07-verification.md` | Nunca con herramientas de edición |
| Definición del cambio | `changes/<id activo>/01-discovery.md` a `04-plan.md` | Fase entre `discovery` y `planning` (cada fichero desde la fase que lo crea; en el nivel ligero, `03-spec.md` desde `specification`). Además, `03-spec.md` y `04-plan.md` en `implementation` y `verification`: lo que protege la aprobación es el hash de criterios (§3.3.8), no el bloqueo. `01` y `02` después de `planning`, y todos en `awaiting-approval` y `completion`, solo tras `reopen` |
| Cierre del cambio | `changes/<id activo>/07-verification.md`, `08-completion.md` | Fases `verification` y `completion` |
| Otros cambios | `changes/<otro id>/**` | Nunca |
| Especificación normativa | Documentos normativos de §3.3.8 | Fases `specification` y `planning` |
| Registro del proyecto | `docs/TASK_BREAKDOWN.md`, `docs/TRACEABILITY_MATRIX.md`, `README.md` | Fases `specification`, `planning` y `completion` |
| Harness | `CLAUDE.md`, `.gitattributes`, `.claude/**`, `scripts/harness/**`, `.githooks/**`, `.github/workflows/**`, `.github/pull_request_template.md`, `changes/README.md` | Cambio de tipo `harness` en `implementation` con aprobación válida y tarea en curso |
| Producción | `src/**`, `supabase/**`, `scripts/**` (salvo harness), `data/**` | `implementation`, aprobación válida y tarea en `red` o `green` (o `in-progress` si `TDD: no aplica`) |
| Pruebas | `tests/**` | `implementation`, aprobación válida y tarea en curso |
| Configuración | `package.json`, `package-lock.json`, `*.config.*`, `tsconfig*.json`, `.env.example`, `.nvmrc`, `.gitignore`, `public/**`, resto de `.github/**` | `implementation`, aprobación válida y tarea en curso |
| Resto | Cualquier otra ruta del repositorio | Con cambio activo; en `main`, denegado |
| Secretos | `.env*` salvo `.env.example` | Nunca |
| Emergencia | `.claude/settings.local.json` | Nunca (es el interruptor de Dani, HR-43) |

Fuera del repositorio (memoria de Claude Code, ficheros temporales) el harness no interviene.

## 12. Pruebas del harness

Pruebas con `node:test` en `scripts/harness/test/*.test.ts`, sobre repositorios de ejemplo creados en un directorio temporal con documentos mínimos y un ejecutor de pruebas falso con informe compatible con Vitest. El título de cada prueba empieza por su id. Se ejecutan con `node --test "scripts/harness/test/*.test.ts"` y en CI.

| Id | Escenario | Fichero |
| --- | --- | --- |
| HT-01 | Los parsers aceptan `state.md`, especificación y plan válidos y rechazan cada forma inválida con un mensaje que cita la HC. | `units.test.ts` |
| HT-02 | `advance` rechaza salir de cada fase con su artefacto incompleto y avanza cuando está completo. | `flow.test.ts` |
| HT-03 | `advance` nunca sale de `awaiting-approval`. | `flow.test.ts` |
| HT-04 | Canal `prompt`: `APRUEBO <id>` aprueba con los hashes correctos; no aprueba si la fase no es `awaiting-approval`, si el id no coincide o si el texto es «ok», «aprobado» o «apruebo»; no aprueba desde una sesión no interactiva. | `flow.test.ts` |
| HT-05 | Canal `cli`: sin TTY, `approve` sale con error y no escribe nada. | `flow.test.ts` |
| HT-06 | Editar un criterio de aceptación invalida la aprobación (HC-06) y el hook de escritura vuelve a bloquear producción; editar el plan, otra sección de la especificación o un documento de `docs/` (también con un rebase que trae líneas ajenas) no la invalida. Ver HT-23. | `flow.test.ts` |
| HT-07 | Tabla zona × fase × estado de tarea → permitir o denegar, para cada fila de §11. | `units.test.ts` |
| HT-08 | Ante un error interno (state.md corrupto, entrada ilegible), el hook de escritura deniega en zonas controladas. | `units.test.ts`, `repo.test.ts` |
| HT-09 | El hook de Bash deniega cada patrón de §8.2 en sus variantes y las escrituras por shell a ficheros de solo CLI, y permite el trabajo normal, con el contexto de la guarda construido con rutas de la plataforma donde corre (POSIX en Linux y macOS, `D:\…` en Windows), de modo que pasa igual en las dos. | `units.test.ts` |
| HT-10 | `tdd`: RED con comando que pasa se rechaza; GREEN sin RED se rechaza; un comando sin pruebas o sin informe no cuenta como RED; RED → GREEN → REFACTOR → CHECK se registra en orden. | `flow.test.ts`, `units.test.ts` |
| HT-11 | `verify` registra el commit y si el árbol está limpio; el bloque generado no se puede editar con Write ni Edit. | `flow.test.ts` |
| HT-12 | HC-07 detecta un commit de producción anterior al de la aprobación y acepta el orden correcto; HC-12 valida títulos. | `repo.test.ts`, `units.test.ts` |
| HT-13 | HC-06 (pre-commit), HC-13, HC-14, HC-15, HC-16 y HC-18 detectan cada caso sobre diffs de ejemplo; HC-16 por tipo de cambio y por presencia de `level` (HT-25). | `repo.test.ts` |
| HT-14 | `index` es determinista y HC-19 detecta un índice editado a mano. | `repo.test.ts` |
| HT-15 | La salida de `SessionStart` incluye fase y siguiente acción y no pasa de 2.000 caracteres. | `repo.test.ts` |
| HT-16 | `Stop` bloquea una vez ante una incoherencia y no vuelve a bloquear con `stop_hook_active`. | `repo.test.ts` |
| HT-17 | El hook de escritura responde en menos de 500 ms (p95 de 12 llamadas) sobre el repositorio de ejemplo en Linux y macOS, que es donde corre CI. En Windows la prueba mide las mismas llamadas y publica p50 y p95 como diagnóstico, sin umbral: el tiempo allí lo dominan el arranque de Node y de los procesos `git` y varía con la carga (T1-09). | `repo.test.ts` |
| HT-18 | Trabajo en paralelo: `new --worktree` crea otro cambio en su worktree; su sesión ve su propio cambio, deniega producción según su fase y la carpeta del otro cambio, y no puede aprobar el otro. | `repo.test.ts` |
| HT-19 | Push y PR (HR-25): denegados antes de la aprobación; push permitido tras ella; PR solo en `completion`; fusionar nunca; `pre-push` rechaza `main` y ramas sin aprobación; las herramientas MCP siguen las mismas reglas. | `flow.test.ts`, `units.test.ts`, `repo.test.ts` |
| HT-20 | Lista blanca MCP (HR-25): de Vercel se permiten exactamente las 12 herramientas de HR-25 y se deniegan las demás: lecturas que no están en la lista (`list_access_groups`, `get_bypass_ip`, `get_project`, `list_projects`, `get_team`, `list_teams`, un nombre inventado de lectura como `get_project_vars`), escrituras (`put_page_integrity_config`, `modify_team_firewall_config_draft`, `upload_file`, `sandbox_desktop_run`, `generate_ai_gateway_image`, `get_or_create_drive`, `get_access_to_vercel_url`), las de lectura que pueden devolver secretos o generar enlaces (`get_project_env`, `filter_project_envs`, `get_shared_env_var`, `get_global_config_token`, `list_global_config_tokens`, `list_feature_flag_sdk_keys`, `get_project_deletion_link`), un nombre de PR en fase `completion` (`mark_x_ready`) y un nombre inventado; la lista blanca de Supabase se mantiene. | `units.test.ts` |
| HT-21 | HC-08 encuentra el título de una prueba TP en `tests/` en cualquier cambio y en `scripts/harness/test/` solo en un cambio de tipo `harness`; en un cambio de otro tipo, una prueba que solo está en `scripts/harness/test/` no cuenta. | `repo.test.ts` |
| HT-22 | Niveles: `new` sin `--level` da completo para `harness`, `T2-xx` y `T4-xx` y ligero en el resto; `--level light` con tipo `harness` falla; un `state.md` sin `level` es completo; un cambio ligero solo crea `03-spec.md`, su historial empieza en `specification`, `advance` comprueba HC-02 a HC-05, HC-16 y HC-21 y lo deja en `awaiting-approval`; HC-21 se niega con una ruta sensible o un SEC crítico y propone `promote`; `promote` crea `01`, `02` y `04`, deja el fichero ligero como `03-spec-light.md` y falla tras pedir la aprobación. | `flow.test.ts`, `units.test.ts` |
| HT-23 | Hash de criterios: cambiar un criterio (texto, prueba o nivel), añadirlo o quitarlo invalida la aprobación; cambiar el plan, otra sección de la especificación, un documento de `docs/` o su línea `Estado`, o integrar un `main` que trae líneas ajenas, no la invalida; el hash es el mismo con LF y con CRLF; tras `reopen`, `advance` y una nueva aprobación vuelve a ser válida. | `flow.test.ts`, `units.test.ts` |
| HT-24 | Plan ajustable: el hook permite escribir `03-spec.md` y `04-plan.md` en `implementation` y `verification` y los deniega en `awaiting-approval` y `completion`; `01` y `02` siguen denegados después de `planning`; `task start` añade al estado una tarea nueva del plan, quita una `pending` que ya no está y falla si falta una tarea iniciada; una tarea añadida para un hallazgo recorre RED, GREEN y `task done` sin `reopen`; `advance` a `verification` falla con una tarea del plan nunca iniciada. | `flow.test.ts`, `repo.test.ts` |
| HT-25 | HC-19 acepta un plan con más tareas que `state.md` en `implementation`, rechaza una tarea del estado que no está en el plan y, desde `verification`, rechaza una tarea del plan que no está en el estado; sigue detectando una tarea en curso sin registro, un CHECK ausente y un índice editado a mano. HC-16: `docs` y `harness` exigen subir la versión; otro tipo con `level` falla si la sube; un cambio sin `level` ni lo exige ni lo prohíbe. | `repo.test.ts`, `units.test.ts` |
| HT-26 | Compatibilidad: un `state.md` y un `05-approval.md` en el formato de la v1.4 (sin `level`, con `plan_sha256` y `docs_sha256` no vacíos) siguen siendo válidos si no cambian especificación y plan completos, no se invalidan por un cambio en `docs/`, se invalidan por un cambio del plan (como hasta ahora), `status`, `check` y el hook de escritura funcionan, y `approve` sobre una solicitud antigua pendiente escribe la aprobación en el formato antiguo. | `flow.test.ts`, `repo.test.ts` |
| HT-27 | Reverificación tras integrar `main`: un cambio en `completion` cuyo commit verificado ya no existe (rebase) o tras el cual han cambiado ficheros fuera de `changes/` (merge) falla HC-09 con un mensaje que propone `back <id>`; `back` lo lleva a `verification` con una fila en el historial, conserva `05-approval.md`, los hashes de la solicitud y `08-completion.md` y deja HC-06 en verde; `verify` escribe un bloque nuevo sobre el `HEAD` integrado, `advance` vuelve a `completion` y HC-09 y HC-01 pasan; `back` falla con HC-01 desde las fases distintas de `verification`, `completion` y `done`, y HT-28 cubre `done`. | `flow.test.ts` |
| HT-28 | Reverificación desde `done` con el PR sin fusionar: un cambio en `done` que integra `main` falla HC-09 con ayuda que propone `back <id>`; `back` lo lleva a `verification` conservando `05-approval.md`, los hashes de la solicitud, `07` fuera del bloque y `08-completion.md`; `verify`, `advance` y `advance` lo devuelven a `done` con el bloque sobre el `HEAD` integrado y `check --ready` sin HC-09, HC-01, HC-11 ni HC-20; `back` falla con HC-01 si el `state.md` del cambio en la rama base ya está en `done` o si no hay rama base. | `flow.test.ts` |
| HT-29 | El workflow `quality.yml` ejecuta, en este orden, `npm ci`, `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run test:unit`, `npm run build` y `npm audit --audit-level=high` con la caché de npm; se dispara en `pull_request` y en `push` a ramas distintas de `main`; tiene `permissions: contents: read`, no referencia secretos y no define `env:`. | `ci-quality.test.ts` |
| HT-30 | El workflow `db.yml` ejecuta, en este orden, `npm ci`, `supabase start`, `supabase db reset` y `npm run test:db`, con `supabase/setup-cli@v3` (versión 3.7.0) antes de todos los pasos `run`; se dispara en `pull_request` y en `push` a ramas distintas de `main`; el job se llama `db`; tiene `permissions: contents: read`, `timeout-minutes: 20`, la caché de npm y `persist-credentials: false`; no referencia secretos ni variables de proveedores, no define `env:` ni usa `continue-on-error`, y no contiene `supabase link`, `db push`, `--linked` ni `--db-url`. | `ci-db.test.ts` |
| HT-32 | Selección de pruebas del harness (§6.3): con cambios solo en `lib/zones.ts` se seleccionan las ligeras y ninguna pesada; con cambios en `lib/repo.ts` se añade `repo.test.ts` (la importa) y no `flow.test.ts`; un fichero de prueba modificado se selecciona siempre; un fichero de prueba nuevo es pesado; un cambio en `test/helpers.ts` selecciona los ficheros que lo importan; sin cambios en `scripts/harness/**` ni `.github/workflows/**` no se selecciona nada; la selección depende solo de los ficheros cambiados. | `units.test.ts` |
| HT-33 | `verify` y el gate `harness-tests` (§6.2, §6.3): en un cambio que toca `scripts/harness/**` el bloque registra `harness-tests` con `node --test` sobre los ficheros seleccionados y la salida lista los omitidos; sin cambios del harness el gate queda en «no aplica»; `--full-harness` lo ejecuta sobre todos los ficheros; un fichero seleccionado que falla deja el gate en «falla»; `harness.yml` conserva `node --test "scripts/harness/test/*.test.ts"` y HR-25 y la regla `ask` de `git push` no cambian. | `flow.test.ts` |
| HT-34 | El workflow `e2e.yml` ejecuta, en este orden, `npm ci`, `supabase start`, `supabase db reset`, `npx playwright install --with-deps chromium`, `npm run test:e2e` y `npm run test:e2e:db`, con `supabase/setup-cli@v3` (versión 3.7.0) antes de todos los pasos `run`; mismos disparadores, concurrencia y permisos que `db.yml`, `timeout-minutes: 30`, el job se llama `e2e`; no referencia secretos ni variables de proveedores, no define `env:` ni usa `continue-on-error`, no contiene `supabase link`, `db push`, `--linked` ni `--db-url`, y la única acción ajena a `checkout`, `setup-node` y `setup-cli` es `actions/upload-artifact@v4` en un paso `if: failure()`. | `ci-e2e.test.ts` |
| HT-35 | El workflow `bundle.yml` ejecuta, en este orden, `npm ci`, la generación al azar de los centinelas de `SUPABASE_SECRET_KEY` y `AI_GATEWAY_API_KEY` en `$GITHUB_ENV`, `npm run build` y `npx tsx scripts/check-bundle-secrets.ts`; mismos disparadores y permisos que `db.yml`, `timeout-minutes: 15`, el job se llama `bundle`, ningún centinela literal; no referencia secretos, no define `env:`, no usa `continue-on-error` y no usa acciones ajenas a `checkout` y `setup-node`. | `ci-bundle.test.ts` |
| HV-01 | Manual, en la máquina de Dani (Windows): en una sesión real de Claude Code, una escritura en `src/` sin aprobación se deniega con el motivo de HR-22; `APRUEBO <id>` aprueba; `git push` antes de la aprobación se deniega; el bloqueo se mantiene en modo auto. Evidencia: captura en el PR de T1-09. | — |
| HV-02 | Manual: una sesión de Claude Code en el repositorio lista las 9 skills y los 3 subagentes del kit, carga una regla de `.claude/rules/` al abrir un fichero de su ruta, y `claude plugin validate .claude/skills` no da errores. Evidencia: captura en el PR de T1-09. | — |
| HV-03 | Revisión: `CLAUDE.md` explica cómo localizar una tarea en TASK_BREAKDOWN y leer sus referencias por id; lista los contratos C-01 a C-10 de IMPLEMENTATION_PLAN §5 con su nombre y prohíbe cambiarlos sin actualizar antes su especificación; enlaza DEFINITION_OF_DONE y la convención de commits (DP-08); y remite a la documentación de Next.js instalada en `node_modules/next/dist/docs/` sin importar `AGENTS.md`. Además, para el arranque (§4.4): TASK_BREAKDOWN marca T1-02 como hecha con fecha y origen y describe en la ficha de T1-09 la validación del kit con sus criterios originales; la cabecera de `REVISION_ARRANQUE.md` registra que Dani aceptó BI-01 a BI-09; y `node scripts/harness/cli.ts check --change T1-09` no da HC-03 con HD-01 citado. Desde la v1.5, además: `CLAUDE.md`, las skills (`dev-flow`, `sdd-workflow`, `tdd-workflow`, `implementation`, `verification`, `code-review`), los subagentes, `.claude/rules/change-records.md`, `changes/README.md` y los mensajes del CLI dicen lo mismo que §3.6, §4.3 y HC-16: dos niveles con su regla, una sola aprobación ligada a los criterios de aceptación, el plan se ajusta sin reabrir, `spec-reviewer` solo en el nivel completo y solo `docs` y `harness` suben la versión; ninguna dice que cualquier cambio de la especificación o del plan invalida la aprobación. Evidencia: revisión de `code-reviewer` en `07-verification.md` de T1-09 y revisión de Dani en el PR. | — |
| HV-04 | Manual, en un PR de prueba de GitHub con CHG-008 y T1-03 fusionados: una rama con un fichero sin formatear deja el check `quality` en rojo, con un error de lint también y con un error de tipos también; la rama limpia lo deja en verde. Dani confirma que `quality` figura en el ruleset de `main` (VER-09). Evidencia: salida literal en `08-completion.md`. | Dani |
| HT-31 | La concurrencia de `harness.yml` es `harness-${{ github.event_name }}-${{ github.head_ref || github.ref_name }}` con `cancel-in-progress: true`, como en `quality.yml` y `db.yml`; un texto de ejemplo con el grupo solo por rama falla; `harness.yml` conserva los jobs `harness-consistency` y `harness-ready` y la suite completa. | `ci-quality.test.ts` |
| HT-36 | Selección de pruebas de base de datos (§6.2): un fichero de prueba cambiado de `tests/db/**` se selecciona solo; un auxiliar importado sin extensión selecciona los ficheros que lo importan, también por imports transitivos y sin quedarse en bucle con un ciclo; un fichero de `src/` importado por relación o por el alias `@/` selecciona las pruebas que lo importan, y si no lo importa ninguna la selección es vacía; un cambio en `supabase/**`, `tests/db/harness/**`, `scripts/seed.ts`, `scripts/seed/**`, `vitest.config.ts`, `package.json`, `package-lock.json` o `tsconfig.json` selecciona la suite completa, igual que `--full-db`; la selección no depende del orden de entrada, está ordenada y no incluye ficheros borrados; una clave nueva en `paths` de `tsconfig.json` hace fallar la prueba. | `units.test.ts` |
| HT-37 | Gate `db` de `verify` (§6.2): aplica si y solo si hay disparador y la selección no es vacía o se pide `--full-db`; un cambio solo en `scripts/harness/**`, solo en `scripts/eval-classifier.ts` o solo con una prueba DB borrada queda en «no aplica»; un cambio en otro `scripts/**` importado por pruebas o en `tests/db/**` lo activa; el bloque registra el comando con los ficheros seleccionados y la salida lista los omitidos; sin selección queda en «no aplica» con la nota de que lo cubre la CI; `--full-db` ejecuta la suite completa y un fichero que falla deja el gate en «falla»; HC-09 acepta un bloque con `db` en «no aplica» y falla si el gate está disponible, aplica y no figura; `.claude/settings.json` sigue pidiendo permiso para `git push` y `gh pr create` y `db.yml` conserva `supabase db reset` y `npm run test:db`, leídos como ficheros. | `flow.test.ts` |
| HV-05 | Manual, en el PR de T1-06 en GitHub: el run del check `quality` termina en verde y muestra los siete pasos de HT-29. Evidencia: salida literal de `gh run view` en `08-completion.md`. | — |
| HV-06 | Manual, en el PR de T2-09 en GitHub: el run del check `db` termina en verde y muestra los cuatro pasos de HT-30, con `supabase db reset` y el seed sin errores y las pruebas DB en verde; y `db` figura como check obligatorio en el ruleset de `main`. Evidencia: salida literal de `gh run view` y de `gh api` del ruleset en `08-completion.md`. | — |
| HV-07 | Manual, en el PR de CHG-011 en GitHub: tras el primer push y la apertura del PR, `gh run list --workflow harness --branch <rama>` muestra un run de `push` y otro de `pull_request` sin cancelar y con `harness-consistency` en verde. Evidencia: salida literal de `gh run list` en el hilo o en el PR. | Dani |
| HV-08 | Manual, en la máquina de Dani (Windows) y en el PR de CHG-009: se registra el tiempo real de `verify` de CHG-009 (que ejecuta las pruebas que modifica) y Dani lo valora; el PR no se da por listo hasta que `quality` y `harness-consistency` están en verde y, tras `done`, `harness-ready`; `git push` pidió permiso. Evidencia: tiempo real de `verify` en `07-verification.md` y salida de `gh pr checks` en un comentario del PR (el número del PR y los checks esperados, en `08-completion.md`). | Dani |
| HV-09 | Manual, en el PR de T6-03 en GitHub: los runs de `e2e` y `bundle` terminan en verde con los pasos de HT-34 y HT-35 y se anotan sus duraciones; un fallo provocado de una prueba E2E (rama de prueba, revertido) sube `test-results/` como artefacto; y `e2e` y `bundle` figuran como checks obligatorios en el ruleset de `main`. Evidencia: salida literal de `gh run view` y de `gh api` del ruleset en `08-completion.md`. | Dani |
| HV-10 | Manual, en el PR de CHG-010 en GitHub y en la máquina de Dani: el check `db` del PR ejecuta la suite completa y termina en verde, y `db` sigue en el ruleset de `main`; `verify` de un cambio que añade una prueba de `tests/db/**` ejecuta solo esa prueba y su salida lista las omitidas. Evidencia: salida literal de `gh pr checks` y de `verify` en `08-completion.md`. | Dani |

## 13. Límites y riesgos residuales

| Id | Límite | Mitigación |
| --- | --- | --- |
| HR-40 | Un agente decidido puede escribir ficheros por caminos que los hooks no ven (por ejemplo, un script de Node lanzado desde Bash), incluida una aprobación falsa con el `user.name` de Dani, que es el mismo con el que firma Claude en su máquina. | CI recalcula todo (HC-06, HC-07, HC-19); Dani revisa el PR y es quien fusiona; el historial de `05-approval.md` y el commit que lo introduce quedan a la vista en el PR. El harness protege frente a la deriva, no frente a un agente hostil. HD-05 propone una firma opcional. |
| HR-41 | Un RED puede ser trivial o un test puede estar mal planteado. | `code-reviewer` revisa la calidad de las pruebas (skill `code-review`); el plan aprobado fija qué pruebas hay. |
| HR-42 | `code-reviewer` es el mismo modelo que implementa, aunque con contexto limpio. | La revisión del PR por Dani sigue siendo obligatoria (DEFINITION_OF_DONE §2.5). |
| HR-43 | Si el harness falla y bloquea todo, Claude no puede arreglarlo (HR-09). | Modo de emergencia solo para Dani: `"disableAllHooks": true` en `.claude/settings.local.json`, arreglo en un cambio `harness` y anotación en la bitácora. CI sigue comprobando. |
| HR-44 | Las reglas de §5 añaden trabajo a tareas pequeñas. | Plantillas cortas, `No aplica: <motivo>` admitido y CLI que genera lo repetitivo. Si una regla resulta costosa sin aportar, se cambia en un cambio `harness`: es lo que hizo la v1.5 con el nivel ligero (§3.6) y la aprobación única (§4.3). |
| HR-47 | El plan y la especificación (salvo los criterios) pueden cambiar entre la presentación del resumen y el `APRUEBO`, y después de él, sin que Dani lo vea, así que un ajuste del plan puede ampliar el alcance en la práctica. HC-17 compara el diff con el plan vigente, por lo que añadir un fichero al plan lo silencia. | `code-reviewer` compara el diff con los criterios aprobados y revisa los ficheros añadidos al plan tras la aprobación; la revisión de Dani en el PR; el `git status` limpio al solicitar. Lo que Dani aprobó, los criterios, sigue ligado por hash. Dani aceptó este riesgo como residual en CHG-004 (DA-9). Alcanza también al flag `TDD:` y al `Comando` de una tarea, que se leen del plan vigente: editar el plan puede pasar una tarea a «TDD: no aplica» o cambiar su comando; lo compensan `code-reviewer`, HC-08 y la revisión de Dani en el PR. |
| HR-45 | HR-23 es conservadora: deniega cualquier comando que mencione `cli.ts … approve`, aunque sea dentro de un texto, y puede no reconocer una variante de shell poco habitual. | Los falsos positivos se resuelven con las herramientas de edición (Write/Edit), que no tienen esa regla. Los falsos negativos los cubren las reglas `deny`/`ask`, los git hooks y CI. |
| HR-46 | La detección de sesión no interactiva del canal `prompt` depende de `CLAUDE_CODE_ENTRYPOINT`, que fija Claude Code. | Lanzar `claude` desde el modelo está denegado (§8.2, HR-23); HV-01 lo valida en la máquina de Dani. |

## 14. Decisiones abiertas

> **HD-01.** Resuelta (19/12/2026). Dani autorizó, solo para este caso, escribir el código del harness en el hilo de planificación. El kit incluye el CLI, los hooks, los git hooks, el workflow y sus pruebas; T1-12 a T1-15 dejan de ser necesarias y T1-09 instala y valida el kit (§4.4).

> **HD-02.** ¿En qué lenguaje se escribe el CLI? **Propuesta:** TypeScript ejecutado directamente por Node 24 (eliminación de tipos, solo sintaxis borrable), sin dependencias de npm y con `node:test`. Funciona antes de que exista `package.json` y en Windows sin Git Bash. Alternativa: `.mjs`, más simple pero fuera del `strict` del proyecto; o esperar a T1-02 y usar Vitest y `tsx`.

> **HD-03.** Superada (19/12/2026) por BI-01 y BI-02 de la revisión de arranque: el kit y T1-02 entraron juntos en el commit cero y T1-09 solo valida. Texto original: ¿Se bloquea T1-02 hasta que el kit esté instalado? **Propuesta:** sí. Orden T1-01 → T1-09 → resto, para que todo el código de la aplicación pase por la puerta mecánica. Con el código ya escrito, T1-09 pasa de S a M y la ruta crítica sube 1 unidad (de 16 a 17), en lugar de las 2,5 de la versión anterior. Alternativa: arrancar T1-02 en paralelo con T1-09 y aceptar que su primera parte no pase por las guardas.

> **HD-04.** ¿El alcance del plan (`Ficheros`) bloquea o avisa? **Propuesta:** bloquea en CI salvo justificación fichero a fichero en `07-verification.md` §6 (HC-17). Así el desvío de alcance se ve sin obligar a reaprobar por un fichero auxiliar. Alternativa: solo aviso; o exigir reapertura.

> **HD-05.** ¿Se firma la aprobación? **Propuesta:** no por ahora. Una firma HMAC con una clave que solo tengan la máquina de Dani y un secreto de GitHub haría verificable en CI que la aprobación salió de un canal humano, pero el riesgo que cubre es un agente hostil (HR-40), no la deriva, y añade gestión de claves. Se puede añadir más adelante en un cambio `harness`.

> **HD-06.** La skill `code-review` del kit tiene el mismo nombre que la incluida en Claude Code y la sustituye en `/code-review`. **Propuesta:** mantener el nombre que pediste; la revisión genérica queda cubierta por el subagente `code-reviewer`. Alternativa: llamarla `change-review` y conservar ambas.

> **HD-07.** ¿La rama lleva el tipo del cambio como prefijo (`feature/t3-04-assign-confirm`, `fix/chg-007-…`)? **Propuesta:** no; se mantiene `<id>-<slug>` de DEFINITION_OF_DONE §1 y el tipo vive en `state.md`, en el índice y en el título del commit (`feat`, `fix`, `docs`…). El id al principio ordena las ramas por tarea y evita dos fuentes del tipo que pueden divergir. El CLI ya acepta ramas con prefijo creadas a mano; cambiar `new` para que lo añada es una línea en un cambio `harness`. Alternativa: prefijo obligatorio, que exige actualizar DEFINITION_OF_DONE §1.

## 15. Ficheros de la implementación

| Ruta | Contenido |
| --- | --- |
| `scripts/harness/cli.ts` | Punto de entrada y comandos (§6) |
| `scripts/harness/lib/model.ts`, `state.ts`, `artifacts.ts`, `md.ts`, `catalog.ts` | Modelo de estado, formatos y catálogo de ids (§3) |
| `scripts/harness/lib/approval.ts` | Hashes, validez y canales humanos (§4) |
| `scripts/harness/lib/checks.ts` | HC-01 a HC-21 (§5) |
| `scripts/harness/lib/harnesstests.ts` | Selección de pruebas del harness para `verify` (§6.3) |
| `scripts/harness/lib/tdd.ts`, `verify.ts`, `indexgen.ts`, `status.ts` | TDD, gates, índice y estado (§6) |
| `scripts/harness/lib/hooks.ts`, `zones.ts`, `bashguard.ts` | Hooks de Claude Code, zonas y guardas de shell y MCP (§7, §11) |
| `scripts/harness/lib/repo.ts`, `util.ts` | git, rutas, globs y escritura atómica |
| `scripts/harness/test/*.test.ts` | Pruebas HT (§12) |
| `scripts/harness/package.json`, `tsconfig.json` | Módulo ES sin dependencias y comprobación de tipos estricta (`tsc -p scripts/harness` cuando exista TypeScript en T1-02; el `tsconfig` raíz debe excluir `scripts/harness`) |
| `.claude/settings.json` | Permisos (§8) y registro de hooks (§7) |
| `.githooks/` | `pre-commit`, `commit-msg`, `pre-push` (§9) |
| `.gitattributes` | Fines de línea LF en el repositorio (`* text=auto eol=lf`), para que los git hooks y los scripts de shell funcionen igual con `core.autocrlf=true` en Windows |
| `.github/workflows/harness.yml` | CI (§10) |

## Fuentes

Consultadas el 19/12/2026.

- [Claude Code: hooks](https://code.claude.com/docs/en/hooks)
- [Claude Code: skills](https://code.claude.com/docs/en/skills)
- [Claude Code: subagentes](https://code.claude.com/docs/en/sub-agents)
- [Claude Code: permisos](https://code.claude.com/docs/en/permissions)
- [Claude Code: memoria, CLAUDE.md y `.claude/rules/`](https://code.claude.com/docs/en/memory)
