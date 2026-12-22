# Plan · T3-06 · Importación de sistema, resumen y correspondencia de categorías

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza las tareas nuevas.

## 1. Estrategia

Orden del carril: función de importación (T3-06, P1 a P4), vista (T3-08, P5) y prueba de categorías (T4-11, P6). Todo son pruebas del proyecto `db` de Vitest con la base local recreada (`supabase db reset` y seed por `globalSetup`) y los clientes de T2-08. Cada tarea con migración crea su propio fichero con `supabase migration new` (DP-02) y nunca edita uno fusionado. La primera tarea de cada migración parte de una prueba que falla porque la función o la vista no existen. Cada commit y el PR citan el cambio `T3-06` y nombran la tarea del backlog en el cuerpo; al cerrar, las fichas de T3-08 y T4-11 quedan «hecha en el cambio T3-06».

## 2. Tareas

### P1 · [T3-06] Función `import_email_tickets`: privilegios, inserción y lote vacío

- **Depende de:** ninguna
- **Ficheros:** `supabase/migrations/*_import_email_tickets.sql`, `tests/db/functions/import-email-tickets.test.ts`, `tests/db/functions/import-helpers.ts`, `tests/db/schema/at-41-migrations.test.ts`, `tests/db/schema/tp-04-trigger-functions.test.ts`
- **Pruebas:** TP-04, AT-02, AT-32
- **Comando:** `npm run test:db -- tests/db/functions/import-email-tickets.test.ts tests/db/schema/tp-04-trigger-functions.test.ts tests/db/schema/at-41-migrations.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.1
- **Hecho cuando:** CA-1, CA-2, CA-7, CA-8 y CA-13 en verde. RED: la función no existe. La primera versión es un `INSERT` simple (sin `ON CONFLICT`) que crea ticket y evento y devuelve `created = true` para todo; el ayudante `import-helpers.ts` trunca `tickets` y `ticket_events` con `query` como superusuario.

### P2 · [T3-06] Idempotencia y duplicados dentro del lote

- **Depende de:** P1
- **Ficheros:** `supabase/migrations/*_import_email_tickets.sql`, `tests/db/functions/import-idempotent.test.ts`
- **Pruebas:** AT-02
- **Comando:** `npm run test:db -- tests/db/functions/import-idempotent.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.1
- **Hecho cuando:** CA-3 y CA-5 en verde. RED: con la versión de P1, importar dos veces el pool falla por la clave única. Se implementa `ON CONFLICT DO NOTHING`, las dos sentencias de DD-1 y la regla de la primera aparición.

### P3 · [T3-06] Entrada inválida y lote atómico

- **Depende de:** P2
- **Ficheros:** `supabase/migrations/*_import_email_tickets.sql`, `tests/db/functions/import-invalid.test.ts`
- **Pruebas:** AT-02
- **Comando:** `npm run test:db -- tests/db/functions/import-invalid.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.1
- **Hecho cuando:** CA-6 en verde, con un caso por cada entrada inválida. RED: la función acepta un `jsonb` que no es un array de objetos con las seis claves, o falla con un error distinto de `invalid_input`.

### P4 · [T3-06] Concurrencia de dos importaciones

- **Depende de:** P3
- **Ficheros:** `tests/db/functions/import-concurrent.test.ts`
- **Pruebas:** AT-03
- **Comando:** `npm run test:db -- tests/db/functions/import-concurrent.test.ts`
- **TDD:** no aplica: prueba de caracterización de la garantía que dan el índice único y el diseño de P2 y P3, sin código de producción nuevo (DA-7)
- **DoD:** §2, §3.1
- **Hecho cuando:** CA-4 en verde, repetida diez veces seguidas sin fallo.

### P5 · [T3-08] Vista `ticket_summary`

- **Depende de:** ninguna
- **Ficheros:** `supabase/migrations/*_ticket_summary.sql`, `tests/db/views/ticket-summary.test.ts`, `tests/db/schema/at-41-migrations.test.ts`
- **Pruebas:** TP-04, AT-25, AT-31
- **Comando:** `npm run test:db -- tests/db/views/ticket-summary.test.ts tests/db/schema/at-41-migrations.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.1
- **Hecho cuando:** CA-9, CA-10 y CA-11 en verde. RED: la vista no existe.

### P6 · [T4-11] Correspondencia de categorías (AT-42)

- **Depende de:** ninguna
- **Ficheros:** `tests/db/schema/at-42-categories-enum.test.ts`
- **Pruebas:** AT-42
- **Comando:** `npm run test:db -- tests/db/schema/at-42-categories-enum.test.ts`
- **TDD:** no aplica: la tarea es la propia prueba de caracterización de dos fuentes ya existentes y no hay código de producción que escribir; su valor se demuestra con una mutación manual (un código distinto) cuyo fallo se anota en `07-verification.md` (DA-7)
- **DoD:** §2
- **Hecho cuando:** CA-12 en verde y la mutación registrada.

### P7 · [T3-06] Ajustes de la revisión de código (I1, I2, I3, M3)

- **Depende de:** P6
- **Ficheros:** `supabase/migrations/*_import_email_tickets.sql`, `tests/db/functions/import-email-tickets.test.ts`, `tests/db/functions/import-invalid.test.ts`, `tests/db/views/ticket-summary.test.ts`
- **Pruebas:** CA-6, CA-8, CA-9
- **Comando:** `npm run test:db -- tests/db/functions/import-email-tickets.test.ts tests/db/functions/import-invalid.test.ts tests/db/views/ticket-summary.test.ts`
- **TDD:** no aplica: endurece aserciones débiles (I2, I3), añade un caso límite que ya pasa (M3) y acota el `exception when others` de la conversión de fecha a las tres condiciones de formato (I1) sin cambiar el comportamiento observable, que ya cubren las pruebas de P3
- **DoD:** §2
- **Hecho cuando:** las tres pruebas en verde y el hallazgo I1 resuelto.

### P8 · [T3-06] Tiempo de la prueba de concurrencia

- **Depende de:** P7
- **Ficheros:** `tests/db/functions/import-concurrent.test.ts`
- **Pruebas:** CA-4
- **Comando:** `npm run test:db -- tests/db/functions/import-concurrent.test.ts`
- **TDD:** no aplica: solo sube el tiempo máximo de una prueba que ya pasa; en `verify` tardó 71 s frente al límite de 60 s porque cada una de las diez rondas vacía las tablas con el CLI de Supabase
- **DoD:** §2
- **Hecho cuando:** CA-4 en verde dentro del límite nuevo.

## 3. Orden y paralelismo

P1 → P2 → P3 → P4 → P5 → P6 → P7 → P8, en serie: dentro de un cambio va una tarea en curso a la vez. P5 y P6 no dependen de P1 a P4 y podrían ir antes si la función se bloqueara; P2 y P3 amplían la misma migración que crea P1 (un solo fichero para la función, escrito en pasos mientras esté sin fusionar; DP-02 prohíbe editarla ya fusionada).

## 4. Riesgos del plan

| Riesgo | Qué se hará |
| --- | --- |
| Las pruebas de concurrencia son inestables. | Dos llamadas con `Promise.all` sobre la misma base y el mismo lote; el resultado es determinista (50 tickets) porque lo fija el índice único; sin esperas por tiempo. |
| Las pruebas de L1 en `tests/db/` limpian o llenan la misma base, y todos los worktrees comparten un único stack local de Supabase: dos `test:db` a la vez se pisan. | `fileParallelism: false` dentro de una ejecución; el `truncate` de `tickets` y `ticket_events` (como superusuario, con `query`) al empezar cada prueba; no se lanzan dos `test:db` a la vez desde este carril. |
| Dos ramas de L1 crean migraciones con marcas de tiempo cercanas. | Nombres distintos; el orden lo fija la fecha. Si choca con una función de L1, se reordena en el rebase. |
| El pool completo hace lenta cada prueba. | 50 filas por una sola llamada; las pruebas de reglas usan lotes de 2 a 3 correos. |

## 5. Definition of Done aplicable

- §2 completa. §2.5: README sin cambios.
- §3.1 (migraciones y funciones): migración nueva con `supabase migration new`, `db reset` y seed desde cero, `SECURITY DEFINER`, `search_path` vacío, `EXECUTE` solo para `service_role`, un evento por cambio en la misma transacción, TP-04 en verde. Las condiciones sobre `auth.uid()`, el bloqueo `FOR UPDATE` (el `ON CONFLICT` serializa por el índice único), el error uniforme `ticket_not_found` y el actor son de las funciones de usuario y no aplican a una operación de sistema que no lee tickets existentes ni tiene actor.
- Revisión de seguridad obligatoria: toca `supabase/**`.

## 6. Revisión previa

spec-reviewer (1.ª pasada): 7 bloqueantes (prueba `tp-04-trigger-functions` y lista de `at-41-migrations` que rompen al añadir una función y migraciones; diseño de una sola sentencia que da `ticket_id` nulo; regla de duplicados en el lote; RED no real de P2 y P3; error `invalid_input` sin SQLSTATE; vista fuera de TP-04) y 9 observaciones, todos aplicados en spec y plan; DA-7 y DA-8 quedan para Dani.
