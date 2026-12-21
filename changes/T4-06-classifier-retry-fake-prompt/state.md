---
id: T4-06
title: "Política de reintentos"
type: feature
level: full
source: backlog
phase: done
blocked: false
blocked_reason: ""
branch: t4-06-classifier-retry-fake-prompt
security_review: required
current_task: ""
request_spec_sha256: 2c93339131e6782c1ac3a4f1228d5e0bb48fcaf3c718d5db6bb240f0f5c13953
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: 2026-12-21T15:42:39Z
created_at: 2026-12-21T15:34:43Z
updated_at: 2026-12-21T17:32:40Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | [T4-06] Reintentos: una llamada, esperas de 1 s y 3 s y tope de 3 intentos | done | #4 CHECK |
| P2 | [T4-06] Reintentos: `retry-after`, acumulación y excepciones del intento | done | #8 CHECK |
| P3 | [T4-04] Falso: clasificación por defecto determinista y pureza | done | #12 CHECK |
| P4 | [T4-04] Falso: reglas por id de ticket, asunto y marcador, con su prioridad | done | #16 CHECK |
| P5 | [T4-04] Falso: espía, latencia simulada y fichero de escenario | done | #20 CHECK |
| P6 | [T4-03] Prompt: versión, mensaje de sistema literal, sin correos del pool y pureza | done | #24 CHECK |
| P7 | [T4-03] Prompt: mensaje de usuario delimitado y escapado, y `MAIL-017` | done | #28 CHECK |
| P8 | [T4-03] README: sección «Diseño del prompt y del esquema» | done | #29 CHECK |
| P9 | [T4-06] Revisión: imports exactos en las pruebas de pureza y marcador con confianza vacía | done | #33 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-21T15:34:43Z | — | discovery | Claude | Cambio creado |
| 2026-12-21T15:36:33Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-21T15:37:41Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-21T15:39:18Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-21T15:42:39Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación 2c933391) |
| 2026-12-21T16:00:38Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-21T16:47:41Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-21T17:00:09Z | verification | implementation | Claude | Hallazgos I2 y M3 del code-reviewer: pureza con imports exactos y marcador con confianza vacía (P9) |
| 2026-12-21T17:06:02Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-21T17:11:18Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-21T17:32:40Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-21T16:02:32Z · P1: la prueba de pureza esperaba ./contract, pero forbiddenImports ignora los imports ./; corregida la aserción a [].
- 2026-12-21T17:05:50Z · Pendiente (revisión): M2 el tope de retry-after se aplica a cualquier error con retryAfterMs, no solo rate_limited; S1 normalizar retryAfterMs (finito y >=0) en T4-05; S4 usar Object.hasOwn en las reglas del falso; CA-20: MAIL-017 no contiene < ni >, el escape lo prueba el correo sintético.
