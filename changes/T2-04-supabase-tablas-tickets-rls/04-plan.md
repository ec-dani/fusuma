# Plan · T2-04 · Tablas tickets y ticket_events, esquema private y RLS

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza `state.md`. El progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Tres tareas, una por tarea del backlog del grupo (DM-10), en el orden de la cadena: `tickets` (T2-04), `ticket_events` (T2-05) y esquema `private`, políticas y privilegios (T2-06). Cada una crea su migración con `supabase migration new` (DP-02), con una pausa de más de un segundo entre ellas para que el prefijo de fecha las ordene.

Las tres con TDD (DA-1, DD-1), con el método de T2-01: se escribe primero la prueba en `tests/db/schema/`, titulada con su id y ejecutada con `node --test`; falla por la razón esperada (RED: la tabla, el trigger, la política o el privilegio no existen) y la migración mínima la pone en verde (GREEN). El harness no reconoce `node:test` y decide por el código de salida (HARNESS_SPEC §6.1): la razón de cada RED se lee en su salida y queda en la nota del paso. Cada prueba parte de una base recreada con `supabase db reset`. El refactor se limita a nombres y comentarios del SQL y de las pruebas.

**Ayuda común.** P1 crea `tests/db/schema/stack.ts` (arrancar la pila si hace falta, `db reset`, ejecutar una sentencia y leer JSON) y lo usan todas las pruebas nuevas, para no copiar por cuarta vez las funciones de ayuda. Los tres ficheros de T2-01 no se tocan, salvo las dos pruebas que este cambio sustituye (DD-8).

**Cómo se simula cada rol.** Los casos de comportamiento van en un único bloque `DO` por fichero SQL, dentro de una transacción que se deshace. Cada caso va en su propio `BEGIN … EXCEPTION`, con `SET LOCAL ROLE` y `request.jwt.claims` al inicio, porque el rol vuelve a su valor anterior cuando una excepción deshace el subbloque; al final de cada caso, `RESET ROLE`.

**Dos pruebas de T2-01 que se sustituyen (DD-8).**

- La de «exactamente dos migraciones» (CA-10 de T2-01) pasa en P1 a `at-41-migrations.test.ts`, que lista las migraciones esperadas en orden. Cada tarea añade la suya a la lista antes de crearla, y esa es su RED.
- «TP-04 … ninguna política» se sustituye en P3 por CA-12.

Niveles: solo DB (Supabase local con Docker). Sin pruebas U ni E2E: no hay código de aplicación. El README no cambia.

## 2. Tareas

### P1 · Migración de `tickets` (T2-04)

- **Depende de:** —
- **Ficheros:** `supabase/migrations/*_tickets.sql`, `tests/db/schema/stack.ts`, `tests/db/schema/at-41-tickets.test.ts`, `tests/db/schema/at-41-tickets.sql`, `tests/db/schema/at-13-tickets-immutable.sql`, `tests/db/schema/at-41-migrations.test.ts`, `tests/db/schema/at-41-profiles-categories.test.ts`
- **Pruebas:** AT-41, AT-13
- **Comando:** `node --test --test-concurrency=1 tests/db/schema/at-41-tickets.test.ts tests/db/schema/at-41-migrations.test.ts tests/db/schema/at-41-profiles-categories.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.1
- **Hecho cuando:** RED: `at-41-migrations.test.ts` espera tres migraciones y `at-41-tickets.test.ts` falla porque `tickets` no existe (columnas, restricciones, índices, las sentencias de CA-4 y las de CA-5). GREEN: la migración, creada con `supabase migration new tickets`, crea la tabla con las 27 columnas, los 15 `CHECK` con nombre (DD-3), la restricción única, las cinco FK, los dos índices, `tickets_guard_immutable` (DD-4), el trigger de `updated_at` (DD-6) y `ENABLE ROW LEVEL SECURITY`, y pasan CA-1 a CA-5. La prueba «exactamente dos migraciones» ya no está en `at-41-profiles-categories.test.ts` y la sustituye CA-17, con tres migraciones en orden; el resto de ese fichero sigue en verde.

### P2 · Migración de `ticket_events` (T2-05)

- **Depende de:** P1
- **Ficheros:** `supabase/migrations/*_ticket_events.sql`, `tests/db/schema/at-41-ticket-events.test.ts`, `tests/db/schema/at-41-ticket-events.sql`, `tests/db/schema/at-35-events-append-only.sql`, `tests/db/schema/at-41-migrations.test.ts`
- **Pruebas:** AT-41, AT-35
- **Comando:** `node --test --test-concurrency=1 tests/db/schema/at-41-ticket-events.test.ts tests/db/schema/at-41-migrations.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.1
- **Hecho cuando:** RED: `at-41-migrations.test.ts` espera cuatro migraciones y `at-41-ticket-events.test.ts` falla porque `ticket_events` no existe. GREEN: la migración, creada con `supabase migration new ticket_events`, crea la tabla con sus columnas, FK (`ON DELETE RESTRICT` en `ticket_id`) e índice, `ticket_events_append_only` (DD-4), `ENABLE ROW LEVEL SECURITY` y `REVOKE TRUNCATE` de `anon`, `authenticated` y `service_role` (DA-4), y pasan CA-6 a CA-9.

### P3 · Esquema `private`, políticas de lectura y privilegios (T2-06)

- **Depende de:** P2
- **Ficheros:** `supabase/migrations/*_private_rls.sql`, `tests/db/schema/tp-04-rls-policies.test.ts`, `tests/db/schema/at-31-read-isolation.test.ts`, `tests/db/schema/at-31-read-isolation.sql`, `tests/db/schema/at-32-direct-writes.sql`, `tests/db/schema/at-41-migrations.test.ts`, `tests/db/schema/at-41-profiles-categories.test.ts`
- **Pruebas:** TP-04, AT-31, AT-32, AT-35, AT-41
- **Comando:** `node --test --test-concurrency=1 tests/db/schema/tp-04-rls-policies.test.ts tests/db/schema/at-31-read-isolation.test.ts tests/db/schema/at-41-migrations.test.ts tests/db/schema/at-41-profiles-categories.test.ts tests/db/schema/at-41-tickets.test.ts tests/db/schema/at-41-ticket-events.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.1
- **Hecho cuando:** primer ciclo, RED: `tp-04-rls-policies.test.ts` falla porque no existe el esquema `private`, ni las políticas, y `anon` y `authenticated` conservan privilegios (CA-10, CA-12, CA-13, CA-14); GREEN: la migración, creada con `supabase migration new private_rls`, crea `private.is_admin()` y sus privilegios, las cuatro políticas `SELECT`, revoca todos los privilegios de tabla y secuencia de `anon` y `authenticated`, concede `SELECT` a `authenticated` y cambia los `default privileges` (DD-7, DA-3), y pasan esos criterios más CA-11 (`private` no está en `[api] schemas`) y CA-17 con las cinco migraciones. La prueba «TP-04 … ninguna política» de `at-41-profiles-categories.test.ts` ya no está y la sustituye CA-12. Segundo ciclo, RED: `at-31-read-isolation.test.ts` y el script de escritura directa fallan si se quita una política o se reabre un privilegio (se comprueba retirando temporalmente la política `tickets_select_own_or_admin` dentro de la transacción de prueba); GREEN con la migración ya creada: pasan CA-15 y CA-16 (AT-31, AT-32 y la parte de `authenticated` de AT-35). Quedan anotados con `note` los hallazgos para T2-08 y T2-10 (limpieza de datos, `anon` con `42501`).

## 3. Orden y paralelismo

P1 → P2 → P3, en serie: `ticket_events` referencia a `tickets` y las políticas de T2-06 necesitan las dos tablas. Ninguna se puede paralelizar ni conviene, porque comparten el esquema y el orden de las migraciones (IMPLEMENTATION_PLAN §6.4). Los otros dos carriles activos (L2: T4-02; L3: T1-10) no crean migraciones ni tocan `tests/db/schema/`.

## 4. Riesgos del plan

| Riesgo | Qué se hará |
| --- | --- |
| `supabase db query` no permite `SET LOCAL ROLE` o el rol de la conexión no puede asumir `anon`, `authenticated` o `service_role`. | Se comprueba en el primer RED de P1 (CA-5 con `service_role`). Si no funciona, `reopen T2-04 --to planning` y se propone la conexión directa por `psql` del contenedor, con `supabase status` para el puerto. |
| `auth.uid()` no lee `request.jwt.claims` fijado con `set_config(…, true)` dentro del bloque `DO`. | Se prueba con una sola política en el primer ciclo de P3 y, si hace falta, se fija también `request.jwt.claim.sub`. |
| `RESET ROLE` o `SET LOCAL ROLE` dentro de `DO` falla o el rol no vuelve tras un `EXCEPTION`. | Cada caso fija su rol al inicio y lo restablece al final (estrategia); si aun así hay filtraciones entre casos, cada caso va en su propio script. |
| El orden de los prefijos de fecha de tres migraciones creadas en pocos segundos falla o dos tienen el mismo prefijo. | Pausa entre `supabase migration new`; CA-17 comprueba el orden. |
| Una política que llama a `private.is_admin()` falla en la consulta si `authenticated` no tiene `USAGE` sobre `private` o `EXECUTE` sobre la función. | CA-10 y CA-15 lo cubren: la prueba lee como `authenticated`. |
| `ALTER DEFAULT PRIVILEGES` no afecta a las tablas que crean las pruebas, porque se ejecutan con otro rol que el de las migraciones. | CA-14 crea la tabla con el mismo rol que ejecuta las migraciones (`postgres`); si difiere, se anota y se ajusta el alcance de la sentencia. |
| La revocación de `EXECUTE` por defecto rompe una extensión o una función de Supabase en `public`. | `supabase db reset` y todas las pruebas de T2-01 en verde tras P3; la revocación solo afecta a objetos nuevos del rol que migra. |
| Al integrar `main` antes de fusionar, otro carril ha añadido una migración con fecha anterior. | Merge y `supabase db reset` antes de fusionar; en el momento de redactar este plan no hay otra migración prevista en los otros carriles. |
| Las pruebas tardan: cada fichero hace `supabase db reset`. | Aceptado; se ejecutan en serie (`--test-concurrency=1`). Si P3 resulta demasiado larga, se parte en dos tareas con `task start` sin reabrir (HARNESS_SPEC §11). |
| Docker Desktop no está arrancado o la pila local la está usando otro carril. | `block T2-04 --reason …` y avisar a Dani; no parar una pila que no arrancó esta sesión. |

## 5. Definition of Done aplicable

- §2 (lista común) en las tres tareas. §2.1 «no incluye trabajo de otra tarea»: excepción de DM-10 para el cambio agrupado `T2-04`.
- §3.1 (migraciones) en las tres: migración nueva con `supabase migration new` y `supabase db reset` desde cero. «El seed funciona desde cero» se comprueba en T2-07. Los puntos de funciones (`SECURITY DEFINER`, `search_path`, `EXECUTE` mínimo) aplican a `private.is_admin()` en P3; los de bloqueo de fila, eventos y errores no, porque no hay funciones de comandos.
- §4.1 no se usa: el cambio tiene pruebas propias (DA-1). Si DA-1 se resolviera con la alternativa, las pruebas de comportamiento se retirarían y quedarían solo las de catálogo y `db reset`.
- Revisión de seguridad obligatoria (`security_review: required`), con la lista `checklist.md` de la skill `supabase-security`, y hallazgos de T2-01 (S1) cerrados.

## 6. Revisión previa

<!-- RELLENAR tras la revisión de spec-reviewer. -->
