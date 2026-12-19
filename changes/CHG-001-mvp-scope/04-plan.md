# Plan · CHG-001 · Alcance del MVP y ajustes del backlog

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Este fichero no cambia tras la aprobación: el progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Casi todo el cambio es documentación, y ya está escrito: el harness solo deja tocar los documentos normativos en specification o planning, y los de registro también en completion, así que los nueve documentos de `docs/` se escribieron en la fase 3 y forman parte de lo que se aprueba (03-spec.md §7). Para la implementación quedan dos tareas:

1. **P1**, la única que escribe: ignorar `.worktrees/` en git y en ESLint (DD-5). Es configuración, sin código ni pruebas automáticas. Se comprueba con una sonda, un fichero `.worktrees/sonda/a.ts` con un error de tipos y otro de lint: antes de P1 `npm run lint` falla por la sonda; después, `git status`, `npm run typecheck` y `npm run lint` la ignoran (REV-06). La sonda se borra al terminar y no se confirma.
2. **P2**, que no escribe nada: comprobar con los scripts de `tools/` que el backlog, la planificación y la matriz son coherentes entre sí y con MVP_SCOPE (REV-05), y que los tres documentos que el hash de la aprobación no cubre no han cambiado desde la solicitud (DD-4).

No hay pruebas U, DB ni E2E: el cambio no toca código de la aplicación. REV-05 no se hace a ojo. `tools/recount.mjs` recalcula desde el índice de TASK_BREAKDOWN §2 las tareas, las dependencias (existencia, fase, ciclos, redundancia, que ninguna del MVP dependa de una de fuera), las oleadas, la ruta crítica y los criterios de aceptación; compara el índice con las fichas, las oleadas y la ruta con IMPLEMENTATION_PLAN §6.1 y §6.2 y con MVP_SCOPE §5, y cada fila de TRACEABILITY_MATRIX §2 a §4 con el «Cubre» de las fichas. Lo que el script no cubre (que cada ajuste de MVP_SCOPE §4 esté aplicado con el sentido correcto) lo revisan el revisor de código y yo contra los criterios CA-1 a CA-12.

**Huella de los documentos que el hash de la aprobación no cubre (DD-4).** SHA-256 del texto normalizado como HARNESS_SPEC §3.3.8, calculado con `node changes/CHG-001-mvp-scope/tools/hashes.mjs` al pedir la aprobación:

| Documento | SHA-256 |
| --- | --- |
| `docs/MVP_SCOPE.md` | `2ad78b1473dce6f9b1dfa8c268b4ad7e708b8d461d2ea176830d6aec780af792` |
| `docs/TASK_BREAKDOWN.md` | `c6c879039553efe03f05e6510d162476c289e691e7280524a0bf79779ad622c7` |
| `docs/TRACEABILITY_MATRIX.md` | `b85ded28f36de036510211b520249c5587f9eefcd3fa684998932f0d118baae6` |

## 2. Tareas

### P1 · Ignorar `.worktrees/` en git y en ESLint

- **Depende de:** —
- **Ficheros:** `.gitignore`, `eslint.config.mjs`
- **Pruebas:** REV-06
- **Comando:** `git check-ignore -q .worktrees/sonda/a.ts && npm run typecheck && npm run lint`
- **TDD:** no aplica: configuración de herramientas sin código de la aplicación; la sonda de REV-06 hace de prueba que falla antes (lint en rojo) y pasa después, con la salida anotada en `07-verification.md`
- **DoD:** §2
- **Hecho cuando:** con la sonda `.worktrees/sonda/a.ts` presente, `git status --porcelain` no lista `.worktrees/`, `git check-ignore` la reconoce y `npm run typecheck` y `npm run lint` terminan en verde; sin el cambio de `eslint.config.mjs`, `npm run lint` fallaba por la sonda

### P2 · Comprobar la coherencia del backlog y la planificación con MVP_SCOPE

- **Depende de:** —
- **Ficheros:** `docs/MVP_SCOPE.md`, `changes/CHG-001-mvp-scope/tools/**`
- **Pruebas:** REV-05
- **Comando:** `node changes/CHG-001-mvp-scope/tools/recount.mjs && node changes/CHG-001-mvp-scope/tools/hashes.mjs --check`
- **TDD:** no aplica: documentación; la comprueban los scripts de recuento y de huella, que solo leen
- **DoD:** §2
- **Hecho cuando:** `recount.mjs` termina sin incoherencias y con las cifras que citan los documentos (85 tareas, 77 del MVP, 156 dependencias, 299 criterios, 22 oleadas, ruta crítica de 14,5 unidades y 22 tareas), `hashes.mjs --check` da los tres documentos iguales a la tabla de §1, y la revisión de CA-1 a CA-12 está anotada en `07-verification.md`

## 3. Orden y paralelismo

P1 y después P2. No dependen entre sí, pero el harness admite una sola tarea en curso por cambio, y P2 sirve de última comprobación antes de verificar. Ninguna toca los ficheros de la otra.

## 4. Riesgos del plan

| Riesgo | Qué se hará |
| --- | --- |
| La aprobación escrita en el hilo del proyecto no llega al hook `UserPromptSubmit` como mensaje exacto `APRUEBO CHG-001`. | Dani aprueba desde su terminal, en la carpeta del worktree: `node scripts/harness/cli.ts approve CHG-001` (canal `cli`, HARNESS_SPEC §4). Yo no ejecuto `approve`. |
| Un documento de §1 cambia después de la solicitud sin que el harness lo detecte (DD-4). | `hashes.mjs --check` en P2 y en la verificación; si difiere, `reopen` y nueva aprobación. |
| Otro cambio se fusiona en `main` antes que este y toca TASK_BREAKDOWN o la planificación. | Rebase sobre `main` antes de verificar y `recount.mjs` otra vez; si el rebase cambia algo de lo aprobado, `reopen`. Hoy no hay otro cambio abierto (`changes/INDEX.md`). |
| El patrón de ESLint no cubre la carpeta, o TypeScript sí la recorre en alguna configuración. | La sonda de REV-06 lo detecta. Si `tsc` la recorriera, cambiar `tsconfig.json` amplía los ficheros del plan: `reopen --to planning`. |
| El diff es grande y cuesta revisarlo. | El PR lista los documentos con su versión y remite a 03-spec.md §7; `code-reviewer` revisa contra CA-1 a CA-12 y `security-reviewer` comprueba que ningún control SEC pierde tarea ni prueba en el MVP. |
| `security_review: required` (el impacto cita SEC críticos por T3-12). | `security-reviewer` en la verificación, con ese alcance. |

## 5. Definition of Done aplicable

- §2, lista común: §2.1 alcance (CA-1 a CA-12, nada fuera de 03-spec.md), §2.2 lint y formato en verde, §2.3 pruebas (REV-05 y REV-06 hechas, ninguna prueba existente tocada), §2.4 seguridad (sin secretos en el diff) y §2.5 integración (PR con plantilla, CI en verde, revisión por un subagente que no lo hizo, título `docs(<ámbito>): … [CHG-001]`).
- §3: ninguna condición por tipo aplica; es un cambio `docs` con una tarea de configuración.
- §4: ninguna excepción.

## 6. Revisión previa

<!-- Se completa con el resultado del subagente spec-reviewer. -->
Pendiente del subagente `spec-reviewer`.
