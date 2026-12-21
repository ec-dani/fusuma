# Discovery · T2-04 · Tablas tickets y ticket_events, esquema private y RLS

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que la base de datos tenga las dos tablas que faltan, `tickets` y `ticket_events`, con las restricciones de fila, los índices y los triggers de inmutabilidad de DATA_MODEL §3.3 y §3.4. Después, que cada responsable solo pueda leer lo suyo: esquema `private` con `is_admin()` y `current_actor()`, políticas `SELECT` de §6 y privilegios de tabla cerrados para `anon` y `authenticated`.

Es un cambio agrupado (DM-10) con tres tareas del backlog, cada una con su migración (DP-02):

- **T2-04.** `tickets`.
- **T2-05.** `ticket_events`.
- **T2-06.** Esquema `private`, políticas de lectura y privilegios.

## Por qué

- **Requisitos que cubre:** RF-04, RF-28, RF-29, RF-30, RNF-02, RNF-08 y SEC-01, SEC-02, SEC-03 y SEC-04 (tabla «Cubre» de las fichas de T2-04, T2-05 y T2-06).
- **Invariantes que traduce a `CHECK` y triggers:** INV-01 a INV-06, INV-08, INV-09 e INV-11.
- **Decisiones que lo condicionan:**
  - DP-02: un fichero de migración por tarea.
  - DP-03: `private.is_admin()` existe antes que las políticas que la llaman.
  - DM-10: el cambio agrupado.
- **Herencia del cambio T2-01 (PR 11):** lo que dejó anotado en `08-completion.md` §6 y en las fichas de T2-04, T2-05 y T2-06:
  - DA-2: RLS se activa en la misma migración que crea cada tabla.
  - S1 de la revisión de seguridad: `anon` y `authenticated` conservan los privilegios por defecto de Supabase, incluidos `TRUNCATE`, `REFERENCES` y `TRIGGER`, que RLS no cubre.
  - I2 de la revisión de código: dos pruebas de T2-01 se rompen por diseño con este cambio.

## Problema que resuelve

Hoy en `public` solo existen `profiles` y `categories`. Sin `tickets` y `ticket_events` no se puede escribir ninguna función de Postgres (T3-02 a T3-07), ni el seed (T2-07), ni la importación (T5-xx), ni las pruebas de seguridad del esquema (T2-10). Sin las políticas, el aislamiento entre responsables (SEC-01) no existe: la tabla `tickets` sería ilegible para todos, o legible para todos si se pusiera una política provisional.

Además, mientras T2-06 no esté fusionada, las tablas de `public` siguen con los privilegios por defecto de Supabase (hallazgo S1), así que no puede hacerse ningún `db push` a un entorno remoto.

Tareas posteriores bloqueadas: T2-07, T2-08, T2-09, T2-10 y toda la fase F3.

## Origen

- Fichas T2-04, T2-05 y T2-06 de [TASK_BREAKDOWN](../../docs/TASK_BREAKDOWN.md), con su alcance y criterios de aceptación. Las fichas ya incluyen las consecuencias de T2-01: RLS al crear cada tabla, revocar todos los privilegios de tabla a `anon` y `authenticated` al empezar T2-06, y un CA para actualizar las pruebas de T2-01.
- Petición de Dani del 21/12/2026, en el hilo del proyecto: «adelante en los tres carriles»; para el carril L1, empezar T2-04 y después T2-05 y T2-06.
- Referencias: DATA_MODEL §3.3, §3.4, §5 (auxiliares), §6 y §8 · SECURITY_SPEC §3 · INV-01 a INV-06, INV-08, INV-09, INV-11 · DP-02 · DP-03 · DM-10 · DEFINITION_OF_DONE §3.1 y §4.1.

## Fuera de alcance

- **Funciones de usuario y de sistema** (`assign`, `confirm`, `correct`, importación, `mark_ticket_seen`): T3-02 a T3-07. Las vistas `ticket_summary` y `model_accuracy` van después de las funciones.
- **Seed y usuarios de demostración:** T2-07.
- **Arnés de pruebas DB con la factoría y los clientes de cada rol (C-02):** T2-08. Las pruebas de comportamiento de aislamiento, escritura directa y auditoría (AT-31, AT-32, AT-35, AT-13 y TP-04 por catálogo): T2-10.
- **Migrar a Vitest las pruebas `node --test` de `tests/db/schema/`:** T2-08 o T2-10, por petición de Dani. Este cambio solo actualiza las dos aserciones de T2-01 que su propia migración rompe.
- **Producción:** ningún `supabase db push` ni `supabase link` (DP-16). T8-01 y T8-02.

## Preguntas abiertas

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | DEFINITION_OF_DONE §4.1 dice que este cambio se cierra con `supabase db reset` en verde y sin pruebas de comportamiento propias, pero CLAUDE.md exige TDD siempre. ¿Se escriben pruebas de catálogo con `node --test`, como en T2-01, o se acoge a la excepción? | DEFINITION_OF_DONE §4.1, TASK_BREAKDOWN fichas T2-04 a T2-06, `changes/T2-01-supabase-local-esquema-base/03-spec.md` DA-1 | Decisión abierta con propuesta en la especificación (DA). Se anticipa: pruebas de catálogo y de restricciones con `node --test`, como T2-01, y sin duplicar lo que T2-10 hará con el arnés. |
| 2 | ¿`current_actor()` se crea ya en T2-06? Las fichas solo exigen `is_admin()`; DATA_MODEL §5 y §8 citan las dos auxiliares. | DATA_MODEL §5, §8 paso 3; ficha T2-06 | Decisión abierta con propuesta en la especificación (DA). |
| 3 | ¿Dónde se fijan los privilegios de las tablas nuevas (`default privileges`)? El hallazgo S1 pide que una tabla futura no nazca abierta. | Hallazgo S1 en `changes/T2-01-supabase-local-esquema-base/07-verification.md` §5; ficha T2-06 | Decisión abierta con propuesta en la especificación (DA). |
