# Plan · CHG-015 · Permisos mínimos de service_role sobre las tablas

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza `state.md`. El progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

La migración es corta y el riesgo está en la prueba, así que se escribe primero la prueba (RED) y después la migración (GREEN), en una sola tarea de base de datos. La prueba usa una transacción que se deshace, como `tp-04-is-admin.sql`: quita los privilegios de `service_role` sobre las tablas (el estado de producción), aplica el SQL de la migración leído del fichero, comprueba los privilegios con `has_table_privilege` y actúa como `service_role` para un `upsert` de `profiles` y `categories` y un `select` de `tickets`. No toca los privilegios reales de la base compartida, así que no estorba a otros carriles. La segunda tarea comprueba que nada existente se rompe (AT-35, AT-41, seed y las pruebas de importación), sin código nuevo.

## 2. Tareas

### P1 · Migración de privilegios de service_role y su prueba

- **Depende de:** —
- **Ficheros:** `supabase/migrations/*_service_role_table_privileges.sql`, `tests/db/schema/tp-04-service-role-grants.test.ts`
- **Pruebas:** TP-04, AT-41
- **Comando:** `npm run test:db -- tests/db/schema/tp-04-service-role-grants.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.1
- **Hecho cuando:** RED (sin la migración): «TP-04 service_role recibe SELECT en tickets y SELECT, INSERT y UPDATE en profiles y categories», «TP-04 service_role no tiene TRUNCATE en ninguna tabla», «TP-04 la migración no cambia lo de anon, authenticated ni ticket_events» y «TP-04 service_role hace upsert de profiles y categories y lee tickets». GREEN con la migración (`revoke truncate` y `grant` mínimos, sin `grant all`) creada con `supabase migration new`.

### P2 · Regresión de la base de datos

- **Depende de:** P1
- **Ficheros:** `supabase/migrations/*_service_role_table_privileges.sql`
- **Pruebas:** AT-35, AT-41, TP-04
- **Comando:** `npm run test:db -- tests/db/security/at-35-events-append-only.test.ts tests/db/schema/at-41-ticket-events.test.ts tests/db/seed.test.ts`
- **TDD:** no aplica: no añade comportamiento ni código; comprueba que lo existente sigue en verde con la migración aplicada tras `supabase db reset`.
- **DoD:** §2, §3.1
- **Hecho cuando:** `supabase db reset` aplica la migración nueva sin error y las tres suites pasan; el `verify` ejecutará además todas las pruebas de base de datos relacionadas.

## 3. Orden y paralelismo

P1 y después P2, en serie: comparten la migración y la base local. Las dos necesitan el candado de la base.

## 4. Riesgos del plan

- Una prueba existente usa un privilegio que se revoca (`TRUNCATE` de la clave secreta): se detecta en P2 y en el `verify`; en tal caso se corrige la prueba para que vacíe con superusuario, sin relajar aserciones.
- La migración falla en producción por un estado distinto del esperado: solo concede y revoca, y es idempotente; si fallara, se corrige con otra migración nueva (DP-02), nunca desde el panel.
- Conflicto con CHG-014 solo en `changes/INDEX.md`: se regenera con el CLI.

## 5. Definition of Done aplicable

DEFINITION_OF_DONE §2 y §3.1 (migraciones y funciones de Postgres). Revisión de seguridad obligatoria (DA-3). Sin excepciones de §4.

## 6. Revisión previa

Pendiente: `spec-reviewer`.
