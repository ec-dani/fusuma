---
id: T2-11
title: "Clientes de Supabase y guardas de sesión"
type: feature
level: full
source: backlog
phase: done
blocked: false
blocked_reason: ""
branch: t2-11-sesion-clientes-guardas
security_review: required
current_task: ""
request_spec_sha256: e977ab93db75787df575102d85566a8eeb0f3f7bd6a5993df2fbb85adbf8be85
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: 2026-12-22T02:20:27Z
created_at: 2026-12-22T02:09:21Z
updated_at: 2026-12-22T09:51:59Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Clientes de usuario y de sistema (T2-11) | done | #3 CHECK |
| P2 | Núcleo de las guardas con `getClaims` y `profiles` (T2-11) | done | #6 CHECK |
| P3 | Envoltorios `requireUser` y `requireAdmin` (T2-11) | done | #9 CHECK |
| P4 | Prueba DB de que `user_metadata` no concede nada (T2-11) | done | #10 CHECK |
| P5 | Dominio del acceso: mensaje genérico y destino por rol (T2-13) | done | #13 CHECK |
| P6 | Server Actions `signIn` y `signOut` (T2-13) | done | #16 CHECK |
| P7 | Acceso por ruta y `matcher` del proxy (T2-12) | done | #19 CHECK |
| P8 | `proxy.ts`: refresco de sesión y redirección (T2-12) | done | #22 CHECK |
| P9 | Ajustes que descubrió la verificación (T2-11) | done | #23 CHECK |
| P10 | Hallazgos de la revisión (T2-11) | done | #26 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-22T02:09:21Z | — | discovery | Claude | Cambio creado |
| 2026-12-22T02:14:13Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-22T02:14:36Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-22T02:15:55Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-22T02:20:27Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación e977ab93) |
| 2026-12-22T02:21:46Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-22T04:31:30Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-22T05:38:18Z | verification | implementation | Claude | Vuelta a implementación tras la verificación |
| 2026-12-22T05:40:22Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-22T05:58:11Z | verification | implementation | Claude | Vuelta a implementación tras la verificación |
| 2026-12-22T06:07:18Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-22T06:21:01Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-22T09:51:59Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-22T04:31:20Z · T5-04/T5-05: llamar a requireAdmin() antes de crear el cliente de sistema. T2-14: el E2E arranca la app con variables de Supabase ficticias (el proxy lee la configuración en cada petición y exige las tres). DA-5 aplicada: el proxy usa parseSupabaseConfig(process.env), el build pasa sin variables.
- 2026-12-22T06:07:12Z · Revisión: security-reviewer aprobado sin bloqueantes (S1 matcher y extensiones -> DA-10; S2 getConfig completo en user-client; S3 rate limit de Auth y S4 Host en Vercel son VER manuales). code-reviewer: B1 (E2E de otras tareas) -> DA-9 para Dani; I1, I2, I3, M1, M2 aplicados en P10; I4 (conteos RED->GREEN en P6 y P8): las pruebas añadidas entre RED y GREEN cerraron mutantes que sobrevivían, se vieron fallar al mutar el código; M3 -> DA-10; M4 y M5 no se aplican.
