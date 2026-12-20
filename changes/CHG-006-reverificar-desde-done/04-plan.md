# Plan · CHG-006 · Reverificar un cambio en done con el PR sin fusionar

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza `state.md`. El progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

TypeScript del harness con pruebas `node:test` en `scripts/harness/test/` (nivel U). Los cambios de `docs/` ya están en la especificación; durante la implementación no se toca `docs/`. Las pruebas nuevas empiezan por `TP-19 HT-28` para que HC-08 las encuentre. Se reutilizan `toCompletion`, `mainAdvances` y el patrón de `reverify` de HT-27.

1. P1: transición `done → verification` y guarda «PR sin fusionar» en `back` (CA-1, CA-3).
2. P2: ayuda de HC-09 en `done` y recorrido completo tras un merge de `main` y con un commit verificado inexistente (CA-2).
3. P3: instrucciones en Markdown y suite completa (CA-4, CA-5).

## 2. Tareas

### P1 · `back` desde done a verification con el PR sin fusionar

- **Depende de:** —
- **Ficheros:** `scripts/harness/lib/model.ts`, `scripts/harness/cli.ts`, `scripts/harness/test/flow.test.ts`, `scripts/harness/test/helpers.ts`
- **Pruebas:** TP-19
- **Comando:** `node --test scripts/harness/test/flow.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** en un repositorio temporal, `back` sobre un cambio aprobado en `done` cuyo `state.md` no está en `done` en la rama base lo deja en `verification` con la fila `done → verification` y la nota por defecto de DA-2 (o la de `--reason`), sin cambiar `05-approval.md`, los hashes de la solicitud, `07` ni `08`, con HC-06 y HC-01 en verde (CA-1); con el `state.md` en `done` en `main` (simulando la fusión) o sin rama base, falla con HC-01, un mensaje que lo explica y `state.md` intacto; desde `verification` y `completion` se comporta como hoy y desde las demás fases falla con HC-01 (CA-3).

### P2 · HC-09 en done propone `back` y el recorrido hasta done

- **Depende de:** P1
- **Ficheros:** `scripts/harness/lib/checks.ts`, `scripts/harness/test/flow.test.ts`, `scripts/harness/test/helpers.ts`
- **Pruebas:** TP-19
- **Comando:** `node --test scripts/harness/test/flow.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** un cambio en `done` que integra `main` con un merge y otro cuyo bloque cita un commit inexistente fallan `check --change <id>` con HC-09 y todas sus ayudas proponen `back <id>` y `verify <id>`; tras `back`, `verify`, `advance` y `advance`, el bloque registra el `HEAD` integrado, el cambio está en `done` y `check --change <id> --ready` no da HC-09, HC-01, HC-11 ni HC-20, sin `reopen` ni nueva aprobación (CA-2).

### P3 · Instrucciones alineadas y suite completa

- **Depende de:** P1, P2
- **Ficheros:** `.claude/skills/dev-flow/SKILL.md`, `.claude/skills/dev-flow/phases.md`, `.claude/skills/verification/SKILL.md`
- **Pruebas:** TP-19, REV-03
- **Comando:** `node --test "scripts/harness/test/*.test.ts"`
- **TDD:** no aplica: instrucciones en Markdown sin comportamiento ejecutable; la prueba es la suite completa en verde y la revisión REV-03.
- **DoD:** §2
- **Hecho cuando:** la suite completa pasa sin pruebas omitidas (CA-4); el paso 6 de `dev-flow`, su tabla «Cambios de rumbo», `phases.md` (salida de completion) y la skill `verification` describen el camino desde `done` y el significado de `done` igual que HARNESS_SPEC §3.2, §4.3 y §6 y DEV_FLOW §6 (CA-5). No se tocan los cambios `model: sonnet` de `.claude/agents/`.

## 3. Orden y paralelismo

P1, P2 y P3 en secuencia: P2 usa la transición de P1 y P3 describe lo que ya existe. Una sola tarea en curso; P1 y P2 tocan `flow.test.ts`.

## 4. Riesgos del plan

- **Auto-aplicación:** si `main` avanza antes de cerrar, este cambio puede usar el `back` desde `completion` de CHG-005; desde `done`, todavía no (lo trae él mismo).
- **Rama base en pruebas:** los repositorios temporales no tienen `origin`; la guarda cae en `main`, lo que cubre los dos caminos de DA-3. El caso «sin rama base» se prueba renombrando `main` en el repositorio temporal.
- **Pruebas lentas:** se reutilizan los ayudantes de HT-27 para no alargar la suite (HT-17).
- **Choque con `chg-003-docs-version-lanes`:** también toca `docs/HARNESS_SPEC.md`; si entra antes, se integra con merge y se ajusta la línea `Estado`.

## 5. Definition of Done aplicable

§2 en todas las tareas y §3.5 (scripts) en P1 y P2. Sin excepciones de §4. Gates de `verify`: `harness` y los de `package.json` que existan.

## 6. Revisión previa

<!-- Se completa con el veredicto de spec-reviewer antes de solicitar la aprobación. -->
