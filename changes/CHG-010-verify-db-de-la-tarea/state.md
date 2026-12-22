---
id: CHG-010
title: "Verificación local: solo las pruebas de base de datos de la tarea, la suite completa en la CI"
type: harness
level: full
source: ad-hoc
phase: done
blocked: false
blocked_reason: ""
branch: chg-010-verify-db-de-la-tarea
security_review: not-required
current_task: ""
request_spec_sha256: 929becc0349f03899e18e13e62771d3cbfd108dacc301990c4edd1ccff841bf0
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: 2026-12-22T10:27:25Z
created_at: 2026-12-22T02:33:31Z
updated_at: 2026-12-22T15:57:56Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Selección de pruebas de base de datos | done | #3 CHECK |
| P2 | Aplicabilidad y comando del gate `db` | done | #6 CHECK |
| P3 | `--full-db`, HC-09 y permisos | done | #7 CHECK |
| P4 | Skills, guía del flujo y documentos | done | #8 CHECK |
| P5 | Imports de directorio en la selección de pruebas DB | done | #11 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-22T02:33:31Z | — | discovery | Claude | Cambio creado |
| 2026-12-22T10:22:02Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-22T10:22:22Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-22T10:23:22Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-22T10:27:25Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación 929becc0) |
| 2026-12-22T12:15:18Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-22T14:03:02Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-22T14:30:54Z | verification | implementation | Claude | Vuelta a implementación tras la verificación |
| 2026-12-22T14:32:08Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-22T14:50:44Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-22T14:51:23Z | completion | done | Claude | Criterios de salida comprobados |
| 2026-12-22T15:18:41Z | done | verification | Claude | Vuelta a verificación desde done para reverificar tras integrar main (PR sin fusionar) |
| 2026-12-22T15:57:50Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-22T15:57:56Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-22T12:56:15Z · P2: dbGate en verify.ts; gateSpecs y verify pasan a un objeto de opciones (DD-4); checks.ts usa gateSpecs sin opciones.
- 2026-12-22T13:47:31Z · P3 pasa a TDD no aplica: el código de --full-db y de HC-09 salió en P2 (gateSpecs compartido), así que su RED no puede fallar; P3 solo añade pruebas de confirmación. Anotar en 08 §5 como desviación del plan (no cambia criterios).
- 2026-12-22T14:30:55Z · code-reviewer: B1 (EISDIR al resolver imports de directorio con /index.ts en dbGate) → P5. I1 (src/domain, package.json, tsconfig y vitest.config no disparan el gate, --full-db sin disparador no ejecuta) y M1 (.js, vi.mock) quedan como riesgo aceptado, sin tocar criterios; proponer a Dani cambio aparte.
