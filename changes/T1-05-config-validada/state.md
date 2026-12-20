---
id: T1-05
title: "Configuración validada y `.env.example`"
type: feature
source: backlog
phase: done
blocked: false
blocked_reason: ""
branch: t1-05-config-validada
security_review: required
current_task: ""
request_spec_sha256: 17cd8a6b490db6feed4a7e5bd928c6e74a10d40fa6eec610334d2911b13e1ee0
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: 2026-12-20T21:33:43Z
created_at: 2026-12-20T12:29:03Z
updated_at: 2026-12-20T22:15:16Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Esquema de Supabase y ConfigError | done | #4 CHECK |
| P2 | Esquema del clasificador | done | #8 CHECK |
| P3 | Configuración de la app y del seed | done | #12 CHECK |
| P4 | Envoltorio server-only | done | #15 CHECK |
| P5 | Validación al arrancar | done | #18 CHECK |
| P6 | .env.example | done | #19 CHECK |
| P7 | Clasificador falso en E2E | done | #22 CHECK |
| P8 | Terminar el proceso si la configuración no es válida | done | #25 CHECK |
| P9 | Tipos de la prueba de P8 | done | #26 CHECK |
| P10 | Código solo de Node fuera del módulo común de instrumentation | done | #27 CHECK |
| P11 | Fallar cerrado ante cualquier error de arranque fuera de Vercel | done | #31 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-20T12:29:03Z | — | discovery | Claude | Cambio creado |
| 2026-12-20T12:35:58Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-20T12:36:34Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-20T12:38:49Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-20T12:44:23Z | planning | awaiting-approval | Claude | Solicitud de aprobación (spec 0515c626, plan dab6f1b8, docs 7d47c7e7) |
| 2026-12-20T12:48:01Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-20T13:20:18Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-20T13:23:56Z | verification | specification | Claude | Reapertura: CA-6: register() que lanza no detiene next start en Next 16.5.3 (el proceso sigue vivo y responde 500). Hay que decidir el mecanismo (DA-6). |
| 2026-12-20T13:24:39Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-20T13:27:01Z | planning | awaiting-approval | Claude | Solicitud de aprobación (spec a4b12994, plan ebc8e719, docs 9f72cabb) |
| 2026-12-20T21:29:49Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-20T21:31:21Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-20T21:33:06Z | verification | implementation | Claude | Vuelta a implementación tras la verificación |
| 2026-12-20T21:33:39Z | implementation | planning | Claude | Reapertura: Tarea P9 para corregir el tipo de la prueba de P8 (typecheck y build). La aprobación antigua incluye el hash del plan. |
| 2026-12-20T21:33:43Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación 17cd8a6b) |
| 2026-12-20T21:53:54Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-20T21:55:19Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-20T22:00:16Z | verification | implementation | Claude | Vuelta a implementación tras la verificación |
| 2026-12-20T22:00:58Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-20T22:06:06Z | verification | implementation | Claude | Vuelta a implementación tras la verificación |
| 2026-12-20T22:07:55Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-20T22:11:16Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-20T22:15:16Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-20T13:23:56Z · Verificación CA-6 (riesgo 2 del plan): con CLASSIFIER_MODE=fake y VERCEL_ENV=production, next start 16.5.3 imprime Ready, register() lanza ConfigError (salida nombra CLASSIFIER_MODE), pero el proceso sigue vivo y responde 500 a todo; timeout lo mató a los 60 s (exit 124). No cumple 'no arranca' de AT-43 y CA-6: reopen a specification para DA-6.
- 2026-12-20T21:33:38Z · verify tras P8: typecheck y build fallan por TS7031 (any implícito) en tests/unit/config/instrumentation.test.ts:53. P8 está done (HC-19) y añadir P9 al plan invalida la aprobación en formato antiguo (HARNESS_SPEC §4.3): reopen a planning y nueva solicitud con el hash de criterios.
