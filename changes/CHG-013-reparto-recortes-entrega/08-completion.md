# Cierre · CHG-013 · Reparto para la entrega: recortes del MVP y dependencias de T8

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

`docs/` recoge el reparto para la entrega (MVP_SCOPE DM-11): quedan fuera T6-11 y T7-01, se recortan T6-05 y T6-07, T7-04 y T7-05 se ejecutan juntas, se añade T5-06 y cambian las dependencias de T8.

## 2. Documentación actualizada

MVP_SCOPE v1.3, TASK_BREAKDOWN v1.8, FUNCTIONAL_REQUIREMENTS v1.5, ACCEPTANCE_TESTS v1.5, TEST_PLAN v1.12, TRACEABILITY_MATRIX v1.7, IMPLEMENTATION_PLAN v1.4, DEPLOYMENT_PLAN v1.4, ARCHITECTURE v1.6, PRODUCT_SPEC v1.2 y DEFINITION_OF_DONE v1.6. El README no cambia.

## 3. Trazabilidad

RF-02 y RF-06 → T5-06 → TP-24. REV-10 cubre los criterios de este cambio. Las filas de RF-01, RF-02, RF-06, RF-18, RF-35, RF-37 y SEC-07 de TRACEABILITY_MATRIX están actualizadas.

## 4. Estado del proyecto

CHG-013 no es una tarea del backlog, así que no marca ninguna ficha. No cierra ningún hito; cambia la condición de H7 (IMPLEMENTATION_PLAN §3). INDEX regenerado.

## 5. Desviaciones

DEFINITION_OF_DONE no estaba en la especificación al aprobarla; se añadió a la §5 por el recuento del MVP. Los criterios de aceptación no cambian.

## 6. Trabajo nuevo propuesto

- Implementar T5-06 antes de T8-06 (ficha en TASK_BREAKDOWN).
- Retirar `@dnd-kit` en un cambio `deps`, después de la entrega.

## 7. Pull request

Título: `docs(alcance): reparto para la entrega y recortes del MVP [CHG-013]`. Pendiente del permiso de dani para el push y la PR.
