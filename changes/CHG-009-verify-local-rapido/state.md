---
id: CHG-009
title: "Verificación local rápida: la suite completa del harness pasa a la CI"
type: harness
level: full
source: ad-hoc
phase: done
blocked: false
blocked_reason: ""
branch: chg-009-verify-local-rapido
security_review: not-required
current_task: ""
request_spec_sha256: da4e3c52ddd8bd0529be0712b13f2babffd058ef4eb7c6b595af26999b23556b
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: 2026-12-22T10:20:29Z
created_at: 2026-12-21T17:45:07Z
updated_at: 2026-12-22T11:45:53Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Selección pura de pruebas del harness | done | #4 CHECK |
| P2 | Gate harness-tests en verify | done | #8 CHECK |
| P3 | --full-harness, fallo del gate y HC-09 | done | #12 CHECK |
| P4 | Skills y CLAUDE.md: CI en verde y permiso de push | done | #13 CHECK |
| P5 | Permisos de push intactos | done | #14 CHECK |
| P6 | Ajustes de la revisión de código | done | #15 CHECK |
| P7 | Renumerar los ids de prueba tras integrar main | done | #16 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-21T17:45:07Z | — | discovery | Claude | Cambio creado |
| 2026-12-21T17:50:50Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-21T17:52:37Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-21T17:54:11Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-21T18:43:43Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación 7a7d3eac) |
| 2026-12-21T19:02:56Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-21T20:02:19Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-21T22:04:52Z | verification | implementation | Claude | Vuelta a implementación tras la verificación |
| 2026-12-21T22:05:39Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-22T10:19:39Z | verification | specification | Claude | Reapertura: Al integrar main (CHG-011, T2-09) los ids HT-30, HT-31 y HV-06 ya existen con otro significado: se renumeran a HT-32, HT-33 y HV-08 en los criterios, el plan y las pruebas. Los criterios de aceptación no cambian de contenido. |
| 2026-12-22T10:20:23Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-22T10:20:29Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación da4e3c52) |
| 2026-12-22T10:29:46Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-22T10:37:04Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-22T11:45:16Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-22T11:45:53Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-21T19:04:54Z · P1: tras el RED ajusté el orden esperado de las aserciones (la selección va ordenada por ruta); sin relajar ninguna aserción.
- 2026-12-21T19:33:46Z · P3: helpers.ts (baseEnv) borra NODE_TEST_CONTEXT: un node --test lanzado desde una prueba heredaba el contexto y salía siempre con 0. Fichero auxiliar fuera de los Ficheros del plan; justificar en 07 §6. Un bloque 07 sin la fila harness-tests sigue valiendo si la rama no toca el harness (checks.ts HC-09).
- 2026-12-21T22:05:31Z · Registro TDD: los RED de P1 (harnesstests.ts inexistente), P2 (gate harness-tests inexistente) y P3 (--full-harness y la fila del gate en HC-09 inexistentes) se registraron agrupados, uno por tarea y no uno por caso como pedía el plan; el ejecutor es node --test y el RED se decide por el código de salida. P6 es una prueba de caracterización sin RED (I3 de code-reviewer).
- 2026-12-21T23:35:39Z · Pausa pedida por Dani el 21/12 23:35Z. Segundo verify en verde sobre 861076d81419 (todos los gates). Falta: confirmar el bloque en git, completar 07 §2 a §6 (CA con evidencia, DoD, veredicto aprobado de code-reviewer con I1 a I4 y M1 a M4, security No aplica, ficheros fuera del plan: helpers.ts), advance, completion y pedir permiso de push y PR. Tiempo del gate harness-tests en el primer verify: 1735 s.
- 2026-12-22T10:20:07Z · Integrado main (CHG-011, T2-09, T3-06...). Reabierto a specification: ids HT-30/HT-31/HV-06 chocaban con main; ahora HT-32, HT-33, HV-08 y HARNESS_SPEC v1.13 (DA-10). P7 renumera las pruebas tras la nueva aprobación. Docker y el candado: verify se lanza tras P7.
- 2026-12-22T11:23:35Z · Verify 1 sobre 2cc056e: todos los gates en verde salvo db (el mismo test:db pasa solo, 36 ficheros y 92 pruebas en 312 s, así que fue un choque de entorno con otro carril). Hallazgo para CHG-010 P1: ci-db.test.ts (nuevo en main) queda omitido como pesada aunque es ligera; añadirla a LIGHT_TESTS cambia el conjunto que cita CA-1, así que se hace en CHG-010 y no aquí (sin reabrir otra vez).
