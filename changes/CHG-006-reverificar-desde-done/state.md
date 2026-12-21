---
id: CHG-006
title: "Reverificar un cambio en done con el PR sin fusionar"
type: harness
level: full
source: ad-hoc
phase: done
blocked: false
blocked_reason: ""
branch: chg-006-reverificar-desde-done
security_review: not-required
current_task: ""
request_spec_sha256: 548058b05d972f63ebacfce31ee1e30ecab2400dc0bb96cfe97525c69686eb14
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: 2026-12-20T23:31:30Z
created_at: 2026-12-20T23:26:20Z
updated_at: 2026-12-21T00:41:03Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | `back` desde done a verification con el PR sin fusionar | done | #3 CHECK |
| P2 | HC-09 en done propone `back` y el recorrido hasta done | done | #6 CHECK |
| P3 | Instrucciones alineadas y suite completa | done | #7 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-20T23:26:20Z | — | discovery | Claude | Cambio creado |
| 2026-12-20T23:27:29Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-20T23:27:58Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-20T23:29:08Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-20T23:31:30Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación 548058b0) |
| 2026-12-20T23:34:03Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-21T00:29:02Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-21T00:30:45Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-21T00:41:03Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-20T23:31:23Z · Fuera de alcance: TEST_PLAN TP-19 sigue diciendo HT-01 a HT-21 (desfase desde CHG-004/005); actualizarlo en la consolidación de docs.
