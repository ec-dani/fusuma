---
id: T3-01
title: "Tipos y reglas puras del dominio"
type: feature
source: backlog
phase: done
blocked: false
blocked_reason: ""
branch: t3-01-domain-types
security_review: not-required
current_task: ""
request_spec_sha256: 87e3c0dd5befa5b35087c9acaa4f8bdae70cf929d1a8e49e38dff81b3b322161
request_plan_sha256: bc097939ea6ee035d6acba0972ea9d60c23ba1759c1fb8bcfbe36e6087e519d7
request_docs_sha256: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
requested_at: 2026-12-20T12:41:03Z
created_at: 2026-12-20T12:26:07Z
updated_at: 2026-12-20T23:07:17Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Enumerados y categorías | done | #4 CHECK |
| P2 | Etiquetas en español | done | #8 CHECK |
| P3 | Orden de columnas del tablero | done | #12 CHECK |
| P4 | Predicado de baja confianza | done | #16 CHECK |
| P5 | Catálogo de errores | done | #20 CHECK |
| P6 | Pureza de `src/domain/` | done | #24 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-20T12:26:07Z | — | discovery | Claude | Cambio creado |
| 2026-12-20T12:33:46Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-20T12:34:34Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-20T12:36:15Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-20T12:41:03Z | planning | awaiting-approval | Claude | Solicitud de aprobación (spec 87e3c0dd, plan bc097939, docs e3b0c442) |
| 2026-12-20T12:44:52Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-20T13:08:50Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-20T13:17:49Z | verification | implementation | Claude | Vuelta a implementación tras la verificación |
| 2026-12-20T13:18:48Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-20T13:21:17Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-20T23:02:46Z | completion | verification | Claude | Vuelta a verificación para reverificar tras integrar main |
| 2026-12-20T23:04:44Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-20T23:07:17Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-20T13:18:26Z · Revisión de código I1 (no bloqueante): la guarda de pureza de P6 no recorre subcarpetas, ignora .tsx/.mts y acepta rutas './../'. El harness no permite reabrir una tarea hecha y CA-8 aprobado admite literalmente './'; corregirlo exige reabrir el plan. Se deja como trabajo nuevo para T1-03 (regla de lint no-restricted-imports en src/domain) en 08-completion §6.
- 2026-12-20T21:22:06Z · Rebase sobre main (CHG-004, PR 7) hecho en completion. HC-09 falla: el commit verificado ya no es ancestro y main trajo ficheros de .claude/. verify solo corre en verification, back no sale de completion y reopen borra la solicitud de aprobación. Pendiente de que Dani decida cómo seguir.
