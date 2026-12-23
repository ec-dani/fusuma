---
id: CHG-015
title: "Permisos mínimos de service_role sobre las tablas"
type: fix
level: full
source: ad-hoc
phase: done
blocked: false
blocked_reason: ""
branch: chg-015-permisos-service-role-tablas
security_review: required
current_task: ""
request_spec_sha256: ddf5684017f8608f6f1f7b00d8dca96b93edae9dd2d1e8c3bef6fefa540869f0
request_plan_sha256: ""
request_docs_sha256: ""
requested_at: 2026-12-23T02:27:20Z
created_at: 2026-12-23T02:20:37Z
updated_at: 2026-12-23T08:22:46Z
---
# Estado del cambio

> Fichero del CLI del harness (`docs/HARNESS_SPEC.md` §3.3.1). No se edita a mano.

## Tareas

| Tarea | Título | Estado | Último registro TDD |
| --- | --- | --- | --- |
| P1 | Migración de privilegios de service_role y su prueba | done | #4 CHECK |
| P2 | Regresión de la base de datos | done | #5 CHECK |

## Historial

| Fecha (UTC) | De | A | Actor | Nota |
| --- | --- | --- | --- | --- |
| 2026-12-23T02:20:37Z | — | discovery | Claude | Cambio creado |
| 2026-12-23T02:21:41Z | discovery | impact | Claude | Criterios de salida comprobados |
| 2026-12-23T02:22:40Z | impact | specification | Claude | Criterios de salida comprobados |
| 2026-12-23T02:23:46Z | specification | planning | Claude | Criterios de salida comprobados |
| 2026-12-23T02:27:20Z | planning | awaiting-approval | Claude | Solicitud de aprobación (criterios de aceptación ddf56840) |
| 2026-12-23T02:28:45Z | awaiting-approval | implementation | J.Daniel (cli) | Especificación y plan aprobados |
| 2026-12-23T02:50:50Z | implementation | verification | Claude | Criterios de salida comprobados |
| 2026-12-23T03:11:50Z | verification | completion | Claude | Criterios de salida comprobados |
| 2026-12-23T08:22:46Z | completion | done | Claude | Criterios de salida comprobados |

## Bitácora

Decisiones tomadas durante el trabajo, siguiente paso y bloqueos, una línea con fecha por entrada (`note`).

- 2026-12-23T02:32:36Z · Escenario A de la prueba: ticket_events parte sin ningún privilegio (como Q10: lista vacía) y TRUNCATE solo en tickets, profiles y categories; la prosa de 03-spec §3 decía las cuatro tablas, pero la migración no toca ticket_events y Q10 lo muestra vacío. Escenario B: grant all en tickets, profiles y categories; ticket_events conserva su estado local (sin TRUNCATE por T2-04).
- 2026-12-23T02:45:14Z · P2: test:db completo dio 152 verdes y 1 rojo (AT-41 lista de migraciones esperadas sin la nueva); se añade service_role_table_privileges a la lista; fichero fuera del plan, a justificar en 07 §6. seed.test.ts (AT-41) pasa dentro de test:db; npm run seed directo no se puede lanzar aquí porque DEMO_PASSWORD solo vive en .env.local.
