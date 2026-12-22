---
id: T2-09
title: "Job de CI con base de datos"
type: harness
level: full
source: backlog
phase: done
blocked: false
blocked_reason: ""
branch: t2-09-ci-db-job
security_review: not-required
current_task: ""
request_spec_sha256: f391cf09ed6227adb0510342657bf24eced0fb5d8ccfd49b995ccfa459f5d37b
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: 2026-12-21T23:23:10Z
created_at: 2026-12-21T23:11:54Z
updated_at: 2026-12-22T00:13:08Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | `checkDb` y su fichero real `db.yml` | done | #3 CHECK |
| P2 | Casos defectuosos de `checkDb` y conservación de los otros workflows | done | #6 CHECK |
| P3 | Evidencia remota de HV-06 | done | #7 CHECK |
| P4 | Endurecer `checkDb` (hallazgo I2 del code-reviewer) | done | #10 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-21T23:11:54Z | — | discovery | Claude | Cambio creado |
| 2026-12-21T23:16:46Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-21T23:17:42Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-21T23:19:42Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-21T23:23:10Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación f391cf09) |
| 2026-12-21T23:38:48Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-21T23:57:50Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-21T23:59:10Z | verification | implementation | Claude | Vuelta a implementación tras la verificación |
| 2026-12-22T00:00:41Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-22T00:11:11Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-22T00:13:08Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-21T23:57:32Z · HV-06 (push 574db83): run db 50929603683 en verde, job 2m27s (run 2m45s): supabase start y db reset OK, 5 migraciones, test:db 22 ficheros/52 pruebas en verde. quality y harness también en verde. El log de 'supabase start' imprime la tabla de claves locales por defecto (sb_publishable_/sb_secret_ de la pila efímera del runner, sin valor fuera de él), como anticipaba DD-4; ningún otro paso las imprime. Pendiente de Dani: añadir db al ruleset de main (CA-7).
