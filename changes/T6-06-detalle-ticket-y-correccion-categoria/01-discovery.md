# Discovery · T6-06 · Detalle del ticket

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que el responsable y el administrador puedan abrir un ticket y ver el correo completo, su clasificación y su historial, y que el administrador pueda corregir la categoría desde ese detalle, con el modal de tres opciones cuando el ticket está Resuelto. Cambio agrupado de T6-06 (detalle) y T6-08 (corrección), a petición del coordinador y con el criterio de DM-10: T6-08 es la ficha que más cambia el detalle y depende solo de T6-06 y T3-11.

## Por qué

RF-09 y RF-19 (clasificación visible en el detalle), RF-40 (historial cronológico), RF-36 y TP-16/IR-07 (la marca «Reasignado» se quita al abrir, no al precargar un enlace), RF-24, RF-33 y RF-34 (corregir categoría, conservar estado, modal de Resuelto, D-04), SEC-11 y R-07 (el cuerpo del correo es siempre texto).

## Problema que resuelve

Hoy el tablero (T6-04, en el carril L2), la lista y la importación enlazan a `/tickets/<id>`, que no existe: solo hay un layout. Sin el detalle no se puede revisar un correo ni corregir una categoría, y T6-07 (acciones de estado y reintento, carril L1) y T6-12 (alta manual, que enlaza al detalle) quedan sin destino. Las acciones `markTicketSeen` y `correctTicketCategory` (C-09, T3-10 y T3-11) y las consultas `getTicketDetail` (C-08, T3-09) están fusionadas pero sin pantalla que las use.

## Origen

Fichas T6-06 y T6-08 de `docs/TASK_BREAKDOWN.md`. Agrupación pedida por el coordinador (22/12/2026, tras fusionar T6-01 y T6-02 en el PR 39): «prepara T6-06 y T6-08 agrupadas, hasta la aprobación de dani». T6-12 la prepara L3.

## Fuera de alcance

- Acciones de estado y reintento del detalle (T6-07, carril L1): este cambio deja un hueco de componente en su propio fichero para que no editen el mismo.
- La tarjeta «Reasignado» del tablero (T6-04): aquí solo se quita la marca al abrir; la parte E2E de AT-18 que mira la tarjeta la cubre T6-04.
- Mover el ticket entre estados (T3-10/T6-05) y cualquier cambio de esquema, funciones o contratos.
- Reclasificar o editar el correo.

## Preguntas abiertas

Ninguna.

