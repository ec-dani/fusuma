# DEV_FLOW: cómo se implementa un cambio

| | |
| --- | --- |
| Estado | Borrador v1.3, 20/12/2026 (CHG-002: una sola ruta de worktree, `.worktrees/<id>`; `git pull` de `main` antes de crear un worktree y tras cada fusión; motivo completo de `npm ci`). v1.2, 19/12/2026 (CHG-001: worktrees dentro del repositorio en `.worktrees/<id>`; los carriles están en MVP_SCOPE §6). v1.1: ramas, push y PR con puerta; trabajo en paralelo; instalación del kit |
| Fuentes | [HARNESS_SPEC](../HARNESS_SPEC.md) · [DEFINITION_OF_DONE](../DEFINITION_OF_DONE.md) · [TASK_BREAKDOWN](../TASK_BREAKDOWN.md) · [IMPLEMENTATION_PLAN](../IMPLEMENTATION_PLAN.md) |
| Documentos relacionados | `CLAUDE.md` · `.claude/skills/dev-flow/SKILL.md` · `changes/README.md` |

Todo cambio en el repositorio pasa por ocho fases. Las cuatro primeras producen una especificación y un plan; la quinta es la aprobación de Dani, que ninguna herramienta puede sustituir; las tres últimas implementan con TDD, verifican y cierran. El estado de cada cambio vive en su carpeta de `changes/`, no en la conversación, y CI comprueba en cada PR todo lo que se puede comprobar sin criterio humano.

Este documento es para personas. Claude Code sigue el mismo proceso a través de la skill `dev-flow`; los detalles mecánicos están en [HARNESS_SPEC](../HARNESS_SPEC.md).

## 1. Las ocho fases

```mermaid
flowchart LR
    D[1 Discovery] --> I[2 Impact analysis] --> S[3 Specification] --> P[4 Planning]
    P --> G{{5 Approval gate<br/>Dani}}
    G -- APRUEBO --> IM[6 Implementation<br/>RED → GREEN → REFACTOR]
    G -- RECHAZO --> S
    IM --> V[7 Verification & review]
    V -- falla --> IM
    V --> C[8 Completion]
```

| Fase | Para qué | Skills | Artefacto | Sale cuando |
| --- | --- | --- | --- | --- |
| 1. Discovery | Entender qué se quiere cambiar, por qué y qué problema resuelve | `dev-flow`, `sdd-workflow` | `01-discovery.md` | Qué, por qué, problema, origen y fuera de alcance escritos; preguntas abiertas respondidas o marcadas |
| 2. Impact analysis | Analizar requisitos, arquitectura, datos, seguridad, IA, funcionalidades y dependencias afectadas | `sdd-workflow`, `supabase-security` y `ai-classification` si aplican | `02-impact.md` | Las nueve dimensiones cubiertas con ids existentes; nivel de revisión de seguridad fijado |
| 3. Specification | Crear o actualizar requisitos, criterios de aceptación y decisiones de diseño | `sdd-workflow` | `03-spec.md` y, si hace falta, `docs/` | Cada criterio de aceptación con su prueba; documentos de `docs/` actualizados con versión nueva; dudas como decisiones abiertas con propuesta |
| 4. Planning | Partir en tareas pequeñas con dependencias, pruebas y DoD | `dev-flow`, `tdd-workflow` | `04-plan.md` | Plan válido, todos los criterios cubiertos, revisado por el subagente `spec-reviewer` |
| 5. Approval gate | Dani revisa especificación y plan | Ninguna | `05-approval.md` | Dani escribe `APRUEBO <id>` o lo aprueba desde su terminal |
| 6. Implementation | Ejecutar las tareas en orden, cada una con RED → GREEN → REFACTOR | `tdd-workflow`, `implementation`, `coding-standards` | Código, pruebas y `06-tdd-log.md` | Todas las tareas cerradas con su ciclo TDD registrado |
| 7. Verification & review | Quality gates, revisión del diff y comprobación de los criterios de aceptación | `verification`, `code-review` | `07-verification.md` | Gates en verde sobre el último commit, criterios con evidencia, revisión sin bloqueantes |
| 8. Completion | Documentación, trazabilidad y estado del proyecto | `dev-flow`, `sdd-workflow` | `08-completion.md`, TASK_BREAKDOWN, TRACEABILITY_MATRIX, `changes/INDEX.md`, PR | Todo actualizado y PR listo para que Dani lo revise y fusione |

## 2. Quién hace qué

| Actor | Responsabilidad |
| --- | --- |
| **Dani** | Aprueba o rechaza cada especificación y plan. Decide las decisiones abiertas. Confirma cada `git push` y cada PR que Claude propone. Revisa y fusiona cada PR. Ejecuta lo que requiere sus cuentas (DEFINITION_OF_DONE §4.2). |
| **Claude Code** (sesión principal) | Ejecuta las fases 1 a 4 y 6 a 8. Nunca se aprueba a sí mismo ni interpreta como aprobación nada que no sea el canal previsto. |
| **Subagentes** | `spec-reviewer` revisa especificación y plan antes de la puerta; `code-reviewer` y `security-reviewer` revisan el diff en la fase 7. Tienen contexto limpio y no pueden editar. |
| **CLI y hooks del harness** | Avanzan las fases tras comprobar sus criterios, registran el ciclo TDD y los gates, bloquean escrituras fuera de fase y recuperan el estado al empezar cada sesión. |
| **CI** | Repite todas las comprobaciones en cada PR. Es la fuente de verdad: lo que pasa en local y no en CI no cuenta. |

## 3. Qué se comprueba mecánicamente y qué no

| Comprobación | Mecánica | Humana |
| --- | --- | --- |
| Que existen especificación y plan con todas sus secciones | Sí (HC-02) | |
| Que los ids citados existen y cada criterio tiene su prueba | Sí (HC-03, HC-04) | |
| Que el plan no tiene ciclos y cada tarea tiene pruebas y DoD | Sí (HC-05) | |
| Que la especificación y el plan son **correctos y suficientes** | | Dani, con ayuda de `spec-reviewer` |
| Que la aprobación existe, corresponde al contenido actual y es anterior al código | Sí (HC-06, HC-07) | |
| Que la aprobación la dio una persona | Parcial: canales que el modelo no puede accionar | Dani revisa el PR |
| Que cada tarea pasó por RED antes que GREEN | Sí (HC-08 y bloqueo de escritura) | |
| Que las pruebas son buenas pruebas | | `code-reviewer` y Dani |
| Que los gates pasaron sobre el código que se fusiona | Sí (HC-09 y CI) | |
| Que no se debilitan pruebas, no se tocan migraciones fusionadas, no entran secretos ni dependencias sueltas | Sí (HC-13 a HC-15, HC-18) | |
| Que cada cambio va en su rama y nada se escribe ni se confirma en `main` | Sí (HR-22, HR-23, pre-commit) | |
| Que no se empuja ni se abre un PR sin aprobación, y que Claude nunca fusiona | Sí (HR-25, pre-push, reglas `deny`/`ask`) | Dani confirma cada push y cada PR |
| Que el código cumple la especificación | Parcial: los criterios de aceptación tienen pruebas en verde | `code-reviewer` y Dani |
| Que la documentación y la trazabilidad están al día | Sí, lo estructural (HC-11, HC-16) | Dani, el contenido |

## 4. Cómo aprobar o rechazar

Cuando Claude llega a la puerta, presenta un resumen con enlaces a `03-spec.md` y `04-plan.md`, las decisiones abiertas con su propuesta y los riesgos, y se detiene. Antes de aprobar, conviene revisar:

1. Que el problema y el alcance de `01-discovery.md` son los que querías.
2. Que los criterios de aceptación de `03-spec.md` dicen lo que debe pasar, cada uno con una prueba.
3. Que las decisiones abiertas tienen la propuesta que aceptas.
4. Que las tareas de `04-plan.md` son pequeñas, ordenadas y con pruebas que fallarán antes del código.
5. Que los cambios en `docs/` (diff de la rama) son los que la especificación dice.

Para decidir, escribe en Claude Code un mensaje que sea exactamente una de estas dos líneas:

```text
APRUEBO T3-04
RECHAZO T3-04: el criterio CA-3 debe cubrir también el ticket resuelto
```

Si el rechazo trata solo del plan, empieza el motivo por `plan:`. También puedes aprobar desde tu terminal con `node scripts/harness/cli.ts approve T3-04`. «Ok», «adelante» o «apruebo» sin el id no aprueban nada.

La aprobación queda ligada al contenido. Si después Claude necesita cambiar la especificación o el plan, el cambio vuelve a la fase correspondiente y pide una nueva aprobación.

## 5. Cómo seguir el estado

- `changes/INDEX.md`: todos los cambios con su fase, bloqueos y progreso por fase del roadmap.
- `node scripts/harness/cli.ts status`: el cambio de la rama actual, la tarea en curso y el siguiente paso.
- `changes/<id>/state.md`: historial de fases y bitácora de decisiones tomadas durante el trabajo.

Una sesión nueva de Claude Code, o una compactación de la conversación, recupera el estado de esos ficheros al empezar.

## 6. Casos especiales

| Caso | Qué se hace |
| --- | --- |
| Cambio que no está en el backlog (bug, mejora) | Cambio `CHG-<nnn>` con el mismo flujo. Si es un error en una tarea ya fusionada, se enlaza en `01-discovery.md`. |
| Durante la implementación aparece trabajo fuera de alcance | Se anota en la bitácora y en `08-completion.md` §6 como trabajo nuevo; no se hace de paso. |
| La especificación resulta incorrecta durante la implementación | `reopen` a `specification`, se corrige y se vuelve a pedir aprobación. Lo ya hecho se conserva si sigue valiendo. |
| Un contrato congelado (IMPLEMENTATION_PLAN §5) necesita cambiar | Primero un cambio de especificación aprobado; después las tareas que lo usan. |
| Tareas sin cambios en el repositorio (DEFINITION_OF_DONE §4.2) | No usan este flujo: se cierran con su evidencia. |
| Cambio solo de documentación | Mismo flujo, tipo `docs`. Las fases 6 y 7 se reducen a comprobar enlaces e ids (`TDD: no aplica`). |
| Nueva dependencia de npm | Cambio propio de tipo `deps` (DP-15). |
| Cambio en el propio harness | Cambio de tipo `harness`. Es el único que puede tocar `CLAUDE.md`, `.claude/`, `scripts/harness/` y los workflows. |

## 7. Ramas, push y PR

| Paso | Regla | Quién lo garantiza |
| --- | --- | --- |
| Rama | Cada cambio, sea `feature`, `fix`, `docs`, `refactor`, `deps`, `chore` o `harness`, tiene su rama `<id>-<slug>` creada desde `main` con `new`. El tipo va en `state.md`. | `new`; hooks y pre-commit niegan escribir y confirmar en `main` |
| Commits | Durante las fases 1 a 4 solo se confirman ficheros de `changes/` y de `docs/`. El primer commit tras `APRUEBO` es la aprobación, sola. Después, código por tareas. | pre-commit (HC-06), CI (HC-07) |
| Push | Solo tras la aprobación (fase `implementation` o posterior), solo la rama del cambio, nunca forzado, nunca a `main`. Claude Code pide confirmación a Dani en cada push. | HR-25, regla `ask`, git hook `pre-push`, protección de `main` en GitHub |
| PR | Solo en `completion`, con la verificación hecha, con la plantilla del repositorio. Claude Code pide confirmación a Dani. | HR-25, regla `ask` |
| Fusión | Solo Dani, en GitHub, con `harness-consistency` y `harness-ready` en verde. | Reglas `deny` (CLI, API y MCP), protección de `main` |

## 8. Trabajo en paralelo

Se puede trabajar en varios cambios a la vez, cada uno en su propio worktree y su propia sesión de Claude Code:

```text
git -C D:/Code/FUSUMA pull --ff-only origin main
node scripts/harness/cli.ts new T3-05 change-state --type feature --worktree .worktrees/t3-05
cd .worktrees/t3-05 && npm ci && claude
```

- **Una sola ruta:** el worktree de un cambio va siempre en `.worktrees/<id>`, con el id en minúsculas como la rama. Así todos los cambios en curso están en la misma carpeta y las sesiones de los hilos del proyecto, que solo pueden trabajar dentro del repositorio, siguen la misma regla que el resto. `.worktrees/` está ignorada en git y en ESLint, TypeScript no recorre carpetas que empiezan por punto y Vitest no recogerá sus pruebas desde T1-04, así que el checkout principal no ve lo que hay dentro.
- **`main` al día:** antes de crear un worktree y después de cada fusión, la sesión ejecuta `git -C <raíz> pull --ff-only origin main` sobre el checkout principal, solo si está en `main` y sin cambios; si no, no toca nada y avisa a Dani. `new` ya parte de `origin/main`, pero sin el pull el checkout principal no muestra lo fusionado.
- **`npm ci` en cada worktree:** sin `node_modules` propio, `typecheck` y `lint` resuelven los paquetes desde el del checkout principal, que puede tener otras versiones, y `npm run build` falla porque Turbopack no resuelve paquetes fuera de la raíz del worktree («Could not find the Next.js package»; CHG-001, `07-verification.md` §4, I1).

- Cada sesión solo ve y escribe su cambio: los hooks calculan el cambio desde la rama del worktree, deniegan la carpeta de otros cambios y aplican la fase de su propio cambio.
- `APRUEBO <id>` se escribe en la sesión del worktree de ese cambio.
- Los cambios paralelos no deben tocar los mismos ficheros ([MVP_SCOPE](../MVP_SCOPE.md) §6, carriles y puntos de choque). Si chocan al integrar `main`, se resuelve en la rama; `changes/INDEX.md` se regenera con `index`.
- Dentro de un mismo cambio hay una sola tarea en curso. Los subagentes revisan e investigan; no implementan tareas en paralelo. Para paralelizar implementación, el trabajo se parte en varios cambios.

## 9. Instalación (Dani, una vez)

1. Copiar el kit en la raíz del repositorio, en `main`, sin confirmarlo.
2. `node scripts/harness/cli.ts install` (activa los git hooks) y `node scripts/harness/cli.ts new T1-09 harness-kit --type harness`.
3. Abrir Claude Code en el repositorio y pedir «implementa T1-09». El kit se confirma después de `APRUEBO T1-09` (HARNESS_SPEC §4.4).
4. En GitHub, proteger `main`: PR obligatorio, sin push directo ni forzado, y checks `harness-consistency` y `harness-ready` obligatorios.
5. En cada clon nuevo, repetir `install`.

## 10. Modo de emergencia

Si el harness falla y bloquea el trabajo, solo Dani puede desactivar los hooks, con `"disableAllHooks": true` en `.claude/settings.local.json` (no versionado). El arreglo se hace en un cambio `harness`, se anota en la bitácora del cambio afectado y los hooks se reactivan en cuanto se fusiona. CI no se desactiva.

## 11. Relación con el resto de documentos

- **TASK_BREAKDOWN** dice qué hace cada tarea; su especificación de cambio la concreta y su plan la parte en pasos.
- **DEFINITION_OF_DONE** sigue siendo la lista para cerrar una tarea; el plan cita sus secciones y la fase 7 las recorre.
- **TEST_PLAN** y **ACCEPTANCE_TESTS** definen las pruebas; el plan dice qué tarea escribe cada una y con qué comando.
- **TRACEABILITY_MATRIX** se actualiza en la fase 8 si el cambio añade requisitos, tareas o pruebas.
