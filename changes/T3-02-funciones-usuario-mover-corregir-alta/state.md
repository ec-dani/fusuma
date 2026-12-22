---
id: T3-02
title: "Funciones move_ticket, mark_ticket_seen, correct_ticket_category y create_manual_ticket"
type: feature
level: full
source: backlog
phase: done
blocked: false
blocked_reason: ""
branch: t3-02-funciones-usuario-mover-corregir-alta
security_review: required
current_task: ""
request_spec_sha256: 1beb9747295118846838da0660dba0e8d67a432176add9ec7fece5263d0810db
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: 2026-12-22T02:39:39Z
created_at: 2026-12-22T02:29:27Z
updated_at: 2026-12-22T09:53:05Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | `move_ticket`: mover estado, mismo estado y permisos de llamada | done | #3 CHECK |
| P2 | `move_ticket`: marca «Reasignado», errores y concurrencia | done | #6 CHECK |
| P3 | `mark_ticket_seen` | done | #9 CHECK |
| P4 | `correct_ticket_category`: corrección, responsable, revisión y visibilidad | done | #12 CHECK |
| P5 | `correct_ticket_category`: reapertura de un Resuelto y misma categoría | done | #15 CHECK |
| P6 | `correct_ticket_category`: errores, mismo responsable, marca y concurrencia | done | #18 CHECK |
| P7 | `create_manual_ticket` | done | #21 CHECK |
| P8 | Endurecimiento por la revisión: visibilidad antes del bloqueo y pruebas que faltaban | done | #22 CHECK |
| P9 | Formato de las pruebas y ubicación de una aserción (hallazgo de `verify`) | done | #23 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-22T02:29:27Z | — | discovery | Claude | Cambio creado |
| 2026-12-22T02:31:42Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-22T02:32:39Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-22T02:34:52Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-22T02:39:39Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación 1beb9747) |
| 2026-12-22T02:42:23Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-22T06:43:31Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-22T06:45:31Z | verification | implementation | Claude | Vuelta a implementación tras la verificación |
| 2026-12-22T06:50:01Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-22T07:09:30Z | verification | implementation | Claude | Vuelta a implementación tras la verificación |
| 2026-12-22T07:13:11Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-22T07:25:50Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-22T09:53:05Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-22T05:07:46Z · Hallazgo en P2: en las funciones con visibilidad manual, 'assignee_id = auth.uid()' es NULL en un ticket sin clasificar; hay que usar coalesce(..., false) o el IF no se cumple y filtra ticket_not_classified. Aplicar en mark_ticket_seen y en las demás.
- 2026-12-22T06:36:03Z · P6: la prueba de concurrencia de la corrección (AT-17) pasó ya en el RED sin FOR UPDATE (carrera no determinista); queda como regresión, el bloqueo está en el código.
