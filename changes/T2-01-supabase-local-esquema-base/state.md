---
id: T2-01
title: "Supabase local, tipos enumerados, profiles y categories"
type: feature
source: backlog
phase: specification
blocked: false
blocked_reason: ""
branch: t2-01-supabase-local-esquema-base
security_review: required
current_task: P1
request_spec_sha256: ""
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: ""
created_at: 2026-12-20T02:09:06Z
updated_at: 2026-12-20T11:48:04Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Supabase local con registro público desactivado (T2-01) | red | #1 RED |
| P2 | Migración de los siete tipos enumerados (T2-02) | pending | — |
| P3 | Migración de `profiles` y `categories` con RLS activado (T2-03) | pending | — |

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

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-20T11:46:14Z · Fuera de alcance: Dani pide que las pruebas de tests/db/schema (node --test) se migren al proyecto db de Vitest que monta T1-04, en T2-08 o T2-10, para no tener dos formas de probar la base de datos.
- 2026-12-20T11:47:38Z · P1 RED #1: falla por 'falta supabase/config.toml' (CA-1), la razón esperada.
