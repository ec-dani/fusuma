# Cierre · T5-02 · Servicio de importación

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

El sistema puede importar el pool de 50 correos de forma idempotente y clasificar los tickets pendientes con un informe (`importEmails`, C-10), y reintentar la clasificación de un ticket pendiente o fallido (`retryClassification`). Las dos operaciones se exponen como Server Actions de administrador (`src/server/actions/ingest.ts`) que comprueban `requireAdmin` antes de crear el cliente de sistema y el clasificador, y devuelven errores genéricos sin contenido de correos. Cubre T5-02 y T5-04 (cambio agrupado).

## 2. Documentación actualizada

- `docs/ARCHITECTURE.md` §5.1: informe de importación (C-10) y forma del resultado de las acciones (`{ ok, report }` o `{ ok: false, error, message }`). Sin subida de versión (la consolidación la sube).
- `docs/TASK_BREAKDOWN.md`: fichas T5-02 y T5-04 marcadas como hechas; criterio de `maxDuration = 300` movido a T6-11.
- README: sin cambios.

## 3. Trazabilidad

RF-01, RF-03, RF-04, RF-05, RF-14, RF-37, RNF-10 → T5-02 → AT-01, AT-02, AT-03, AT-05 (servicio y base). RF-02, RF-25, SEC-07, SEC-17 → T5-04 → AT-04, AT-10, TP-10. Las filas de TRACEABILITY_MATRIX ya listaban T5-02 y T5-04 para esos requisitos: no hay filas nuevas ni cambiadas.

## 4. Estado del proyecto

Fichas T5-02 y T5-04 de TASK_BREAKDOWN con «**Estado:** hecha en el cambio T5-02». Contribuye al hito del flujo de importación y clasificación (ruta crítica T5-01 → T5-02 → T5-04); queda cumplido cuando T6-07 y T6-11 usen estas acciones. `changes/INDEX.md` regenerado con `index`.

## 5. Desviaciones

- `maxDuration = 300` no se puede fijar sin la pantalla de administración (T6-11, DA-3): se entrega la constante `INGEST_MAX_DURATION_SECONDS` con su prueba y el criterio pasa a la ficha de T6-11.
- El resultado de las acciones añade `internal_error` y `message` respecto a DD-6 (hallazgo I3 de la revisión): documentado en ARCHITECTURE §5.1.
- Tarea P8 añadida al plan para el hallazgo I1 de la revisión de código.

## 6. Trabajo nuevo propuesto

- Bloqueo contra importaciones simultáneas desde administración (S1 de la revisión de seguridad): dos clics o dos administradores duplican el gasto de modelo, aunque el resultado sea correcto. Referencias: SEC-17. Solo si se quiere acotar el coste.
- Paginación de `listPendingEmailTickets` si el pool crece más allá del límite por defecto de PostgREST (M3).
- Verificación manual en Vercel de que la clave secreta no lleva prefijo `NEXT_PUBLIC_` (en T6-11 o T8-04).

## 7. Pull request

[PR 37](https://github.com/ec-dani/fusuma/pull/37) · `feat(import): servicio de importación y acciones de administrador [T5-02]`
