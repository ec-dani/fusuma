---
id: T3-07
title: "Funciones de sistema `apply_ticket_classification` y `record_classification_failure`"
type: feature
level: full
source: backlog
phase: done
blocked: false
blocked_reason: ""
branch: t3-07-funciones-sistema-clasificacion
security_review: required
current_task: ""
request_spec_sha256: d18689cd4bca43044b787ef0b9c50041b1becab452b827b89d2697b499792c74
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: 2026-12-21T21:52:40Z
created_at: 2026-12-21T21:42:13Z
updated_at: 2026-12-22T02:16:36Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | `apply_ticket_classification`: camino correcto y permisos | done | #3 CHECK |
| P2 | `apply_ticket_classification`: argumentos y ticket inexistente | done | #6 CHECK |
| P3 | `record_classification_failure`, permisos de ambas y lista de códigos | done | #9 CHECK |
| P4 | Servicio de clasificación: asunto y cuerpo, éxito, fallo e informe (T5-01) | done | #12 CHECK |
| P5 | Servicio: concurrencia limitada (TP-06) | done | #15 CHECK |
| P6 | Servicio: `config_error` detiene el lote y errores de base | done | #18 CHECK |
| P7 | Servicio contra la base real con el clasificador falso | done | #21 CHECK |
| P8 | Listas de pruebas existentes: migraciones esperadas y funciones de `public` (hallazgo de `verify`) | done | #24 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-21T21:42:13Z | — | discovery | Claude | Cambio creado |
| 2026-12-21T21:45:14Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-21T21:46:05Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-21T21:48:20Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-21T21:52:40Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación d18689cd) |
| 2026-12-21T21:57:41Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-21T23:26:54Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-22T00:17:43Z | verification | implementation | Claude | Vuelta a implementación tras la verificación |
| 2026-12-22T00:31:04Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-22T00:37:20Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-22T02:08:59Z | completion | done | Claude | Criterios de salida comprobados |
| 2026-12-22T02:09:50Z | done | verification | Claude | Vuelta a verificación desde done para reverificar tras integrar main (PR sin fusionar) |
| 2026-12-22T02:16:31Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-22T02:16:36Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).
