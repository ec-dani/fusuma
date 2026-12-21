---
id: T4-01
title: "Contrato del clasificador"
type: feature
level: full
source: backlog
phase: done
blocked: false
blocked_reason: ""
branch: t4-01-classifier-contract
security_review: required
current_task: ""
request_spec_sha256: 39abbff3f7eea9e1de1e6911b48052c87c8654f17bbeb5089fa7979e072e449f
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: 2026-12-20T23:18:35Z
created_at: 2026-12-20T23:10:44Z
updated_at: 2026-12-21T08:35:43Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Entrada del clasificador y pureza del contrato | done | #4 CHECK |
| P2 | Códigos de error, política de reintento y lote | done | #8 CHECK |
| P3 | Tipos de resultado, contexto e interfaz | done | #12 CHECK |
| P4 | Mensajes breves de error | done | #16 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-20T23:10:44Z | — | discovery | Claude | Cambio creado |
| 2026-12-20T23:13:19Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-20T23:14:01Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-20T23:15:39Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-20T23:18:35Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación 39abbff3) |
| 2026-12-20T23:32:31Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-20T23:40:19Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-20T23:43:01Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-21T08:35:43Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-20T23:42:56Z · Revisión de código I1: la prueba de estrechamiento de isClassificationSuccess no distingue una guarda boolean (success y failure ya están estrechadas por asignación). Una tarea hecha no se reabre (HC-19) y una prueba que pasa a la primera no es RED; queda como mejora para T5-01, primer consumidor, que usa la guarda sobre una unión sin estrechar y la comprueba con typecheck.
