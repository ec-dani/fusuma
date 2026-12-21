---
id: T4-05
title: "Clasificador real sobre AI SDK y traducción de errores"
type: feature
level: full
source: backlog
phase: done
blocked: false
blocked_reason: ""
branch: t4-05-classifier-real-logs-factory
security_review: required
current_task: ""
request_spec_sha256: 3f4060d0a4d8c62395e2fddc8ef7ce18dfe3e632849c89303aac871900a2f691
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: 2026-12-21T19:29:52Z
created_at: 2026-12-21T19:15:59Z
updated_at: 2026-12-21T21:18:16Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | [T4-05] Intento real: llamada, parámetros, resultado de éxito y pureza | done | #3 CHECK |
| P2 | [T4-05] Intento real: traducción de errores a los seis códigos | done | #7 CHECK |
| P3 | [T4-05] Reintentos: tope de `retry-after` solo para `rate_limited` y valores no válidos | done | #11 CHECK |
| P4 | [T4-07] Reintentos: gancho `onAttempt` | done | #15 CHECK |
| P5 | [T4-07] Línea de log, línea de avisos y destino que falla | done | #19 CHECK |
| P6 | [T4-08] Factoría: modo `fake`, modo `live` compuesto y log sin contenido | done | #23 CHECK |
| P7 | [T4-08] `getClassifier()`: una instancia por proceso y pureza de la factoría | done | #27 CHECK |
| P8 | [T4-05] Errores del Gateway con estado: la regla por nombre solo sin `statusCode` | done | #31 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-21T19:15:59Z | — | discovery | Claude | Cambio creado |
| 2026-12-21T19:17:07Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-21T19:18:16Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-21T19:22:24Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-21T19:29:52Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación 3f4060d0) |
| 2026-12-21T19:37:33Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-21T20:30:28Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-21T20:36:58Z | verification | implementation | Claude | I1 del code-reviewer: errores del Gateway con estado |
| 2026-12-21T20:39:09Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-21T20:41:27Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-21T21:18:16Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).
