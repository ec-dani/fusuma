---
id: T1-03
title: "Lint, formato y reglas de arquitectura"
type: feature
level: full
source: backlog
phase: done
blocked: false
blocked_reason: ""
branch: t1-03-lint-arquitectura
security_review: required
current_task: ""
request_spec_sha256: 339f678aad01a95429862018a5e4041f6238e467619e4ef199af73fc50ee2b42
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: 2026-12-21T11:00:32Z
created_at: 2026-12-21T10:46:56Z
updated_at: 2026-12-21T14:02:33Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Reglas `react/no-danger` y `getSession` en el lint | done | #4 CHECK |
| P2 | Fronteras de importación de `ai`, Next y `server-only` | done | #10 CHECK |
| P3 | Prettier: scripts, exclusiones y formato del repositorio | done | #13 CHECK |
| P4 | Directivas de TypeScript y tiempo de espera tras el formateo | done | #14 CHECK |
| P5 | Hallazgos de la revisión de código y de seguridad | done | #18 CHECK |
| P6 | Formato de los ficheros que trajo T2-04 | done | #22 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-21T10:46:56Z | — | specification | Claude | Cambio creado |
| 2026-12-21T10:47:39Z | specification | discovery | Claude | Promovido a nivel completo (promote); el contenido ligero queda en 03-spec-light.md |
| 2026-12-21T10:52:50Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-21T10:52:59Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-21T10:53:40Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-21T11:00:32Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación 339f678a) |
| 2026-12-21T11:34:05Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-21T11:40:58Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-21T11:41:29Z | verification | implementation | Claude | Vuelta a implementación tras la verificación |
| 2026-12-21T11:42:16Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-21T11:47:40Z | verification | implementation | Claude | Vuelta a implementación tras la verificación |
| 2026-12-21T11:51:02Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-21T11:53:48Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-21T12:17:36Z | completion | done | Claude | Criterios de salida comprobados |
| 2026-12-21T13:59:55Z | done | verification | Claude | Vuelta a verificación desde done para reverificar tras integrar main (PR sin fusionar) |
| 2026-12-21T13:59:55Z | verification | implementation | Claude | Vuelta a implementación tras la verificación |
| 2026-12-21T14:01:28Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-21T14:02:32Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-21T14:02:33Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).
