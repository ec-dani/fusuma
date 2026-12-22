# Discovery · T3-02 · Funciones move_ticket, mark_ticket_seen, correct_ticket_category y create_manual_ticket

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que un responsable pueda mover sus tickets de estado y que el administrador pueda mover cualquiera, corregir la categoría de un ticket clasificado (con reasignación y, si estaba Resuelto, con la opción de reabrirlo) y dar de alta un ticket a mano, todo con las precondiciones, el bloqueo de fila y el evento dentro de la misma transacción. Cambio agrupado por petición de dani (DA-5 de la especificación): **T3-02** (`move_ticket` y `mark_ticket_seen`), **T3-03** (`correct_ticket_category`) y **T3-05** (`create_manual_ticket`). Las tres dependen solo de T2-10 (fusionada), tocan la misma carpeta de migraciones y comparten convención de errores y de pruebas.

## Por qué

RF-05, RF-15, RF-18, RF-23, RF-24, RF-28, RF-29, RF-31, RF-33, RF-34, RF-35, RF-36; RN-15, RN-16; INV-03, INV-07, INV-08 (un evento por cambio, en la misma transacción); D-04 (la corrección conserva el estado salvo reapertura explícita), D-05; DATA_MODEL §5 y §5.1; SEC-02 (escritura solo mediante funciones con rol y precondiciones), SEC-03 (funciones endurecidas), SEC-15 (validación en la base).

## Problema que resuelve

Hoy los usuarios autenticados no pueden escribir nada: RLS solo concede `SELECT` y las únicas funciones son las de sistema de T3-07. Sin este cambio no hay forma de mover una tarjeta, corregir una categoría, quitar la marca «Reasignado» ni crear un ticket a mano, y quedan bloqueadas T3-11 (Server Actions del administrador), T5-05 (alta manual), T3-10 (acción de mover, carril L3), T6-06, T6-08 y T6-12 (detalle y formulario), y las pruebas AT-12, AT-15 a AT-18, AT-20, AT-29 y la parte de funciones de AT-32.

## Origen

Fichas T3-02, T3-03 y T3-05 de [TASK_BREAKDOWN](../../docs/TASK_BREAKDOWN.md) (todas de tamaño M o S, dependen de T2-10, orden del carril L4 en MVP_SCOPE §6.3). Petición de dani vía coordinador (22/12/2026 02:28Z): abrir el carril L4 con T3-02, T3-03 y T3-05 agrupadas en un solo cambio. T3-04 queda fuera (marca «Fuera del MVP», DM-02).

## Fuera de alcance

- `assign_ticket_category` y `confirm_ticket_classification` (T3-04): fuera del MVP.
- Las Server Actions que llaman a estas funciones (T3-10 mover, T3-11 administrador, T5-05 alta manual) y toda pantalla (T6-xx): este cambio solo llega hasta la función de Postgres y su prueba.
- Clasificar el ticket recién creado a mano (AT-12 lo exige a nivel E2E, RF-12): lo orquesta la Server Action de T5-05 con el servicio de T5-01; `create_manual_ticket` solo crea el ticket `pending` (ficha de T3-05).
- `import_email_tickets` (T3-06, carril L2, PR 27) y `set_category_owner` (RF-42, opcional).
- Cambiar tablas, tipos, políticas RLS o `CHECK`: no hace falta (se verifica en `02-impact.md`).

## Preguntas abiertas

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | Qué devuelven `move_ticket`, `mark_ticket_seen` y `correct_ticket_category` (la tabla de DATA_MODEL §5.1 solo lista efectos y errores). | DATA_MODEL §5.1, ficha de T3-02/T3-03, convención de T3-07 (`boolean`) | DA en la especificación, con propuesta. |
| 2 | Orden en el que se comprueban rol, argumentos, existencia, estado y la opción de reapertura, para que el error sea determinista y no revele tickets ajenos. | DATA_MODEL §5, DA-1 y DD-2 de T3-07 | DA en la especificación, con propuesta. |
| 3 | Qué hace `correct_ticket_category` si la categoría pedida no existe y qué pasa si es la misma pero llega `p_resolved_action`. | DATA_MODEL §5.1, RF-33, RF-34, AT-16, AT-17 | DA en la especificación, con propuesta. |
| 4 | Reglas exactas de `create_manual_ticket`: qué es un campo «válido» (espacios, longitudes, formato) y qué detalles lleva el evento `created`. | DATA_MODEL §3.3, RF-23, SEC-15, A-17 | DA en la especificación, con propuesta. |
