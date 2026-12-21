# Cierre · T2-04 · Tablas tickets y ticket_events, esquema private y RLS

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

La base local tiene ahora las tablas `tickets` y `ticket_events` con todas las restricciones, índices y triggers de DATA_MODEL §3.3 y §3.4, el esquema `private` con `is_admin()`, las cuatro políticas de lectura de §6 y los privilegios cerrados: `anon` no tiene ninguno y `authenticated` solo `SELECT`. Cada responsable lee solo lo suyo y nadie escribe directamente; con esto se cierra el hallazgo S1 de la revisión de seguridad de T2-01 y queda completo el contrato C-01. Son tres migraciones (`tickets`, `ticket_events`, `private_rls`) y 32 pruebas `node --test` de `tests/db/schema/`.

## 2. Documentación actualizada

- `docs/TEST_PLAN.md`, versión pendiente de consolidación (cambio `feature`): T2-04 en AT-13, AT-31, AT-32, AT-35, AT-41 y TP-04 de §3.1.
- `docs/TASK_BREAKDOWN.md`, versión pendiente de consolidación: T2-04, T2-05 y T2-06 con «**Estado:** hecha en el cambio T2-04» y sus casillas marcadas; consecuencias en T2-08 (limpieza de datos sin `TRUNCATE` sobre `ticket_events`) y T2-10 (AT-31 para `anon` y TP-04 con `SECURITY DEFINER` solo si hace falta).
- `docs/TRACEABILITY_MATRIX.md`, versión pendiente de consolidación: T2-04, T2-05 y T2-06 salen de las tareas sin prueba propia (quedan 7).
- `README.md`: sin cambios; el arranque local es el mismo.

## 3. Trazabilidad

| Requisito | Tarea | Prueba |
| --- | --- | --- |
| RF-04, RF-30, RNF-02 | T2-04 | AT-41 (`at-41-tickets.test.ts`, `at-41-migrations.test.ts`) |
| INV-03, INV-05 (inmutabilidad), `updated_at` | T2-04 | AT-13 (`at-13-tickets-immutable.sql`) |
| RF-29, SEC-04 (INV-09) | T2-05 | AT-41 (`at-41-ticket-events.test.ts`), AT-35 |
| RF-28, RNF-08, SEC-01 | T2-06 | AT-31 (`at-31-read-isolation.test.ts`), TP-04 (`tp-04-rls-policies.test.ts`) |
| SEC-02, SEC-03 | T2-06 | TP-04 (`tp-04-privileges.test.ts`, `tp-04-trigger-functions.test.ts`), AT-32, AT-35 |

TRACEABILITY_MATRIX ya listaba estas tareas en sus requisitos; solo cambia la tabla de tareas sin prueba propia. T2-10 automatiza estas pruebas sobre el arnés C-02 con clientes reales de cada rol.

## 4. Estado del proyecto

- TASK_BREAKDOWN: T2-04, T2-05 y T2-06 con «**Estado:** hecha en el cambio T2-04» y sus casillas marcadas (DM-10).
- Hito H2 de IMPLEMENTATION_PLAN (`db reset` y seed reproducibles): avanza; falta T2-07 (seed) y T2-09 (CI con base de datos).
- C-01 (tablas, tipos, `CHECK` y RLS) completo y congelado al fusionarse este cambio.
- `changes/INDEX.md` regenerado con `node scripts/harness/cli.ts index`.
- Siguiente cambio del carril L1: `T2-08` (arnés de pruebas de base de datos), tras la confirmación de Dani.

## 5. Desviaciones

- **Cinco tareas del plan para las tres del backlog**, más una sexta (P6): en la segunda revisión previa se partieron P1 y P4 para que cada ciclo cambiara código; P6 (`allowImportingTsExtensions` en `tsconfig.json`) la motivó el gate `typecheck`, que rechazaba `import './stack.ts'` (TS5097). Ajustes del plan sin cambiar los criterios de aceptación; no se reabrió.
- **CA-18, DD-9 y DA-7** surgieron de la revisión previa: las funciones de trigger llevan `search_path` vacío y `EXECUTE` revocado, pero no `SECURITY DEFINER`, lo que contradice la letra de TP-04 y SEC-03. Dani las aprobó con la puerta.
- La primera verificación falló en `typecheck` y `build` (P6) y se repitió.

## 6. Trabajo nuevo propuesto

- **Alinear `docs/` y `.claude/rules/database.md` con DA-3 y DA-7** (propuesta del coordinador al aprobar): DA-3 (revocación global de `EXECUTE` a `PUBLIC` y `default privileges` cerrados) y DA-7 (funciones de trigger sin `SECURITY DEFINER`) contradicen la letra de TP-04, SEC-03 y la práctica de RPC; hay que decirlo en SECURITY_SPEC §3.4, DATA_MODEL §5 y la regla de base de datos. Cambio `docs`, sin código.
- **VER-xx manual de Dani tras el `db push`** (revisión de seguridad, S2): en producción, con `has_table_privilege`, `has_function_privilege` y `pg_default_acl`, comprobar que `anon` y `authenticated` solo tienen `SELECT` en las cuatro tablas, que `private.is_admin` solo lo ejecuta `authenticated` y que migraciones de otro rol (`supabase_admin`) no abren privilegios. Va a T8-01 o T8-02.
- **Anotar para T2-10** que `service_role` conserva `TRUNCATE` en `tickets`, `profiles` y `categories`, y `TRIGGER` y `REFERENCES` en `ticket_events`, sin vía de escalada; y DA-6 (`DELETE` de `service_role` sobre `tickets`), que se dejó dentro del modelo de amenazas.
- **Coordinador, observación (1):** probar un trigger que escriba en `ticket_events` con el rol que lo dispara. `authenticated` no tiene `INSERT` en esa tabla: el escritor real serán las funciones `SECURITY DEFINER` de F3, así que la prueba pertenece a T3-02 en adelante. Aquí AT-35 prueba que el trigger de solo inserción corre con el rol que escribe sin `EXECUTE`.

## 7. Pull request

PR [ec-dani/fusuma#18](https://github.com/ec-dani/fusuma/pull/18), abierto el 21/12/2026. Título: `feat(db): tablas tickets y ticket_events, esquema private y RLS [T2-04]`,, con T2-05 y T2-06 nombradas en el cuerpo (DM-10).
