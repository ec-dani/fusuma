---
id: T3-10
title: "Server Actions de mover y marcar como visto"
type: feature
level: full
source: backlog
phase: specification
blocked: false
blocked_reason: ""
branch: t3-10-acciones-usuario-mover-corregir-alta
security_review: required
current_task: ""
request_spec_sha256: ""
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: ""
created_at: 2026-12-22T10:38:15Z
updated_at: 2026-12-22T10:47:53Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | `ActionResult` y traducción de errores | pending | — |
| P2 | `moveTicket`: llamada, errores y revalidación | pending | — |
| P3 | `moveTicket`: sesión y entrada | pending | — |
| P4 | `markTicketSeen` | pending | — |
| P5 | `correctTicketCategory`: llamada y errores | pending | — |
| P6 | `correctTicketCategory`: rol y entrada | pending | — |
| P7 | `createManualTicket`: creación y error de la función | pending | — |
| P8 | `createManualTicket`: rol y validación | pending | — |
| P9 | `createManualTicket`: clasificación, fallo y log sin contenido | pending | — |
| P10 | Contrato de los ficheros de acciones | pending | — |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-22T10:38:15Z | — | discovery | Claude | Cambio creado |
| 2026-12-22T10:39:23Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-22T10:40:02Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-22T10:42:31Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-22T10:46:40Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación a6291b03) |
| 2026-12-22T10:47:53Z | awaiting-approval | specification | Claude | Reapertura: Alinear la forma del fallo con las acciones de ingesta de T5-02 (error, message, internal_error) antes de la aprobación |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).
