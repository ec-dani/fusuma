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
updated_at: 2026-12-19T18:44:21Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Suite de la guarda de Bash en verde en Windows | pending | — |
| P2 | Lista blanca MCP de Vercel | pending | — |
| P3 | `.gitattributes` en la zona harness | pending | — |
| P4 | Hook de escritura por debajo de 500 ms en Windows | pending | — |
| P5 | `CLAUDE.md` con lo que pide la ficha de T1-09 | pending | — |
| P6 | Estado de `REVISION_ARRANQUE.md` | pending | — |
| P7 | Comprobación integral del harness | pending | — |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-19T18:18:29Z | — | discovery | Claude | Cambio creado |
| 2026-12-19T18:23:39Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-19T18:25:26Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-19T18:28:05Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-19T18:35:55Z | planning | awaiting-approval | Claude | Solicitud de aprobación (spec a3e05b45, plan 665e2835, docs 9de91283) |
| 2026-12-19T18:43:03Z | awaiting-approval | specification | Claude | Reapertura: Comentarios de Dani: DA-2 sin leer .git/HEAD a mano, umbral de HT-17 por plataforma decidido ahora; CA-6 informativo en Windows; HC-04 como cambio aparte (se explica la circularidad) |
| 2026-12-19T18:44:21Z | specification | planning | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-19T18:25:24Z · Hallazgo: el catálogo de ids (scripts/harness/lib/catalog.ts, boldRe) no reconoce decisiones escritas como '**HD-01. Resuelta (…).**' en HARNESS_SPEC §14; HC-03 da HD-01 por inexistente. Se evita citarlo y se propone arreglarlo en este cambio (DA en la especificación).
- 2026-12-19T18:35:47Z · Hallazgo: HC-04 (artifacts.ts:114 y :216) solo acepta AT/TP/VER/REV como prueba de un CA y en Pruebas del plan; un cambio harness no puede citar HT/HV solos. Se resuelve con TP-19 y REV-03 en TEST_PLAN v1.3. Trabajo nuevo propuesto: aceptar HT/HV en cambios de tipo harness (cambio harness posterior).
