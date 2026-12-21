# Cierre · T4-02 · Esquema de salida y normalización

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

Se añade `src/server/classifier/schema.ts`: el esquema Zod estricto de la salida del modelo (`motivo`, `categoria`, `confianza`, en ese orden, sin propiedades extra y con el enumerado de `CATEGORY_CODES`) y `parseClassifierOutput`, que valida y normaliza (motivo recortado de 10 a 300 caracteres, confianza de 0 a 1 redondeada a 3 decimales) y devuelve los nombres del contrato C-06 o exactamente `{ ok: false }`, sin la respuesta y sin lanzar. No hay cambio visible para el usuario; desbloquea T4-05 y T4-11.

## 2. Documentación actualizada

- `docs/AI_SPECIFICATION.md`: viñeta «Forma en código» en §4. Versión «pendiente» (la sube la consolidación).
- `docs/TASK_BREAKDOWN.md`: ficha de T4-02 marcada como hecha.

## 3. Trazabilidad

RF-08 → T4-02 → AT-07, AT-08 (CA-1 a CA-8). RF-30 → T4-02 → AT-07, AT-08 (CA-3). RN-09 → T4-02 → AT-08 (CA-7). `docs/TRACEABILITY_MATRIX.md` no se toca: no figuraba en la §7 de la especificación y las filas de RF-08 y RF-30 ya citan T4-02.

## 4. Estado del proyecto

Ficha de T4-02 marcada como hecha con sus tres casillas. Contribuye al hito de F4 (clasificador), que sigue abierto hasta T4-13. `changes/INDEX.md` regenerado con `index`.

## 5. Desviaciones

Ninguna respecto a lo aprobado. Se añadieron al plan P5 (corregir el tipado de una prueba tras un fallo de `typecheck` en `verify`) y P6 (hallazgo S1 de la revisión de seguridad), sin cambiar los criterios de aceptación.

## 6. Trabajo nuevo propuesto

- **T4-05 no registra excepciones de la respuesta del modelo** y llama siempre a `parseClassifierOutput` en lugar de leer el JSON a mano; pasa `classifierOutputSchema` a `Output.object`.
- **T4-11** compara `z.toJSONSchema(classifierOutputSchema).properties.categoria.enum` (o `CATEGORY_CODES`) con `categories.code`.
- **Limpieza de pruebas:** 3 avisos de lint por variables `_motivo`, `_categoria` y `_confianza` sin usar en `schema-reason.test.ts` (hallazgo M1).

## 7. Pull request

[PR 16](https://github.com/ec-dani/fusuma/pull/16): `feat(classifier): esquema de salida y normalización [T4-02]`.
