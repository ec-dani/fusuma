# Plan · CHG-001 · Alcance del MVP y ajustes del backlog

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Este fichero no cambia tras la aprobación: el progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Casi todo el cambio es documentación, y ya está escrito: el harness solo deja tocar los documentos normativos en specification o planning, y los de registro también en completion, así que los nueve documentos de `docs/` se escribieron antes de pedir la aprobación y forman parte de lo que se aprueba (03-spec.md §7). Para la implementación quedan dos tareas:

1. **P1**, la única que escribe: ignorar `.worktrees/` en git y en ESLint (DD-5). Es configuración, sin código de la aplicación. La prueba es `tools/rev06.mjs` (REV-06): crea una sonda `.worktrees/sonda-rev06/a.ts` con un error de tipos y otro de lint, comprueba `git status`, `git check-ignore`, `npm run typecheck` y `npm run lint`, y borra la sonda siempre al terminar. Se ejecuta antes de tocar la configuración, y su salida en rojo se anota en `07-verification.md`; después, `task done` lo vuelve a ejecutar y solo cierra P1 si pasa. En la planificación ya se ejecutó una vez: `git status` listaba la sonda, `git check-ignore` no la reconocía y `npm run lint` fallaba por ella, mientras que `npm run typecheck` pasaba, lo que confirma DD-5 (TypeScript no entra en carpetas que empiezan por punto, así que `tsconfig.json` no cambia).
2. **P2**, que no escribe nada: comprobar con los scripts de `tools/` que el backlog, la planificación y la matriz son coherentes entre sí y con MVP_SCOPE (REV-05), y que los tres documentos que el hash de la aprobación no cubre no han cambiado desde la solicitud (DD-4, CA-13).

No hay pruebas U, DB ni E2E: el cambio no toca código de la aplicación. REV-05 no se hace a ojo. `tools/recount.mjs` recalcula desde TASK_BREAKDOWN:

- tareas, dependencias (existencia, fase, ciclos, redundancia, que ninguna del MVP dependa de una de fuera), oleadas, ruta crítica y criterios de aceptación;
- el índice frente a las fichas: dependencias, fase, tamaño y marca «fuera del MVP»;
- las oleadas y la ruta frente a IMPLEMENTATION_PLAN §6.1 y §6.2 y MVP_SCOPE §5, y las cifras que citan TRACEABILITY_MATRIX §1, IMPLEMENTATION_PLAN y MVP_SCOPE;
- cada fila de TRACEABILITY_MATRIX §2 a §4 frente al «Cubre» de las fichas;
- las tareas de TEST_PLAN §3.1 y §3.2 frente al campo «Pruebas» de las fichas, en los dos sentidos, y que cada parte de AT-27 y AT-28 tenga su tarea.

El script se probó con mutaciones sobre una copia de `docs/` (una oleada, una cifra y una asignación de prueba alteradas): detectó las tres. Lo que no puede comprobar, que cada ajuste de MVP_SCOPE §4 esté aplicado con el sentido correcto, lo revisan `code-reviewer` y `security-reviewer` contra CA-1 a CA-14 en la verificación.

`docs/MVP_SCOPE.md` aparece en los ficheros de P2 aunque P2 no lo escribe. HC-17 solo exime los documentos de registro y los de la primera tabla de 03-spec.md §7, y MVP_SCOPE no es ninguno de los dos: está en la zona «Resto» del harness. Listarlo aquí deja constancia de que el cambio lo crea. Que pase a documento normativo es trabajo del cambio `harness` de DA-7 (03-spec.md §6).

**Huella de los documentos que el hash de la aprobación no cubre (DD-4).** SHA-256 del texto normalizado como HARNESS_SPEC §3.3.8, calculado con `node changes/CHG-001-mvp-scope/tools/hashes.mjs` al pedir la aprobación. `hashes.mjs --check` se ejecuta en P2, en la verificación y en completion antes de abrir el PR:

| Documento | SHA-256 |
| --- | --- |
| `docs/MVP_SCOPE.md` | `9d314d6a038e9b2859ceedd8ceb5b2878bc55856fc7ccefc442a33925e8971ca` |
| `docs/TASK_BREAKDOWN.md` | `c54c9ba5464adf58147bc760ea44ae9579ba7da80b03b94292cba3e9b6891bc9` |
| `docs/TRACEABILITY_MATRIX.md` | `b85ded28f36de036510211b520249c5587f9eefcd3fa684998932f0d118baae6` |

## 2. Tareas

### P1 · Ignorar `.worktrees/` en git y en ESLint

- **Depende de:** —
- **Ficheros:** `.gitignore`, `eslint.config.mjs`
- **Pruebas:** REV-06
- **Comando:** `node changes/CHG-001-mvp-scope/tools/rev06.mjs`
- **TDD:** no aplica: configuración de herramientas sin código de la aplicación; `rev06.mjs` hace de prueba, en rojo antes de tocar la configuración (salida anotada en `07-verification.md`) y en verde al cerrar con `task done`
- **DoD:** §2
- **Hecho cuando:** `rev06.mjs` falla antes del cambio (la sonda aparece en `git status` y `npm run lint` falla por ella) y pasa después: la sonda no aparece en `git status`, `git check-ignore` la reconoce y `npm run typecheck` y `npm run lint` terminan en verde; la sonda no queda en el disco ni en git

### P2 · Comprobar la coherencia del backlog y la planificación con MVP_SCOPE

- **Depende de:** —
- **Ficheros:** `docs/MVP_SCOPE.md`, `changes/CHG-001-mvp-scope/tools/**`
- **Pruebas:** REV-05
- **Comando:** `node changes/CHG-001-mvp-scope/tools/recount.mjs && node changes/CHG-001-mvp-scope/tools/hashes.mjs --check`
- **TDD:** no aplica: documentación; la comprueban los scripts de recuento y de huella, que solo leen
- **DoD:** §2
- **Hecho cuando:** `recount.mjs` termina sin incoherencias y con las cifras que citan los documentos (85 tareas, 77 del MVP, 156 dependencias, 299 criterios, 22 oleadas, ruta crítica de 14,5 unidades y 22 tareas), y `hashes.mjs --check` da los tres documentos iguales a la tabla de §1

## 3. Orden y paralelismo

P1 y después P2. No dependen entre sí, pero el harness admite una sola tarea en curso por cambio, y P2 sirve de última comprobación antes de verificar. Ninguna toca los ficheros de la otra.

## 4. Riesgos del plan

| Riesgo | Qué se hará |
| --- | --- |
| La aprobación escrita en el hilo del proyecto no llega al hook `UserPromptSubmit` como mensaje exacto `APRUEBO CHG-001`. | Dani aprueba desde su terminal, en la carpeta del worktree: `node scripts/harness/cli.ts approve CHG-001` (canal `cli`, HARNESS_SPEC §4). Yo no ejecuto `approve`. |
| Un documento de §1 cambia después de la solicitud sin que el harness lo detecte (DD-4). | `hashes.mjs --check` en P2, en la verificación y antes del PR; si difiere, `reopen` y nueva aprobación. |
| Otro cambio se fusiona en `main` antes que este y toca TASK_BREAKDOWN o la planificación. | Rebase sobre `main` antes de verificar y `recount.mjs` otra vez; si el rebase cambia un documento de 03-spec.md §7, la aprobación deja de valer (HC-06): `reopen`. Hoy no hay otro cambio abierto (`changes/INDEX.md`). |
| El patrón de ESLint no cubre la carpeta. | `rev06.mjs` lo detecta en `task done`, que no cierra P1 hasta que pasa. |
| `rev06.mjs` deja la sonda si se interrumpe a la fuerza. | La borra en un `finally`; si ya existe, no la toca y sale con 2 para que se borre a mano. Con `.gitignore` ya cambiado, una sonda olvidada tampoco se confirmaría. |
| El diff es grande y cuesta revisarlo. | El PR lista los documentos con su versión y remite a 03-spec.md §7; `code-reviewer` revisa contra CA-1 a CA-14 y `security-reviewer` comprueba que ningún control SEC pierde tarea ni prueba en el MVP. |
| `security_review: required` (el impacto cita SEC críticos por T3-12). | `security-reviewer` en la verificación, con ese alcance. |

## 5. Definition of Done aplicable

- §2, lista común: §2.1 alcance (CA-1 a CA-14, nada fuera de 03-spec.md), §2.2 lint y formato en verde, §2.3 pruebas (REV-05 y REV-06 hechas, ninguna prueba existente tocada), §2.4 seguridad (sin secretos en el diff) y §2.5 integración (PR con plantilla, CI en verde, revisión por un subagente que no lo hizo, título `docs(<ámbito>): … [CHG-001]`).
- §3: ninguna condición por tipo aplica; es un cambio `docs` con una tarea de configuración.
- §4: ninguna excepción.

## 6. Revisión previa

<!-- Se completa con el resultado del subagente spec-reviewer. -->
Pendiente del subagente `spec-reviewer`.
