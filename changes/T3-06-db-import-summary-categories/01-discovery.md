# Discovery · T3-06 · Importación de sistema, resumen y correspondencia de categorías

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que la base de datos acepte la importación idempotente de los correos del pool (T3-06), que ofrezca el recuento de tickets por estado y responsable respetando el RLS de quien consulta (T3-08) y que una prueba detecte si el enumerado de categorías del clasificador deja de coincidir con la tabla `categories` (T4-11).

Es un **cambio agrupado** `T3-06`, como pidió Dani el 21/12/2026 («cada uno agrupe sus siguientes tareas con las que puedan igual que antes»). Las tres tareas están libres porque T2-10 (T3-06 y T3-08) y T2-08 y T4-02 (T4-11) están en `main`; las tres son pequeñas (S), de la base de datos y de sus pruebas, y no se tocan entre sí. T3-09 queda fuera: espera a T2-11.

## Por qué

- RF-03 (repetir la importación, también en paralelo, no duplica; AT-02, AT-03), RF-01, RF-04, RF-05 y SEC-03: la importación solo la puede hacer el sistema, con la clave secreta.
- RF-22 y SEC-01: el resumen de administración sale de una vista con `security_invoker`, así que cada responsable solo cuenta lo suyo (AT-25, AT-31).
- RF-08 y AT-42: un desajuste entre el enumerado del esquema de salida y `categories` haría fallar todas las clasificaciones (MVP_SCOPE §3, T4-11).

## Problema que resuelve

Sin `import_email_tickets`, T5-02 (el importador) y T5-03 (`import:emails`) no tienen dónde escribir y el pool no entra en el sistema. Sin `ticket_summary`, T3-09 y T6-10 no tienen el resumen. Sin AT-42, un cambio de categorías pasaría el CI y rompería la clasificación en ejecución.

## Origen

Fichas T3-06, T3-08 y T4-11 de TASK_BREAKDOWN; petición de Dani del 21/12/2026 de agrupar las tareas libres de cada carril.

## Fuera de alcance

- Las funciones de usuario (T3-02 a T3-05, de L1) y `apply_ticket_classification` y `record_classification_failure` (T3-07, de L1).
- El importador y su informe (T5-01, T5-02, C-10) y la acción de administración (T5-04).
- Las consultas de lectura (T3-09), que esperan a T2-11.
- `model_accuracy` (RF-41, opcional).

## Preguntas abiertas

Ninguna: las decisiones que la documentación no cierra están como DA en la especificación.

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| — | Ninguna | — | — |
