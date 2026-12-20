# Verificación y revisión · CHG-002 · Alinear CLAUDE.md y skills con DM-08 y una sola convención de worktrees

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify CHG-002`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 12.9 |
| lint | `npm run lint` | ok | 13 |
| format | `npm run format:check` | no disponible | 0 |
| unit | `npm run test:unit` | no disponible | 0 |
| db | `npm run test:db` | no aplica | 0 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 15.3 |
| audit | `npm audit --audit-level=high` | ok | 9.5 |
| harness | `node scripts/harness/cli.ts check --change CHG-002` | ok | 2.5 |

Commit verificado: `60046023b693` · Árbol limpio: sí · Fecha (UTC): 2026-12-20T01:58:43Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

Salidas literales del commit `6004602` (segundo `verify`, tras corregir M2 y M3; el primero fue sobre `df20f2c`), recortadas a la línea relevante.

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | REV-07 | Cumple | `git grep -n -F "../fusuma-" -- . ":!changes"` → sin salida, `exit 1`. CLAUDE.md:27, dev-flow SKILL.md:103, DEV_FLOW §8, HARNESS_SPEC §3.5 y MVP_SCOPE §6.1 dan `.worktrees/<id>` como única ruta. |
| CA-2 | REV-07 | Cumple | CLAUDE.md:49: «Una tarea que usa un contrato aún no fusionado no puede empezar la implementación; discovery a planning sí se preparan con sus dependencias en PR (… DM-08, … §1)». |
| CA-3 | REV-07 | Cumple | CLAUDE.md:61: `\| C-09 \| Firmas de las Server Actions \| T3-10, T3-11, T3-12, T5-04, T5-05 \|`, igual que IMPLEMENTATION_PLAN §5 línea 112. |
| CA-4 | REV-07 | Cumple | dev-flow SKILL.md:25: `new` y fases 1 a 4 con dependencias en verificación o en PR (DM-08); DEFINITION_OF_DONE §1 completa antes de la primera tarea de implementation, con `reopen` si el rebase cambia la base. |
| CA-5 | REV-07 | Cumple | dev-flow SKILL.md:28: `next` descarta «Fuera del MVP» y las tareas con carpeta, ordena por la Oleada de TASK_BREAKDOWN §2 y por MVP_SCOPE §5 y §6, y admite preparar tareas con dependencias en PR. `IMPLEMENTATION_PLAN §6.1` ya no aparece en la skill (comando de P2). |
| CA-6 | REV-07 | Cumple | sdd-workflow SKILL.md:42: «Usar uno no fusionado bloquea la implementación, no la preparación»; «bloquea el inicio» no aparece (comando de P3, registro #3). |
| CA-7 | REV-07 | Cumple | CLAUDE.md:27 y dev-flow SKILL.md:103: `git -C <raíz> pull --ff-only origin main` si la raíz está en `main` y sin cambios, si no aviso a Dani (DA-3), y `npm ci` dentro del worktree. |
| CA-8 | TP-19 | Cumple | `npm run test:harness` → `tests 32`, `pass 32`, `fail 0`, `skipped 0`, `todo 0`; `✔ HT-18 trabajo en paralelo …`. Gate `harness` en verde en `verify`. Registro #4. |

Huella de MVP_SCOPE (04-plan.md §1): recalculada en P4 → `a7137609cf318d54348eb73f2ddf957c25bb580f2050c3549bfe47eb652bdc01`, igual que la registrada al pedir la aprobación.

## 3. Definition of Done

DEFINITION_OF_DONE §2. Ninguna sección de §3 aplica (cambio de texto del proceso); sin excepciones de §4.

**§2.1 Alcance**
- [x] Criterios de aceptación: CA-1 a CA-8 cumplidos (§2). No hay ficha de TASK_BREAKDOWN: el origen es DA-7 de CHG-001.
- [x] Sin trabajo de otra tarea: el diff solo toca los ficheros del plan y los `docs/` de la especificación (§6).
- [x] No cambia contratos; C-09 solo se corrige en la copia de `CLAUDE.md`.

**§2.2 Calidad del código**
- [x] TypeScript y lint en verde (`verify`). No hay código nuevo.
- [x] Formato: gate «no disponible» hasta T1-04; los ficheros tocados son Markdown.
- [x] Sin código muerto ni `TODO` nuevos.
- [x] Sin dependencias nuevas: `npm ci` en el worktree no tocó `package.json` ni el lockfile (`git status` limpio).
- [x] Convención de idioma: textos en español.

**§2.3 Pruebas**
- [x] REV-07 y TP-19 en verde (§2).
- [x] Camino de error: no aplica, no hay comportamiento ejecutable nuevo.
- [x] Ninguna prueba desactivada: 32 de 32, `skipped 0`, `todo 0`.
- [x] No se llama al modelo real ni se usan secretos.

**§2.4 Seguridad**
- [x] Ningún secreto en el diff.
- [x] Entradas externas, logs y mensajes de error: no aplican, no hay código.

**§2.5 Integración**
- [ ] PR con la plantilla: en completion, con confirmación de Dani.
- [ ] CI en verde: tras el push.
- [x] Revisión por un segundo agente: `code-reviewer` (§4).
- [ ] Fusión squash `docs(harness): … [CHG-002]`: la hace Dani.
- [x] README: no cambia el arranque, los scripts ni las variables.

## 4. Revisión de código

Veredicto: aprobado

Subagente `code-reviewer`, 20/12/2026, sobre `df20f2c`. Sin bloqueantes.

- I1 (importante): faltaban §2, §3, §5 y §6 de este fichero cuando revisó. Resuelto: completados con salidas literales.
- M1 (menor): el ejemplo de DEV_FLOW §8 usa `D:/Code/FUSUMA` en lugar de `<raíz>`. Aceptado sin cambio: DEV_FLOW está en el hash de la aprobación y tocarlo exige `reopen`; el ejemplo es la máquina de Dani. Propuesto para el siguiente cambio `docs` (08-completion §6).
- M2 (menor): `CLAUDE.md` decía «Varios cambios a la vez» y `dev-flow`, «Cada cambio va en su worktree». Resuelto: `back` a implementation y `CLAUDE.md:27` dice «Cada cambio, uno por worktree».
- M3 (menor): a `CLAUDE.md:27` le faltaba «no toques la raíz» de DA-3. Resuelto en el mismo commit.

El revisor comprobó CA-1 a CA-8, DA-1 a DA-3, los enlaces relativos nuevos, las versiones de `docs/`, el alcance y el orden de commits (la aprobación primero).

## 5. Revisión de seguridad

No aplica: `state.md` dice `security_review: not-required`. El cambio es solo texto del proceso y no toca SEC-xx, Supabase, la sesión, Server Actions, secretos ni el clasificador (02-impact.md, Seguridad).

## 6. Ficheros fuera del alcance del plan

- `docs/MVP_SCOPE.md`: cambia en specification (v1.2: ruta única en §6.1 y paso 4 de §6.2). No está en «Ficheros» ni en §7 de la especificación porque no es documento normativo para el harness (HC-16); su contenido lo fija la huella de 04-plan.md §1, comprobada igual en P4 (§2).

Ninguno más fuera de lo aprobado. Los ficheros de `docs/` (DEV_FLOW, HARNESS_SPEC y TEST_PLAN, en §7 de la especificación, y MVP_SCOPE, con su huella en el plan) se cambiaron en specification y entran en la aprobación. `changes/CHG-002-worktree-mvp-alignment/` y `changes/INDEX.md` son del registro del cambio.
