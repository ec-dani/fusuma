---
id: T5-06
title: "El script de importación rechaza el clasificador falso fuera de local"
type: feature
level: full
source: backlog
phase: done
blocked: false
blocked_reason: ""
branch: t5-06-guarda-importacion-clasificador-falso
security_review: not-required
current_task: ""
request_spec_sha256: ce09dd0d0988b1b8f5d737409ad73ee2a850523dfaeb53f5ed944d678b1b921c
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: 2026-12-23T00:06:21Z
created_at: 2026-12-22T23:57:53Z
updated_at: 2026-12-23T02:00:50Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Función `isLocalSupabaseUrl` | done | #3 CHECK |
| P2 | El script rechaza `fake` fuera de local | done | #6 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-22T23:57:53Z | — | discovery | Claude | Cambio creado |
| 2026-12-22T23:58:43Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-23T00:00:09Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-23T00:02:24Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-23T00:06:21Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación ce09dd0d) |
| 2026-12-23T00:48:46Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-23T00:55:13Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-23T01:54:04Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-23T02:00:50Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-23T00:51:53Z · P2: RED #4 fallaban 3 pruebas nuevas (CA-1, pool, README); la prueba existente de T5-03 «el destino se imprime…» se pasó a live en el mismo paso (CA-6), antes del RED, por lo que no se vio rojo. CA-2 y CA-3 pasan antes del código (regresión).
