# Impact analysis · CHG-002 · Alinear CLAUDE.md y skills con DM-08 y una sola convención de worktrees

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

No aplica: no cambia comportamiento de la aplicación. Ningún RF, RNF, RN ni INV se cumple, modifica o arriesga. Toca solo instrucciones del proceso: DEFINITION_OF_DONE §1 (condición de inicio, ya alineada con DM-08 en CHG-001) es la regla que las instrucciones pasan a repetir.

## Arquitectura

No aplica: no toca código ni carpetas de ARCHITECTURE §4. `.worktrees/` queda fuera del árbol de la aplicación: ignorada en `.gitignore` (línea 51) y en `eslint.config.mjs` (línea 21), excluida de TypeScript por empezar por punto y de Prettier porque Prettier 3 respeta `.gitignore`. Vitest la tendrá que excluir desde T1-04 (DEV_FLOW §8 ya lo dice).

## Modelo de datos

No aplica: sin tablas, funciones, RLS ni migraciones.

## Seguridad

No aplica: no toca SEC-xx, secretos, la sesión ni Server Actions. La revisión de seguridad no es obligatoria (`security_review: not-required`). Las salvaguardas del harness no cambian: los hooks calculan rama y cambio desde el `cwd` y la ruta del fichero (HARNESS_SPEC §3.5 y §6), con independencia de dónde esté el worktree; HT-18 lo cubre y no se toca.

## Clasificador IA

No aplica: no toca C-06, prompt, esquema ni evaluación.

## Funcionalidades afectadas

Para las sesiones de Claude Code y para Dani, no para el usuario de la aplicación:

| Fichero | Hoy | Cambia a |
| --- | --- | --- |
| `CLAUDE.md` «Ramas, push y PR» | Worktree en `../fusuma-<id>` | `.worktrees/<id>` |
| `CLAUDE.md` «Fuentes de verdad» | Contrato no fusionado: la tarea «no puede empezar» | No puede empezar la implementación (DM-08) |
| `CLAUDE.md` tabla de contratos | C-09: T3-10, T3-11, T5-04, T5-05 | Añade T3-12, como IMPLEMENTATION_PLAN §5 |
| `.claude/skills/dev-flow/SKILL.md` paso 0 | Dependencias fusionadas antes de `new` | `new` con dependencias en PR; la condición de DEFINITION_OF_DONE §1 se exige antes de implementation |
| `.claude/skills/dev-flow/SKILL.md` `next` | Cualquier tarea del backlog | Solo tareas del MVP, por las oleadas y ruta crítica de MVP_SCOPE §5 y §6 |
| `.claude/skills/dev-flow/SKILL.md` «Ramas…» | `../fusuma-<id>` | `.worktrees/<id>` |
| `.claude/skills/sdd-workflow/SKILL.md` §3 | Contrato no fusionado «bloquea el inicio» | Bloquea la implementación |
| `docs/process/DEV_FLOW.md` §8 | Dos rutas | Una sola, con el motivo completo de `npm ci` si se acepta DA-2 y el `git pull` de `main` que pidió Dani el 20/12/2026 |
| `.claude/skills/dev-flow/phases.md` y `templates/02-impact.md` | «¿Qué tareas deben estar fusionadas?» | «… antes de implementar» (DM-08) |
| `docs/HARNESS_SPEC.md` §3.5 | Dos rutas | Una sola |
| `docs/MVP_SCOPE.md` §6.1 y §6.2 | Dos rutas; paso 4 pendiente | Una sola; el paso 4 apunta a este cambio |

Pruebas existentes que deben seguir en verde: las HT del harness (`npm run test:harness`, TP-19), en especial HT-18, que crea worktrees en una ruta temporal y no depende de la convención.

## Dependencias y contratos

- Dependencias: CHG-001 (PR #3), fusionado el 20/12/2026; este cambio parte de `origin/main` en `9e29609`.
- Contratos: ninguno se usa ni se cambia. C-09 solo se corrige en la copia de `CLAUDE.md` para que coincida con IMPLEMENTATION_PLAN §5, que es quien lo define.
- Choques: no hay cambios abiertos (`changes/INDEX.md`). Los carriles de MVP_SCOPE §6.3 no se abren hasta fusionar este cambio (§6.2, paso 4), así que nadie más toca `CLAUDE.md` ni las skills.

## Riesgos

- **Nuevo: sesiones abiertas con instrucciones antiguas.** Una sesión abierta antes de la fusión sigue con la ruta `../fusuma-<id>`. Mitigación: los carriles se abren después (MVP_SCOPE §6.2); la única sesión abierta es la de CHG-001, ya terminada.
- **Nuevo: herramientas que recorren `.worktrees/`.** Vitest (desde T1-04) y cualquier herramienta que no respete `.gitignore` verían el código de otros worktrees. Mitigación: ya documentado en DEV_FLOW §8 y MVP_SCOPE §6.1; T1-04 lo hereda. Se anota como recordatorio, sin tocar su ficha.
- **Nuevo: `next` sin fuente de las oleadas del MVP.** Si la skill remite a una sección que cambia, propondría mal. Mitigación: remitir a la marca «Fuera del MVP» y a la columna Oleada de TASK_BREAKDOWN §2, que CHG-001 ya recalculó, y a MVP_SCOPE §5 y §6.
- MR-02 (MVP_SCOPE §7): este cambio es su mitigación.

## Skills aplicadas

- `dev-flow`: paso 0, `next` y «Ramas, push, PR y trabajo en paralelo» son lo que se cambia; phases.md para los criterios de salida.
- `sdd-workflow`: §3 es lo que se cambia; regla de versión en la línea `Estado` para los tres `docs/`.
- `supabase-security` y `ai-classification`: no aplican, el cambio no toca su ámbito.
