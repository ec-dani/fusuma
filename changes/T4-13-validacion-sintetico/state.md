---
id: T4-13
title: "Primera validación con el conjunto sintético"
type: feature
level: full
source: backlog
phase: implementation
blocked: false
blocked_reason: ""
branch: t4-13-validacion-sintetico
security_review: required
current_task: ""
request_spec_sha256: a246f86ba02893c947d70ce258c551a4c7c3000303973b31f7d7877ccb4ea9e2
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: 2026-12-22T21:09:05Z
created_at: 2026-12-22T21:03:07Z
updated_at: 2026-12-22T23:12:51Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Primera llamada real con un correo inventado | done | #1 CHECK |
| P2 | Evaluación sintética de 32 casos | pending | — |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-22T21:03:07Z | — | discovery | Claude | Cambio creado |
| 2026-12-22T21:03:40Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-22T21:04:13Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-22T21:05:39Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-22T21:09:05Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación a246f86b) |
| 2026-12-22T22:46:53Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-22T22:51:19Z · 22/12/2026 P1 bloqueada: la clave del Gateway es válida pero la cuenta responde 403 «To use free AI Gateway credit, add a credit card» (con y sin disallowPromptTraining), así que el modelo no se ha llegado a ejecutar. Hace falta que Dani añada una tarjeta en el panel del Gateway.
- 2026-12-22T23:11:26Z · P1 hecha: tras añadir Dani la tarjeta al Gateway, la clasificación de un correo inventado con openai/gpt-5-mini y disallowPromptTraining sale ok: {"ok":true,"category":"reservas","confidence":0.95,"modelId":"openai/gpt-5-mini","attempts":1,"latencyMs":5351,"usage":{"inputTokens":847,"outputTokens":113},"promptVersion":"clasificador-v1"}. Antes, dos intentos dieron 403 «add a credit card» (cuenta, no código).
