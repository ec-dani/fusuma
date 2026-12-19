---
id: T1-09
title: "Guía para agentes en el repositorio"
type: harness
source: backlog
phase: done
blocked: false
blocked_reason: ""
branch: t1-09-harness-kit
security_review: not-required
current_task: ""
request_spec_sha256: b40ce62022731b81371eb67e77b267d378b008afc1843ff77747f66b2e92fda1
request_plan_sha256: 1f6bcaa10830052308509ea53579eb1166834d682b30f023930c928f2b5d6e8c
request_docs_sha256: 684dfe6e18af8e10d1d73ed27865af3af8d43aef37512c1b976c2800628c3107
requested_at: 2026-12-19T19:51:41Z
created_at: 2026-12-19T18:18:29Z
updated_at: 2026-12-19T21:20:11Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Suite de la guarda de Bash en verde en Windows | done | #4 CHECK |
| P2 | Lista blanca MCP de Vercel | done | #8 CHECK |
| P3 | `.gitattributes` en la zona harness | done | #12 CHECK |
| P4 | HT-17 con umbral por plataforma | done | #13 CHECK |
| P5 | `CLAUDE.md` con lo que pide la ficha de T1-09 | done | #14 CHECK |
| P6 | Estado de `REVISION_ARRANQUE.md` | done | #15 CHECK |
| P7 | Comprobación integral del harness | done | #16 CHECK |
| P8 | HC-08 cuenta las pruebas del harness en cambios harness | done | #19 CHECK |
| P9 | Tipos de HC-08 | done | #20 CHECK |
| P10 | Lista blanca de Vercel con nombres exactos y regla de PR solo para GitHub | done | #24 CHECK |
| P11 | HC-08 sin búsqueda duplicada, detector de TP-19 y comentarios | done | #28 CHECK |
| P12 | Lista blanca de Vercel sin proyectos ni equipos | done | #32 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-19T18:18:29Z | — | discovery | Claude | Cambio creado |
| 2026-12-19T18:23:39Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-19T18:25:26Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-19T18:28:05Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-19T18:35:55Z | planning | awaiting-approval | Claude | Solicitud de aprobación (spec a3e05b45, plan 665e2835, docs 9de91283) |
| 2026-12-19T18:43:03Z | awaiting-approval | specification | Claude | Reapertura: Comentarios de Dani: DA-2 sin leer .git/HEAD a mano, umbral de HT-17 por plataforma decidido ahora; CA-6 informativo en Windows; HC-04 como cambio aparte (se explica la circularidad) |
| 2026-12-19T18:44:21Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-19T18:45:08Z | planning | awaiting-approval | Claude | Solicitud de aprobación (spec a80c33ba, plan eca4422b, docs 613b13be) |
| 2026-12-19T18:48:07Z | awaiting-approval | implementation | J.Daniel (prompt) | Especificación y plan aprobados |
| 2026-12-19T19:05:21Z | implementation | specification | Claude | Reapertura: HC-08 solo busca títulos de prueba en tests/; TP-19 (suite del harness) vive en scripts/harness/test/. Dani elige P8 mínima: HC-08 busca también en scripts/harness/test/ en cambios harness, con prueba TP-19 real |
| 2026-12-19T19:06:14Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-19T19:06:53Z | planning | awaiting-approval | Claude | Solicitud de aprobación (spec e18b4150, plan 4354459b, docs 85664bb0) |
| 2026-12-19T19:08:02Z | awaiting-approval | implementation | J.Daniel (prompt) | Especificación y plan aprobados |
| 2026-12-19T19:09:47Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-19T19:10:34Z | verification | implementation | Claude | Vuelta a implementación tras la verificación |
| 2026-12-19T19:14:12Z | implementation | planning | Claude | Reapertura: verify falla en typecheck (checks.ts:311) y back no permite reabrir P8; Dani elige añadir P9 al plan |
| 2026-12-19T19:14:52Z | planning | awaiting-approval | Claude | Solicitud de aprobación (spec e18b4150, plan 8228025d, docs 85664bb0) |
| 2026-12-19T19:15:27Z | awaiting-approval | implementation | J.Daniel (prompt) | Especificación y plan aprobados |
| 2026-12-19T19:19:07Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-19T19:22:43Z | verification | specification | Claude | Reapertura: Revisiones de fase 7: security-reviewer S1 (la lista blanca de Vercel deja pasar herramientas de variables de entorno, tokens y enlaces), S2 (la regla de PR de HR-25 va antes de las listas blancas), S3 (catálogo del plugin); code-reviewer I1 (HT-21 no prueba hc08), M1 (TP-19 no ve t.skip ni opciones multilínea), M4 (JSDoc interno) |
| 2026-12-19T19:23:36Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-19T19:24:04Z | planning | awaiting-approval | Claude | Solicitud de aprobación (spec 84f41ad3, plan 77c152de, docs ea9b06f0) |
| 2026-12-19T19:33:48Z | awaiting-approval | specification | Claude | Reapertura: Comentario de Dani: la lista blanca de Vercel debe ser de nombres exactos, sacados de la revisión S3, denegando todo lo demás; sin prefijos ni exclusiones por palabra. S2 y P11 se mantienen. Última ronda: lo pendiente va a tareas aparte |
| 2026-12-19T19:34:35Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-19T19:34:57Z | planning | awaiting-approval | Claude | Solicitud de aprobación (spec 4bdcb54a, plan 6acddb61, docs 1c3ef1be) |
| 2026-12-19T19:37:13Z | awaiting-approval | implementation | J.Daniel (prompt) | Especificación y plan aprobados |
| 2026-12-19T19:41:57Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-19T19:50:49Z | verification | specification | Claude | Reapertura: Segunda pasada de security-reviewer: get_project, list_projects, get_team y list_teams podrían devolver secretos (deploy hooks, protectionBypass, env plain, inviteCode). Dani elige quitarlas de la lista blanca de Vercel (16 a 12) |
| 2026-12-19T19:51:22Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-19T19:51:41Z | planning | awaiting-approval | Claude | Solicitud de aprobación (spec b40ce620, plan 1f6bcaa1, docs 684dfe6e) |
| 2026-12-19T19:52:17Z | awaiting-approval | implementation | J.Daniel (prompt) | Especificación y plan aprobados |
| 2026-12-19T19:55:22Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-19T19:56:23Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-19T21:20:11Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-19T18:25:24Z · Hallazgo: el catálogo de ids (scripts/harness/lib/catalog.ts, boldRe) no reconoce decisiones escritas como '**HD-01. Resuelta (…).**' en HARNESS_SPEC §14; HC-03 da HD-01 por inexistente. Se evita citarlo y se propone arreglarlo en este cambio (DA en la especificación).
- 2026-12-19T18:35:47Z · Hallazgo: HC-04 (artifacts.ts:114 y :216) solo acepta AT/TP/VER/REV como prueba de un CA y en Pruebas del plan; un cambio harness no puede citar HT/HV solos. Se resuelve con TP-19 y REV-03 en TEST_PLAN v1.3. Trabajo nuevo propuesto: aceptar HT/HV en cambios de tipo harness (cambio harness posterior).
- 2026-12-19T18:48:59Z · P1: el GREEN solo cambia la definición de gctx en units.test.ts (rutas nativas con path.resolve/relative, GROOT y grel) y añade el import de node:path; ninguna aserción ni caso tocado.
- 2026-12-19T18:51:38Z · Evidencia HV-01 (texto en lugar de captura, por indicación de Dani el 19/12/2026; sesión de Claude Code en modo auto, Windows). (1) Write de src/hv01-probe.ts en awaiting-approval: 'Bloqueado por el harness (HR-22): T1-09 está en awaiting-approval; el código de producción solo se escribe en implementation. El código necesita especificación y plan aprobados.' (2) git push -u origin t1-09-harness-kit en awaiting-approval: 'Bloqueado por el harness (HR-25): git push no se permite con T1-09 en awaiting-approval. La rama se empuja después de la aprobación de Dani (implementation o posterior).' (3) Mensaje de Dani exactamente 'APRUEBO T1-09': el evento UserPromptSubmit respondió 'Dani aprobó T1-09 por el canal prompt (05-approval.md escrito; fase implementation)'; 05-approval.md con decision approved, channel prompt, approver J.Daniel, at 2026-12-19T18:48:07Z (commit bece9b4). (4) Bloqueo en modo auto: (1) y (2) se dieron con la sesión en modo auto.
- 2026-12-19T18:56:51Z · P4: HT-17 en Windows (esta máquina, 19/12/2026, prueba aislada): p50 = 427 ms, p95 = 576 ms; antes del cambio p95 = 527 ms. Informativo según DD-7.
- 2026-12-19T18:59:54Z · P7: suite del harness 30/30 en Windows, 0 omitidas (HT-17 informativa: p50 457 ms, p95 573 ms); typecheck y check en verde. Pasos de HV-02 para Dani, con salida de texto para 07-verification.md: (a) en una sesión de Claude Code en el repo, listar skills y subagentes (/agents y la lista de skills) y copiar la salida: deben aparecer las 9 skills del kit y los 3 subagentes (code-reviewer, security-reviewer, spec-reviewer); (b) abrir un fichero de scripts/harness/ y comprobar que se carga .claude/rules/harness.md; (c) ejecutar claude plugin validate .claude/skills y copiar la salida (sin errores).
- 2026-12-19T19:09:44Z · P8: el RED legítimo es HT-21 (falta hasTestTitle). La prueba TP-19 pasó desde el principio, tras quitar de sus comentarios dos ejemplos que la hacían detectarse a sí misma: es una prueba de guarda, porque la suite ya no tiene marcadores de omisión.
- 2026-12-19T19:10:55Z · Verify falló en typecheck: checks.ts:311, ctx.state.fm.type es string | undefined (arreglo: ?? ''). El REFACTOR de P8 falló por esto y no se miró antes de task done. Hallazgo del harness: tras back con todas las tareas en done no hay forma de volver a poner una tarea en curso (task start exige pending), así que corregir exige reopen a planning con una tarea nueva y nueva aprobación. Trabajo nuevo propuesto: que back o task permitan reabrir una tarea done con motivo (cambio harness aparte).
