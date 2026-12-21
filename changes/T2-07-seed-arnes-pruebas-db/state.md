---
id: T2-07
title: "Script de seed"
type: feature
level: full
source: backlog
phase: done
blocked: false
blocked_reason: ""
branch: t2-07-seed-arnes-pruebas-db
security_review: required
current_task: ""
request_spec_sha256: 37a62d498da46ab77daeb8e633d23a499224968f06eb6d6cd98769ea6582b540
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: 2026-12-21T15:45:17Z
created_at: 2026-12-21T15:34:40Z
updated_at: 2026-12-21T21:11:24Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Arnés base: entorno local y SQL (T2-08) | done | #3 CHECK |
| P2 | Script de seed (T2-07) | done | #6 CHECK |
| P3 | El arnés ejecuta el seed y ofrece clientes por rol (T2-08) | done | #9 CHECK |
| P4 | Factoría de tickets en cualquier estado (T2-08) | done | #12 CHECK |
| P5 | Pruebas AT-41 y TP-04 de tests/db/schema pasan a Vitest (T2-10) | done | #15 CHECK |
| P6 | AT-31, AT-32, AT-34 y REV-04 de tests/db/schema pasan a Vitest (T2-10) | done | #18 CHECK |
| P7 | Aislamiento de lectura y escritura directa con clientes reales (T2-10) | done | #21 CHECK |
| P8 | Historial inmutable, inmutabilidad y CHECK de tickets (T2-10) | done | #24 CHECK |
| P9 | Auditoría de catálogo (T2-10) | done | #27 CHECK |
| P10 | Cierre de la revisión (T2-07) | done | #30 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-21T15:34:40Z | — | discovery | Claude | Cambio creado |
| 2026-12-21T15:35:41Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-21T15:37:05Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-21T15:39:44Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-21T15:45:17Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación 37a62d49) |
| 2026-12-21T16:03:21Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-21T19:03:43Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-21T20:01:18Z | verification | implementation | Claude | Vuelta a implementación tras la verificación |
| 2026-12-21T20:19:25Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-21T20:36:33Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-21T21:11:24Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-21T16:04:15Z · Observación del coordinador (16:03Z): el DEMO_PASSWORD por defecto de DA-2 solo vive en globalSetup del arnés; el seed (scripts/seed.ts) falla si falta DEMO_PASSWORD (parseSeedConfig), nunca usa un valor por defecto. Revisar para T8-03.
- 2026-12-21T17:42:25Z · stack.ts queda como reenvío a tests/db/harness/sql.ts: HC-13 exige justificar su borrado en 07-verification.md §6, que aún no existe. Borrarlo en la verificación (back a implementation si hace falta) y justificarlo en 07 §6.
