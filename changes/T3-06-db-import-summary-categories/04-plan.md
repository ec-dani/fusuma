# Plan · T3-06 · Importación de sistema, resumen y correspondencia de categorías

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza las tareas nuevas.

## 1. Estrategia

Orden del carril: función de importación (T3-06, P1 a P3), vista (T3-08, P4) y prueba de categorías (T4-11, P5). Todo son pruebas del proyecto `db` de Vitest con la base local recreada (`supabase db reset` y seed por `globalSetup`) y los clientes de T2-08. Cada tarea con migración crea su propio fichero con `supabase migration new` (DP-02) y nunca edita uno fusionado. La primera tarea de cada migración parte de una prueba que falla porque la función o la vista no existen. Cada commit y el PR citan el cambio `T3-06` y nombran la tarea del backlog en el cuerpo; al cerrar, las fichas de T3-08 y T4-11 quedan «hecha en el cambio T3-06».

## 2. Tareas

### P1 · [T3-06] Función `import_email_tickets`: privilegios, camino feliz y lote vacío

- **Depende de:** ninguna
- **Ficheros:** `supabase/migrations/*_import_email_tickets.sql`, `tests/db/functions/import-email-tickets.test.ts`, `tests/db/functions/import-helpers.ts`
- **Pruebas:** TP-04, AT-02, AT-32
- **Comando:** `npm run test:db -- tests/db/functions/import-email-tickets.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.1
- **Hecho cuando:** CA-1, CA-2, CA-7 y CA-8 en verde. RED: la función no existe.

### P2 · [T3-06] Idempotencia y duplicados dentro del lote

- **Depende de:** P1
- **Ficheros:** `supabase/migrations/*_import_email_tickets.sql`, `tests/db/functions/import-idempotent.test.ts`
- **Pruebas:** AT-02
- **Comando:** `npm run test:db -- tests/db/functions/import-idempotent.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.1
- **Hecho cuando:** CA-3 y CA-5 en verde. RED: la segunda importación duplica eventos o no devuelve el `ticket_id` existente (si P1 ya los cubre, se anota qué comportamiento y se cierra la tarea sin código nuevo).

### P3 · [T3-06] Concurrencia y entrada inválida

- **Depende de:** P2
- **Ficheros:** `supabase/migrations/*_import_email_tickets.sql`, `tests/db/functions/import-concurrent.test.ts`, `tests/db/functions/import-invalid.test.ts`
- **Pruebas:** AT-03, AT-02
- **Comando:** `npm run test:db -- tests/db/functions/import-concurrent.test.ts tests/db/functions/import-invalid.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.1
- **Hecho cuando:** CA-4 y CA-6 en verde. RED: la función acepta un `jsonb` que no es un array o no valida la forma del elemento (si la concurrencia ya pasa con P1, se anota y esa parte se cierra sin código).

### P4 · [T3-08] Vista `ticket_summary`

- **Depende de:** ninguna
- **Ficheros:** `supabase/migrations/*_ticket_summary.sql`, `tests/db/views/ticket-summary.test.ts`
- **Pruebas:** TP-04, AT-25, AT-31
- **Comando:** `npm run test:db -- tests/db/views/ticket-summary.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.1
- **Hecho cuando:** CA-9, CA-10 y CA-11 en verde. RED: la vista no existe.

### P5 · [T4-11] Correspondencia de categorías (AT-42)

- **Depende de:** ninguna
- **Ficheros:** `tests/db/schema/at-42-categories-enum.test.ts`
- **Pruebas:** AT-42
- **Comando:** `npm run test:db -- tests/db/schema/at-42-categories-enum.test.ts`
- **TDD:** no aplica: la tarea es la propia prueba de caracterización de dos fuentes ya existentes y no hay código de producción que escribir; su valor se demuestra con una mutación manual (un código distinto) cuyo fallo se anota en `07-verification.md`
- **DoD:** §2
- **Hecho cuando:** CA-12 en verde y la mutación registrada.

## 3. Orden y paralelismo

P1 → P2 → P3 → P4 → P5, en serie: dentro de un cambio va una tarea en curso a la vez. P4 y P5 no dependen de P1 a P3 y podrían ir antes si la función se bloqueara; P2 y P3 tocan la misma migración que P1 (un solo fichero para la función, escrito en pasos; se crea con `supabase migration new` en P1 y las siguientes tareas lo amplían mientras esté sin fusionar).

## 4. Riesgos del plan

| Riesgo | Qué se hará |
| --- | --- |
| Las pruebas de concurrencia son inestables. | Dos llamadas con `Promise.all` sobre la misma base y el mismo lote; el resultado es determinista (50 tickets) porque lo fija el índice único; sin esperas por tiempo. |
| Las pruebas de L1 en `tests/db/` limpian o llenan la misma base. | `fileParallelism: false` del proyecto `db` y `truncate` de `tickets` y `ticket_events` al empezar cada prueba. |
| Dos ramas de L1 crean migraciones con marcas de tiempo cercanas. | Nombres distintos; el orden lo fija la fecha. Si choca con una función de L1, se reordena en el rebase. |
| El pool completo hace lenta cada prueba. | 50 filas por una sola llamada; las pruebas de reglas usan lotes de 2 a 3 correos. |

## 5. Definition of Done aplicable

- §2 completa. §2.5: README sin cambios.
- §3.1 (migraciones y funciones): migración nueva con `supabase migration new`, `db reset` y seed desde cero, `SECURITY DEFINER`, `search_path` vacío, `EXECUTE` solo para `service_role`, un evento por cambio en la misma transacción, TP-04 en verde. Las condiciones sobre `auth.uid()`, `FOR UPDATE` y `ticket_not_found` son de las funciones de usuario y no aplican a una operación de sistema que no lee tickets existentes.
- Revisión de seguridad obligatoria: toca `supabase/**`.

## 6. Revisión previa

<!-- Pendiente del subagente spec-reviewer. -->
