---
id: T6-04
title: "Tablero de solo lectura"
type: feature
level: full
source: backlog
phase: done
blocked: false
blocked_reason: ""
branch: t6-04-pantallas-lectura
security_review: required
current_task: ""
request_spec_sha256: 7c568acc83b9f1ff1d10ed2fa195c5a2ba54f9ba1994ecffd1195ac6427bdb2c
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: 2026-12-22T13:31:21Z
created_at: 2026-12-22T13:08:50Z
updated_at: 2026-12-22T19:35:20Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Lectura de los filtros de la URL | done | #3 CHECK |
| P2 | Tarjeta y tablero (vista pura) | done | #18 CHECK |
| P3 | Página del tablero con guarda de rol | done | #21 CHECK |
| P4 | Tabla de la lista de administración | done | #12 CHECK |
| P5 | Formulario de filtros | done | #6 CHECK |
| P6 | Tabla del resumen estado × responsable | done | #9 CHECK |
| P7 | Vista y página de administración | done | #15 CHECK |
| P8 | E2E del tablero | done | #22 CHECK |
| P9 | E2E de la administración | done | #23 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-22T13:08:50Z | — | discovery | Claude | Cambio creado |
| 2026-12-22T13:18:14Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-22T13:20:15Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-22T13:22:57Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-22T13:31:21Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación 7c568acc) |
| 2026-12-22T14:51:57Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-22T18:02:48Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-22T18:13:35Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-22T18:56:09Z | completion | done | Claude | Criterios de salida comprobados |
| 2026-12-22T19:07:13Z | done | verification | Claude | Vuelta a verificación desde done para reverificar tras integrar main (PR sin fusionar) |
| 2026-12-22T19:11:16Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-22T19:11:20Z | completion | done | Claude | Criterios de salida comprobados |
| 2026-12-22T19:19:36Z | done | verification | Claude | Vuelta a verificación desde done para reverificar tras integrar main (PR sin fusionar) |
| 2026-12-22T19:35:17Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-22T19:35:20Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-22T14:57:21Z · P5: la prueba del formulario fallaba por una expresión regular de orden de atributos mal escrita en la prueba, no por el código; se sustituye por una comprobación atributo a atributo, sin relajar ninguna aserción.
- 2026-12-22T17:47:02Z · P2: la prueba de columna vacía contaba mal (pasaba 2 de 4 columnas y esperaba 1 «Sin tickets»); se pasan las cuatro y se esperan 3, sin relajar ninguna aserción.
- 2026-12-22T17:55:02Z · P8/P9: los E2E van en tests/e2e-db/ (proyecto e2e-db de T6-03, npm run test:e2e:db), no en tests/e2e/; plan ajustado. CA-15 usa 50 tickets de la factoría en lugar de importar el pool (el servicio de importación es server-only); la importación real la cubre T6-11.
