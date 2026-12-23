---
id: CHG-014
title: "Fijar OpenAI en el Gateway y tratar el filtro de contenido como refused"
type: fix
level: full
source: ad-hoc
phase: done
blocked: false
blocked_reason: ""
branch: chg-014-proveedor-openai-filtro
security_review: required
current_task: ""
request_spec_sha256: 5160361cdb9100c43281cc291e5a208dc706234ae1a601159680f427efe0585d
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: 2026-12-23T01:00:32Z
created_at: 2026-12-22T23:27:58Z
updated_at: 2026-12-23T02:18:07Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Fijar OpenAI en el Gateway | done | #4 CHECK |
| P2 | El 400 de filtro de contenido es `refused` | done | #8 CHECK |
| P3 | Ritmo de llamadas del clasificador | done | #12 CHECK |
| P4 | Los scripts leen `CLASSIFIER_RATE_PER_MINUTE` | done | #16 CHECK |
| P5 | Comprobación con el modelo real (SYN-30 y MAIL-017) | done | #17 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-22T23:27:58Z | — | discovery | Claude | Cambio creado |
| 2026-12-22T23:28:37Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-22T23:28:52Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-22T23:29:26Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-22T23:32:49Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación 3604f2c1) |
| 2026-12-22T23:39:33Z | awaiting-approval | specification | Claude | Reapertura: Dani añade el ritmo de la importación por terminal para seguir con el plan gratuito (5 peticiones por minuto) |
| 2026-12-22T23:40:51Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-22T23:44:12Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación 5160361c) |
| 2026-12-23T00:55:42Z | awaiting-approval | specification | Claude | Reapertura: Dani elige openai/gpt-5.4-nano sin crédito: gpt-5-mini solo existe en Azure y no admite only openai |
| 2026-12-23T00:57:10Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-23T01:00:32Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación 5160361c) |
| 2026-12-23T01:02:58Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-23T01:47:31Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-23T01:59:11Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-23T02:08:04Z | completion | verification | Claude | Integrado main con T5-06: repetir verify sobre el commit final |
| 2026-12-23T02:13:07Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-23T02:18:07Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-23T00:57:33Z · 23/12/2026: llamadas autorizadas por Dani con openai/gpt-5.4-nano, only openai y disallowPromptTraining: SYN-30 acceso 0,97 y MAIL-017 acceso 0,95, sin error. Con gpt-5-mini el Gateway daba 400 (solo Azure).
- 2026-12-23T01:07:41Z · 23/12/2026 01:06Z Dani autoriza en el hilo las llamadas que quedan (P5 y la eval con ritmo).
- 2026-12-23T01:36:44Z · P3: tests/unit/classifier/factory-purity.test.ts cambia solo en la lista de importaciones permitidas de factory.ts (añade ./pacing); lo declara 07-verification §6.
- 2026-12-23T01:40:58Z · P4: añade parseRatePerMinute a src/server/classifier/pacing.ts (lo comparten los dos scripts; fuera de la lista de Ficheros de P4, mismo alcance).
- 2026-12-23T01:46:27Z · P5 23/12/2026 con el código final (PROVIDER_OPTIONS importado) y CLASSIFIER_MODEL=openai/gpt-5.4-nano: SYN-30 esperada acceso obtenida acceso 0,96; MAIL-017 esperada acceso obtenida acceso 0,97 (primera ejecución a mano; task done la repitió).
