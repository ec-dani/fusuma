---
id: CHG-011
title: "CI: la concurrencia del workflow harness distingue push y pull request"
type: harness
level: full
source: ad-hoc
phase: done
blocked: false
blocked_reason: ""
branch: chg-011-harness-concurrencia-eventos
security_review: not-required
current_task: ""
request_spec_sha256: 56a11b804c2d1ef9f386a7d600a915772dcd843b253bf5a15cd655a1ac7edf26
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: 2026-12-22T02:43:08Z
created_at: 2026-12-22T02:34:31Z
updated_at: 2026-12-22T09:53:56Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Prueba HT-31 y concurrencia por evento y rama en `harness.yml` | done | #3 CHECK |
| P2 | Comentario del motivo junto al grupo de concurrencia | done | #4 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-22T02:34:31Z | — | discovery | Claude | Cambio creado |
| 2026-12-22T02:37:18Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-22T02:37:50Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-22T02:38:35Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-22T02:43:08Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación 56a11b80) |
| 2026-12-22T02:44:54Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-22T02:47:51Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-22T04:40:25Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-22T09:53:56Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-22T02:46:37Z · Plan ajustado sin reabrir: P2 se funde en P1 (HC-08 exige cerrar en verde tras el RED y la prueba de CA-1 solo pasa con harness.yml cambiado). Criterios intactos.
- 2026-12-22T04:39:44Z · Plan: P2 se fundió en P1 y después se separó otra vez como tarea de solo comentario (TDD no aplica) para poder sincronizar el estado (HC-19). Criterios intactos; hash de la especificación sin cambios.
