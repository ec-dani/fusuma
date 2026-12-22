# Impact analysis · T3-02 · Funciones move_ticket, mark_ticket_seen, correct_ticket_category y create_manual_ticket

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

- RF-18, RF-29, RF-35: mover entre estados (todas las transiciones, incluida la reapertura de un Resuelto); el administrador mueve cualquier ticket clasificado; un evento `status_changed` por cambio con el actor real.
- RF-33, RF-34, RF-24, RN-15, RN-16: corregir la categoría conserva el estado, reasigna al responsable vigente de la nueva categoría, cuenta como revisión (`reviewed_by/at`) y, si estaba Resuelto, exige una de tres opciones; misma categoría no hace nada.
- RF-36, RF-31: marca «Reasignado» (`reassigned_unseen`): la quita el responsable al mover o al abrir el detalle (`mark_ticket_seen`); el administrador no la quita (DP-17). La corrección también quita la señal de baja confianza al fijar `reviewed_at`.
- RF-05, RF-23, A-17: alta manual con origen `manual_entry`, `created_by` y `received_at = now()`; validación de campos en la base (SEC-15).
- INV-03 (el modelo no cambia: lo vigila además el trigger `tickets_guard_immutable`), INV-07 (responsable = `owner_id` vigente), INV-08 (un evento por cambio, en la misma transacción). RF-28 y RNF-08: el responsable ajeno recibe `ticket_not_found`.
- No hay requisito nuevo ni modificado.

## Arquitectura

AD-04 (toda escritura es una función de Postgres transaccional que valida rol y precondiciones, cambia y audita) y AD-06 para la separación con el clasificador. Solo toca `supabase/migrations/` y `tests/db/` (ARCHITECTURE §4); no hay código de aplicación ni de `src/`. Las Server Actions que las llaman (T3-10, T3-11, T5-05) son de otros cambios y usarán el cliente del usuario, no la clave secreta (AD-05).

## Modelo de datos

Una migración nueva con cuatro funciones de `public` (no se edita ninguna fusionada, DP-02), todas `SECURITY DEFINER` con `search_path = ''` y nombres cualificados, `SELECT … FOR UPDATE` antes de las precondiciones, `EXECUTE` solo para `authenticated` (revocado de `public` y `anon`) y evento en la misma transacción:

- `move_ticket(p_ticket_id uuid, p_status ticket_status)`: evento `status_changed` con `from_status` y `to_status`.
- `mark_ticket_seen(p_ticket_id uuid)`: sin evento.
- `correct_ticket_category(p_ticket_id uuid, p_category text, p_resolved_action resolved_correction_action)`: evento `category_corrected` con categorías y responsables anterior y nuevo y, si se reabre, estados; `details` con la opción.
- `create_manual_ticket(p_from_name text, p_from_email text, p_subject text, p_body text) returns uuid`: evento `created` con actor = administrador.

El rol y el actor salen de `auth.uid()` y de `private.is_admin()` (T2-06). No cambian tablas, tipos (`resolved_correction_action` y `status_changed`/`category_corrected`/`created` ya existen en `20261220120943_enum_types.sql`), políticas RLS ni `CHECK`. El trigger `tickets_guard_immutable` ya rechaza tocar los campos inmutables y `model_category_code`, así que es la segunda defensa de INV-03. Sin datos de seed nuevos. La corrección de categoría no toca `classification_source`.

Detalle que debe cuidar la implementación (skill `supabase-security`): `auth.uid()` se usa dentro de `(select auth.uid())` o en variable local; el responsable de un ticket solo lo ve en RLS si `assignee_id = auth.uid()`, pero la función es `SECURITY DEFINER` y no pasa por RLS, así que la visibilidad se reproduce **a mano** en el `IF` (propietario o administrador); un olvido filtraría la existencia de tickets ajenos.

## Seguridad

SEC-02 (crítico: escritura solo por funciones con rol y precondiciones), SEC-03 (crítico: funciones endurecidas, `EXECUTE` mínimo), SEC-15 (validación de entrada también en la base: longitudes y formato en `create_manual_ticket`), SEC-14 (mensajes de error sin detalle: mismo código para «no existe» y «no es tuyo»). No entra la clave secreta ni hay superficie HTTP nueva; sí hay funciones nuevas ejecutables por usuarios autenticados, así que TP-04 pasa a permitir esas cuatro (lista permitida de `authenticated`, hoy solo `private.is_admin`). AT-32 pide además que el responsable reciba `ticket_not_found` y `forbidden` y que las funciones de sistema sigan cerradas. **Revisión de seguridad obligatoria** (`security_review: required`, HC-21: SEC crítico y `supabase/**`); nivel completo.

## Clasificador IA

No aplica: no se toca el clasificador, su contrato (C-06), el prompt ni el esquema. `correct_ticket_category` no modifica `model_category_code`, `model_confidence`, `model_reason` ni `classification_source` (INV-03); `create_manual_ticket` no clasifica (lo hace el servicio de T5-01 desde la acción de T5-05).

## Funcionalidades afectadas

Ninguna pantalla ni Server Action cambia: este cambio solo añade funciones. Habilita T3-10, T3-11, T5-05, T6-06, T6-08 y T6-12. AT existentes que deben seguir en verde: todo `tests/db/` (en especial `at-32-direct-writes`, `tp-04-catalog`, `tp-04-privileges`, `at-41-migrations`, que lista las migraciones esperadas y se amplía) y las funciones de sistema de T3-07.

## Dependencias y contratos

T2-10 fusionada. T3-07 y T3-01 (errores de dominio, C-04) fusionadas. Contratos usados congelados: C-01 (tablas, `CHECK`, RLS), C-02 (arnés y factoría de T2-08), C-04 (los códigos `forbidden`, `ticket_not_found`, `ticket_not_classified`, `resolved_action_required`, `resolved_action_not_allowed` e `invalid_input` ya existen). **Concreta C-05** para estas cuatro funciones (firma, valor devuelto y errores) en DATA_MODEL §5.1, siguiendo la convención `P0001` + código de DATA_MODEL §5 (DA-1 de T3-07, ya en `main`). Choques en vuelo: el PR 27 (T3-06, T3-08, T4-11, carril L2) añade otra migración y cambia AT-41 (lista de migraciones), TP-04 y DATA_MODEL; se resuelve integrando `main` al fusionarse (migración nueva con marca de tiempo posterior, lista de AT-41 y lista permitida de TP-04 con las dos entradas). Nadie más toca las funciones de usuario; L1 (T5-02, T5-04) y L3 (T2-11 a T2-13) no tocan `supabase/migrations/` en este momento.

## Riesgos

- R-15 (dos acciones simultáneas sobre el mismo ticket): `FOR UPDATE`; las pruebas lanzan dos llamadas en paralelo y esperan un solo evento.
- Filtrar la existencia de un ticket ajeno: mismo `ticket_not_found` para «no existe» y «no es tuyo» y orden de comprobaciones que no distingue (DA-2 de la especificación).
- Una función de usuario que se pueda llamar con `anon`: `EXECUTE` revocado y comprobado en AT-32 y TP-04.
- `reassigned_unseen` que no se quita o se quita de más (AT-18): casos del responsable y del administrador en la misma prueba.
- Corrección que cambia el responsable sin marcar «Reasignado», o que lo marca cuando el responsable es el mismo (dos categorías con el mismo dueño): la marca depende de `assignee_id` anterior ≠ nuevo, no de la categoría.
- Carrera con el trigger de inmutabilidad en el alta manual: `created_by` y `received_at` se fijan en el `INSERT`, nunca después.
- Conflictos de rebase con el PR 27 (AT-41, TP-04, DATA_MODEL): previstos arriba; sin impacto en los criterios.
- Pila local compartida entre carriles con candado `.worktrees/.db-lock`: solo se ejecutan las pruebas propias con el candado y la suite completa una vez, al final.

## Skills aplicadas

`supabase-security` (funciones endurecidas, visibilidad reproducida a mano porque `SECURITY DEFINER` salta RLS, `EXECUTE` mínimo, `auth.uid()` como actor, TP-04) y `sdd-workflow` (ids y trazabilidad). Cambió: se añade como riesgo propio el filtrado de existencia por visibilidad manual, y se separa del alcance la clasificación del ticket de alta manual.
