---
id: T6-01
title: "Layout autenticado y utilidades de presentación"
type: feature
level: full
source: backlog
phase: done
blocked: false
blocked_reason: ""
branch: t6-01-layout-autenticado-y-login
security_review: required
current_task: ""
request_spec_sha256: c8295f70bbfd3a8d0f5e99dc8a0c3011b06497076bc1a081dbaea9e984b8843d
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: 2026-12-22T13:27:46Z
created_at: 2026-12-22T12:39:07Z
updated_at: 2026-12-22T17:29:43Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Formato de fechas en Europe/Madrid | done | #3 CHECK |
| P2 | Componente de aviso | done | #6 CHECK |
| P3 | `getCurrentUser` | done | #9 CHECK |
| P4 | Formulario de login | done | #12 CHECK |
| P5 | Página `/` | done | #15 CHECK |
| P6 | Página `/login` | done | #18 CHECK |
| P7 | Cabecera | done | #21 CHECK |
| P8 | Estructura de las pantallas autenticadas | done | #24 CHECK |
| P9 | Páginas de error y de «no encontrado» | done | #27 CHECK |
| P10 | AT-30 en E2E | done | #30 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-22T12:39:07Z | — | discovery | Claude | Cambio creado |
| 2026-12-22T12:49:55Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-22T12:58:03Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-22T13:08:12Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-22T13:27:46Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación c8295f70) |
| 2026-12-22T14:50:02Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-22T15:21:19Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-22T17:19:43Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-22T17:29:43Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-22T15:00:17Z · P4: la prueba de que no existe ruta de registro pasó de entrada (ninguna carpeta lo es); queda como regresión de CA-4. Corregida una expresión del test del botón deshabilitado que coincidía con la clase disabled:opacity-60.
- 2026-12-22T15:02:58Z · P6: la prueba de sesión sin perfil válido pasó de entrada junto con la de sin sesión (ambas dobles dan getCurrentUser null); queda como regresión de DD-3. Se elimina src/app/login/.gitkeep al crearse la página.
- 2026-12-22T15:07:42Z · P9: error.tsx usa retry (recomendado por Next 16.5, docs error.md) y cae a reset si no existe; así CA-10 (reset) se cumple en la prueba y la app usa retry en ejecución.
- 2026-12-22T15:11:38Z · P10: /board y /admin no tienen página (otros carriles), así que dan 404 sin cabecera y AT-30 no podría cerrar sesión. Se añaden marcadores mínimos src/app/board/page.tsx y admin/page.tsx (h1) listados en el plan; quien implemente T6-04 y la pantalla de administración los sustituye (en conflicto, gana su versión).
- 2026-12-22T15:19:21Z · P10: AT-30 pasa a la primera con el código previo salvo los marcadores de /board y /admin (RED 7 fallan por 404, GREEN 8 pasan en e2e-db contra la pila local).
- 2026-12-22T15:48:08Z · verify: tests/unit/vitest-config.test.ts (T1-04) importaba @/app/page, que ahora arrastra server-only; solo cambia el módulo importado a @/app/not-found, con la misma aserción de que el alias @/ resuelve. Se justifica en 07 §6.
