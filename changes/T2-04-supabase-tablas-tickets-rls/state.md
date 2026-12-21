---
id: T2-04
title: "Tablas tickets y ticket_events, esquema private y RLS"
type: feature
level: full
source: backlog
phase: done
blocked: false
blocked_reason: ""
branch: t2-04-supabase-tablas-tickets-rls
security_review: required
current_task: ""
request_spec_sha256: 4dcfbc4d4b08b51eb138799489247ea6ebd54ca125b248ae51257b6c7ada6fd2
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: 2026-12-21T09:11:07Z
created_at: 2026-12-21T08:50:44Z
updated_at: 2026-12-21T13:54:46Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Migración de `tickets`: tabla, restricciones e índices (T2-04) | done | #3 CHECK |
| P2 | Triggers de `tickets`: inmutabilidad y `updated_at` (T2-04) | done | #6 CHECK |
| P3 | Migración de `ticket_events` (T2-05) | done | #9 CHECK |
| P4 | Esquema `private`, `is_admin()` y privilegios (T2-06) | done | #12 CHECK |
| P5 | Políticas de lectura (T2-06) | done | #15 CHECK |
| P6 | Typecheck de la ayuda compartida de las pruebas de esquema (T2-04) | done | #16 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-21T08:50:44Z | — | discovery | Claude | Cambio creado |
| 2026-12-21T08:56:48Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-21T08:57:46Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-21T09:01:39Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-21T09:11:07Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación 4dcfbc4d) |
| 2026-12-21T09:12:23Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-21T11:09:27Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-21T12:19:32Z | verification | implementation | Claude | Vuelta a implementación tras la verificación |
| 2026-12-21T12:20:58Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-21T12:35:42Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-21T13:54:46Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-21T09:13:38Z · Coordinador, al implementar: (1) DA-7: probar que un trigger que escribe en ticket_events funciona con el rol que lo dispara sin SECURITY DEFINER; ojo, authenticated no tiene INSERT en ticket_events, así que el escritor real serán las funciones de F3 (SECURITY DEFINER); decidir en P3 si se prueba con un trigger de prueba y rol con INSERT. (2) En 08-completion §6 anotar trabajo derivado: DA-3 y DA-7 contradicen TP-04, SEC-03 y la práctica de RPC; alinear docs/ y .claude/rules/database.md.
- 2026-12-21T09:21:35Z · P1 RED: at-41-migrations espera tickets y at-41-tickets falla con 42P01 (la tabla tickets no existe); el resto de at-41-profiles-categories sigue igual.
