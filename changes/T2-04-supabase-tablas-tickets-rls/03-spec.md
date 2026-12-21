# Especificación · T2-04 · Tablas tickets y ticket_events, esquema private y RLS

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Que la base de datos local tenga las tablas `tickets` y `ticket_events` de DATA_MODEL §3.3 y §3.4, con sus restricciones, índices y triggers de inmutabilidad, y que cada responsable solo pueda leer lo suyo: esquema `private` con `is_admin()`, políticas `SELECT` de §6 y privilegios de tabla cerrados para `anon` y `authenticated` ([01-discovery.md](01-discovery.md)). Con este cambio queda completo el contrato C-01.

Cambio agrupado de DM-10: T2-04 (`tickets`), T2-05 (`ticket_events`) y T2-06 (esquema `private`, políticas y privilegios), cada una con su tarea en el plan y su propia migración (DP-02). Siguen el método de T2-01: pruebas versionadas en `tests/db/schema/` que fallan antes de la migración y pasan después (DA-1, DD-1).

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RF-04, RF-30 | Correo de origen guardado con su identificador externo; entrada validada también en la base de datos. | Existente | FUNCTIONAL_REQUIREMENTS |
| RF-28, RNF-08 | Cada responsable lee solo sus tickets; sin escritura directa en las tablas. | Existente | FUNCTIONAL_REQUIREMENTS |
| RF-29 | Historial de auditoría de cada cambio. | Existente | FUNCTIONAL_REQUIREMENTS |
| RNF-02 | Esquema como migraciones SQL, recreable desde cero. | Existente | FUNCTIONAL_REQUIREMENTS |
| INV-01 a INV-06, INV-11 | Invariantes de fila de `tickets` (8 `CHECK`, restricción única y trigger de inmutabilidad). | Existente | DOMAIN_MODEL |
| INV-09 | Los eventos no se modifican ni se borran, tampoco con la clave secreta. | Existente | DOMAIN_MODEL |
| SEC-01 a SEC-04 | Aislamiento de lectura, sin escritura directa, esquema `private` y auditoría inmutable. | Existente | SECURITY_SPEC §3, §10 |
| DATA_MODEL §3.3, §3.4, §6, §8 | Columnas, restricciones, triggers, políticas y privilegios. | Existente | DATA_MODEL |

## 3. Criterios de aceptación

Las pruebas son ficheros de `tests/db/schema/` que se ejecutan con `node --test` contra la pila local, como en T2-01 (DA-1, DD-1). Cada prueba se titula con su id (`test('AT-41 …')`), que es lo que HC-08 busca. Las del catálogo consultan con `supabase db query` (una sentencia por llamada) y comparan con DATA_MODEL en TypeScript; los casos de comportamiento van en un único bloque `DO` por fichero SQL, dentro de una transacción que se deshace y que falla con la lista de discrepancias. No sustituyen al arnés C-02 (T2-08): T2-10 automatiza AT-13, AT-31, AT-32, AT-35 y TP-04 sobre él, con clientes reales de cada rol y el seed. Aquí, el rol de cada caso se simula con `SET LOCAL ROLE` y `request.jwt.claims`.

### T2-04 · `tickets`

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dada la base recreada, cuando se consulta `information_schema.columns`, entonces `tickets` tiene las 27 columnas de DATA_MODEL §3.3 con su tipo, nulabilidad y valor por defecto (`gen_random_uuid()`, `'pending'`, `0`, `false`, `now()`). | AT-41 | DB |
| CA-2 | Dada la base recreada, cuando se consulta `pg_constraint`, entonces `tickets` tiene la PK, la restricción única `(source, external_id)`, las cinco FK de §3.3 (a `profiles` o `categories`, según la columna) con su destino y los 15 `CHECK` con nombre de DD-3: los 8 de la tabla de §3.3 y los 7 de columna. | AT-41 | DB |
| CA-3 | Dada la base recreada, cuando se consulta `pg_indexes`, entonces `tickets` tiene exactamente la PK, el índice único `(source, external_id)`, `tickets_board_idx` `(assignee_id, status)` y `tickets_received_idx` `(received_at DESC)`. | AT-41 | DB |
| CA-4 | Dada la base recreada, con perfiles, categorías y usuarios de prueba creados en una transacción que se deshace, cuando se ejecuta cada sentencia de la primera tabla de abajo, entonces obtiene el resultado indicado. | AT-41 | DB |
| CA-5 | Dada una fila existente, cuando se ejecuta cada sentencia de la segunda tabla de abajo, entonces el trigger `tickets_guard_immutable` o el de `updated_at` se comporta como se indica. | AT-13 | DB |

Sentencias de CA-4 (SQLSTATE esperado, o «pasa»):

| # | Sentencia | Resultado |
| --- | --- | --- |
| 1 | Ticket manual mínimo (`created_by` informado, sin clasificar), y ticket de correo con `external_id` | pasa; toma `classification_status = 'pending'`, `classification_attempts = 0`, `reassigned_unseen = false`, `created_at` y `updated_at` |
| 2 | Ticket de correo sin `external_id` (`tickets_email_external_id`); ticket manual sin `created_by` (`tickets_manual_entry_created_by`) | `23514` cada uno |
| 3 | Mismo `(source, external_id)` dos veces; el mismo `external_id` con otro `source`; dos manuales con `external_id` nulo | `23505`; pasa; pasa |
| 4 | `from_name` vacío o de 121 caracteres; de 1 y de 120 caracteres con tildes | `23514` cada uno; pasa cada uno |
| 5 | `from_email` sin `@`, de 255 caracteres, o sin punto en el dominio; de 254 caracteres con formato válido | `23514` cada uno; pasa |
| 6 | `subject` vacío o de 201 caracteres; de 200 | `23514`; pasa |
| 7 | `body` vacío o de 10.001 caracteres; de 10.000 | `23514`; pasa |
| 8 | `source`, `from_name`, `from_email`, `subject`, `body` o `received_at` nulos | `23502` cada uno |
| 9 | Clasificado por el LLM con todos los campos | pasa |
| 10 | Clasificado sin `category_code`, sin `assignee_id`, sin `status` o sin `classification_source` (`tickets_classified_complete`) | `23514` cada uno |
| 11 | Sin clasificar (`pending` o `failed`) con `category_code`, `assignee_id`, `status`, `classification_source`, `model_category_code`, `model_confidence`, `model_reason` o `reviewed_at` informados, o con `reassigned_unseen = true` (`tickets_unclassified_empty`) | `23514` cada uno |
| 12 | `failed` con `last_classification_error` y `classification_attempts = 3` | pasa |
| 13 | Origen `llm` sin `model_category_code`, `model_confidence`, `model_reason`, `model_id`, `prompt_version` o `classified_at` (`tickets_llm_complete`) | `23514` cada uno |
| 14 | Origen `manual_assignment` con `model_category_code`, `model_confidence` o `model_reason` (`tickets_manual_assignment_no_model`); sin ellos | `23514` cada uno; pasa |
| 15 | `model_confidence` de `0`, `1`; de `1.5` o `-0.1` (`tickets_confidence_range`); de `10` (no cabe en `numeric(4,3)`) | pasa; `23514`; `22003` |
| 16 | `model_reason` vacío o de 501 caracteres; de 500 | `23514`; pasa |
| 17 | `last_classification_error` de 501 caracteres; `classification_attempts = -1` | `23514` cada uno |
| 18 | `reviewed_by` sin `reviewed_at`, y al revés (`tickets_review_pair`); ambos | `23514` cada uno; pasa |
| 19 | `created_by`, `assignee_id` o `reviewed_by` que no existen en `profiles`; `category_code` o `model_category_code` que no existen en `categories` | `23503` cada uno |
| 20 | `status` o `classification_status` con un valor fuera del tipo | `22P02` cada uno |
| 21 | Borrar un perfil que es responsable de un ticket | `23503` |

Sentencias de CA-5, sobre un ticket clasificado por el LLM:

| # | Sentencia | Resultado |
| --- | --- | --- |
| 1 | `UPDATE` de `source`, `external_id`, `from_name`, `from_email`, `subject`, `body`, `received_at` o `created_by` a otro valor, y de nulo a un valor en `external_id` o `created_by`, con el rol del propietario y también con el rol `service_role` | `23000` de `tickets_guard_immutable` (DD-4), cada uno |
| 2 | `UPDATE` de esas mismas columnas al valor que ya tienen, incluidas las nulas (la comparación es `IS DISTINCT FROM`) | pasa |
| 3 | `UPDATE` de `model_category_code` a otro valor, o a nulo, cuando ya tiene valor (INV-03); al mismo valor | `23000` cada uno (el trigger `BEFORE` salta antes que `tickets_llm_complete`); pasa |
| 4 | `UPDATE` de `model_category_code` de nulo a un valor, en el mismo `UPDATE` que clasifica un ticket `pending` | pasa |
| 5 | `UPDATE` de `status`, `category_code`, `assignee_id` o `reassigned_unseen` | pasa |
| 6 | `UPDATE` de una columna modificable de un ticket insertado con `updated_at = '2000-01-01'` (en una transacción `now()` es constante y coincidiría con el del `INSERT`), e intento de fijar `updated_at` a mano a otro valor | `updated_at` pasa a ser `now()`; el valor manual se ignora (DD-6) |

### T2-05 · `ticket_events`

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-6 | Dada la base recreada, cuando se consultan `information_schema.columns`, `pg_constraint` y `pg_indexes`, entonces `ticket_events` tiene las columnas, tipos, nulabilidad y valores por defecto de DATA_MODEL §3.4, la PK `bigint GENERATED ALWAYS AS IDENTITY`, la FK de `ticket_id` `ON DELETE RESTRICT`, las FK de actor, categorías y responsables con su destino, y el índice `(ticket_id, created_at)`; solo ese índice y el de la PK. | AT-41 | DB |
| CA-7 | Dada la base recreada, con un ticket y perfiles de prueba, cuando se ejecuta cada sentencia de la tabla de abajo, entonces obtiene el resultado indicado. | AT-41 | DB |
| CA-8 | Dado un evento existente, cuando se ejecuta `UPDATE` o `DELETE` sobre él con el rol del propietario y con `service_role` (la clave secreta), entonces lo rechaza el trigger `ticket_events_append_only` (SQLSTATE de DD-4). La denegación a `authenticated` es de CA-16: hasta T2-06 conserva los privilegios por defecto y RLS sin políticas daría 0 filas, no un error. | AT-35 | DB |
| CA-9 | Dada la base recreada, cuando se consulta `has_table_privilege`, entonces `anon`, `authenticated` y `service_role` no tienen `TRUNCATE` sobre `ticket_events` (DA-4). | AT-35 | DB |

Sentencias de CA-7:

| # | Sentencia | Resultado |
| --- | --- | --- |
| 1 | Evento mínimo (`ticket_id` y `type`) y evento con todos los campos, de cada uno de los siete valores de `type` | pasa; `id` crece y `created_at` toma `now()` |
| 2 | `ticket_id` inexistente; `from_category_code` o `to_category_code` inexistentes; `actor_id`, `from_assignee_id` o `to_assignee_id` inexistentes | `23503` cada uno |
| 3 | `ticket_id` o `type` nulos | `23502` cada uno |
| 4 | `type`, `from_status` o `to_status` fuera del tipo | `22P02` cada uno |
| 5 | `actor_id` nulo (sistema) y `details` con un objeto JSON | pasa |
| 6 | Insertar un valor explícito en `id` | `428C9` (`GENERATED ALWAYS`) |
| 7 | Borrar un ticket que tiene eventos | `23503` (`ON DELETE RESTRICT`) |

### T2-06 · esquema `private`, políticas y privilegios

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-10 | Dada la base recreada, cuando se consulta el catálogo, entonces existe el esquema `private` con `private.is_admin()` `SECURITY DEFINER`, `STABLE`, con `search_path` vacío, que devuelve `true` solo si `auth.uid()` es un perfil con rol `admin`; `authenticated` tiene `USAGE` sobre `private` y `EXECUTE` sobre la función, y `anon` no tiene ninguno de los dos. | TP-04 | DB |
| CA-11 | Dada la configuración (lectura de `supabase/config.toml`, como CA-2 de T2-01), cuando se lee `[api] schemas`, entonces `private` no figura entre los esquemas expuestos de la API de datos. | TP-04 | DB |
| CA-12 | Dada la base recreada, cuando se consulta `pg_class.relrowsecurity` y `pg_policies`, entonces `profiles`, `categories`, `tickets` y `ticket_events` tienen RLS activado y exactamente estas políticas, todas `SELECT` y solo para `authenticated`: `profiles_select_authenticated` y `categories_select_authenticated` (todas las filas), `tickets_select_own_or_admin` (`private.is_admin()` o `assignee_id = (select auth.uid())`) y `ticket_events_select_via_ticket` (existe el ticket para quien consulta). Sustituye a la prueba «TP-04 … ninguna política» de T2-01, que dejaba de cumplirse (DD-8). | TP-04 | DB |
| CA-13 | Dada la base recreada, cuando se consulta `has_table_privilege` por tabla y privilegio, entonces en las cuatro tablas `anon` no tiene ninguno de los ocho privilegios de tabla de Postgres 17 (`SELECT`, `INSERT`, `UPDATE`, `DELETE`, `TRUNCATE`, `REFERENCES`, `TRIGGER` y `MAINTAIN`), y `authenticated` solo tiene `SELECT`. | TP-04 | DB |
| CA-14 | Dada la base recreada, cuando se crea una tabla nueva en `public` dentro de una transacción que se deshace, entonces `anon` y `authenticated` no tienen ningún privilegio sobre ella, ni tampoco sobre una secuencia o una función creadas igual; y una función creada en `public` y otra en `private` no tienen `EXECUTE` para `PUBLIC` (DA-3). En la tabla se comprueban los ocho privilegios de CA-13. | TP-04 | DB |
| CA-15 | Dados un administrador, dos responsables con tickets y un ticket sin clasificar, cuando cada uno lee `tickets` con `SET LOCAL ROLE authenticated` y sus claims, entonces el administrador ve todos; cada responsable ve solo los suyos, no ve el sin clasificar y recibe 0 filas al pedir por id un ticket ajeno; y en `ticket_events` cada uno ve solo los eventos de los tickets que ve. | AT-31 | DB |
| CA-16 | Dado el mismo escenario, cuando `anon` hace `SELECT` en cualquiera de las cuatro tablas, entonces se deniega por privilegios (`42501` con el mensaje «permission denied for table», no «row-level security», para distinguir esta denegación de la de RLS); `anon` y `authenticated` reciben ese mismo `42501` al hacer `INSERT`, `UPDATE` o `DELETE` directos en `tickets` y `ticket_events`, que incluye el `UPDATE` y el `DELETE` de un evento (DA-5). | AT-32, AT-35 | DB |
| CA-17 | Dada la base recreada, cuando se consulta `supabase_migrations.schema_migrations`, entonces hay exactamente cinco migraciones, en este orden y con el prefijo de fecha de `supabase migration new`: `*_enum_types.sql`, `*_profiles_categories.sql`, `*_tickets.sql`, `*_ticket_events.sql` y `*_private_rls.sql`. Esta prueba, que vive en `tests/db/schema/at-41-migrations.test.ts`, sustituye a la de CA-10 de T2-01 («exactamente dos migraciones»), que se rompía por diseño al añadir migraciones: la lista esperada la actualiza cada tarea al crear la suya (DD-8). | AT-41 | DB |
| CA-18 | Dada la base recreada, cuando se consulta `pg_proc` de `public`, entonces las tres funciones de trigger (`tickets_guard_immutable` y la de `updated_at` tras P2, `ticket_events_append_only` tras P3) existen con `search_path` vacío, no son `SECURITY DEFINER` y ni `PUBLIC`, `anon` ni `authenticated` tienen `EXECUTE` sobre ellas (DD-9, DA-7). | TP-04 | DB |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Pruebas en `tests/db/schema/` con `node --test`, con un módulo compartido `tests/db/schema/stack.ts` (arrancar la pila si no está en marcha, `supabase db reset`, ejecutar SQL de un solo statement y leer JSON). Un fichero de pruebas por tabla o tema, con su `.sql` si necesita varios casos: `at-41-tickets`, `at-41-ticket-events`, `at-41-migrations`, `tp-04-rls-policies`, `at-31-read-isolation` y `at-32-direct-writes`. | Mismo método y mismas limitaciones que T2-01 (DD-7 de ese cambio), sin copiar por cuarta vez las funciones de ayuda (observación M6 de su revisión). T2-10 los migrará a Vitest. | Duplicar las funciones de ayuda en cada fichero; crear ya el arnés C-02, que es de T2-08. |
| DD-2 | Nombres de migración: `tickets`, `ticket_events` y `private_rls`, creadas con `supabase migration new` en ese orden. | Un fichero por tarea (DP-02) y un nombre que dice lo que hace, como `enum_types` y `profiles_categories`. | Una sola migración para las tres tareas: contradice DP-02. |
| DD-3 | Nombres de los `CHECK`. Los 8 de la tabla de DATA_MODEL §3.3 con su nombre. Los de columna: `tickets_from_name_length` (1 a 120), `tickets_from_email_format` (`^[^@\s]+@[^@\s]+\.[^@\s]+$` y `char_length ≤ 254`), `tickets_subject_length` (1 a 200), `tickets_body_length` (1 a 10.000), `tickets_model_reason_length` (1 a 500), `tickets_last_classification_error_length` (≤ 500) y `tickets_classification_attempts_nonneg` (≥ 0). Longitudes con `char_length`, como DD-5 de T2-01. `UNIQUE` y FK con los nombres por defecto de Postgres y sin `ON DELETE` explícito (`NO ACTION`, que da `23503` al borrar un perfil o una categoría referenciados), salvo `ticket_events.ticket_id` (`RESTRICT`). | DATA_MODEL §3.3 solo nombra los ocho de fila; los de columna necesitan un nombre estable para los mensajes de error y para las pruebas (misma razón que DD-4 de T2-01). La expresión de `x@y.z` es la lectura literal de «formato `x@y.z`». | Nombres automáticos de Postgres; validar el correo con una expresión más estricta: DATA_MODEL no la pide y Zod ya lo valida en el borde (SEC-15). |
| DD-4 | Los triggers `tickets_guard_immutable` y `ticket_events_append_only` lanzan `RAISE EXCEPTION` con `ERRCODE = 'integrity_constraint_violation'` (`23000`) y un mensaje que empieza por el código (`tickets_immutable_column: <columna>`, `ticket_events_append_only`). | Es un fallo de integridad, no un error de usuario: las funciones de F3 nunca lo provocarán y, si ocurre, es un defecto. Un SQLSTATE propio de la clase 23 se distingue en las pruebas de los `CHECK` (`23514`) y de las FK (`23503`). | `P0001` genérico: mezcla este error con cualquier `RAISE` de las funciones. |
| DD-5 | Nombres de las políticas de CA-12 y de la función `private.is_admin()`, creada con `LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''`. Las políticas usan `(select auth.uid())` (skill `supabase-security` §3). | Nombres estables para TP-04; `STABLE` y la subconsulta para que Postgres la evalúe una vez por consulta. | `plpgsql` o `auth.uid()` sin subconsulta: más lento, sin ventaja. |
| DD-6 | El trigger de `updated_at` (`BEFORE UPDATE`) asigna siempre `new.updated_at := now()`, aunque el `UPDATE` intente fijar otro valor. | Dato mantenido por la base, no por quien escribe (DATA_MODEL §3.3: «Mantenido por trigger»). | Respetar el valor enviado: permitiría falsear la fecha. |
| DD-7 | Privilegios de T2-06: `REVOKE ALL ON ALL TABLES` y `ON ALL SEQUENCES IN SCHEMA public` de `anon` y `authenticated`; `GRANT SELECT` de las cuatro tablas a `authenticated`; `GRANT USAGE ON SCHEMA private` y `EXECUTE ON FUNCTION private.is_admin()` a `authenticated`; y, para los objetos futuros que cree `postgres`, `ALTER DEFAULT PRIVILEGES IN SCHEMA public REVOKE ALL ON TABLES, SEQUENCES, FUNCTIONS FROM anon, authenticated` y `ALTER DEFAULT PRIVILEGES FOR ROLE postgres REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC` sin `IN SCHEMA` (el `EXECUTE` de `PUBLIC` es un valor global y un valor por esquema no lo quita), puesto antes de crear `private.is_admin()`, que además lleva su `REVOKE EXECUTE … FROM PUBLIC, anon` explícito (DA-3). La revocación de `PUBLIC` alcanza a las funciones futuras de todos los esquemas, `private` incluido. No se tocan los privilegios de `service_role`, salvo `TRUNCATE` sobre `ticket_events` (DA-4). | Cierra el hallazgo S1 de la revisión de seguridad de T2-01: RLS sin políticas no cubre `TRUNCATE`, `REFERENCES` ni `TRIGGER`. `service_role` necesita escribir en las tablas hasta que existan las funciones de sistema y el seed (T2-07). | Revocar solo `INSERT`, `UPDATE` y `DELETE`, como dice la letra de DATA_MODEL §6: deja `TRUNCATE` abierto. |
| DD-8 | Las dos pruebas de T2-01 que este cambio rompe por diseño se sustituyen por otras más estrictas, en el mismo paso en que dejarían de cumplirse: CA-10 de T2-01 por CA-17 (P1 la mueve a `at-41-migrations.test.ts` y cada tarea actualiza la lista) y «TP-04 … ninguna política» por CA-12 (P5). Se borran de `at-41-profiles-categories.test.ts` y no se relajan. | La ficha de T2-06 y el hallazgo I2 de la revisión de T2-01 lo piden con un criterio de aceptación propio. | Dejar las pruebas rotas: no hay CI que las ejecute hoy, pero quien las ejecute a mano vería rojo; modificarlas sin criterio: HC-13. |
| DD-9 | Las tres funciones de trigger se crean en `public` con `SET search_path = ''`, nombres cualificados, **sin** `SECURITY DEFINER`, y con `REVOKE EXECUTE … FROM PUBLIC, anon, authenticated` en la misma migración que las crea. | Nacen antes que los `default privileges` de T2-06 y con los de Supabase tendrían `EXECUTE` para `anon` y `authenticated`. Un trigger se ejecuta con los privilegios de quien escribe y solo compara `OLD` y `NEW`: `SECURITY DEFINER` sería privilegio de más. No pueden vivir en `private`, que se crea en T2-06, después. | Dejarlas con los privilegios por defecto; `SECURITY DEFINER` para cumplir la letra de TP-04; moverlas a `private` creándolo antes (adelanta T2-06 y cambia el orden de DATA_MODEL §8). |

## 5. Contratos

- **Usa:** C-01 en su primera parte (tipos y tablas `profiles` y `categories`, ya en `main` por el cambio T2-01).
- **Crea:** el resto de **C-01** (`tickets`, `ticket_events`, sus `CHECK`, triggers, políticas y privilegios). C-01 se congela al fusionarse T2-06 (IMPLEMENTATION_PLAN §5): quien use estas tablas (T2-07 en adelante) cuenta con los nombres de columnas, restricciones, políticas y funciones de este cambio.
- **No cambia** ningún otro contrato. No crea ni anticipa C-02: las pruebas de `tests/db/schema/` no ofrecen clientes ni factoría.

## 6. Fuera de alcance

- Funciones de usuario y de sistema, `current_actor()` y las vistas `ticket_summary` y `model_accuracy`: T3-02 a T3-08 (DA-2).
- Seed, usuarios de demostración y su sección del README: T2-07. El README no cambia en este cambio: el arranque local es el mismo.
- Arnés DB (C-02), `npm run test:db` y la automatización de AT-13, AT-31, AT-32, AT-35 y TP-04 con clientes reales de cada rol: T2-08, T2-09 y T2-10. La migración a Vitest de `tests/db/schema/` (petición de Dani): T2-08 o T2-10.
- Proyecto de producción, `supabase link` y `supabase db push`: Dani (DP-16, T8-01). Nada se fusiona ni se empuja a un entorno remoto con un esquema anterior a este cambio.
- `package.json`, `src/` y `.env.example`: sin cambios.

**Consecuencias en el registro del proyecto, que se escriben en completion:** las fichas de T2-04, T2-05 y T2-06 de TASK_BREAKDOWN quedan «**Estado:** hecha en el cambio T2-04» con sus casillas marcadas; la ficha de T2-08 recoge cómo limpiar los datos entre pruebas (`ticket_events` es solo de inserción y `service_role` no tiene `TRUNCATE`: hay que usar `supabase db reset` o una conexión de superusuario), y la de T2-10, que AT-31 espera «0 filas» de `anon` pero DATA_MODEL §6 da `42501` (DA-5), y que TP-04 se lee como «`SECURITY DEFINER` solo si la función lo necesita» (DA-7).

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/TEST_PLAN.md` | v1.8 | pendiente | §3.1: T2-04 en las filas de AT-13, AT-31, AT-32, AT-35, AT-41 y TP-04, porque este cambio escribe una primera versión de esas pruebas (DA-1, DD-1); T2-10 las automatiza sobre C-02. |

TRACEABILITY_MATRIX es un documento de registro: se actualiza en completion (T2-04, T2-05 y T2-06 salen de la tabla de tareas sin prueba propia si DA-1 se aprueba, y se corrige el recuento). DATA_MODEL no cambia: ya tiene el paso 2 de §8 con RLS al crear la tabla (cambio T2-01) y §3.3, §3.4 y §6 se implementan tal como están. DEFINITION_OF_DONE §4.1 tampoco: la excepción permite cerrar sin pruebas de comportamiento, no lo prohíbe. TASK_BREAKDOWN y el README no son documentos normativos de este cambio: se escriben en completion, que es cuando el harness permite editarlos.

## 8. Decisiones abiertas

> **DA-1.** DEFINITION_OF_DONE §4.1 permite cerrar T2-04, T2-05 y T2-06 con `supabase db reset` en verde y sin pruebas de comportamiento propias, pero CLAUDE.md dice «todo con TDD» y DM-10 pide «su TDD» por cada tarea. **Propuesta:** hacer TDD real, como en T2-01: pruebas de catálogo y de restricciones con `node --test` (DD-1) más una primera versión de AT-31, AT-32, AT-35 y AT-13 con roles simulados, para que ninguna migración ni política se escriba sin una prueba que fallara antes. Coste: unas horas más en un cambio de seguridad crítica; T2-10 lo aprovecha. **Alternativa:** acogerse a §4.1 y cerrar con `db reset`; entonces quedan sin prueba las políticas y los privilegios hasta T2-10, y este cambio se reduce a las tres migraciones. Con la alternativa se conservan CA-1 a CA-3, CA-6, CA-9 a CA-14 y CA-17, y se retiran CA-4, CA-5, CA-7, CA-8, CA-15 y CA-16 con sus casos de comportamiento.

> **DA-2.** DATA_MODEL §5 y §8 citan dos funciones auxiliares, `is_admin()` y `current_actor()`, pero la ficha de T2-06 solo pide `is_admin()` y ningún documento define qué devuelve `current_actor()`. **Propuesta:** crear solo `private.is_admin()`, que es lo que usan las políticas, y definir `current_actor()` en la migración de la primera función de F3 que la necesite (T3-02), con su contrato (C-05). **Alternativa:** inventar ahora su firma en un contrato congelado sin ningún uso, lo que aumenta el riesgo de tener que cambiarlo.

> **DA-3.** ¿Cómo se evita que una tabla futura nazca con los privilegios por defecto de Supabase (hallazgo S1)? **Propuesta:** además de revocar los privilegios de las tablas existentes, `ALTER DEFAULT PRIVILEGES IN SCHEMA public` para revocar `ALL` sobre tablas, secuencias y funciones de `anon` y `authenticated`, y `ALTER DEFAULT PRIVILEGES FOR ROLE postgres REVOKE EXECUTE ON FUNCTIONS FROM PUBLIC` (global: el `EXECUTE` de `PUBLIC` no se puede quitar por esquema), en la migración de T2-06 (DD-7), con CA-14 como prueba. Cada migración futura, en `public` o en `private`, concede `EXECUTE` de forma explícita al rol previsto, que es lo que ya exige SECURITY_SPEC §3.4. **Pregunta para ti:** esta revocación global afecta a toda función que cree `postgres` a partir de ahora, también las de `private`; si no quieres ese alcance, la alternativa es la siguiente. **Alternativa:** no tocar los privilegios por defecto y exigir que cada migración revoque, que es lo que hacen hoy las reglas de T3 (`REVOKE EXECUTE … FROM public, anon`): depende de que nadie se olvide y TP-04 solo lo detectaría después.

> **DA-4.** `TRUNCATE` no dispara los triggers de fila y `service_role` lo tiene por defecto, así que con la clave secreta se podría vaciar `ticket_events` sin que `ticket_events_append_only` lo impida (INV-09, SEC-04). **Propuesta:** revocar `TRUNCATE` sobre `ticket_events` de `anon`, `authenticated` y `service_role` (CA-9). El superusuario `postgres` lo conserva, para que el arnés de T2-08 pueda limpiar con `supabase db reset` o desde una conexión de superusuario. **Alternativa:** un trigger `BEFORE TRUNCATE`, que también bloquearía al superusuario (el arnés tendría que desactivarlo con `session_replication_role = replica`) y que no se aplica si alguien lo deshabilita.

> **DA-5.** AT-31 dice que `anon` «recibe 0 filas» en todas las tablas, pero DATA_MODEL §6 le quita todos los privilegios («nada para `anon`»), lo que da error `42501` y no una lista vacía. **Propuesta:** seguir DATA_MODEL §6 (CA-16 comprueba `42501`) y anotar en la ficha de T2-10 que AT-31 debe entenderse como «no recibe ninguna fila»; no se toca ACCEPTANCE_TESTS en este cambio. **Alternativa:** conceder `SELECT` a `anon` y dejar que RLS devuelva 0 filas, lo que contradice §6, reabre el hallazgo S1 y expone la forma de las tablas por la introspección de GraphQL.

> **DA-6.** `service_role` conserva `DELETE` y `UPDATE` sobre `tickets` (la clave secreta salta RLS; DATA_MODEL §6 solo revoca privilegios a `anon` y `authenticated`), de modo que podría borrar un ticket que no tenga eventos. **Propuesta:** dentro del modelo de amenazas, porque la clave secreta solo la usan operaciones de sistema del servidor tras comprobar que el usuario es administrador (SECURITY_SPEC §3.3) y `ticket_events` no se puede alterar; no se revoca nada más en este cambio y se anota para la revisión de seguridad de T3-06 y T3-07. **Alternativa:** retirar `DELETE` de `service_role` sobre `tickets` en la migración de T2-06, lo que obligaría a que T2-08 limpie los datos como superusuario.

> **DA-7.** Las tres funciones de trigger de este cambio nacen antes que los `default privileges` de T2-06 y, con los de Supabase, tendrían `EXECUTE` para `anon` y `authenticated`; TP-04 pide además `SECURITY DEFINER` y `search_path` vacío a toda función de `public`. **Propuesta:** DD-9: `public`, `search_path` vacío, sin `SECURITY DEFINER` (un trigger corre con los privilegios de quien escribe y solo compara `OLD` y `NEW`) y `REVOKE EXECUTE` en la misma migración; T2-10 debe leer TP-04 como «`SECURITY DEFINER` solo si la función lo necesita». **Alternativa:** `SECURITY DEFINER` también en los triggers, que es privilegio de más, o moverlas a `private` creándolo antes, que adelanta parte de T2-06.
