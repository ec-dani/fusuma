# Cierre · T6-05 · Mover tarjetas con arrastre, teclado y actualización optimista

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

Cada tarjeta del tablero tiene un botón «Mover a…» con un menú accesible por teclado que cambia el estado del ticket. El cambio es optimista: la tarjeta se mueve al instante y, si el servidor lo rechaza, vuelve a su columna y aparece un aviso. Tras mover, el foco vuelve al botón de la tarjeta. No hay arrastre (DA-1).

## 2. Documentación actualizada

`docs/TASK_BREAKDOWN.md`: ficha de T6-05 marcada como hecha, con el recorte del arrastre. Sin cambios de versión en `docs/` (el cambio es `feature` y no toca contratos).

## 3. Trazabilidad

RF-18 → T6-05 → AT-20 (unitarias y E2E) y AT-21 (unitarias y E2E); RNF-09, RNF-10 y RNF-11 → T6-05 → AT-20 y AT-21. La matriz ya contenía estas filas; no hay filas nuevas.

## 4. Estado del proyecto

Ficha de TASK_BREAKDOWN marcada como hecha. `changes/INDEX.md` regenerado. El arrastre no entra en el MVP recortado.

## 5. Desviaciones

- Sin arrastre ni `@dnd-kit` (DA-1, acordado con Dani en el reparto de entrega); el criterio «sensores de puntero y teclado» de la ficha queda cumplido solo en el teclado y el menú.
- `runMove` recibe también `columns` (para saltar el caso «ya está en esa columna»); la especificación decía lo contrario, sin efecto en los criterios.

## 6. Trabajo nuevo propuesto

- T6-05b: arrastre con `@dnd-kit` y sus efectos en AT-20 y AT-21. Motivo: criterio de la ficha original recortado por plazo.
- Aserción unitaria de `data-move-toggle` en `MoveMenuView`: hoy solo la cubre el E2E de teclado.

## 7. Pull request

[PR 47](https://github.com/ec-dani/fusuma/pull/47): `feat(tablero): mover tarjetas con el menú «Mover a…» [T6-05]`.
