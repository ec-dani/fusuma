# Cierre · T6-04 · Tablero de solo lectura

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

El responsable ve su tablero en `/board` (cuatro columnas, tarjetas con asunto, remitente, fecha de Madrid y marca «Reasignado») y el administrador ve `/admin` con el resumen estado × responsable, el formulario de filtros (en la URL) y la lista de todos los tickets. Cada página comprueba el rol antes de leer y usa solo el cliente de usuario. `AdminView` deja un hueco de importación entre el resumen y la lista para T6-11.

## 2. Documentación actualizada

`docs/ARCHITECTURE.md` (línea de `components/`) y `docs/TEST_PLAN.md` (filas AT-18 a AT-25), sin subir versión (el cambio no es `docs` ni `harness`). El README no cambia.

## 3. Trazabilidad

RF-16, RF-17, RF-19, RF-36 → T6-04 → AT-19, AT-22, AT-18. RF-20, RF-21 → T6-09 → AT-23, AT-24. Resumen (RF-22 de lectura) → T6-10 → AT-25, AT-28. Sin filas nuevas en TRACEABILITY_MATRIX: los ids ya estaban.

## 4. Estado del proyecto

Fichas T6-04, T6-09 y T6-10 marcadas como hechas en `docs/TASK_BREAKDOWN.md`; `changes/INDEX.md` regenerado. Contribuye al hito de pantallas del MVP (T6-12 y T6-11 dependen de `AdminView`).

## 5. Desviaciones

Los E2E con base de datos están en `tests/e2e-db/` y no en `tests/e2e/`, y los 50 tickets de CA-15 salen de la factoría, no de la importación (el servicio es `server-only`); lo cubre T6-11. Los E2E con base de datos no pasan por el gate `e2e` de `verify`, pero la CI los ejecuta. Detalle en `07-verification.md` §2 y §6.

## 6. Trabajo nuevo propuesto

1. `filter-form.tsx`: pasar `defaultValue` al `select` en lugar de `selected` en cada `option` (aviso de React; sin efecto en servidor). 2. Mover `AdminData` a un fichero de tipos de `components/admin/` si crece. 3. Pasada de teclado y contraste (RNF-11) sobre las pantallas cuando tengan estilos propios.

## 7. Pull request

Pendiente de tu permiso para el push y el PR. Título previsto: `feat(pantallas): tablero, lista y resumen de administración [T6-04]`.
