---
id: T7-04
title: "Validación con el pool (AT-39)"
type: feature
level: light
source: backlog
phase: done
blocked: false
blocked_reason: ""
branch: t7-04-validacion-pool-ensayo
security_review: not-required
current_task: ""
request_spec_sha256: ae1746ad243ccf881af653679ab4a4e7294630131856ea2b132cfd18cb591945
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: 2026-12-23T08:31:16Z
created_at: 2026-12-23T08:28:52Z
updated_at: 2026-12-23T13:01:36Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Comparación del pool con la base local (`compare:pool`) | done | #4 CHECK |
| P2 | Ejecución real única y ensayo local | done | #5 CHECK |
| P3 | Matriz de confusión comprobada celda a celda (hallazgo I1 del revisor) | done | #9 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-23T08:28:52Z | — | specification | Claude | Cambio creado |
| 2026-12-23T08:31:16Z | specification | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación ae1746ad) |
| 2026-12-23T08:35:45Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-23T10:00:18Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-23T10:24:40Z | verification | implementation | Claude | Hallazgo I1 del code-reviewer: la matriz de compare:pool solo se probaba por su suma; se comprueba celda a celda |
| 2026-12-23T10:30:32Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-23T12:21:01Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-23T12:49:52Z | completion | verification | Claude | Integrado main (T8-01): repetir verify sobre el commit final |
| 2026-12-23T13:00:05Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-23T13:01:36Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-23T09:59:57Z · P2 23/12/2026: una sola importación live (openai/gpt-5.4-nano, ritmo 4/min) sobre base local recién creada con seed y la migración de CHG-015: 50 leídos, 50 creados, 50 clasificados, 0 fallidos, corte ninguno, duración 736572 ms (12,3 min). compare:pool: 50 de 50, MAIL-017 en acceso y Nuevo, CUMPLE. REV-02: 50 líneas classifier.call con solo ticketId, modelId, promptVersion, intento, latencia, tokens y resultado; ningún asunto, cuerpo, remitente ni respuesta del modelo en stdout ni stderr (comprobado contra data/emails.json). Consumo: 43340 tokens de entrada y 3564 de salida; latencia por llamada p50 1098 ms, p95 2074 ms, máx 2580 ms; sin 429 ni reintentos.
