---
id: CHG-004
title: "Harness ligero: dos niveles de tarea y una sola aprobación"
type: harness
source: ad-hoc
phase: completion
blocked: false
blocked_reason: ""
branch: chg-004-harness-ligero
security_review: not-required
current_task: ""
request_spec_sha256: a9c40f70e5dfe42b4571ef21d0e2fc870bbf47ca989ab2e5f1c17f9f5e10545d
request_plan_sha256: d74215cb5ca497950079236670c7d313e1d14dc64d06b6f371a5f0ccf1749dfe
request_docs_sha256: bb744ce66f4e6ae82258cc9bacd5c81515549cb7a3a36b20f0755a37bf2161e4
requested_at: 2026-12-20T17:44:42Z
created_at: 2026-12-20T17:23:30Z
updated_at: 2026-12-20T21:13:45Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Aprobaciones antiguas: validación sin docs/ | done | #3 CHECK |
| P2 | Nivel en el modelo de estado y en las fases | done | #6 CHECK |
| P3 | Hash de criterios de aceptación para solicitudes y aprobaciones nuevas | done | #9 CHECK |
| P4 | Especificación ligera con plan embebido | done | #12 CHECK |
| P5 | `new --level` y avance del nivel ligero | done | #15 CHECK |
| P6 | HC-21 y `promote` | done | #18 CHECK |
| P7 | Sincronización de tareas, HC-19 relajada y `security_review` vigente | done | #21 CHECK |
| P8 | Edición del plan y la especificación tras la aprobación, y mensajes por nivel | done | #24 CHECK |
| P9 | HC-16 por tipo de cambio y por presencia de `level` | done | #27 CHECK |
| P10 | Instrucciones para agentes coherentes con los dos niveles | done | #28 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-20T17:23:30Z | — | discovery | Claude | Cambio creado |
| 2026-12-20T17:29:47Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-20T17:31:22Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-20T17:35:52Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-20T17:44:42Z | planning | awaiting-approval | Claude | Solicitud de aprobación (spec a9c40f70, plan d74215cb, docs bb744ce6) |
| 2026-12-20T17:58:41Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-20T20:37:37Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-20T20:38:52Z | verification | implementation | Claude | typecheck: import sin usar en cli.ts |
| 2026-12-20T20:53:20Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-20T21:13:45Z | verification | completion | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).
