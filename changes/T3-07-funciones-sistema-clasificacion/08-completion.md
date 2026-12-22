# Cierre · T3-07 · Funciones de sistema `apply_ticket_classification` y `record_classification_failure`

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

Dos funciones de Postgres, `apply_ticket_classification` y `record_classification_failure`, aplican el resultado del modelo o registran el fallo solo si el ticket sigue sin clasificar, con bloqueo de fila, validación de argumentos y un evento por cambio; solo `service_role` puede ejecutarlas. Sobre ellas, el servicio `classifyTickets` (`src/server/tickets/classify-tickets.ts`) clasifica una lista de tickets con concurrencia limitada, detiene el lote ante `config_error` y devuelve un informe con recuentos y duración. Cambio agrupado de T3-07 y T5-01 (DM-10).

## 2. Documentación actualizada

- `docs/DATA_MODEL.md`: §5 (convención de errores `P0001` con el código de dominio como mensaje) y §5.2 (firmas, efectos, orden de errores y detalle del evento de las dos funciones). La versión de la línea `Estado` la sube la consolidación (HARNESS_SPEC §3.6), no este cambio.
- `docs/TASK_BREAKDOWN.md`: fichas T3-07 y T5-01 marcadas como hechas.
- README: sin cambios (no cambia arranque, scripts ni variables).

## 3. Trazabilidad

- RF-09, RF-13, RF-14, RF-29, RF-30, SEC-03 → T3-07 → AT-07, AT-10, AT-13, AT-14, AT-32 (CA-1 a CA-9, CA-17).
- RF-10, RF-14, RF-38, RNF-10 → T5-01 → AT-05 (servicio y con la base), AT-10 (servicio), TP-06 (CA-10 a CA-16).
- `TRACEABILITY_MATRIX` ya relaciona estos requisitos con T3-07 y T5-01 y con esas pruebas; no se añaden filas.

## 4. Estado del proyecto

- Fichas T3-07 y T5-01 de TASK_BREAKDOWN marcadas como hechas en el cambio T3-07 (22/12/2026), con sus criterios marcados.
- Contribuyen al hito de la clasificación automática de tickets (IMPLEMENTATION_PLAN §3); queda pendiente T5-02 (importación, necesita T3-06 del carril L2).
- `changes/INDEX.md` regenerado con `index`.

## 5. Desviaciones

- Se añadió la tarea P8 tras la aprobación por un hallazgo de `verify`: AT-41 listaba solo las migraciones anteriores y TP-04 (`tp-04-trigger-functions`) exigía que toda función de `public` no fuera `SECURITY DEFINER`. Se añadió la migración a AT-41 y se acotó TP-04 a funciones de trigger (`prorettype = trigger`), como decía su título, sin quitar aserciones; las funciones de sistema las cubren AT-32 y `tp-04-catalog`. **Decisión para tu revisión:** si prefieres otra salida (por ejemplo, una lista explícita de funciones `SECURITY DEFINER` permitidas en TP-04), se cambia en un cambio aparte.
- No cambian los criterios de aceptación aprobados.

## 6. Trabajo nuevo propuesto

- **Informe del servicio más robusto** (S3, S4, S5, M3 de las revisiones): incluir el código del primer error de la base en el informe (nunca el mensaje ni datos del ticket), contar como «ya clasificado» un `record_classification_failure` que devuelve `false` y capturar excepciones de `classify` o `rpc`. Refs: CA-12, CA-14, DA-5. Mejor junto a T5-02, que reutiliza el servicio.
- **Alinear T3-02 a T3-06 (carril L2) con DA-1** (errores `P0001` con el código de dominio como mensaje), ya recogido en DATA_MODEL §5.
- **Comentario obsoleto en `tests/db/security/tp-04-catalog.test.ts`** («pasa en vacío para las funciones que aún no existen»), M1 de la revisión de código; arreglarlo en el siguiente cambio que toque ese fichero.
- **Prueba nombrada de `SECURITY DEFINER` y `search_path` para las dos funciones** (S1): hoy las cubre la auditoría genérica de `tp-04-catalog`.

## 7. Pull request

[PR 28](https://github.com/ec-dani/fusuma/pull/28) · `feat(db): funciones de sistema de clasificación y servicio de clasificación [T3-07]`
