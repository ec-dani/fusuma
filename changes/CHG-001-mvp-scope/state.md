---
id: CHG-001
title: "Alcance del MVP y ajustes del backlog"
type: docs
source: ad-hoc
phase: done
blocked: false
blocked_reason: ""
branch: chg-001-mvp-scope
security_review: required
current_task: ""
request_spec_sha256: 1c8de542e60bc5b0dc2300964d7fca5fd89abf7b385316a8e9961d358e1e92ea
request_plan_sha256: ad32e6e901e90078e21dc4d5f081639441cf0bbd5ce11c85c962796f2f4bcab9
request_docs_sha256: 38e286b7469f4a1e915f0b5ec24e64ca42016cd1dc6aab6f34cfe07054c06296
requested_at: 2026-12-20T00:57:09Z
created_at: 2026-12-19T22:31:23Z
updated_at: 2026-12-20T01:25:51Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Ignorar `.worktrees/` en git y en ESLint | done | #1 CHECK |
| P2 | Comprobar la coherencia del backlog y la planificación con MVP_SCOPE | done | #2 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-19T22:31:23Z | — | discovery | Claude | Cambio creado |
| 2026-12-19T22:37:57Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-19T22:39:30Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-19T22:55:33Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-20T00:57:09Z | planning | awaiting-approval | Claude | Solicitud de aprobación (spec 1c8de542, plan ad32e6e9, docs 38e286b7) |
| 2026-12-20T00:59:57Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-20T01:01:53Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-20T01:22:20Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-20T01:25:51Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-19T22:57:26Z · Corrección de 02-impact (riesgo de worktrees): tsc no recorre .worktrees/ porque el ** de TypeScript no entra en carpetas que empiezan por punto (typescript.js, doubleAsteriskRegexFragment); ESLint sí (solo ignora node_modules/ y .git/). La tarea de configuración toca .gitignore y eslint.config.mjs, no tsconfig.json (DD-5).
- 2026-12-19T22:57:26Z · Un worktree anidado en .worktrees/ sin node_modules propio resuelve los paquetes desde D:/Code/FUSUMA/node_modules (comprobado: npm run typecheck y npm run lint pasan en este worktree sin instalar nada). DEV_FLOW §8 y MVP_SCOPE §6.1 piden npm ci en cada worktree.
- 2026-12-19T22:57:27Z · security_review quedó en required al pasar de impact a specification porque el impacto cita SEC críticos (SEC-06 por T3-12). En verificación hace falta security-reviewer: alcance, que ningún control pierda tarea y prueba del MVP (TRACEABILITY_MATRIX §1.8).
- 2026-12-19T23:15:54Z · Planificación: rev06.mjs ejecutado antes de tocar la configuración. git status listaba .worktrees/sonda-rev06/a.ts, git check-ignore no la reconocía y npm run lint fallaba (no-explicit-any en la sonda); npm run typecheck pasaba con la sonda, lo que confirma DD-5. La sonda se borró.
- 2026-12-19T23:15:54Z · spec-reviewer (1.ª pasada): 3 bloqueantes resueltos. R1, las skills dev-flow y sdd-workflow y CLAUDE.md contradicen DM-08 -> DA-7 y paso 4 de MVP_SCOPE §6.2 (cambio harness antes de abrir carriles). R2, T3-04 decía AT-28 (DB) entera -> parte: confirmar. R3, umbral configurable y corregir sin E2E -> solo DB, por TEST_PLAN §1 regla 5 (DA-6). Observaciones O1 a O12 aplicadas salvo O4 (MVP_SCOPE como normativo), que pasa al cambio harness.
- 2026-12-20T00:57:04Z · spec-reviewer (2.ª pasada): R1 a R3 de la 1.ª resueltos. Un bloqueante nuevo (el cambio harness de DA-7 mezclaba texto y código) -> 03-spec §6 lo parte en dos: el de DA-7, solo texto y previo a los carriles; el otro (prefijos DM/MR, MVP_SCOPE normativo), con código y después. O1: la salida RED de rev06.mjs va a rev06-antes.md (07-verification no se escribe en implementation). O2 a O6 aplicadas.
- 2026-12-20T01:14:59Z · Corrección de la nota de 22:57:26Z: sin node_modules propio, typecheck y lint funcionan con el del checkout principal, pero npm run build falla (Turbopack no resuelve paquetes fuera de la raíz del worktree: Could not find the Next.js package). Primer verify en rojo (build); npm ci en el worktree, sin tocar package.json ni el lockfile, y segundo verify en verde. La instrucción de DEV_FLOW §8 y MVP_SCOPE §6.1 (npm ci en cada worktree) es correcta, pero su motivo está incompleto: corregirlo en el cambio harness de DA-7 o en el siguiente cambio docs.
- 2026-12-20T01:15:00Z · Revisiones de verificación: code-reviewer y security-reviewer aprobados, sin bloqueantes. S2 (rev06.mjs borraba .worktrees/ entera si no existía) corregido en c4f225e. Trabajo nuevo: S1 (con DM-04, T8-04 carga las variables de Production antes de H7 y la siguiente fusión despliega; decisión de Dani: a, b o c, y VER-10), S3 (T3-04 debe probar forbidden y AT-32 en sus funciones), M1 (agrupados T2-01 y T2-04: TDD y migración donde apliquen).
