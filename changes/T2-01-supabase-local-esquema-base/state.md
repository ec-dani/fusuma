---
id: T2-01
title: "Supabase local, tipos enumerados, profiles y categories"
type: feature
source: backlog
phase: done
blocked: false
blocked_reason: ""
branch: t2-01-supabase-local-esquema-base
security_review: required
current_task: ""
request_spec_sha256: a022c7981dd37024fa6d49ba913dbbe46cdecaa5cc5ce64a4a666579bfcb3f59
request_plan_sha256: e4a70c4c12bdaa7331b1c13359eec104bdfae77ff50dd294dc06520d378833cb
request_docs_sha256: c2d7bbaaf53a7b0c27730c074b4c742af34dfa7ca147df2bc24949243a6d9310
requested_at: 2026-12-20T12:28:36Z
created_at: 2026-12-20T02:09:06Z
updated_at: 2026-12-21T01:04:15Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Supabase local con registro público desactivado (T2-01) | done | #4 CHECK |
| P2 | Migración de los siete tipos enumerados (T2-02) | done | #8 CHECK |
| P3 | Migración de `profiles` y `categories` con RLS activado (T2-03) | done | #12 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-20T02:09:06Z | — | discovery | Claude | Cambio creado |
| 2026-12-20T02:12:04Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-20T02:12:50Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-20T02:15:00Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-20T02:26:24Z | planning | awaiting-approval | Claude | Solicitud de aprobación (spec 747d9894, plan 80062512, docs 431cba89) |
| 2026-12-20T11:44:45Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-20T11:48:04Z | implementation | specification | Claude | Reapertura: Supabase CLI 3.7.0 ya no tiene la clave enable_signup en [auth.email] (config.toml generado: el comentario remite a [auth] enable_signup). CA-2 y el «Hecho cuando» de P1 la exigían; riesgo previsto en el plan §4: reopen a specification. |
| 2026-12-20T11:48:28Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-20T11:48:29Z | planning | awaiting-approval | Claude | Solicitud de aprobación (spec aa024f0f, plan f5c0ed74, docs 431cba89) |
| 2026-12-20T11:50:33Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-20T12:24:13Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-20T12:26:08Z | verification | specification | Claude | Reapertura: Rebase sobre main con T1-04 (PR 5): TEST_PLAN pasa a v1.8 sobre la v1.7 de T1-04; y DD-7 se alinea con la implementación (supabase db query admite una sola sentencia por llamada: catálogo comparado en TS y casos de CA-8 en un único bloque DO). |
| 2026-12-20T12:28:32Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-20T12:28:36Z | planning | awaiting-approval | Claude | Solicitud de aprobación (spec a022c798, plan e4a70c4c, docs c2d7bbaa) |
| 2026-12-20T12:30:05Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-20T12:31:07Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-20T13:02:30Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-20T23:03:11Z | completion | verification | Claude | Vuelta a verificación para reverificar tras integrar main |
| 2026-12-20T23:09:16Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-20T23:14:30Z | completion | done | Claude | Criterios de salida comprobados |
| 2026-12-21T00:55:46Z | done | verification | Claude | Vuelta a verificación desde done para reverificar tras integrar main (PR sin fusionar) |
| 2026-12-21T01:04:14Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-21T01:04:15Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-20T11:46:14Z · Fuera de alcance: Dani pide que las pruebas de tests/db/schema (node --test) se migren al proyecto db de Vitest que monta T1-04, en T2-08 o T2-10, para no tener dos formas de probar la base de datos.
- 2026-12-20T11:47:38Z · P1 RED #1: falla por 'falta supabase/config.toml' (CA-1), la razón esperada.
- 2026-12-20T12:06:14Z · P1 hecha. Supabase CLI 3.7.0, Postgres major_version 17 (para la ficha de T8-01). Arranque: supabase start (el primero descarga imágenes, unos 10 min), supabase db reset, supabase stop; pruebas: node --test tests/db/schema/<fichero>. Auth responde 422 signup_disabled y anonymous_provider_disabled. Aviso MODULE_TYPELESS_PACKAGE_JSON de Node: inocuo; desaparece al migrar a Vitest (T2-08/T2-10). supabase init generó supabase/README.md genérico y se borró (fuera del plan).
- 2026-12-20T12:09:36Z · P2 RED: falla porque no hay tipos en public (actual {}), la razón esperada. Desvío de DD-7 a revisar en verificación: supabase db query no admite varias sentencias por fichero (error 'cannot insert multiple commands into a prepared statement'), así que los .sql de catálogo son una sola SELECT que devuelve JSON y la prueba compara con DATA_MODEL en TS (--agent no -o json); los casos de CA-8 irán en un único bloque DO que falla con excepción.
- 2026-12-20T12:15:39Z · P3 RED: las 5 pruebas fallan porque profiles y categories no existen (42P01 en todos los casos de CA-8; catálogo vacío). El alta de usuarios de prueba en auth.users funciona.
- 2026-12-20T12:48:56Z · Seguridad (revisión, importantes, para cerrar en completion como trabajo nuevo): S1 RLS sin políticas no quita TRUNCATE, REFERENCES ni TRIGGER a anon/authenticated; T2-06 debe empezar con revoke all on all tables in schema public from anon, authenticated, revisar default privileges y conceder solo SELECT a authenticated; TP-04 (T2-10) debe comprobar privilegios por rol; ningún db push remoto antes de fusionar T2-06. S2 VER-08 en producción (T8). S3 política de contraseñas de producción (T8-01).
- 2026-12-20T13:02:22Z · Revisión de código: I1 (REV-04 de CA-12 solo mira config.toml y su fichero), I2 (CA-10 y TP-04 de este cambio se rompen por diseño con T2-04/T2-06: la spec de T2-04 necesita un CA para actualizarlas), M3-M6 para la migración a Vitest.
- 2026-12-20T21:22:41Z · Rebase sobre main con CHG-004 (PR 7) en completion: sin conflictos reales (INDEX.md y DEFINITION_OF_DONE.md, que ya quedaba igual que main). HC-09 falla porque compara el commit verificado con el árbol actual y cuenta los ficheros que trae main (.claude/**). verify solo se ejecuta en verification y back no sale de completion: la única vía del harness es reopen, que exige otra aprobación. Pendiente de decisión de Dani.
