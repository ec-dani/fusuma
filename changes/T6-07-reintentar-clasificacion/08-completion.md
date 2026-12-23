# Cierre · T6-07 · Acciones del detalle: estado y reintentar

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

El administrador ve en el detalle de un ticket «Sin clasificar» un botón «Reintentar clasificación». Al pulsarlo se reintenta con el clasificador y, si funciona, el detalle se refresca con el ticket clasificado, en «Nuevo» y asignado. Si no se consigue, aparece un aviso sin detalles internos. El selector de estado queda fuera (DA-1).

## 2. Documentación actualizada

`docs/TASK_BREAKDOWN.md`: ficha de T6-07 marcada como hecha, con lo recortado. Sin cambios de versión en `docs/`.

## 3. Trazabilidad

RF-25 → T5-04 y T6-07 → AT-10 (unitarias y E2E). La matriz ya contiene la fila; no hay filas nuevas. RF-35 queda sin cubrir desde el detalle (ver §6).

## 4. Estado del proyecto

Ficha de TASK_BREAKDOWN marcada como hecha. `changes/INDEX.md` regenerado.

## 5. Desviaciones

- Sin selector de estado (RF-35) ni hueco para T6-13 (DA-1 y DA-2, recorte de entrega acordado con Dani). Se editan solo las marcas de la ficha, no sus criterios.
- Una línea de simulación en la prueba de la vista del detalle de T6-06 (ver `07-verification.md` §6).

## 6. Trabajo nuevo propuesto

- T6-07b: selector de estado en el detalle (RF-35, AT-29). Motivo: sin él, el administrador solo mueve tickets desde el tablero del responsable, que no ve los de otros.
- Reforzar el E2E de CA-6 con una señal visible del detalle tras clasificar.
- Devolver el foco a una zona estable del detalle tras reintentar (M1 de la revisión).

## 7. Pull request

[PR 46](https://github.com/ec-dani/fusuma/pull/46): `feat(detalle): reintentar la clasificación desde el detalle [T6-07]`.
