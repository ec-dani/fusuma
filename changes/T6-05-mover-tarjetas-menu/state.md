---
id: T6-05
title: "Mover tarjetas con arrastre, teclado y actualización optimista"
type: feature
level: light
source: backlog
phase: done
blocked: false
blocked_reason: ""
branch: t6-05-mover-tarjetas-menu
security_review: not-required
current_task: ""
request_spec_sha256: 912662be3c38bc5dbb8af946e55f2325eb1e0b891262e7314112905f519b1d44
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: 2026-12-22T19:58:43Z
created_at: 2026-12-22T19:54:36Z
updated_at: 2026-12-23T00:11:59Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Lógica pura del movimiento optimista | done | #3 CHECK |
| P2 | Menú «Mover a…» de la tarjeta | done | #6 CHECK |
| P3 | Tablero interactivo y cableado en la página | done | #9 CHECK |
| P4 | E2E de mover con el menú | done | #12 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-22T19:54:36Z | — | specification | Claude | Cambio creado |
| 2026-12-22T19:58:43Z | specification | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación 912662be) |
| 2026-12-22T20:00:46Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-22T23:35:41Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-23T00:03:39Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-23T00:11:59Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-23T00:03:27Z · Revisión final: runMove(move, columns, ticketId, status) lleva columns para saltar el caso ya-en-columna (CA-4); la spec decía sin columns. Sin cambio de criterios. Propuesta de trabajo nuevo: aserción unitaria de data-move-toggle en MoveMenuView y T6-05b (arrastre con dnd-kit, DA-1).
