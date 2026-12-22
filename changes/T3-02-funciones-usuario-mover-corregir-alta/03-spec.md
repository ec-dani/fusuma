# Especificación · T3-02 · Funciones move_ticket, mark_ticket_seen, correct_ticket_category y create_manual_ticket

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Tres tareas del backlog en un cambio agrupado por petición de dani (22/12/2026, por analogía con DP-08; el id es el de la primera, DA-5): **T3-02**, las funciones `move_ticket` y `mark_ticket_seen`; **T3-03**, `correct_ticket_category`; y **T3-05**, `create_manual_ticket`. Son los comandos de usuario de DATA_MODEL §5.1 que el MVP necesita para mover tickets, corregir categorías y dar de alta tickets a mano, con rol, bloqueo de fila y evento en la misma transacción. Ver [01-discovery.md](01-discovery.md).

## 2. Requisitos

Este cambio no define requisitos nuevos; implementa y verifica los existentes.

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RF-18, RF-29, RF-35 | Mover entre estados (todas las transiciones); el administrador mueve cualquier ticket clasificado; un evento con actor por cambio | Existente | FUNCTIONAL_REQUIREMENTS, DATA_MODEL §5.1 |
| RF-15, RF-24, RF-33, RF-34, RN-15, RN-16, INV-03 | Corregir la categoría: reasigna, conserva el estado salvo reapertura elegida, cuenta como revisión y no toca la propuesta del modelo | Existente | FUNCTIONAL_REQUIREMENTS, DOMAIN_MODEL §8 |
| RF-31, RF-36 | La corrección es una revisión; la marca «Reasignado» la quita el responsable al mover o abrir, no el administrador (DP-17) | Existente | FUNCTIONAL_REQUIREMENTS, DATA_MODEL §5.1 |
| RF-05, RF-23, A-17 | Alta manual con origen `manual_entry`, `created_by` y `received_at = now()`; campos validados | Existente | FUNCTIONAL_REQUIREMENTS |
| RF-28, RNF-08, SEC-02, SEC-03, SEC-14, SEC-15 | Visibilidad por responsable; funciones endurecidas con `EXECUTE` mínimo; error único para «no existe» y «no es tuyo»; validación en la base | Existente | SECURITY_SPEC §3.4, §5 |
| INV-07, INV-08 | Responsable vigente de la categoría; un evento por cambio en la misma transacción | Existente | DOMAIN_MODEL §6 |

## 3. Criterios de aceptación

Las pruebas DB son ficheros de `tests/db/` del proyecto `db` de Vitest (arnés C-02, clientes reales y factoría de T2-08). Cada título empieza por su id (HC-08). «Lucía» y «Marc» son los responsables del seed; «el administrador», `admin@nomadia.example`.

### T3-02 · `move_ticket` y `mark_ticket_seen`

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dadas las cuatro funciones del cambio, cuando se consulta el catálogo y se llaman con `anon`, entonces cada una es `SECURITY DEFINER` con `search_path` vacío, `authenticated` tiene `EXECUTE` y `public` y `anon` no, y `anon` recibe `42501`; llamadas con la clave secreta (sin usuario, `auth.uid()` nulo) fallan con `forbidden`; y TP-04 sigue en verde con las cuatro funciones en la lista permitida de `authenticated`. | AT-32, TP-04 | DB |
| CA-2 | Dado un ticket clasificado de Lucía en «Nuevo», cuando Lucía lo mueve a «En curso», entonces devuelve `true`, el ticket queda en «En curso» y hay un evento `status_changed` con su usuario como actor, `from_status = new` y `to_status = in_progress`. Se permite cualquier par de estados distintos, incluida la reapertura de «Resuelto» a «En curso». | AT-20 | DB |
| CA-3 | Dado el mismo ticket con la marca «Reasignado» puesta, cuando Lucía lo mueve de estado, entonces la marca desaparece; y cuando es el administrador quien mueve otro ticket de Irene a «Esperando al cliente», entonces se guarda con el administrador como actor del evento y la marca, si la tenía, se mantiene. | AT-29, AT-18 | DB |
| CA-4 | Dado un ticket clasificado, cuando se mueve a su estado actual, entonces devuelve `false`, no cambia nada (tampoco la marca «Reasignado») y no hay evento nuevo. | AT-20 | DB |
| CA-5 | Dado un ticket de Marc, cuando Lucía llama a `move_ticket` o a `mark_ticket_seen`, o cuando cualquiera las llama con un id inexistente, entonces falla con `P0001` y `ticket_not_found` (el mismo error); con `p_ticket_id` nulo, `invalid_input`; dado un ticket sin clasificar, cuando el administrador llama a `move_ticket`, entonces falla con `ticket_not_classified`; con `p_status` nulo, `invalid_input`. Ninguna llamada fallida cambia el ticket ni su historial. | AT-32 | DB |
| CA-6 | Dadas dos llamadas simultáneas a `move_ticket` sobre el mismo ticket con el mismo estado de destino, cuando terminan, entonces exactamente una devuelve `true` y la otra `false`, y hay un solo evento `status_changed`. | AT-20 | DB |
| CA-7 | Dado un ticket reasignado de Marc con la marca puesta, cuando Marc llama a `mark_ticket_seen`, entonces devuelve `true`, la marca desaparece y no se crea ningún evento; una segunda llamada devuelve `false`; y cuando la llama el administrador, entonces no falla, devuelve `false` y la marca se mantiene. | AT-18 | DB |

### T3-03 · `correct_ticket_category`

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-8 | Dado un ticket de `reservas` en «En curso» asignado a Lucía, cuando el administrador lo corrige a `facturacion`, entonces devuelve `true` y queda con categoría `facturacion`, responsable Marc (el `owner_id` vigente de `facturacion`), estado «En curso», `reviewed_by` el administrador y `reviewed_at` informado, `reassigned_unseen = true`, y conserva `model_category_code`, `model_confidence` y `classification_source`. Hay un único evento `category_corrected` con actor el administrador, categorías y responsables anterior y nuevo y sin estados. Lucía deja de ver el ticket y su historial; Marc los ve completos. | AT-15 | DB |
| CA-9 | Dado un ticket «Resuelto», cuando se corrige sin opción, entonces falla con `resolved_action_required`; con `keep_resolved` sigue en «Resuelto»; con `reopen_in_progress` pasa a «En curso»; con `reopen_new`, a «Nuevo»; cada evento guarda la opción en `details` y, si se reabre, `from_status` y `to_status`. Dado un ticket no resuelto, cuando se corrige con una opción, entonces falla con `resolved_action_not_allowed`. Las llamadas fallidas no cambian nada. | AT-16 | DB |
| CA-10 | Dado un ticket clasificado, cuando se corrige a su misma categoría (con o sin opción, esté o no Resuelto), entonces devuelve `false`, no cambia nada y no se crea ningún evento. | AT-17 | DB |
| CA-11 | Dado el ticket reasignado de CA-8, cuando Marc lo marca como visto o lo mueve de estado, entonces la marca desaparece; y cuando lo mueve el administrador, entonces se mantiene. Dadas dos categorías con el mismo responsable, cuando se corrige entre ellas, entonces el responsable no cambia y `reassigned_unseen` no se marca, pero la categoría, la revisión y el evento sí se registran. | AT-18 | DB |
| CA-12 | Dado Lucía, cuando llama a `correct_ticket_category` (sobre un ticket suyo o ajeno, con datos válidos o no), entonces falla con `forbidden`; dado el administrador, con un ticket sin clasificar, `ticket_not_classified`; con un id inexistente, `ticket_not_found`; con una categoría inexistente o nula o con `p_ticket_id` nulo, `invalid_input`. Ninguna llamada fallida cambia nada. | AT-32 | DB |
| CA-13 | Dadas dos correcciones simultáneas del mismo ticket a la misma categoría, cuando terminan, entonces exactamente una devuelve `true`, la otra `false` y hay un solo evento `category_corrected`. | AT-17 | DB |

### T3-05 · `create_manual_ticket`

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-14 | Dado el administrador, cuando llama a `create_manual_ticket` con campos válidos, entonces devuelve el id y el ticket queda `pending`, con origen `manual_entry`, `external_id` nulo, `created_by` el administrador, `received_at` entre el instante anterior y el posterior a la llamada, los cuatro campos tal como se enviaron (tras quitar los blancos de los extremos, DA-4), sin categoría, responsable, estado ni datos del modelo, y con un solo evento `created` con actor el administrador. | AT-12 | DB |
| CA-15 | Dado el administrador, cuando llama con un nombre vacío o de más de 120 caracteres, un email sin formato `x@y.z` o de más de 254 caracteres, un asunto vacío o de más de 200, un cuerpo vacío o de más de 10.000, un nombre, asunto o cuerpo formados solo por espacios, tabuladores o saltos de línea, o cualquier argumento nulo, entonces falla con `P0001` e `invalid_input` y no se crea ningún ticket ni evento; y los límites exactos (120, 254, 200 y 10.000 caracteres) se aceptan. | AT-12 | DB |
| CA-16 | Dados Lucía y `anon`, cuando llaman a `create_manual_ticket` con datos válidos, entonces Lucía recibe `forbidden` (también con datos inválidos: el rol se comprueba antes), `anon` recibe `42501` y no se crea ningún ticket. | AT-32 | DB |
| CA-17 | Dada la migración nueva, cuando `supabase db reset` la aplica, entonces la lista de migraciones es exactamente la esperada, en orden y con prefijo de fecha. | AT-41 | DB |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Una sola migración `supabase/migrations/<marca>_user_functions.sql` con las cuatro funciones y sus permisos. | Una unidad de cambio; ninguna está fusionada, así que las tareas posteriores del plan la amplían sin migraciones nuevas (DP-02). | Una migración por función: sin ventaja y más conflictos con el PR 27 en la lista de AT-41. |
| DD-2 | El actor es `auth.uid()`; «administrador» es `private.is_admin()`; «responsable del ticket» es `auth.uid() = tickets.assignee_id`. La visibilidad de RLS se reproduce a mano en el `IF`, porque `SECURITY DEFINER` no pasa por RLS. | SEC-02 y SEC-14: error idéntico para «no existe» y «no es tuyo»; el rol nunca es un parámetro. | Confiar en RLS con `SECURITY INVOKER`: el `UPDATE` directo está revocado a los usuarios. |
| DD-3 | Orden de comprobaciones en todas las funciones: usuario presente (`auth.uid()` nulo → `forbidden`, así la clave secreta no actúa sin actor) y rol (`forbidden`), argumentos (`invalid_input`), bloqueo del ticket y visibilidad (`ticket_not_found`), clasificado (`ticket_not_classified`), «misma categoría o mismo estado» (devuelve `false`), opción de reapertura (`resolved_action_*`) y, solo entonces, el cambio y el evento. | Determinista y sin filtraciones; sigue DD-2 de T3-07 (argumentos antes del bloqueo). | Comprobar la opción antes que la misma categoría: un doble envío tras `reopen_new` fallaría en lugar de ser idempotente. |
| DD-4 | Cada evento lleva el actor `auth.uid()`. `status_changed`: `from_status`, `to_status`. `category_corrected`: categorías y responsables anterior y nuevo, los estados solo si cambian, y `details = {"resolved_action": …}` si llegó una opción. `created`: `details` nulo, como en la importación (T3-06) y en la factoría de T2-08. | INV-08; el historial muestra los valores sin duplicar el ticket. | Guardar el motivo o el texto del ticket en el evento: innecesario (SEC-13). |
| DD-5 | `reassigned_unseen` se pone a `true` en la corrección si y solo si el responsable cambia, y se pone a `false` en `move_ticket` y `mark_ticket_seen` si y solo si quien actúa es el responsable del ticket. | RF-36, DP-17, AT-18. | Marcarlo siempre que cambie la categoría: avisaría al mismo responsable de un ticket que ya era suyo. |
| DD-6 | Las pruebas viven en `tests/db/functions/`, con nombre `at-<id>-<función>.test.ts` y los clientes reales (`clientFor`, `anonClient`, `secretClient`) y la factoría de T2-08. | Siguen la estructura de T3-07 y ARCHITECTURE §4. | — |

## 5. Contratos

Usa, ya congelados en `main`: C-01 (tablas, `CHECK`, RLS, enumerados `ticket_status` y `resolved_correction_action`), C-02 (arnés y factoría) y C-04 (errores de dominio; los seis códigos de estas funciones ya existen). **Concreta C-05** para las cuatro funciones (firma, valor devuelto, orden de errores y forma del evento), en DATA_MODEL §5.1; el contrato queda completo cuando se fusione el último de T3-02 a T3-07. No cambia ningún contrato existente.

## 6. Fuera de alcance

- `assign_ticket_category` y `confirm_ticket_classification` (T3-04, fuera del MVP, DM-02) y `set_category_owner` (RF-42).
- Las Server Actions que las llaman (T3-10, T3-11, T5-05), sus esquemas Zod y toda pantalla (T6-xx).
- Clasificar el ticket recién creado a mano (AT-12 E2E, RF-12): lo hace la acción de T5-05 con el servicio de T5-01.
- Cambiar tablas, tipos, políticas RLS o `CHECK`, ni editar migraciones fusionadas.
- Resolver los conflictos con el PR 27 (lista de AT-41 y lista permitida de TP-04): se integran al fusionarse, sin cambiar criterios.

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/DATA_MODEL.md` | v1.3 | pendiente | §5.1: valor devuelto de cada comando, orden de errores, forma de los eventos y validación de `create_manual_ticket` (contrato C-05) |

## 8. Decisiones abiertas

> **DA-1.** ¿Qué devuelven las funciones? DATA_MODEL §5.1 solo lista efectos y errores. **Propuesta:** `move_ticket`, `mark_ticket_seen` y `correct_ticket_category` devuelven `boolean` (`true` si cambiaron algo, `false` si no hacían falta, igual que `apply_ticket_classification`); `create_manual_ticket` devuelve el `uuid` del ticket, como dice la ficha de T3-05. Permite a la acción distinguir el «nada que hacer» sin leer el ticket. Alternativa: `void` en las tres: más simple, pero la acción no sabe si hubo evento.

> **DA-2.** ¿En qué orden se comprueban las precondiciones? **Propuesta:** el de DD-3: rol, argumentos, existencia y visibilidad, clasificado, «nada que hacer», opción de reapertura. El rol va primero en las funciones de administrador para que un responsable no averigüe si un ticket existe; el `ticket_not_found` cubre «no existe» y «no es tuyo». Alternativa: ticket antes que rol: un responsable sabría si un id existe por la diferencia entre `forbidden` y `ticket_not_found`.

> **DA-3.** ¿Qué pasa si `correct_ticket_category` recibe la misma categoría con una opción incorrecta, o una categoría inexistente? **Propuesta:** la misma categoría gana a la comprobación de la opción y devuelve `false` (idempotente ante un doble envío, DD-3); una categoría inexistente o nula es `invalid_input`, comprobada antes de bloquear la fila, igual que DA-2 de T3-07. Alternativa: exigir la opción aunque no haya cambio, o dejar que la FK dé `23503`: errores técnicos distintos para el mismo fallo.

> **DA-4.** ¿Qué es un campo válido en `create_manual_ticket`? **Propuesta:** se quitan los espacios, tabuladores y saltos de línea de los extremos de los cuatro campos antes de validar y de guardar (con `regexp_replace(x, '^\s+|\s+$', '', 'g')`; `btrim` solo quita espacios), y se rechaza el vacío resultante; las longitudes y el formato del email son exactamente los de los `CHECK` de `tickets` (120, 254 con `^[^@\s]+@[^@\s]+\.[^@\s]+$`, 200 y 10.000). El evento `created` lleva `details` nulo, como T3-06 (DA-3) y la factoría. Se recorta también el cuerpo, lo que cambia el texto solo en sus extremos; dani puede pedir no recortarlo. Alternativa: guardar el texto tal cual y dejar que los `CHECK` den `23514`, o poner `{"source": "manual_entry"}` en el evento (el ticket ya lo dice).

> **DA-5.** ¿Vale la agrupación de tres tareas con la petición de dani del 22/12/2026? DM-10 solo agrupa T2-01 a T2-06 y DP-08 y DEFINITION_OF_DONE §2.1 no listan este caso (el PR 27 anota el de T3-06). **Propuesta:** sí, por analogía con DP-08, citando la petición; este cambio no edita DP-08 ni TASK_BREAKDOWN §1 (lo hace el PR 27 o la consolidación) y se alinea al integrar `main`. Alternativa: anotarlo también aquí, con conflicto seguro en esas líneas, o dividir en tres cambios, que triplica puertas y fusiones.

> **DA-6.** ¿Mover un ticket reasignado a su estado actual quita la marca «Reasignado» cuando actúa el responsable? RF-36 dice que la quita «al mover». **Propuesta:** no: mismo estado es «nada que hacer» (RF-18, AT-20, CA-4); la marca la quita abrir el detalle (`mark_ticket_seen`, CA-7) o un movimiento real. Alternativa: quitarla también en ese caso, sin evento, lo que obliga a devolver `true` sin evento.
