# Plan · CHG-015 · Permisos mínimos de service_role sobre las tablas

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza `state.md`. El progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

La migración es corta y el riesgo está en la prueba, así que se escribe primero la prueba (RED) y después la migración (GREEN), en una sola tarea de base de datos. La prueba usa una transacción que se deshace, como `tp-04-is-admin.sql`: quita los privilegios de `service_role` sobre las tablas (el estado de producción), aplica el SQL de la migración leído del fichero, comprueba los privilegios con `has_table_privilege` y actúa como `service_role` para un `upsert` de `profiles` y `categories` y un `select` de `tickets`. No toca los privilegios reales de la base compartida, así que no estorba a otros carriles. La segunda tarea comprueba que nada existente se rompe (AT-35, AT-41, seed y las pruebas de importación), sin código nuevo. El `verify` ejecuta además las pruebas de base de datos relacionadas.

## 2. Tareas

### P1 · Migración de privilegios de service_role y su prueba

- **Depende de:** —
- **Ficheros:** `supabase/migrations/*_service_role_table_privileges.sql`, `tests/db/schema/tp-04-service-role-grants.test.ts`
- **Pruebas:** TP-04
- **Comando:** `npm run test:db -- tests/db/schema/tp-04-service-role-grants.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.1
- **Hecho cuando:** la prueba, adicional bajo el id TP-04, compone un único bloque `DO` en TypeScript con los escenarios A y B de la especificación, lo escribe en un fichero temporal y lo ejecuta con `supabase db query -f` (no usa `runSqlFile`, que vacía las tablas del seed). Localiza la migración con un glob y falla con un mensaje claro si falta; para el RED se crea antes el fichero con `supabase migration new` vacío. Parte la migración en sentencias y ejecuta cada una con `execute` entre dollar-quotes; el `upsert` se prueba con `set local role service_role` y `reset role` como `tp-04-is-admin.sql`; termina con una excepción controlada que deshace todo. RED: «TP-04 service_role recibe SELECT en tickets y SELECT, INSERT y UPDATE en profiles y categories (escenario A)», «TP-04 service_role no tiene TRUNCATE y no escribe en tickets ni ticket_events», «TP-04 la migración no cambia lo de anon, authenticated ni el ACL de ticket_events» y «TP-04 service_role hace upsert de profiles y categories y lee tickets». GREEN con `revoke truncate` sobre `tickets`, `profiles` y `categories` y `grant` mínimos, sin `grant all`. El CA-6 se revisa en `08-completion.md`.

### P2 · Regresión de la base de datos

- **Depende de:** P1
- **Ficheros:** `tests/db/schema/tp-04-service-role-grants.test.ts` (solo se ejecuta; la tarea no modifica ficheros)
- **Pruebas:** AT-35, AT-41
- **Comando:** `npm run test:db`
- **TDD:** no aplica: no añade comportamiento ni código; comprueba que lo existente sigue en verde con la migración aplicada tras `supabase db reset` y el seed.
- **DoD:** §2, §3.1
- **Hecho cuando:** `supabase db reset` aplica la migración nueva sin error y `npm run test:db` completo pasa, con el candado de la base y la transacción de la prueba de P1 lo más corta posible.

## 3. Orden y paralelismo

P1 y después P2, en serie: comparten la migración y la base local. Las dos necesitan el candado de la base.

## 4. Riesgos del plan

- Una prueba existente usa un privilegio que se revoca (`TRUNCATE` de la clave secreta): se detecta en P2 y en el `verify`; en tal caso se corrige la prueba para que vacíe con superusuario, sin relajar aserciones.
- La migración falla en producción por un estado distinto del esperado: solo concede y revoca, y es idempotente; si fallara, se corrige con otra migración nueva (DP-02), nunca desde el panel.
- Conflicto con CHG-014 solo en `changes/INDEX.md`: se regenera con el CLI.

## 5. Definition of Done aplicable

DEFINITION_OF_DONE §2 y §3.1 (migraciones y funciones de Postgres). Revisión de seguridad obligatoria (DA-3). Sin excepciones de §4.

## 6. Revisión previa

`spec-reviewer`: primer veredicto «cambios necesarios», cuatro bloqueantes, todos resueltos en la especificación y el plan:

- R1 (estado de partida de la prueba): definidos los escenarios A (producción: `revoke all` y `grant truncate`) y B (local: `grant all`) en la sección 3 de la especificación; CA-2 y CA-3 los usan, y se comparan `relacl` y privilegios de `anon` y `authenticated`.
- R2 (arnés): P1 describe cómo se compone el bloque `DO`, se ejecuta con `supabase db query -f` sin `runSqlFile`, localiza la migración con un glob y ejecuta cada sentencia con `execute`.
- R3 (CA-6 sin prueba): CA-6 cita TP-04 con nivel REV y se revisa en `08-completion.md`; no se añade un id REV nuevo.
- R4 (CA-4 y P2): P2 ejecuta `npm run test:db` completo.

Observaciones aceptadas: O1 (redacción de «exactamente» y DA-2 ampliada a `profiles` y `categories`), O2 (AT-41 solo en CA-4), O3 (RED con el fichero creado vacío y mensaje claro), O4 (P2 sin ficheros), O6 (aserciones negativas en CA-2), O7 (candado y transacción corta), O8 (salida de Q10 y Q11 copiada a `01-discovery.md`). O5 (ampliar la fila de TP-04 en TEST_PLAN) se descarta: la prueba nueva es adicional bajo el mismo id y no cambia lo que TP-04 audita. Pregunta del revisor sobre retirar más privilegios de `profiles` y `categories`: queda como DA-2 con propuesta de no hacerlo. No se repitió la revisión tras las correcciones.
