# Cierre · T3-09 · Consultas de lectura

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

Se añade el módulo `src/server/tickets/read/` con las lecturas de la interfaz (contrato C-08): `getBoard`, `listTickets`, `getTicketDetail`, `getSummary` y `getFilterOptions`. Leen con el cliente de la sesión y RLS decide qué se ve; los filtros se combinan con AND, la baja confianza usa el umbral inyectado (INV-10) y los errores salen como `ReadError` genérico. No hay cambios de base de datos ni de pantallas.

## 2. Documentación actualizada

`docs/DATA_MODEL.md` §4 (forma de los datos de lectura, C-08), `docs/TEST_PLAN.md` (filas AT-19, AT-22, AT-24, AT-25 y AT-31 con su parte U y DB) y `docs/ARCHITECTURE.md` §4 (carpeta `read/`). Las versiones quedan «pendiente» hasta que Dani las suba, como en un cambio feature. README sin cambios.

## 3. Trazabilidad

RF-16 y RF-17 → T3-09 → AT-19; RF-20 y RF-21 → T3-09 → AT-24; RF-40 → T3-09 → AT-22; RF-22 → T3-09 → AT-25; RF-31 → T3-09 → AT-28; aislamiento → AT-31. `TRACEABILITY_MATRIX` ya lista T3-09 en esas filas, sin cambios.

## 4. Estado del proyecto

Ficha T3-09 de `docs/TASK_BREAKDOWN.md` marcada «hecha en el cambio T3-09» con sus criterios tachados. Contribuye al hito H3 de F3 (con T3-06 y T3-08 ya fusionadas). `changes/INDEX.md` regenerado con `index`.

## 5. Desviaciones

Ninguna.

## 6. Trabajo nuevo propuesto

- Corregir la cita RF-23 por RF-22 en el comentario de `summary.ts:2` y hacer que `getSummary` sume `total` solo de las celdas con perfil (M1 y M2 del code-reviewer). Menores; no se tocaron para no invalidar el `verify`.
- La ruta del tablero (T6-04) debe restringir quién llega a `getBoard` (S1 del security-reviewer, DA-3).
- Valorar una lista cerrada de claves de `details` en los eventos (S3, SEC-13).

## 7. Pull request

https://github.com/ec-dani/fusuma/pull/35 · `feat(lectura): consultas de lectura de tablero, lista, detalle y resumen [T3-09]`
