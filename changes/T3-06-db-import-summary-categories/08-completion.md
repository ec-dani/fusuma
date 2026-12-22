# Cierre · T3-06 · Importación de sistema, resumen y correspondencia de categorías

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

El sistema ya puede insertar de forma idempotente un lote de correos con la función `import_email_tickets` (solo `service_role`): crea tickets pendientes con su evento `created`, no duplica ante reimportaciones ni concurrencia y rechaza lotes mal formados con `invalid_input`. La vista `ticket_summary` da el recuento por estado y responsable respetando el RLS de quien consulta. Una prueba fija que el enumerado del esquema del clasificador, `CATEGORY_CODES` y `categories.code` son los mismos cuatro valores.

## 2. Documentación actualizada

`docs/DATA_MODEL.md` (§4 columnas de `ticket_summary`, §5.2 forma de `import_email_tickets` con `P0001`), `docs/IMPLEMENTATION_PLAN.md` (DP-08, tercer cambio agrupado) y `docs/TASK_BREAKDOWN.md` (nota del tercer cambio y fichas T3-06, T3-08 y T4-11). Las versiones quedan «pendiente»: es un cambio `feature` y las sube la consolidación. README: sin cambios.

## 3. Trazabilidad

RF-03 → T3-06 → AT-02, AT-03, AT-32, TP-04. RF-22 → T3-08 → AT-25, AT-31, TP-04. RF-08 → T4-11 → AT-42. `docs/TRACEABILITY_MATRIX.md` ya recoge estas filas; no hay ids nuevos.

## 4. Estado del proyecto

Fichas T3-06, T3-08 y T4-11 con «**Estado:** hecha en el cambio T3-06». Contribuyen a la cadena de base de datos y al clasificador del carril L2; T3-09, T5-03 y T4-10 siguen pendientes. `changes/INDEX.md` regenerado con `index`.

## 5. Desviaciones

Ninguna respecto a lo aprobado. Durante la verificación se añadieron P7 (ajustes de la revisión de código) y P8 (tiempo máximo de AT-03), tareas del plan sin cambio de criterios, y la aprobación siguió válida.

## 6. Trabajo nuevo propuesto

- Criterio para T5-02/T5-03: traducir todo error de `import_email_tickets` a un código genérico y registrar solo `error.code` (los errores `23514` incluyen la fila; SEC-13/14).
- Criterio para T5-02/T5-03: limitar en el esquema Zod el tamaño del lote y la longitud de `external_id` (SEC-15).
- Tras aplicar las migraciones en producción (lo hace Dani, DP-16): comprobar que `anon` no tiene `EXECUTE` sobre `import_email_tickets`.

## 7. Pull request

https://github.com/ec-dani/fusuma/pull/27 · `feat(db): importación de sistema, resumen de tickets y AT-42 [T3-06]`
