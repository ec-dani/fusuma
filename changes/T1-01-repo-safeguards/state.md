---
id: T1-01
title: "Repositorio, salvaguardas y documentación base"
type: docs
source: backlog
phase: done
blocked: false
blocked_reason: ""
branch: t1-01-repo-safeguards
security_review: required
current_task: ""
request_spec_sha256: e5347f8d9bc145b93fdd749f0a0518c39f9f4357e11fda216d05802cbc9ab8d5
request_plan_sha256: 03e47845f4e8887670f0704590a461f2048fa62d43c3aa29a55d3276105e3e1d
request_docs_sha256: dee11652c76f4a6206d5325a262845ac281253d89e26ca328b2ae61a4ab31250
requested_at: 2026-12-19T22:10:53Z
created_at: 2026-12-19T22:01:47Z
updated_at: 2026-12-19T22:18:49Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Comprobación local de los criterios de T1-01 | done | #1 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-19T22:01:47Z | — | discovery | Claude | Cambio creado |
| 2026-12-19T22:02:39Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-19T22:03:14Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-19T22:04:04Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-19T22:10:53Z | planning | awaiting-approval | Claude | Solicitud de aprobación (spec e5347f8d, plan 03e47845, docs dee11652) |
| 2026-12-19T22:12:40Z | awaiting-approval | implementation | J.Daniel (prompt) | Especificación y plan aprobados |
| 2026-12-19T22:12:51Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-19T22:16:28Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-19T22:18:49Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-19T22:07:20Z · spec-reviewer: HC-04 exige id de prueba en cada CA; se proponen VER-09 (main protegida) y REV-04 (plantilla de PR, docs/ y README) en TEST_PLAN v1.4 (DA-1). CA-6 sale de la tabla: es el cierre de HC-11.
- 2026-12-19T22:16:01Z · M2: camino de error de P1 comprobado por spec-reviewer en planning (copia en scratchpad sin '## Credenciales demo'): 'T1-01 incumplida { ign: false, docs: [], secs: [ ''## Credenciales demo'' ], dod: [] }', exit 1. Para completion §6: alinear allowed_merge_methods del ruleset a squash; activar secret_scanning_non_provider_patterns (S4); reglas de .gitignore para *.key, *.p12, *.pfx, id_rsa*, service-account*.json (S3); listas desfasadas de TEST_PLAN (DA-4).
