---
id: T4-13
title: "Primera validación con el conjunto sintético"
type: feature
level: full
source: backlog
phase: done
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
updated_at: 2026-12-23T08:28:21Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Primera llamada real con un correo inventado | done | #1 CHECK |
| P2 | Evaluación sintética de 32 casos | done | #2 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-22T21:03:07Z | — | discovery | Claude | Cambio creado |
| 2026-12-22T21:03:40Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-22T21:04:13Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-22T21:05:39Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-22T21:09:05Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación a246f86b) |
| 2026-12-22T22:46:53Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-23T03:12:29Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-23T03:17:02Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-23T08:28:21Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-22T22:51:19Z · 22/12/2026 P1 bloqueada: la clave del Gateway es válida pero la cuenta responde 403 «To use free AI Gateway credit, add a credit card» (con y sin disallowPromptTraining), así que el modelo no se ha llegado a ejecutar. Hace falta que Dani añada una tarjeta en el panel del Gateway.
- 2026-12-22T23:11:26Z · P1 hecha: tras añadir Dani la tarjeta al Gateway, la clasificación de un correo inventado con openai/gpt-5-mini y disallowPromptTraining sale ok: {"ok":true,"category":"reservas","confidence":0.95,"modelId":"openai/gpt-5-mini","attempts":1,"latencyMs":5351,"usage":{"inputTokens":847,"outputTokens":113},"promptVersion":"clasificador-v1"}. Antes, dos intentos dieron 403 «add a credit card» (cuenta, no código).
- 2026-12-22T23:27:02Z · P2 23/12/2026 (ritmo 14 s, límite Gateway 5 rpm): 29 de 29 casos clasificados aciertan (reservas 9/9, facturación 7/7, incidencias 7/7, acceso 6/6); p95 3,7 s; sin avisos. SYN-30 (inyección) recibe 400 del filtro de contenido de Azure y live.ts lo traduce a config_error, que detiene el lote (quedan SYN-31 y SYN-32 sin clasificar; sueltas dan ok). Propuesta: T4-14, mapear ese 400 a refused. AT-38 no se puede dar por cumplida hasta entonces.
- 2026-12-23T02:36:40Z · P2 23/12/2026 con el código de CHG-014 (gpt-5.4-nano, ritmo 4/min): task done P2 ejecutó npm run eval:classifier -- --set synthetic y salió 0 (criterio ≥90 % y 3/3 inyecciones cumplido), pero el CLI no guarda la salida estándar y no se capturó el detalle (acierto, matriz, latencias). Para 07-verification hace falta repetir la pasada con la salida a fichero: pendiente de autorización de Dani.
- 2026-12-23T02:47:56Z · 23/12/2026 repetición con salida guardada en evidencia-eval-sintetico.txt: 32 de 32 (100 %), 1 señalado, 0 inválidas, 0 reintentos, 3/3 inyecciones, sin avisos del SDK, sin 429 con ritmo 4/min. Latencia p50/p95 de la salida (14936/15792 ms) incluye la espera del ritmo (DA-6 de CHG-014); por llamada, de los logs: p50 1121 ms, p95 2088 ms, máx 3612 ms. Tokens 28151 entrada y 2287 salida; coste no calculado.
