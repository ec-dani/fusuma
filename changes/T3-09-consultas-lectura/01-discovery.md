# Discovery · T3-09 · Consultas de lectura

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que la aplicación pueda leer, con la identidad del usuario, los datos que pintan el tablero del responsable, la lista de administración, el detalle del ticket y el resumen, con una forma de datos única y estable (contrato C-08) para que las pantallas de F6 no tengan que conocer las tablas.

## Por qué

- AD-03: las lecturas usan el cliente de usuario y la autorización vive solo en RLS; ninguna consulta autoriza filtrando en código.
- RF-16 y RF-17 (tablero propio por columnas, de más reciente a más antiguo), RF-20 y RF-21 (lista con filtros combinables, incluidos «Sin clasificar» y «Baja confianza»), RF-40 (historial cronológico) y RF-22 (resumen) necesitan consultas.
- RF-31 e INV-10: «Baja confianza» no se materializa; se calcula con el umbral de configuración (`LOW_CONFIDENCE_THRESHOLD`, 0,70 por defecto) y se apaga con la revisión (`reviewed_at`).
- C-08 «Forma de los datos de lectura» lo congela esta tarea (IMPLEMENTATION_PLAN §5) y las pantallas de F6 (T6-xx) lo consumen.

## Problema que resuelve

Sin estas consultas, el tablero, la lista, el detalle y el resumen no pueden leer nada, y cada pantalla inventaría su propia forma de datos y su propio filtrado. T3-10 a T3-12, T5-04, T5-05 y las pantallas de F6 quedarían bloqueadas o divergirían.

## Origen

Ficha T3-09 de `docs/TASK_BREAKDOWN.md` (Fase F3, tamaño M, Agente; depende de T2-11 —fusionada en `3f271f3`—, T3-01 y T3-08 —absorbida en el cambio T3-06, fusionado—). Pruebas: AT-24 (DB), AT-19 (DB), AT-28 (DB, partes: umbral, umbral configurable y corregir). Cubre RF-16, RF-17, RF-20, RF-21, RF-31 y RF-40. El coordinador pidió prepararla (22/12/2026) mientras T4-10 espera el permiso de push; T3-09 se hace sola, sin agrupar.

## Fuera de alcance

- Las Server Actions de escritura (T3-10 a T3-12) y las funciones de usuario de Postgres (T3-02, T3-03, T3-05, carril L4).
- Las pantallas y los componentes (T6-xx): aquí solo la capa de lectura y su forma de datos.
- La pantalla de aciertos del modelo y la vista `model_accuracy` (RF-41, opcional).
- Paginación: el pool es de 50 tickets (A-xx del alcance del MVP); no se añade.
- Cambios de esquema, RLS o migraciones: la vista `ticket_summary` (T3-08) ya existe y las políticas de T2-04 ya dan el acceso. Si una consulta necesitara una vista o un índice nuevos, sería una propuesta aparte.

## Preguntas abiertas

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | ¿Dónde viven las consultas? ARCHITECTURE §4 no tiene una carpeta de lecturas. | ARCHITECTURE §4, AD-03 | DA-1 de la especificación, con propuesta |
| 2 | ¿Qué es exactamente «Sin clasificar» en el filtro y qué ve cada rol? Un responsable no ve tickets sin clasificar (no tienen responsable). | DATA_MODEL §6, RF-21, AT-19 | Se fija en la especificación con RLS como única autoridad |
| 3 | ¿Qué entra en el detalle: perfiles (nombre del actor y del responsable) o solo ids? | RF-19, RF-40, AT-22 | DA-2 de la especificación, con propuesta |
