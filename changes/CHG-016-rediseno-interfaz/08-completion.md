# Cierre · CHG-016 · Rediseño de la interfaz y arrastre en el tablero

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

La interfaz se rediseña entera con tokens propios en modo claro y oscuro: cabecera fija con navegación por rol, tablero responsive (carrusel en móvil, 2 columnas en tableta y 4 en escritorio), administración con KPI, filtros en rejilla y tabla o tarjetas según el ancho, detalle en dos columnas con barra de confianza e historial en línea de tiempo, y login, alta manual, error y 404 como tarjetas. El tablero añade arrastrar y soltar con `@dnd-kit/core` como segunda vía junto al menú «Mover a…», que se conserva como vía de teclado. No hay dependencias nuevas ni cambios en `src/server/**`, `src/domain/**` ni `supabase/**`.

## 2. Documentación actualizada

- `docs/FUNCTIONAL_REQUIREMENTS.md` (pendiente): RF-18 con el arrastre como segunda vía; cita TP-25.
- `docs/ARCHITECTURE.md` (pendiente): §2, fila UI, `@dnd-kit/core` desde CHG-016.
- `docs/TEST_PLAN.md` (pendiente): TP-25, TP-26 y REV-11.
- `docs/TRACEABILITY_MATRIX.md` (pendiente): filas RF-18, RNF-10, RNF-11 y RNF-12 y nota de CHG-016.
- `docs/TASK_BREAKDOWN.md` (pendiente): nota en la ficha T6-05, cuyo T6-05b (arrastre) hace este cambio.

La versión queda `pendiente` porque el cambio es `feature` (DEFINITION_OF_DONE §2.1). README sin cambios: ni arranque, ni scripts, ni variables.

## 3. Trazabilidad

- RF-18, RNF-10, RNF-11 → CHG-016 P3 y P4 → TP-25 (`tests/unit/components/board/interactive-board.test.ts`, `board-moves.test.ts`, `drag-announcements.test.ts`) y AT-20, AT-21 en `test:e2e:db`.
- RNF-11, RNF-12, SEC-11, SEC-19, TP-15 → CHG-016 P1 a P8 → TP-26 (`tests/unit/components/ui-contracts.test.ts` y las pruebas TP-26 añadidas a cada componente).
- RNF-11, DP-15 → CHG-016 P8 → REV-11 (`rev-11.md`, salida literal).

TRACEABILITY_MATRIX: TP-25, TP-26 y REV-11 añadidos a las filas de RF-18, RNF-10, RNF-11 y RNF-12, más una nota de CHG-016 en la cabecera.

## 4. Estado del proyecto

CHG-016 no tiene ficha propia en TASK_BREAKDOWN. La ficha T6-05 (ya hecha) recibe una nota: su trabajo nuevo T6-05b, el arrastre, queda hecho aquí. Contribuye al hito de interfaz de `IMPLEMENTATION_PLAN` §3, ya cumplido por T6-05 a T6-10; no abre ni cierra ningún hito. Por DA-2, la fusión no bloquea la entrega: si coincide con T8-05, va después. `changes/INDEX.md` regenerado.

## 5. Desviaciones

- P8 añadió dos arreglos en `board-view.tsx`, cada uno con su prueba TP-26. El primero, el `aria-label` exacto del `h2` de cada columna, vino de dos fallos de `test:e2e:db`. El segundo, columnas `relative`, vino del desborde móvil de 902 px y 974 px que midió REV-11. Su RED se vio a mano y no está en `06-tdd-log.md`, porque P8 es «TDD: no aplica» (nota del cambio, hallazgo I1 de la revisión).
- Dos pruebas E2E ajustadas sin relajar: `admin.spec.ts` busca «Confianza 069» dentro de la tabla, porque la lista de administración pinta a la vez la tabla de escritorio y las tarjetas móviles (una de las dos oculta por CSS), y `manual-ticket.spec.ts` pulsa «Nuevo ticket» dentro de `main`, porque la cabecera tiene un enlace con el mismo nombre.
- P9, añadida tras abrir el PR a petición de Dani: la marca visible pasa de «Fusuma» a «Nomadia Travel» (título de la pestaña, cabecera y login), con TP-26. Identificadores, README y `docs/` siguen diciendo Fusuma. REV-11 no se repitió con el nombre nuevo (ver `07-verification.md` §4).
- REV-11 no mide `error.tsx`: solo aparece ante un fallo del servidor y comparte la tarjeta de `not-found.tsx`, que sí se midió.

## 6. Trabajo nuevo propuesto

- **Teclado de columna a columna en el arrastre.** Motivo: `KeyboardSensor` mueve 25 px por pulsación y las instrucciones dicen «muévela con las flechas»; un `coordinateGetter` que salte entre columnas haría útil el arrastre por teclado (hallazgo M2 de la revisión). Hoy la vía de teclado es «Mover a…». Referencias: RF-18, RNF-11, TP-25.
- **Medición de `error.tsx` en REV-11**, con una ruta de prueba que fuerce el error, si se quiere cubrir esa pantalla con la misma evidencia. Referencias: REV-11.

## 7. Pull request

Título: `feat(interfaz): rediseño de la interfaz y arrastre en el tablero [CHG-016]`

Enlace: https://github.com/ec-dani/fusuma/pull/54
