---
id: T4-09
title: "Conjunto sintético de 32 casos"
type: feature
level: full
source: backlog
phase: done
blocked: false
blocked_reason: ""
branch: t4-09-classifier-synthetic-cases
security_review: required
current_task: ""
request_spec_sha256: e416619f3d872b54cf3584aca0b1e76460bc34c1a1a926db1138b61bad64f7b6
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: 2026-12-21T21:53:14Z
created_at: 2026-12-21T21:42:00Z
updated_at: 2026-12-21T22:52:43Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Formato del fichero y casos claros | done | #4 CHECK |
| P2 | Casos de desempate | done | #8 CHECK |
| P3 | Casos sin información, en otros idiomas e inyecciones | done | #12 CHECK |
| P4 | Detector de coincidencias con el pool | done | #16 CHECK |
| P5 | Umbrales del detector y ajustes de la revisión de código | done | #17 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-21T21:42:00Z | — | discovery | Claude | Cambio creado |
| 2026-12-21T21:47:50Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-21T21:49:26Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-21T21:50:29Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-21T21:53:14Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación e416619f) |
| 2026-12-21T22:00:38Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-21T22:17:54Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-21T22:23:30Z | verification | implementation | Claude | Vuelta a implementación tras la verificación |
| 2026-12-21T22:26:41Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-21T22:49:56Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-21T22:52:43Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-21T22:14:22Z · P4: el detector encontró 4 coincidencias reales en la primera versión de los casos (SYN-01 con MAIL-034: 7 palabras de las fechas; SYN-12 con MAIL-027 y SYN-30 con MAIL-042: asunto idéntico; SYN-18 con MAIL-040: 7 palabras de la recepción). Se reescribieron esos casos en el fichero, sin tocar las pruebas.
- 2026-12-21T22:26:06Z · P5: comprobación de mutación de los umbrales del detector. Con WORD_RUN=3 y 9 y con WINDOW_CHARS=20 y 60, synthetic-pool-limits.test.ts falla en cada caso (1 de 5); con 7 y 40 pasa. La primera versión importaba las constantes del detector y sobrevivía a la mutación; se escribieron los umbrales como literales en la prueba. SYN-16 reformulado (compartía 6 palabras seguidas con MAIL-006) y el marcador portugués de synthetic-cases-totals usa letras Unicode.
