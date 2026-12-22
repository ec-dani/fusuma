# Cierre · T6-06 · Detalle del ticket

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

Nueva pantalla `/tickets/[id]` con el correo como texto, la clasificación (categoría vigente y la del modelo si difiere, confianza, motivo y origen) y el historial; ticket ausente, ajeno o con id no válido da el mismo 404. El responsable que abre un ticket reasignado lo marca como visto desde el cliente al montar (nunca en el render ni en una precarga). El administrador puede corregir la categoría de un ticket clasificado, con un modal accesible de tres opciones si está Resuelto (T6-08). Deja el hueco `ticket-status-actions.tsx` para T6-07.

## 2. Documentación actualizada

- `docs/ARCHITECTURE.md` §4: línea `components/` (versión nueva `pendiente`, la sube la consolidación).
- `docs/TASK_BREAKDOWN.md`: fichas T6-06 y T6-08 marcadas como hechas.
- README: no cambia (sin scripts, variables ni arranque nuevos).

## 3. Trazabilidad

RF-09, RF-19, RF-36, RF-40 → T6-06 → AT-22, AT-37, TP-16, AT-18. RF-24, RF-33, RF-34 → T6-08 → AT-15, AT-16. Las filas de `TRACEABILITY_MATRIX` ya listaban estas tareas y pruebas; no hay ids nuevos.

## 4. Estado del proyecto

Fichas T6-06 y T6-08 de `TASK_BREAKDOWN` marcadas como hechas. Contribuyen al hito H6 de `IMPLEMENTATION_PLAN` §3, que sigue abierto (faltan T6-07, T6-12 y otras de F6). `changes/INDEX.md` regenerado.

## 5. Desviaciones

- P10 añadida al plan tras la revisión de código (Cancelar y Escape con la petición en curso); no cambia criterios.
- P8 y P9 son E2E sin TDD, con motivo en el plan; su resultado está anotado en `06-tdd-log.md`.
- Decisiones abiertas aplicadas con su propuesta (aprobadas con el cambio): DA-1 `<dialog>` nativo, DA-2 textos de la interfaz, DA-3 confianza con dos decimales, DA-4 el detalle no muestra «Reasignado».

## 6. Trabajo nuevo propuesto

- Comprobar a mano que `error.tsx` no muestra el mensaje interno en producción (hallazgo menor S1 de la revisión de seguridad; viene de T6-01).

## 7. Pull request

<!-- RELLENAR tras abrir el PR: enlace y título con el formato de DP-08. Título propuesto: feat(ui): detalle del ticket y corrección de categoría [T6-06] -->
