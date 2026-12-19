---
id: T1-09
title: "Guía para agentes en el repositorio"
type: harness
source: backlog
phase: planning
blocked: false
blocked_reason: ""
branch: t1-09-harness-kit
security_review: not-required
current_task: ""
request_spec_sha256: ""
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: ""
created_at: 2026-12-19T18:18:29Z
updated_at: 2026-12-19T18:28:05Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-19T18:18:29Z | — | discovery | Claude | Cambio creado |
| 2026-12-19T18:23:39Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-19T18:25:26Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-19T18:28:05Z | specification | planning | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-19T18:25:24Z · Hallazgo: el catálogo de ids (scripts/harness/lib/catalog.ts, boldRe) no reconoce decisiones escritas como '**HD-01. Resuelta (…).**' en HARNESS_SPEC §14; HC-03 da HD-01 por inexistente. Se evita citarlo y se propone arreglarlo en este cambio (DA en la especificación).
