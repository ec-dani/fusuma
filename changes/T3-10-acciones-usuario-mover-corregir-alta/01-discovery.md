# Discovery · T3-10 · Server Actions de usuario: mover, marcar visto, corregir categoría y alta manual

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que la interfaz pueda mover un ticket, marcarlo como visto, corregir su categoría y dar de alta un ticket a mano a través de Server Actions que comprueban primero la sesión y el rol, validan la entrada y llaman a las funciones de Postgres de T3-02, T3-03 y T3-05 con el cliente de usuario, traduciendo los errores a mensajes genéricos.

## Por qué

- La arquitectura exige que cada Server Action vuelva a comprobar sesión y rol (ARCHITECTURE §6, SEC-06) y que las operaciones con la clave secreta o el modelo ocurran solo tras comprobar que es administrador (SEC-07).
- Los flujos de ARCHITECTURE §5.3 (mover) y §5.4 (corregir) terminan en una acción que llama a la función con el cliente de usuario.
- La entrada se valida en la acción y también en la base de datos (SEC-15), y el usuario nunca ve el detalle interno de un error (SEC-14, catálogo de T3-01).
- RF-12 y RF-23: el alta manual no lleva categoría y tiene límites de campo; RF-05: origen `manual_entry`.

## Problema que resuelve

Sin estas acciones, las pantallas del tablero, el detalle y el formulario de alta (T6-05, T6-06, T6-08, T6-12) no tienen a qué llamar, y las funciones de T3-02, T3-03 y T3-05 quedan sin uso ni pruebas de acción (AT-33 parte acción, AT-26, TP-10). Quedan bloqueadas T6-05, T6-08 y T6-12 y, parcialmente, T6-06.

## Origen

Cambio agrupado del carril L4, por petición de Dani (22/12/2026, el coordinador abre el carril con T3-02, T3-03 y T3-05; tras fusionar el PR 30, el coordinador pide preparar el siguiente grupo). Agrupa tres fichas de [TASK_BREAKDOWN](../../docs/TASK_BREAKDOWN.md), todas desbloqueadas (T2-11, T3-01, T3-02, T3-03, T3-05 y T5-01 están en `main`):

- **T3-10** · Server Actions de mover y marcar como visto (RF-18, RF-35, RF-36, SEC-06, SEC-14, SEC-15).
- **T3-11** · Server Action de corregir la categoría (RF-24, RF-31, RF-33, RF-34, SEC-06, SEC-15).
- **T5-05** · Server Action de alta manual (RF-05, RF-12, RF-23, SEC-07, SEC-15).

Mismo patrón de grupo que DM-10 y que el cambio agrupado de T3-02 (DA-5 de ese cambio); se justifica en la especificación. Cada tarea es un fichero de acciones propio (IMPLEMENTATION_PLAN §6.4), así que no chocan entre sí ni con T5-04 (L1, otro fichero).

## Fuera de alcance

- T3-12 y T3-04 (asignar y confirmar): fuera del MVP (DM-02).
- T5-04 (importar y reintentar): lo hace L1.
- Pantallas y componentes (T6-05, T6-06, T6-08, T6-12): usarán estas acciones; no se tocan aquí.
- El clasificador real: T5-05 solo usa el servicio de T5-01 con el clasificador por inyección; ninguna prueba llama al modelo real.
- Cambios en las funciones de Postgres (C-05 está congelado).

## Preguntas abiertas

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | Forma del resultado de una acción (éxito, error de dominio, errores por campo) y nombres (ARCHITECTURE §5.3 usa `moverTicket`; las convenciones piden identificadores en inglés). Es parte del contrato C-09. | ARCHITECTURE §5.3, TASK_BREAKDOWN T3-10, T3-11, T5-05, IMPLEMENTATION_PLAN §5; no hay tipo común. | DA en la especificación con propuesta. |
| 2 | En T5-05, qué hace la acción si la función crea el ticket pero la clasificación falla, y qué devuelve (el criterio dice «queda Sin clasificar y la acción lo informa»). | TASK_BREAKDOWN T5-05, ARCHITECTURE §5.1 y §5.2. | DA en la especificación con propuesta. |
| 3 | Cómo se ejercita `revalidatePath` en pruebas unitarias y qué rutas revalida cada acción (las pantallas aún no existen). | ARCHITECTURE; TASK_BREAKDOWN T3-10. | DA en la especificación con propuesta. |
