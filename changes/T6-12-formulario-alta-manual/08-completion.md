# Cierre · T6-12 · Formulario de alta manual

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

Nueva pantalla `/admin/tickets/new`, solo para administradores, con el formulario de alta manual (nombre, email, asunto y cuerpo, con límites y errores por campo, sin selector de categoría). Al crear, el ticket se clasifica y se lleva al detalle, o se avisa de que queda pendiente de clasificar. `/admin` incluye el enlace «Nuevo ticket».

## 2. Documentación actualizada

Ninguno: no cambia `docs/` salvo la marca de estado de la ficha T6-12 en `docs/TASK_BREAKDOWN.md` (sin cambio de versión). No cambia el README.

## 3. Trazabilidad

RF-05, RF-12 y RF-23 → T6-12 → AT-12 y AT-26 (unitarias y E2E con base de datos). `TRACEABILITY_MATRIX` ya recoge T6-12 en esas filas; sin cambios.

## 4. Estado del proyecto

Ficha T6-12 marcada «hecha» en `TASK_BREAKDOWN`; `changes/INDEX.md` regenerado. Aporta a la fase F6 del plan (pantallas) sin cerrarla por sí sola.

## 5. Desviaciones

Ninguna de criterios. La ruta de `AdminView` en P4 es `src/components/admin/admin-view.tsx` (la especificación decía `src/components/admin-view.tsx`; ajustada en la tarea, anotada en la bitácora).

## 6. Trabajo nuevo propuesto

Ninguno.

## 7. Pull request

[PR 44](https://github.com/ec-dani/fusuma/pull/44) · `feat(alta-manual): formulario de alta manual de tickets [T6-12]`
