---
id: CHG-002
title: "Alinear CLAUDE.md y skills con DM-08 y una sola convención de worktrees"
type: harness
source: ad-hoc
phase: done
blocked: false
blocked_reason: ""
branch: chg-002-worktree-mvp-alignment
security_review: not-required
current_task: ""
request_spec_sha256: 19c307d309ca51a84b86dc477c79dfe2f81e7b5e359875a7cc1a7dd35c8a5b64
request_plan_sha256: 0cb482b3e0a4b3d7d3882efd888da7ec9f0256bf12dd4516b00c3d5da3feddc5
request_docs_sha256: 5ca794c22c79f675b4194406245296847c001d441256702bfec828be1c5e12f6
requested_at: 2026-12-20T01:37:30Z
created_at: 2026-12-20T01:31:40Z
updated_at: 2026-12-20T02:06:27Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | CLAUDE.md alineado con DM-08, C-09 y la ruta única | done | #1 CHECK |
| P2 | Skill dev-flow: paso 0, `next` y worktrees | done | #2 CHECK |
| P3 | Skill sdd-workflow: contratos bloquean la implementación | done | #3 CHECK |
| P4 | Suite del harness y huella de MVP_SCOPE | done | #4 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-20T01:31:40Z | — | discovery | Claude | Cambio creado |
| 2026-12-20T01:32:30Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-20T01:33:10Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-20T01:34:40Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-20T01:37:30Z | planning | awaiting-approval | Claude | Solicitud de aprobación (spec 19c307d3, plan 0cb482b3, docs 5ca794c2) |
| 2026-12-20T01:42:44Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-20T01:46:48Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-20T01:58:25Z | verification | implementation | Claude | Vuelta a implementación tras la verificación |
| 2026-12-20T01:58:40Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-20T02:00:10Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-20T02:06:27Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-20T01:58:39Z · Revisión de code-reviewer: M2 y M3 resueltos en CLAUDE.md:27 (back a implementation, sin cambiar spec, plan ni docs). M1 (ruta D:/Code/FUSUMA en el ejemplo de DEV_FLOW §8) aceptado: cambiarlo invalida la aprobación y el ejemplo es la máquina de Dani; propuesto para el siguiente cambio docs.
