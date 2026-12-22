---
id: T4-12
title: "Elección del modelo (D-07)"
type: feature
level: full
source: backlog
phase: specification
blocked: false
blocked_reason: ""
branch: t4-12-modelo-gateway
security_review: required
current_task: ""
request_spec_sha256: ""
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: ""
created_at: 2026-12-22T16:46:43Z
updated_at: 2026-12-22T16:55:40Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Opción del Gateway fija y enviada en cada llamada | pending | — |
| P2 | El 400 del Gateway detiene el lote | pending | — |
| P3 | Valor del modelo en la configuración de ejemplo | pending | — |
| P4 | README: modelo elegido y motivo | pending | — |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-22T16:46:43Z | — | discovery | Claude | Cambio creado |
| 2026-12-22T16:50:09Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-22T16:51:07Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-22T16:52:50Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-22T16:53:22Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación 53f7667b) |
| 2026-12-22T16:55:40Z | awaiting-approval | specification | Claude | Reapertura: spec-reviewer: R1 .env.example choca con TP-21 y SECURITY_SPEC, R2 el 400 ya esta probado, R3 README solo en planning o completion, R4 DoD 3.6, R5 documentos con D-07 abierto |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).
