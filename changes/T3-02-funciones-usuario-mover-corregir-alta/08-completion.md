# Cierre · T3-02 · Funciones move_ticket, mark_ticket_seen, correct_ticket_category y create_manual_ticket

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

Cuatro funciones de Postgres nuevas, ejecutables solo por usuarios autenticados: `move_ticket` y `mark_ticket_seen` (T3-02), `correct_ticket_category` (T3-03) y `create_manual_ticket` (T3-05). Todas son `SECURITY DEFINER`, bloquean la fila, reproducen a mano la visibilidad, escriben un evento por cambio y devuelven un código de error de dominio uniforme. No hay pantallas ni Server Actions todavía (T3-10 y T3-12 las usarán).

## 2. Documentación actualizada

`docs/DATA_MODEL.md` §5 y §5.1: contrato C-05 de los comandos de usuario (valores de retorno, orden de comprobaciones, visibilidad, forma de los eventos, recorte de `create_manual_ticket`). Versión nueva: pendiente (no es un cambio `docs`); la sube la consolidación. `docs/TASK_BREAKDOWN.md`: fichas T3-02, T3-03 y T3-05 con estado «hecha».

## 3. Trazabilidad

RF-05, RF-15, RF-18, RF-28, RF-29, RF-35, RF-36 → T3-02, T3-03, T3-05 → AT-12, AT-15, AT-16, AT-17, AT-18, AT-20, AT-29, AT-32, AT-41, TP-04 (detalle en `07-verification.md` §2). Sin filas nuevas en TRACEABILITY_MATRIX: los ids ya figuraban con estas tareas.

## 4. Estado del proyecto

Fichas T3-02, T3-03 y T3-05 marcadas como hechas en el cambio T3-02. Contribuyen a la oleada 10 (funciones de Postgres del MVP); T3-04 sigue fuera del MVP. `changes/INDEX.md` regenerado con `index`.

## 5. Desviaciones

Se añadieron dos tareas al plan sin cambiar los criterios: P8 (endurecimiento tras la revisión de seguridad: visibilidad en el `WHERE` antes del bloqueo, y pruebas que faltaban) y P9 (formato de pruebas hallado por `verify`). El plan lo registra en `04-plan.md`.

## 6. Trabajo nuevo propuesto

Decisión de calidad de dato abierta (S4 de la revisión de seguridad): el recorte de `create_manual_ticket` no quita espacios Unicode como NBSP o U+200B. Propuesta: aceptarlo en el MVP y valorar un recorte Unicode si aparece en datos reales. No se hace aquí.

## 7. Pull request

Pendiente: se abre tras el permiso de Dani para el push. Título propuesto: `feat(db): funciones de usuario mover, marcar visto, corregir categoría y alta manual [T3-02]` (cita T3-03 y T3-05 en el cuerpo).
