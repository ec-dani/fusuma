# Plan · T2-04 · Tablas tickets y ticket_events, esquema private y RLS

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza `state.md`. El progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Cinco tareas del plan para las tres del backlog del grupo (DM-10), en el orden de la cadena: `tickets` (T2-04: tabla, y después triggers), `ticket_events` (T2-05) y esquema `private`, privilegios y políticas (T2-06: privilegios, y después políticas). Se parten las dos grandes para que cada una quepa en unas dos horas y, sobre todo, para que cada ciclo cambie código de producción (RED con un fallo real, GREEN con una migración). Cada una crea su migración con `supabase migration new` (DP-02), con una pausa de más de un segundo entre ellas para que el prefijo de fecha las ordene.

Las cinco con TDD (DA-1, DD-1), con el método de T2-01: se escribe primero la prueba en `tests/db/schema/`, titulada con su id y ejecutada con `node --test`; falla por la razón esperada (RED: la tabla, el trigger, la política o el privilegio no existen) y la migración mínima la pone en verde (GREEN). El harness no reconoce `node:test` y decide por el código de salida (HARNESS_SPEC §6.1): la razón de cada RED se lee en su salida y queda en la nota del paso. Cada prueba parte de una base recreada con `supabase db reset`. El refactor se limita a nombres y comentarios del SQL y de las pruebas.

**Ayuda común.** P1 crea `tests/db/schema/stack.ts` (arrancar la pila si hace falta, `db reset`, ejecutar una sentencia y leer JSON) y lo usan todas las pruebas nuevas, para no copiar por cuarta vez las funciones de ayuda. Los tres ficheros de T2-01 no se tocan, salvo las dos pruebas que este cambio sustituye (DD-8).

**Cómo se simula cada rol.** Los casos de comportamiento van en un único bloque `DO` por fichero SQL, dentro de una transacción que se deshace. Cada caso va en su propio `BEGIN … EXCEPTION`, con `SET LOCAL ROLE` y `request.jwt.claims` al inicio, porque el rol vuelve a su valor anterior cuando una excepción deshace el subbloque; al final de cada caso, `RESET ROLE`.

**Dos pruebas de T2-01 que se sustituyen (DD-8).**

- La de «exactamente dos migraciones» (CA-10 de T2-01) pasa en P1 a `at-41-migrations.test.ts`, que lista las migraciones esperadas en orden. Cada tarea añade la suya a la lista antes de crearla, y esa es su RED.
- «TP-04 … ninguna política» se sustituye en P5 por CA-12.

Niveles: solo DB (Supabase local con Docker). Sin pruebas U ni E2E: no hay código de aplicación. El README no cambia.

## 2. Tareas

Cinco tareas del plan para las tres del backlog: P1 y P2 son T2-04, P3 es T2-05, P4 y P5 son T2-06. Las que parten una tarea del backlog (P1 y P2; P4 y P5) añaden al mismo fichero de migración, que aún no está fusionado (DP-02 solo protege las ya fusionadas).

### P1 · Migración de `tickets`: tabla, restricciones e índices (T2-04)

- **Depende de:** —
- **Ficheros:** `supabase/migrations/*_tickets.sql`, `tests/db/schema/stack.ts`, `tests/db/schema/at-41-tickets.test.ts`, `tests/db/schema/at-41-tickets.sql`, `tests/db/schema/at-41-migrations.test.ts`, `tests/db/schema/at-41-profiles-categories.test.ts`
- **Pruebas:** AT-41
- **Comando:** `node --test --test-concurrency=1 tests/db/schema/at-41-tickets.test.ts tests/db/schema/at-41-migrations.test.ts tests/db/schema/at-41-profiles-categories.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.1
- **Hecho cuando:** RED: `at-41-migrations.test.ts` espera tres migraciones y `at-41-tickets.test.ts` falla porque `tickets` no existe (columnas, restricciones, índices y las sentencias de CA-4). GREEN: la migración, creada con `supabase migration new tickets`, crea la tabla con las 27 columnas, los 15 `CHECK` con nombre (DD-3), la restricción única, las cinco FK, los dos índices y `ENABLE ROW LEVEL SECURITY`, y pasan CA-1 a CA-4. La prueba «exactamente dos migraciones» ya no está en `at-41-profiles-categories.test.ts` y la sustituye CA-17, con tres migraciones en orden; el resto de ese fichero sigue en verde.

### P2 · Triggers de `tickets`: inmutabilidad y `updated_at` (T2-04)

- **Depende de:** P1
- **Ficheros:** `supabase/migrations/*_tickets.sql`, `tests/db/schema/at-13-tickets-immutable.sql`, `tests/db/schema/at-41-tickets.test.ts`, `tests/db/schema/tp-04-trigger-functions.test.ts`
- **Pruebas:** AT-13, TP-04
- **Comando:** `node --test --test-concurrency=1 tests/db/schema/at-41-tickets.test.ts tests/db/schema/tp-04-trigger-functions.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.1
- **Hecho cuando:** RED: la prueba «AT-13 …» de `at-41-tickets.test.ts`, que ejecuta `at-13-tickets-immutable.sql`, falla porque los `UPDATE` de las columnas inmutables se aceptan y `updated_at` no cambia. GREEN: la misma migración `tickets` añade `tickets_guard_immutable` (DD-4, comparación con `IS DISTINCT FROM`) y el trigger de `updated_at` (DD-6), ambas funciones con `search_path` vacío, sin `SECURITY DEFINER` y con `REVOKE EXECUTE` de `PUBLIC`, `anon` y `authenticated` (DD-9); pasan CA-5 y CA-18 (las dos funciones; la prueba «TP-04 …» de `tp-04-trigger-functions.test.ts` falla antes porque las funciones no existen; si GREEN las creara sin `REVOKE`, fallaría por `proacl`).

### P3 · Migración de `ticket_events` (T2-05)

- **Depende de:** P2
- **Ficheros:** `supabase/migrations/*_ticket_events.sql`, `tests/db/schema/at-41-ticket-events.test.ts`, `tests/db/schema/at-41-ticket-events.sql`, `tests/db/schema/at-35-events-append-only.sql`, `tests/db/schema/at-41-migrations.test.ts`, `tests/db/schema/tp-04-trigger-functions.test.ts`
- **Pruebas:** AT-41, AT-35, TP-04
- **Comando:** `node --test --test-concurrency=1 tests/db/schema/at-41-ticket-events.test.ts tests/db/schema/at-41-migrations.test.ts tests/db/schema/tp-04-trigger-functions.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.1
- **Hecho cuando:** RED: `at-41-migrations.test.ts` espera cuatro migraciones y `at-41-ticket-events.test.ts` (con las pruebas «AT-41 …» y «AT-35 …», esta última sobre `at-35-events-append-only.sql`) falla porque `ticket_events` no existe. GREEN: la migración, creada con `supabase migration new ticket_events`, crea la tabla con sus columnas, FK (`ON DELETE RESTRICT` en `ticket_id`) e índice, `ticket_events_append_only` (DD-4), `ENABLE ROW LEVEL SECURITY` y `REVOKE TRUNCATE` de `anon`, `authenticated` y `service_role` (DA-4), y la función de trigger con `search_path` vacío y sin `EXECUTE` para `PUBLIC`, `anon` ni `authenticated` (DD-9); pasan CA-6 a CA-9 y CA-18 completo (se amplía la prueba de P2 a la tercera función).

### P4 · Esquema `private`, `is_admin()` y privilegios (T2-06)

- **Depende de:** P3
- **Ficheros:** `supabase/migrations/*_private_rls.sql`, `tests/db/schema/tp-04-privileges.test.ts`, `tests/db/schema/tp-04-default-privileges.sql`, `tests/db/schema/at-32-direct-writes.test.ts`, `tests/db/schema/at-32-direct-writes.sql`, `tests/db/schema/at-41-migrations.test.ts`
- **Pruebas:** TP-04, AT-32, AT-35, AT-41
- **Comando:** `node --test --test-concurrency=1 tests/db/schema/tp-04-privileges.test.ts tests/db/schema/at-32-direct-writes.test.ts tests/db/schema/at-41-migrations.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.1
- **Hecho cuando:** RED: `tp-04-privileges.test.ts` (CA-10, CA-11, CA-13 y CA-14) falla porque no existe `private` y `anon` y `authenticated` conservan privilegios; `at-32-direct-writes.test.ts` (con una prueba «AT-32 …» y otra «AT-35 …» para el `UPDATE` y el `DELETE` de un evento como `authenticated`, sobre `at-32-direct-writes.sql`) falla porque el `SELECT` de `anon` no se deniega y el `UPDATE` y el `DELETE` de `authenticated` afectan a 0 filas sin error (el `INSERT` ya da `42501` por RLS: el `.sql` comprueba que el mensaje sea «permission denied for table», no «row-level security»); `at-41-migrations.test.ts` espera cinco migraciones. GREEN: la migración, creada con `supabase migration new private_rls`, crea el esquema `private` y `private.is_admin()` con su `REVOKE` explícito y `GRANT EXECUTE` a `authenticated` (CA-10), revoca todos los privilegios de tabla y secuencia de `anon` y `authenticated`, concede `SELECT` de las cuatro tablas a `authenticated` y cambia los `default privileges` (DD-7, DA-3), y pasan CA-10, CA-11, CA-13, CA-14 (con una función creada en `public` y otra en `private`, en `tp-04-default-privileges.sql`), CA-16 y CA-17. Las pruebas de `tickets`, `ticket_events` y `profiles_categories` que usan `service_role` se ejecutan en el `Comando` de P5, que cubre la regresión.

### P5 · Políticas de lectura (T2-06)

- **Depende de:** P4
- **Ficheros:** `supabase/migrations/*_private_rls.sql`, `tests/db/schema/tp-04-rls-policies.test.ts`, `tests/db/schema/at-31-read-isolation.test.ts`, `tests/db/schema/at-31-read-isolation.sql`, `tests/db/schema/at-41-profiles-categories.test.ts`
- **Pruebas:** TP-04, AT-31
- **Comando:** `node --test --test-concurrency=1 tests/db/schema/tp-04-rls-policies.test.ts tests/db/schema/at-31-read-isolation.test.ts tests/db/schema/at-41-profiles-categories.test.ts tests/db/schema/at-41-tickets.test.ts tests/db/schema/at-41-ticket-events.test.ts tests/db/schema/tp-04-trigger-functions.test.ts tests/db/schema/at-41-migrations.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.1
- **Hecho cuando:** RED: `tp-04-rls-policies.test.ts` (CA-12) falla porque no hay ninguna política y `at-31-read-isolation.test.ts` (CA-15) falla porque un responsable no ve ni sus propios tickets (con RLS activado y sin políticas, `authenticated` recibe 0 filas). GREEN: la misma migración `private_rls` crea las cuatro políticas `SELECT` con `(select auth.uid())` (DD-5), y pasan CA-12 y CA-15. La prueba «TP-04 … ninguna política» de `at-41-profiles-categories.test.ts` ya no está, porque dejaría de cumplirse con esas políticas y la sustituye CA-12; el resto de ese fichero y las pruebas de `tickets` y `ticket_events` siguen en verde.

### P6 · Typecheck de la ayuda compartida de las pruebas de esquema (T2-04)

- **Depende de:** P5
- **Ficheros:** `tsconfig.json`
- **Pruebas:** —
- **Comando:** `npm run typecheck`
- **TDD:** no aplica: el fallo (TS5097 al importar `./stack.ts` desde las pruebas) lo detectó el gate `typecheck` de `verify`, que es la comprobación de esta tarea; no hay comportamiento nuevo que probar.
- **DoD:** §2
- **Hecho cuando:** `npm run typecheck` sale con 0 con `allowImportingTsExtensions` activado (válido con `noEmit`), que es lo que permite que las pruebas `node --test` importen `./stack.ts` con su extensión, como exige Node. Es un ajuste de una línea en una configuración compartida: se justifica en `07-verification.md` §6 y se anota para T2-08 y T2-10.

## 3. Orden y paralelismo

P1 → P2 → P3 → P4 → P5 → P6, en serie: `ticket_events` referencia a `tickets` y las políticas de T2-06 necesitan las dos tablas. Ninguna se puede paralelizar ni conviene, porque comparten el esquema y el orden de las migraciones (IMPLEMENTATION_PLAN §6.4). Los otros dos carriles activos (L2: T4-02; L3: T1-10) no crean migraciones ni tocan `tests/db/schema/`.

## 4. Riesgos del plan

| Riesgo | Qué se hará |
| --- | --- |
| `supabase db query` no permite `SET LOCAL ROLE` o el rol de la conexión no puede asumir `anon`, `authenticated` o `service_role`. | Se comprueba en el primer RED de P1 (CA-5 con `service_role`). Si no funciona, `reopen T2-04 --to planning` y se propone la conexión directa por `psql` del contenedor, con `supabase status` para el puerto. |
| `auth.uid()` no lee `request.jwt.claims` fijado con `set_config(…, true)` dentro del bloque `DO`. | Se prueba con una sola política en el primer ciclo de P5 y, si hace falta, se fija también `request.jwt.claim.sub`. |
| `RESET ROLE` o `SET LOCAL ROLE` dentro de `DO` falla o el rol no vuelve tras un `EXCEPTION`. | Cada caso fija su rol al inicio y lo restablece al final (estrategia); si aun así hay filtraciones entre casos, cada caso va en su propio script. |
| El orden de los prefijos de fecha de tres migraciones creadas en pocos segundos falla o dos tienen el mismo prefijo. | Pausa entre `supabase migration new`; CA-17 comprueba el orden. |
| Una política que llama a `private.is_admin()` falla en la consulta si `authenticated` no tiene `USAGE` sobre `private` o `EXECUTE` sobre la función. | CA-10 y CA-15 lo cubren: la prueba lee como `authenticated`. |
| Postgres 17 añade el privilegio `MAINTAIN`, que Supabase concede por defecto: una comprobación de «siete privilegios» daría verde con él abierto. | CA-13 y CA-14 comprueban los ocho privilegios. |
| El `EXECUTE` de `PUBLIC` sobre funciones nuevas es un valor global que un `ALTER DEFAULT PRIVILEGES IN SCHEMA` no quita. | DD-7 usa la forma global `FOR ROLE postgres` antes de crear `is_admin()`, y CA-14 comprueba también `PUBLIC`. Está sujeto a DA-3: si Dani lo rechaza, `reopen`. |
| `ALTER DEFAULT PRIVILEGES` no afecta a las tablas que crean las pruebas, porque se ejecutan con otro rol que el de las migraciones. | CA-14 crea la tabla con el mismo rol que ejecuta las migraciones (`postgres`); si difiere, se anota y se ajusta el alcance de la sentencia. |
| La revocación de `EXECUTE` por defecto rompe una extensión o una función de Supabase en `public`. | `supabase db reset` y todas las pruebas de T2-01 en verde tras P4; la revocación solo afecta a objetos nuevos del rol que migra. |
| Al integrar `main` antes de fusionar, otro carril ha añadido una migración con fecha anterior. | Merge y `supabase db reset` antes de fusionar; en el momento de redactar este plan no hay otra migración prevista en los otros carriles. |
| Las pruebas tardan: cada fichero hace `supabase db reset`. | Aceptado; se ejecutan en serie (`--test-concurrency=1`). Si alguna tarea resulta demasiado larga, se parte con `task start` sin reabrir (HARNESS_SPEC §11). |
| Docker Desktop no está arrancado o la pila local la está usando otro carril. | `block T2-04 --reason …` y avisar a Dani; no parar una pila que no arrancó esta sesión. |

## 5. Definition of Done aplicable

- §2 (lista común) en las cinco tareas. §2.1 «no incluye trabajo de otra tarea»: excepción de DM-10 para el cambio agrupado `T2-04`.
- §3.1 (migraciones) en las cinco: migración nueva con `supabase migration new` y `supabase db reset` desde cero. «El seed funciona desde cero» se comprueba en T2-07. Los puntos de funciones (`SECURITY DEFINER`, `search_path`, `EXECUTE` mínimo) aplican a `private.is_admin()` en P4; los de bloqueo de fila, eventos y errores no, porque no hay funciones de comandos.
- §4.1 no se usa: el cambio tiene pruebas propias (DA-1). Si DA-1 se resolviera con la alternativa, las pruebas de comportamiento se retirarían y quedarían solo las de catálogo y `db reset`.
- Revisión de seguridad obligatoria (`security_review: required`), con la lista `checklist.md` de la skill `supabase-security`, y hallazgos de T2-01 (S1) cerrados.

## 6. Revisión previa

Subagente `spec-reviewer`, primera pasada: «cambios necesarios», con 3 bloqueantes y 9 observaciones. Resolución:

- **R1** (el `EXECUTE` de `PUBLIC` no se quita con un `ALTER DEFAULT PRIVILEGES IN SCHEMA`): DD-7 y DA-3 usan la forma global `FOR ROLE postgres` antes de crear `private.is_admin()`, con su `REVOKE` explícito; la pregunta sobre el alcance global queda en DA-3 para Dani.
- **R2** (Postgres 17 tiene ocho privilegios de tabla, con `MAINTAIN`): CA-13 y CA-14 los comprueban todos.
- **R3** (el segundo ciclo de P3 no era un RED): la tarea de T2-06 se parte en P4 (esquema, `is_admin()` y privilegios) y P5 (políticas); cada una tiene su RED con un fallo real y su GREEN con código.
- **O1** (P1 y P3 demasiado grandes): P1 se parte en P1 (tabla) y P2 (triggers); P4 y P5 lo resuelven para T2-06.
- **O2** (los `.sql` sin prueba titulada con su id): cada `.sql` lo ejecuta una prueba nombrada en la tarea, con su título («AT-13 …» en `at-41-tickets.test.ts`, «AT-35 …» en `at-41-ticket-events.test.ts` y en `at-32-direct-writes.test.ts`); los `Comando` las incluyen.
- **O3** (SQLSTATE y casos de CA-5): `23000` en las filas 1 y 3, caso de «mismo valor», `IS DISTINCT FROM` y nulo a valor en `external_id` y `created_by`.
- **O4 a O8**: `updated_at` insertado con valor antiguo (CA-5 fila 6); `NO ACTION` explícito en DD-3; «solo ese índice y el de la PK» en CA-6; CA-11 explicado como lectura de configuración; criterios que sobreviven a la alternativa de DA-1.
- Pregunta del revisor sobre `service_role` y `DELETE` en `tickets`: nueva DA-6, con propuesta.
- **Segunda pasada**: un bloqueante nuevo (funciones de trigger con los privilegios por defecto de Supabase, creadas antes de los `default privileges` de T2-06): DD-9, CA-18 y DA-7 en la especificación, y la prueba `tp-04-trigger-functions.test.ts` en P2 y P3. Observaciones: referencias de tarea corregidas, mensaje de `42501` comprobado en CA-16, `tp-04-default-privileges.sql` listado, CA-14 ampliado a `private`, regresión de P4 cubierta por el `Comando` de P5.
- **Tercera pasada**: «listo para aprobación», sin bloqueantes. Observaciones aplicadas: razón del RED de P2, regresión de CA-18 y de las migraciones en el `Comando` de P5 y nota de DA-7 en §6 de la especificación.
