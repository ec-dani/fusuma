# Discovery · T5-02 · Servicio de importación

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que el administrador pueda importar el pool de correos y clasificar lo pendiente, y reintentar un ticket sin clasificar, sin que un responsable ni nadie sin sesión de administrador llegue a la clave secreta ni al modelo. Cambio agrupado de T5-02 (servicio de importación) y T5-04 (Server Actions de importar y reintentar), con el id de la primera (DM-10).

## Por qué

RF-01, RF-03, RF-04, RF-05, RF-14 y RF-37 (importación idempotente con informe y duración, DP-10); RF-02 y RF-25 (la importación y el reintento los lanza solo el administrador); SEC-07 y SEC-17 (clave secreta y modelo solo después de comprobar el rol); A-15 (no se reclasifica lo ya clasificado ni lo fallido); RNF-10 (importar 50 correos en menos de 2 minutos). C-10 (informe de importación) lo define T5-02 y lo consumen T5-03, T6-11 y T8-06.

## Problema que resuelve

Hoy existen las funciones de Postgres (`import_email_tickets` en el PR 27 de T3-06, `apply_ticket_classification` y `record_classification_failure` ya fusionadas) y el servicio de clasificación (T5-01), pero nada las une ni las expone: no hay forma de cargar los 50 correos ni de reintentar un ticket fallido. Sin este cambio quedan bloqueados T5-03 (CLI), T6-07 (acciones del detalle), T6-11 (administración), T7-01 (suite de aceptación) y la importación de producción (T8-06).

## Origen

Fichas T5-02 «Servicio de importación» (alcance: importar el pool de forma idempotente y clasificar los pendientes, devolviendo el informe) y T5-04 «Server Actions de importar y reintentar» (alcance: acciones del administrador que disparan operaciones con la clave secreta y con el modelo). Petición de Dani del 22/12/2026: agrupar las siguientes tareas del carril L1 «igual que antes». T6-07 queda fuera: depende de T6-06 (L4).

## Fuera de alcance

- `npm run import:emails` (T5-03): usa el mismo servicio, pero es otra ficha y otra superficie (script sin sesión).
- La pantalla de administración y su botón «Importar» (T6-11) y las acciones del detalle (T6-07).
- Alta manual y su clasificación (T5-05) y las funciones T3-02 a T3-05 (carril L4).
- Cambiar `import_email_tickets` o las funciones de clasificación: ya están definidas (T3-06, T3-07).
- Reclasificar tickets ya clasificados o fallidos en bloque (A-15); los fallidos se recuperan uno a uno con «Reintentar».

## Preguntas abiertas

<!-- RELLENAR: una fila por pregunta que la documentación no responde. Si no hay, escribe «Ninguna.» -->

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | ¿Cómo se lee el trabajo pendiente de la importación y qué puerto lo expone al servicio? | ARCHITECTURE §5.1, T5-01 (puerto `SystemRpc`, solo `rpc`) | Propuesta: un puerto pequeño nuevo `SystemTickets` con `listPendingEmailTickets()` (id, asunto y cuerpo de los `pending` de origen `email`, ordenados por `received_at`) y `getTicketState(id)`, implementado con el cliente de sistema; el servicio recibe ambos puertos. A decidir en la especificación (DA). |
| 2 | ¿Qué forma tiene exactamente el informe C-10? | RF-37, DP-10, `ClassifyReport` de T5-01 | Propuesta: `{ read, created, skipped, classified, failed, alreadyClassified, notSaved, notAttempted, stoppedBy, durationMs }`, con los tres primeros del lote y el resto del servicio de clasificación. A congelar al fusionar. |
| 3 | `maxDuration = 300` debe estar en la ruta que aloja las acciones, pero esa página (T6-11) no existe aún. | TASK_BREAKDOWN T5-04, ARCHITECTURE §9 | Propuesta: T5-04 exporta la constante y una prueba que la fija; T6-11 la aplica con `export const maxDuration` en su página. Se anota como trabajo derivado de T6-11. |
| 4 | ¿Qué hace «Reintentar» con un ticket ya clasificado o inexistente? | DATA_MODEL §5.1, catálogo C-04 | Propuesta: `ticket_not_found` si no existe y `ticket_already_classified` si ya lo está, ambos sin llamar al clasificador; solo `pending` y `failed` pasan. |
| 5 | Orden de dependencias: T5-02 necesita T3-06 (PR 27, abierto) y T5-04 necesita T2-11 (L3, en implementación). | PR 27, `changes/T2-11-*` | Se preparan las fases 1 a 4 con las dependencias en PR (DM-08). La primera tarea de implementación no empieza hasta que ambas estén en `main`; si T2-11 se retrasa, T5-04 se separa del cambio con `reopen` (propuesta). |
