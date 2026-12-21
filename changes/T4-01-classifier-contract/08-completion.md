# Cierre · T4-01 · Contrato del clasificador

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

Se congela el contrato C-06 en `src/server/classifier/contract.ts`: la entrada (solo asunto y cuerpo, con `toClassifierInput`), el contexto de log `ClassifyContext`, los resultados correcto y de error, la interfaz `Classifier`, los seis códigos de error con su política de reintento, el único error que detiene el lote (`config_error`) y un mensaje breve fijo por código. No hay cambio visible para el usuario; desbloquea T4-02, T4-04, T4-05, T4-06, T4-07 y T5-01.

## 2. Documentación actualizada

- `docs/AI_SPECIFICATION.md`: §1.1 nueva (forma en código de C-06) y columna «Mensaje breve» en §7. Versión «pendiente» (la sube la consolidación).
- `docs/TEST_PLAN.md`: TP-22 en §3.2 y en la lista del MVP de §10. Versión «pendiente».
- `docs/TASK_BREAKDOWN.md`: ficha de T4-01 marcada como hecha, con TP-22 como prueba.

## 3. Trazabilidad

RF-07 → T4-01 → TP-22 (CA-1, CA-7). RF-08 → T4-01 → TP-22 (CA-6). RF-10 y RF-38 → T4-01 → TP-22 (CA-2 a CA-5). RN-09 → T4-01 → TP-22 (CA-5). `docs/TRACEABILITY_MATRIX.md` no se toca: no figuraba en la §7 de la especificación, y las filas de RF-07 y RF-08 ya citan T4-01. Añadir TP-22 allí queda para la consolidación.

## 4. Estado del proyecto

Ficha de T4-01 marcada como hecha con sus cuatro casillas. Contribuye al hito de la fase F4 (clasificador), que sigue abierto hasta T4-13. `changes/INDEX.md` regenerado con `index`.

## 5. Desviaciones

Ninguna respecto a lo aprobado. Una salvedad de evidencia: la prueba de CA-6 sobre el estrechamiento de `isClassificationSuccess` es débil (hallazgo I1 de la revisión, ver §6 de este documento).

## 6. Trabajo nuevo propuesto

- **T4-06 debe acotar `retryAfterMs`** antes de esperar y probarlo (aviso S2 de seguridad): una cabecera `retry-after` hostil no puede bloquear el lote.
- **T4-05 valida `reason` con Zod** (10 a 300 caracteres) antes de construir el éxito (aviso S3), y emite el log por intento con el `ticketId` del contexto (DD-7).
- **T3-07 compone `<código>: <mensaje>`** en SQL con los mensajes de AI_SPECIFICATION §7 y una prueba DB lo compara con `CLASSIFIER_ERROR_MESSAGES` (DA-5).
- **T5-01** reforzará la prueba del estrechamiento de `isClassificationSuccess` usándola sobre una unión sin estrechar (hallazgo I1).
- **T4-05 y T4-06** usan `CLASSIFIER_ERROR_MESSAGES` solo de lectura (aviso S1).
- La pureza de `contract.ts` se comprueba con una prueba; las reglas de lint de T1-03 deberían cubrir también `src/server/classifier/`.

## 7. Pull request

[PR 13](https://github.com/ec-dani/fusuma/pull/13): `feat(classifier): contrato del clasificador [T4-01]`.
