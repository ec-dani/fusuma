---
id: T1-04
title: "Infraestructura de pruebas"
type: chore
source: backlog
phase: done
blocked: false
blocked_reason: ""
branch: t1-04-test-infra
security_review: not-required
current_task: ""
request_spec_sha256: 241eceb05ef00491dab01aa0302e59814fe1e42af3d6188599e13f135a0675d6
request_plan_sha256: 365013a26f7d7092985828f0c723fa98415cfedc09ed0c6f584edfdaee2f41eb
request_docs_sha256: 9a18a75c52c3bfa5f0da9e07ffb3b37713823ab1fb55d80779d7d3783ffa9651
requested_at: 2026-12-20T11:47:11Z
created_at: 2026-12-20T02:10:32Z
updated_at: 2026-12-20T12:20:05Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Proyecto unit de Vitest | done | #4 CHECK |
| P2 | Script test:db y prueba DB trivial | done | #8 CHECK |
| P3 | Configuración del proyecto db | done | #12 CHECK |
| P4 | Configuración de Playwright e2e | done | #16 CHECK |
| P5 | Prueba E2E trivial y script test:e2e | done | #19 CHECK |
| P6 | Configuración y prueba de humo | done | #23 CHECK |
| P7 | Convención en el README | done | #24 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-20T02:10:32Z | — | discovery | Claude | Cambio creado |
| 2026-12-20T02:13:59Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-20T02:14:51Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-20T02:16:34Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-20T02:21:45Z | planning | awaiting-approval | Claude | Solicitud de aprobación (spec 7f34f261, plan ebd56ae7, docs 8ed44be8) |
| 2026-12-20T11:46:50Z | awaiting-approval | specification | Claude | Reapertura: Choque con T2-01: sus pruebas node:test en tests/db/schema/*.test.ts las recogería el proyecto db de Vitest; se añade DA-5 |
| 2026-12-20T11:47:10Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-20T11:47:11Z | planning | awaiting-approval | Claude | Solicitud de aprobación (spec 241eceb0, plan 365013a2, docs 9a18a75c) |
| 2026-12-20T11:47:52Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-20T12:04:18Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-20T12:10:17Z | verification | implementation | Claude | Vuelta a implementación tras la verificación |
| 2026-12-20T12:10:28Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-20T12:10:46Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-20T12:20:05Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-20T11:46:44Z · Fuera de alcance (pedido por Dani vía coordinador, 20/12/2026): las pruebas DB de T2-01 en tests/db/schema/ usan node --test; se migrarán al proyecto db de Vitest en T2-08 o T2-10. Anotarlo en 08-completion.md §6.
- 2026-12-20T11:48:57Z · P1: el harness no acepta como RED un script inexistente (sin informe de vitest). RED real: script test:unit y vitest.config.ts mínimo (solo name e include) con las aserciones de exclude, allowOnly, retry y tsconfigPaths fallando. Aplica igual a P2 y P5.
- 2026-12-20T11:50:45Z · P2: el RED con el script sin proyecto db no da informe de vitest. La prueba DB trivial comprueba además CA-2 (en serie: fileParallelism false del proyecto db) y que corre en el proyecto db (task.file.projectName); RED real con el proyecto db sin fileParallelism.
- 2026-12-20T12:10:26Z · Corrección a la nota de P1: con Vitest el harness exige su informe, así que un script inexistente no vale como RED; con Playwright (P5) sí lo aceptó por código de salida (ejecutor no reconocido). P1 y P2 tuvieron RED con el config mínimo ya escrito.
- 2026-12-20T12:10:27Z · Revisión de código: I2 (aserciones ! sin comentario en las pruebas) no se puede corregir: tras back, HC-19 no deja reabrir tareas done, y sin tarea en curso la zona de pruebas está cerrada. Va a 08-completion.md §6.
