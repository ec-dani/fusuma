---
id: T6-03
title: "Arnés E2E y job de CI"
type: harness
level: full
source: backlog
phase: done
blocked: false
blocked_reason: ""
branch: t6-03-ci-e2e-y-bundle
security_review: required
current_task: ""
request_spec_sha256: 6485b14bac0e3d5214e97ce7d1e7b70f4235356bfbc6138c346d932a478e3b22
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: 2026-12-22T10:21:20Z
created_at: 2026-12-22T10:02:12Z
updated_at: 2026-12-22T14:47:50Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | `checkE2e` y `e2e.yml` (T6-03) | done | #4 CHECK |
| P2 | `checkBundle` y `bundle.yml` (T2-14) | done | #8 CHECK |
| P3 | `findBundleLeaks` (T2-14) | done | #12 CHECK |
| P4 | `findPublicSecretNames`, `findUnignoredEnv` y la entrada de línea de órdenes (T2-14) | done | #16 CHECK |
| P5 | Entorno de la pila local y configuración de Playwright (T6-03) | done | #20 CHECK |
| P6 | Cookies de sesión por API (T6-03) | done | #24 CHECK |
| P7 | Reinicio de datos por suite (T6-03) | done | #27 CHECK |
| P9 | AT-33 en E2E: rutas sin sesión y con sesión por API (T6-03) | done | #28 CHECK |
| P10 | Hallazgos de la revisión: pila solo local y nombres exactos (T6-03) | done | #32 CHECK |
| P8 | Evidencia remota de HV-09 (T6-03 y T2-14) | done | #29 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-22T10:02:12Z | — | discovery | Claude | Cambio creado |
| 2026-12-22T10:07:41Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-22T10:08:23Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-22T10:12:06Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-22T10:17:30Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación 5a1b593e) |
| 2026-12-22T10:18:31Z | awaiting-approval | specification | Claude | Reapertura: Coordinador y Dani: DA-7 alarga el candado de verify; DA-10 debe comprobar que schema.ts y .env.example coinciden |
| 2026-12-22T10:20:00Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-22T10:20:03Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación e3007dba) |
| 2026-12-22T10:20:57Z | awaiting-approval | specification | Claude | Reapertura: Renumerar ids por choque con CHG-009: HARNESS_SPEC v1.14, HT-34, HT-35, HV-09 |
| 2026-12-22T10:21:18Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-22T10:21:20Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación 6485b14b) |
| 2026-12-22T10:43:45Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-22T12:09:30Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-22T12:25:39Z | verification | implementation | Claude | Vuelta a implementación tras la verificación |
| 2026-12-22T13:30:22Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-22T13:49:24Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-22T14:47:50Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-22T11:10:51Z · P6 partida: P6 (cookies, vitest) y P9 (AT-33 E2E con candado) porque tdd solo registra el RED de comandos con un único runner; sin cambio de criterios.
- 2026-12-22T11:43:44Z · P9 sin RED: AT-33 caracteriza el proxy de T2-11 (6 pruebas en verde al primer intento, 32.8 s); P9 pasa a TDD no aplica con motivo; las sesiones por API tuvieron su RED en P6.
- 2026-12-22T12:09:07Z · HV-09 (parte del agente) en el push 0ed5971: run bundle 51052917478 en verde en 32 s (pasos: npm ci, centinela de la clave secreta, centinela del gateway, compilar, comprobar; salida «Ningún secreto llega al bundle del cliente.»); run e2e 51052916089 en verde en 2m28s (Supabase start, db reset, Chromium, test:e2e 5 pruebas en 7.4 s, test:e2e:db 8 pruebas en 6.7 s; el paso de subida de trazas se omite sin fallo). quality y harness en verde; db en curso. Falta, de Dani: fallo provocado y ruleset.
- 2026-12-22T12:27:24Z · Revisión: security-reviewer y code-reviewer sin bloqueantes. Se añade P10 (S1: el arnés E2E rechaza una URL de Supabase no local; M2: el escáner solo exime la variable publicable de Supabase) sin cambiar criterios. Además: README (I1), TEST_PLAN TP-19 HT-01 a HT-35 (M1), título de la última prueba de AT-33 (M5), y rellenar 07-verification. Tras P10 hay que repetir verify y la evidencia de CI de P8.
