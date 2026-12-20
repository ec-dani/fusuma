---
id: T1-04
title: "Infraestructura de pruebas"
type: chore
source: backlog
phase: specification
blocked: false
blocked_reason: ""
branch: t1-04-test-infra
security_review: not-required
current_task: ""
request_spec_sha256: ""
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: ""
created_at: 2026-12-20T02:10:32Z
updated_at: 2026-12-20T11:46:50Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Proyecto unit de Vitest | pending | — |
| P2 | Script test:db y prueba DB trivial | pending | — |
| P3 | Configuración del proyecto db | pending | — |
| P4 | Configuración de Playwright e2e | pending | — |
| P5 | Prueba E2E trivial y script test:e2e | pending | — |
| P6 | Configuración y prueba de humo | pending | — |
| P7 | Convención en el README | pending | — |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-20T02:10:32Z | — | discovery | Claude | Cambio creado |
| 2026-12-20T02:13:59Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-20T02:14:51Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-20T02:16:34Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-20T02:21:45Z | planning | awaiting-approval | Claude | Solicitud de aprobación (spec 7f34f261, plan ebd56ae7, docs 8ed44be8) |
| 2026-12-20T11:46:50Z | awaiting-approval | specification | Claude | Reapertura: Choque con T2-01: sus pruebas node:test en tests/db/schema/*.test.ts las recogería el proyecto db de Vitest; se añade DA-5 |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-20T11:46:44Z · Fuera de alcance (pedido por Dani vía coordinador, 20/12/2026): las pruebas DB de T2-01 en tests/db/schema/ usan node --test; se migrarán al proyecto db de Vitest en T2-08 o T2-10. Anotarlo en 08-completion.md §6.
