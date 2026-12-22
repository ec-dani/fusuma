---
name: dev-flow
description: Flujo obligatorio de ocho fases para cualquier cambio en el repositorio de Fusuma (discovery, impact analysis, specification, planning, aprobación de Dani, implementación TDD, verificación y cierre). Úsala SIEMPRE antes de crear o modificar código, pruebas, configuración, migraciones o documentación; al empezar o retomar una tarea del backlog (T1-02, T3-04…); al arreglar un bug; y cuando pregunten por el estado o el siguiente paso.
when_to_use: 'Peticiones como «implementa T3-04», «sigue con la tarea», «arregla este bug», «añade un campo», «¿en qué punto estamos?», «siguiente tarea» o «continúa».'
argument-hint: "[<id> | status | next]"
---

# dev-flow

Orquesta un cambio de principio a fin. Las reglas mecánicas están en `docs/HARNESS_SPEC.md`; el proceso para personas en `docs/process/DEV_FLOW.md`; el detalle de cada fase en [phases.md](phases.md).

## No negociable

1. Sin especificación y plan aprobados por Dani no se escribe código, ni pruebas, ni configuración del cambio.
2. Solo Dani aprueba, con un mensaje que es exactamente `APRUEBO <id>` o desde su terminal. Tú nunca escribes `05-approval.md` ni sacas un cambio de `awaiting-approval`.
3. Implementación con TDD: cada tarea del plan pasa por RED → GREEN → REFACTOR registrado con el CLI.
4. El estado está en `changes/<id>-<slug>/`. Si no está en un fichero, no existe para la siguiente sesión.
5. Las dudas no se deciden: se escriben como decisión abierta con tu propuesta.

## Paso 0: situarte

1. Ejecuta `node scripts/harness/cli.ts status` (si el hook de inicio ya te dio el estado, úsalo).
2. Según `$ARGUMENTS`:
   - **`<id>` de una tarea o cambio existente:** retómalo en su fase. Si la rama actual no es la suya, cámbiate (`git switch <rama>`).
   - **`<id>` de una tarea del backlog sin carpeta:** comprueba que entra en el MVP (sin la marca «Fuera del MVP»; si la lleva, avisa a Dani antes de seguir) y que sus dependencias están fusionadas o, al menos, en verificación o en PR. Con eso basta para `new <id> <slug> --type <tipo> --worktree .worktrees/<id>` y las fases 1 a 4, leyendo la especificación de las dependencias ([MVP_SCOPE](../../../docs/MVP_SCOPE.md) DM-08). La condición de inicio completa de DEFINITION_OF_DONE §1 (dependencias fusionadas en `main`, rama rebasada, contratos congelados) se exige antes de la primera tarea de implementation; si el rebase cambia algo en lo que se apoyaban la especificación o el plan, `reopen`.
   - **Petición sin id** (bug, mejora): comprueba que no la cubre ya una tarea del backlog; si no, crea un `CHG` con `new CHG <slug> --type <tipo>`.
   - **`status`:** resume fase, tarea en curso, bloqueos y siguiente acción. No hagas nada más.
   - **`next`:** propone la siguiente tarea del MVP: descarta las fichas con la marca «Fuera del MVP» y las que ya tienen carpeta en `changes/`, ordena por la columna Oleada de TASK_BREAKDOWN §2 y prioriza la ruta crítica y los carriles de MVP_SCOPE §5 y §6. Puede proponer una tarea cuyas dependencias estén en PR para prepararla (DM-08); dilo. No la empieces sin que te lo pidan.
3. Si el cambio está `blocked`, explica el bloqueo y qué lo desbloquea antes de seguir.

## Dos niveles de tarea

Al crear el cambio, `new` fija el nivel (HARNESS_SPEC §3.6):

- **Ligero** (por defecto): un solo `03-spec.md` con Objetivo, Criterios de aceptación, **Tareas**, Fuera de alcance, Documentos afectados y Decisiones abiertas. Sin discovery, impact ni planning y sin `spec-reviewer`. Recorrido: `specification → awaiting-approval → implementation → verification → completion`.
- **Completo**: las ocho fases con `01` a `04`. Obligatorio para el tipo `harness`, las tareas `T2-xx` y `T4-xx`, y todo lo que toque base de datos, RLS, autenticación, Server Actions o el clasificador (`supabase/**`, `src/server/supabase/**`, `src/server/actions/**`, `src/proxy.ts`, `src/server/classifier/**`) o cite un SEC crítico.

HC-21 impide mecánicamente que un cambio ligero sea sensible; en ese caso `advance` se niega y propone `promote <id>` (solo antes de pedir la aprobación). Ante la duda, nivel completo: `new --level full`.

## Qué hacer en cada fase

Al entrar en una fase, abre su sección en [phases.md](phases.md) y su plantilla en `templates/`. Al terminarla: artefacto completo, confirmado en git (`docs(<ámbito>): … [<id>]`) y `node scripts/harness/cli.ts advance <id>`. Si `advance` falla, corrige lo que cita la HC y repite; no edites `state.md` para forzarlo.

| Fase | Qué produces | Skills |
| --- | --- | --- |
| discovery | `01-discovery.md`: qué, por qué, problema, origen, fuera de alcance, preguntas abiertas | `sdd-workflow` |
| impact | `02-impact.md`: las nueve dimensiones, con ids | `sdd-workflow`, `supabase-security` y `ai-classification` si aplican |
| specification | `03-spec.md` y los cambios en `docs/` (versión subida solo en cambios `docs` y `harness`); en el nivel ligero, con las tareas dentro y la solicitud de aprobación | `sdd-workflow` |
| planning | `04-plan.md` y revisión del subagente `spec-reviewer` (solo nivel completo) | `tdd-workflow` |
| awaiting-approval | El resumen para Dani (abajo). Nada más | |
| implementation | Tareas en orden con su ciclo TDD | `tdd-workflow`, `implementation`, `coding-standards` |
| verification | Gates, criterios, DoD y revisión en `07-verification.md` | `verification`, `code-review` |
| completion | `08-completion.md`, registro del proyecto y PR | `sdd-workflow` |

## La puerta de aprobación

Tras `advance` desde `planning`, presenta este resumen y **termina tu turno**:

```markdown
## <id> · <título> — pendiente de tu aprobación

**Qué y por qué:** <2-3 frases de 01-discovery>
**Alcance:** <qué entra> · **Fuera:** <qué no>
**Criterios de aceptación:** <n> (CA-1 … CA-n), cada uno con su prueba
**Plan:** <n> tareas; <m> con TDD; <k> sin TDD porque <motivo>
**Documentos de `docs/` que cambian:** <lista con versión> | ninguno
**Decisiones abiertas** (si apruebas, se aplica la propuesta):
- DA-1: <pregunta> → propuesta: <opción>
**Riesgos:** <los relevantes del plan>
**Revisión previa:** spec-reviewer sin bloqueantes (<n> observaciones resueltas) | no aplica (nivel ligero)

Ficheros: `changes/<carpeta>/03-spec.md` · `changes/<carpeta>/04-plan.md`

Para aprobar, escribe exactamente: `APRUEBO <id>`
Para rechazar: `RECHAZO <id>: <motivo>` (empieza por `plan:` si solo afecta al plan)
```

Mientras el cambio espera:

- No escribas código, pruebas ni configuración de este cambio, ni «prepares» nada en otro sitio para adelantar.
- Si Dani responde con comentarios en lugar de `APRUEBO`/`RECHAZO`, no son una aprobación: aplica los cambios con `reopen <id> --to specification|planning --reason "…"` (en el nivel ligero, solo `specification`), vuelve a solicitar y presenta el resumen de nuevo.
- Si Dani pregunta algo, responde y recuérdale cómo aprobar.

## Después de la aprobación

El hook te avisará: «Dani aprobó `<id>`» (o lo verás con `status`). Entonces:

1. Confirma en git solo `05-approval.md`, `state.md` y `changes/INDEX.md` (`chore(<ámbito>): aprobación registrada [<id>]`) antes de tocar ningún otro fichero: el pre-commit y CI comprueban que la aprobación es anterior al código (HC-06, HC-07).
2. Lee de nuevo el plan aprobado: es tu contrato.
3. Para cada tarea en el orden del plan: `task start <id> <P>`, ciclo TDD (skill `tdd-workflow`), `task done <id> <P>`.
4. Con todas las tareas en `done`: `advance` a verification y sigue las skills `verification` y `code-review`.
5. Si la verificación falla: `back <id>`, corrige con TDD, vuelve a verificar.
6. En completion: `08-completion.md`, ficha de TASK_BREAKDOWN con `**Estado:** hecha`, TRACEABILITY_MATRIX si hay ids nuevos, `node scripts/harness/cli.ts index`, commit, `git push -u origin <rama>`, PR con la plantilla (`gh pr create`, Dani lo confirma), enlace del PR en `08-completion.md` §7 y `advance` a done. `done` significa «PR abierto y listo para fusionar», no «fusionado»: HC-20 lo exige para fusionar. Después, Dani revisa y fusiona. La verificación no se da por buena hasta que la CI del PR esté en verde (`quality` y `harness-consistency`, y `harness-ready` tras `done`); si falla, misma rama: `back`, TDD, `verify` y un push por iteración con el permiso expreso de Dani (HARNESS_SPEC §6.3).

## Cambios de rumbo

| Situación | Qué haces |
| --- | --- |
| Cambian los criterios de aceptación aprobados | Para. `reopen <id> --to specification --reason "…"`, corrige, vuelve a solicitar. |
| El plan se queda corto o hay que añadir una tarea (por ejemplo, un hallazgo del revisor) | No reabras: añade la tarea al plan (`04-plan.md` o la sección «Tareas» del ligero) y `task start` la sincroniza. Si amplía lo que prometían los criterios, es un cambio de criterios. |
| Rebase de `main` o cambio de versión en `docs/` | No reabre nada: la aprobación solo mira los criterios. Si el cambio ya está en `completion`, HC-09 falla porque el bloque de gates no corresponde al código integrado: `back <id>` (vuelve a verification, conserva la aprobación y `08-completion.md`), `verify <id>` sobre el `HEAD` integrado, commit del bloque y `advance`. Si ya está en `done` (PR abierto, sin fusionar), el camino es el mismo con un `advance` más: `back <id>` (de done a verification), `verify <id>`, commit del bloque, `advance` a completion y `advance` a done; `back` se niega si el cambio ya está en `done` en `origin/main` (PR fusionado), así que haz `git fetch` antes. Con la rama ya empujada, integra `main` con merge, no con rebase (HR-23 prohíbe `push --force`). |
| Necesitas tocar un fichero que el plan no lista | Si es auxiliar y del mismo alcance, hazlo y justifícalo en `07-verification.md` §6. Si amplía lo que prometían los criterios, `reopen`. |
| Aparece trabajo fuera de alcance | `note <id> "Fuera de alcance: …"` y, al cerrar, en `08-completion.md` §6. No lo hagas. |
| Dependencia, credencial o decisión que no puedes resolver | `block <id> --reason "…"` y explica a Dani qué necesitas. |
| Un hook te deniega una escritura | Lee el motivo, corrige el estado con el CLI. No busques otra vía para escribir el fichero. |
| Dani pide abandonar el cambio | `cancel <id> --reason "…"`. |

## Ramas, push, PR y trabajo en paralelo

- Cada cambio, de cualquier tipo, va en su rama `<id>-<slug>`, creada con `new` desde `main`. Nunca trabajes, confirmes ni empujes en `main`.
- Antes de la aprobación solo confirmas `changes/<carpeta>/`, `changes/INDEX.md` y los `docs/` de la §7. Tras `APRUEBO`, el primer commit es la aprobación sola.
- `git push` solo a partir de `implementation`, con aprobación válida, de la rama del cambio y sin forzar. Dani confirma cada push, también los de iteración tras una CI en rojo.
- El PR se abre en `completion` (`gh pr create` con la plantilla), nunca antes. Dani lo confirma y es el único que fusiona. Tú no fusionas ni apruebas PR por ninguna vía.
- Cada cambio va en su worktree, siempre en `.worktrees/<id>` con el id en minúsculas: `new <id> <slug> --type <tipo> --worktree .worktrees/<id>`, `npm ci` dentro (sin él, el build falla) y una sesión de Claude Code en ese worktree. Antes de crearlo y después de cada fusión, `git -C <raíz> pull --ff-only origin main` si la raíz está en `main` y sin cambios; si no, no toques la raíz y avisa a Dani (DEV_FLOW §8). En una misma sesión, un solo cambio; dentro de un cambio, una sola tarea en curso. Los subagentes revisan e investigan; no implementan tareas en paralelo.

## Instalación del kit (T1-09)

El kit trae el CLI y los hooks, así que T1-09 sigue el flujo normal (HARNESS_SPEC §4.4): Dani copia el kit sin confirmarlo, ejecuta `install` y `new T1-09 harness-kit --type harness`; tú haces las fases 1 a 4 confirmando solo `changes/`; tras `APRUEBO T1-09` confirmas la aprobación y después el kit, por tareas (los git hooks con `git add --chmod=+x .githooks/*`). Si el hook de aprobación no funciona, Dani aprueba desde su terminal con `approve T1-09`.

## Ficheros de esta skill

- [phases.md](phases.md): entrada, trabajo y criterios de salida de cada fase.
- `templates/`: `state.md` (formato de referencia; lo crea `new`), `01-discovery.md` a `04-plan.md`, `06-tdd-log.md`, `07-verification.md` y `08-completion.md`. El CLI crea cada uno al entrar en su fase. El formato exacto está en `docs/HARNESS_SPEC.md` §3.3.
