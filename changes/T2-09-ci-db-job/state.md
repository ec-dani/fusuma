---
id: T2-09
title: "Job de CI con base de datos"
type: harness
level: full
source: backlog
phase: implementation
blocked: false
blocked_reason: ""
branch: t2-09-ci-db-job
security_review: not-required
current_task: ""
request_spec_sha256: f391cf09ed6227adb0510342657bf24eced0fb5d8ccfd49b995ccfa459f5d37b
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: 2026-12-21T23:23:10Z
created_at: 2026-12-21T23:11:54Z
updated_at: 2026-12-21T23:44:23Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | `checkDb` y su fichero real `db.yml` | done | #3 CHECK |
| P2 | Casos defectuosos de `checkDb` y conservación de los otros workflows | done | #6 CHECK |
| P3 | Evidencia remota de HV-06 | pending | — |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-21T23:11:54Z | — | discovery | Claude | Cambio creado |
| 2026-12-21T23:16:46Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-21T23:17:42Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-21T23:19:42Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-21T23:23:10Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación f391cf09) |
| 2026-12-21T23:38:48Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).
