# Plan · CHG-005 · Reverificar un cambio en completion tras integrar main

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza `state.md`. El progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Todo es TypeScript del harness con pruebas `node:test` en `scripts/harness/test/` (nivel U). Las ediciones de `docs/` ya están hechas en la especificación, así que durante la implementación no se toca `docs/`.

1. P1 añade la transición `completion → verification` y amplía `back` (CA-1, CA-3).
2. P2 cambia la ayuda de HC-09 en `completion` y prueba el recorrido completo tras un rebase y tras un merge de `main` en un repositorio temporal (CA-2).
3. P3 alinea las instrucciones en Markdown y ejecuta la suite completa (CA-4, CA-5).

Las pruebas nuevas empiezan por `TP-19 HT-27` para que HC-08 las encuentre.

## 2. Tareas

### P1 · `back` desde completion a verification

- **Depende de:** —
- **Ficheros:** `scripts/harness/lib/model.ts`, `scripts/harness/cli.ts`, `scripts/harness/test/flow.test.ts`, `scripts/harness/test/helpers.ts`
- **Pruebas:** TP-19
- **Comando:** `node --test scripts/harness/test/flow.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** `back` sobre un cambio aprobado en `completion` lo deja en `verification` con la fila `completion → verification` en el historial y la nota por defecto según la resolución de DA-2 (o la de `--reason`), sin cambiar `05-approval.md`, los hashes de la solicitud ni `08-completion.md`, y HC-06 y HC-01 siguen en verde; desde `verification` sigue llevando a `implementation`; desde `implementation`, `awaiting-approval` y `done` falla con HC-01 sin escribir nada; la ayuda del CLI y el mensaje de `back` describen los dos pasos (CA-1, CA-3).

### P2 · HC-09 en completion propone `back` y el recorrido tras integrar main

- **Depende de:** P1
- **Ficheros:** `scripts/harness/lib/checks.ts`, `scripts/harness/test/flow.test.ts`, `scripts/harness/test/helpers.ts`
- **Pruebas:** TP-19
- **Comando:** `node --test scripts/harness/test/flow.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** en un repositorio temporal, un cambio en `completion` rebasado sobre `main` con commits fuera de `changes/`, otro que integra `main` con un merge y otro cuyo bloque cita un commit inexistente (hash fabricado, como lo ve un clon fresco en CI) fallan `check --change <id>` con HC-09 y todos los mensajes de ayuda de HC-09 proponen `back <id>` y `verify <id>`; tras `back`, `verify` y `advance`, el bloque registra el `HEAD` integrado, el cambio está en `completion` y `check --change <id>` no da HC-09 ni HC-01, sin `reopen` ni nueva aprobación; en `verification` los mensajes de HC-09 siguen proponiendo `verify` (CA-2).

### P3 · Instrucciones alineadas y suite completa

- **Depende de:** P1, P2
- **Ficheros:** `.claude/skills/dev-flow/SKILL.md`, `.claude/skills/dev-flow/phases.md`, `.claude/skills/verification/SKILL.md`
- **Pruebas:** TP-19, REV-03
- **Comando:** `node --test "scripts/harness/test/*.test.ts"`
- **TDD:** no aplica: son instrucciones en Markdown sin comportamiento ejecutable (`NEXT_ACTION` y `status.ts` no se tocan); la prueba es la suite completa en verde y la revisión REV-03.
- **DoD:** §2
- **Hecho cuando:** la suite completa pasa sin pruebas omitidas (CA-4); `git grep -n -E "back|rebase|integrar main|reopen" -- CLAUDE.md .claude changes/README.md docs/process/DEV_FLOW.md scripts/harness/lib` no deja ninguna frase que diga que `back` solo va de `verification` a `implementation` o que integrar `main` en `completion` exige `reopen`; la tabla «Cambios de rumbo» de `dev-flow` y la skill `verification` describen `back`, `verify` y `advance` y la regla de DA-1 sobre repetir la revisión y la de DA-3 (merge tras el primer push) (CA-5).

## 3. Orden y paralelismo

P1, P2 y P3 en secuencia: P2 usa la transición de P1 y P3 describe lo que ya existe. Una sola tarea en curso (HARNESS_SPEC §3.5); P1 y P2 tocan `flow.test.ts`.

## 4. Riesgos del plan

- **Auto-aplicación:** este cambio corre con el harness que modifica. No hace falta rebasar `main` durante la implementación; si `main` avanza antes de cerrar, el propio cambio podrá usar el `back` nuevo desde `completion`.
- **Pruebas lentas:** el recorrido de P2 necesita un repositorio git temporal con `verify`; se reutilizan los ayudantes de `helpers.ts` y gates mínimos para que la suite siga rápida (HT-17).
- **Choque con `chg-003-docs-version-lanes`:** también toca `docs/HARNESS_SPEC.md`. Si se fusiona antes, se rebasa y se ajusta la línea `Estado`; no cambia criterios.
- **Ficheros auxiliares no previstos:** se justifican en `07-verification.md` §6 (HC-17).

## 5. Definition of Done aplicable

§2 (lista común) en todas las tareas y §3.5 (scripts) en P1 y P2. Sin excepciones de §4. Gates de `verify`: `harness` y los de `package.json` que existan.

## 6. Revisión previa

Revisión de `spec-reviewer` (contexto limpio) sobre `01` a `04`, el diff de `docs/` y el código del harness: veredicto «aprobado», sin bloqueantes; confirma que HC-09 no se relaja, que las zonas de `verification` no abren atajos, que `transition` conserva `07` y `08` y que ninguna prueba existente afirma que `back` falle desde `completion`. Seis observaciones, resueltas:

- O1 (en local el commit rebasado sigue existiendo): CA-2 y P2 distinguen el caso «inexistente» (clon fresco, hash fabricado en la prueba) del de «ficheros ajenos tras el commit».
- O2 (otros mensajes de HC-09): la ayuda de todos depende de la fase (DD-2, CA-2).
- O3 (`model.ts` en una tarea sin TDD; `status.ts` sin tarea): P3 queda solo con Markdown; `NEXT_ACTION` y `status.ts` no se tocan.
- O4 (conservar el veredicto relaja HC-10 en la práctica): explicitado en DA-1 para que Dani decida.
- O5 (nota por defecto ligada a DA-2): P1 la cita «según la resolución de DA-2».
- O6 (rebase de rama empujada exige `--force`): DA-3 y DEV_FLOW §6: merge tras el primer push.
- Menor: TEST_PLAN TP-19 sigue diciendo «HT-01 a HT-21» (desfase previo): trabajo nuevo para la consolidación, se anota en la bitácora.
