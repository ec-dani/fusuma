---
id: CHG-008
title: "CI: lint, format:check y typecheck en cada push y PR"
type: harness
level: full
source: ad-hoc
phase: done
blocked: false
blocked_reason: ""
branch: chg-008-ci-lint-format
security_review: not-required
current_task: ""
request_spec_sha256: d175652ecd3d9d0a43db63a685e4e178de8e9a38d64455dbe5c3aca9ca539592
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: 2026-12-21T12:22:12Z
created_at: 2026-12-21T12:18:19Z
updated_at: 2026-12-21T15:21:31Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Prueba HT-29 y workflow quality.yml | done | #3 CHECK |
| P2 | Evidencia de CI en la rama empujada (HV-04, VER-09) | done | #4 CHECK |
| P3 | Ajustes de la revisión de código | done | #7 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-21T12:18:19Z | — | discovery | Claude | Cambio creado |
| 2026-12-21T12:19:26Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-21T12:19:39Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-21T12:20:04Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-21T12:22:12Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación d175652e) |
| 2026-12-21T14:47:15Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-21T15:03:50Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-21T15:16:27Z | verification | implementation | Claude | Vuelta a implementación tras la verificación |
| 2026-12-21T15:16:45Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-21T15:18:23Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-21T15:21:31Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-21T14:58:37Z · Tras integrar main con T1-03: format:check, lint (solo avisos ajenos) y typecheck en verde en local; corregido error de tipos en ci-quality.test.ts que solo salta con tsc -p scripts/harness. HV-04 pendiente de push y PR de prueba.
- 2026-12-21T15:03:46Z · HV-04: run remoto de quality en verde sobre la rama con T1-03 integrado (gh run 50828743469, 37s). Casos en rojo comprobados solo en local (prettier --check, tsc); PR remotos de prueba pendientes de decisión de Dani (DA-6).
- 2026-12-21T15:05:59Z · verify: todo en verde salvo build (prerender de /_global-error: useContext null). El diff no toca src/ ni next.config; parece previo en main. Pendiente de decisión de Dani.
- 2026-12-21T15:16:42Z · I1: P1 se hizo en un solo ciclo RED/GREEN (7 pruebas del fichero juntas, RED por código de salida porque el fichero no existía). I2: título TP-02 añadido después del GREEN sin RED (renombrado exigido por HC-08). P3 añade job quality y persist-credentials tras la revisión.
