---
id: T6-12
title: "Formulario de alta manual"
type: feature
level: light
source: backlog
phase: done
blocked: false
blocked_reason: ""
branch: t6-12-formulario-alta-manual
security_review: not-required
current_task: ""
request_spec_sha256: 4d7641079293d847110b63ea6757c6cb1e2c1152c661cd5cfce339adc8a1ae9b
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: 2026-12-22T16:37:54Z
created_at: 2026-12-22T16:28:02Z
updated_at: 2026-12-22T23:30:39Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Vista del formulario de alta manual | done | #3 CHECK |
| P2 | Página `/admin/tickets/new` | done | #6 CHECK |
| P3 | AT-12 y AT-26 en E2E | done | #7 CHECK |
| P4 | Enlace «Nuevo ticket» en la pantalla de administración | done | #10 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-22T16:28:02Z | — | specification | Claude | Cambio creado |
| 2026-12-22T16:31:59Z | specification | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación c66ee0ac) |
| 2026-12-22T16:35:34Z | awaiting-approval | specification | Claude | Reapertura: Incluir el enlace «Nuevo ticket» desde la administración (propuesta de coordinación, aún sin aprobar) |
| 2026-12-22T16:37:54Z | specification | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación 4d764107) |
| 2026-12-22T16:44:29Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-22T20:58:06Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-22T23:21:25Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-22T23:30:39Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-22T16:44:09Z · Dato de L2 para P4: AdminView lo crea P7 de T6-04 en src/components/admin/admin-view.tsx (rama t6-04-pantallas-lectura, worktree .worktrees/t6-04), tras T6-01 en main; sus huecos están en el CA-13 de 03-spec.md de T6-04. Al implementar P4, usar esa ruta y no la supuesta src/components/admin-view.tsx; no se toca la spec.
- 2026-12-22T19:53:03Z · P4: ruta real de AdminView (T6-04, PR 41): src/components/admin/admin-view.tsx; ajustados los Ficheros y el Comando de P4 en 03-spec.md (la tarea se ajusta sin reaprobar; criterios sin cambios). L2 toca AdminView a la vez para el botón de importar (T6-11): este cambio solo añade el enlace.
