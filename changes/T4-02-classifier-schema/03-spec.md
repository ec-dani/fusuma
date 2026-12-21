# Especificación · T4-02 · Esquema de salida y normalización

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Crear en `src/server/classifier/schema.ts` el esquema Zod estricto de la salida del modelo (AI_SPECIFICATION §4) y `parseClassifierOutput`, que valida y normaliza una respuesta y no revela su contenido si falla. Contexto: [01-discovery.md](01-discovery.md); impacto: [02-impact.md](02-impact.md).

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RF-08 | Respuesta estructurada validada contra un esquema | Existente | FUNCTIONAL_REQUIREMENTS · AI_SPECIFICATION §4 |
| RF-30 | Confianza en [0, 1] validada en el esquema | Existente | FUNCTIONAL_REQUIREMENTS · AI_SPECIFICATION §4 |
| RN-09 | La respuesta inválida no se guarda | Existente | DOMAIN_MODEL §8 |
| — | Forma en código del esquema y de su validación | Nuevo | AI_SPECIFICATION §4 (viñeta «Forma en código») |

## 3. Criterios de aceptación

Las pruebas son de nivel U, en `tests/unit/classifier/`. Cada título empieza por el id de su prueba: AT-07 para lo que normaliza y entrega, AT-08 para lo que rechaza.

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado `classifierOutputSchema`, cuando se convierte con `z.toJSONSchema`, entonces tiene exactamente las propiedades `motivo`, `categoria`, `confianza` en ese orden, las tres obligatorias, y `additionalProperties: false`. | AT-08 (esquema) | U |
| CA-2 | Dado el enumerado de `categoria`, cuando se compara, entonces es el mismo conjunto y orden que `CATEGORY_CODES` de C-04; las cuatro categorías se aceptan; `otros`, `Reservas`, la cadena vacía y `null` se rechazan. | AT-08 (esquema) | U |
| CA-3 | Dada una confianza, cuando se valida, entonces `0,8234` queda en `0,823`, `0,8236` en `0,824`, `0,9996` en `1`, `0` y `1` se aceptan sin cambio, y `1.4`, `1.0004`, `-0.1`, `-0.0004`, `NaN`, `Infinity`, `"0.8"` y `null` se rechazan: el rango se comprueba sobre el valor recibido, antes de redondear. | AT-07 y AT-08 (esquema) | U |
| CA-4 | Dado un motivo, cuando se valida, entonces se recorta de espacios antes de contar; de 10 a 300 caracteres tras recortar se acepta (y se entrega recortado); de 9 o de 301, vacío, solo espacios y `null` se rechazan. | AT-07 y AT-08 (esquema) | U |
| CA-5 | Dado un objeto al que falta un campo, que trae una propiedad extra, o un valor que no es un objeto (texto JSON, `null`, lista, número), cuando se valida, entonces se rechaza. | AT-08 (esquema) | U |
| CA-6 | Dada la respuesta `{ motivo, categoria: "facturacion", confianza: 0.8234 }`, cuando se pasa por `parseClassifierOutput`, entonces devuelve `{ ok: true, value: { reason, category: "facturacion", confidence: 0.823 } }`, con los nombres del contrato C-06; y el tipo de `value` es asignable a los campos `reason`, `category` y `confidence` de `ClassificationSuccess`. | AT-07 (U) | U |
| CA-7 | Dada una respuesta inválida que contiene un texto centinela, cuando se pasa por `parseClassifierOutput`, entonces el resultado es exactamente `{ ok: false }` y su serialización no contiene el centinela; la función no lanza ante `undefined`, `null`, texto, números, listas, objetos con prototipo nulo ni un `BigInt`. | AT-08 (esquema) | U |
| CA-8 | Dado `src/server/classifier/schema.ts`, cuando se leen sus importaciones, entonces solo son `zod` y `../../domain/categories`, y no hay `require(` ni `import(`. | AT-08 (esquema) | U |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Un solo esquema, con `.trim()` en el motivo y `.overwrite(redondeo)` en la confianza; es el mismo que se pasa a `Output.object`. | Comprobado con el Zod instalado: la conversión a JSON Schema conserva el orden, los límites y `additionalProperties: false`, sin transformaciones que rompan. Una sola fuente. | Dos esquemas (formato para el proveedor y normalización aparte): se desincronizarían. |
| DD-2 | El redondeo es `Math.round(x * 1000) / 1000`. Solo se aceptan números finitos; las cadenas numéricas no se convierten (DA-2). El rango se valida antes de redondear, así `1.0004` no se corrige a `1`. | Es el de AI_SPECIFICATION §4 y da `0,823` para `0,8234`. Aceptar `"0.8"` ocultaría un modelo que no respeta el esquema. | Coerción de tipos de Zod: más permisiva que la especificación. |
| DD-3 | La longitud del motivo se cuenta tras recortar (DA-1). | Lo que se guarda es el motivo recortado; evita guardar un motivo de 10 espacios y una letra. | Contar antes: aceptaría motivos de menos de 10 caracteres reales. |
| DD-4 | `parseClassifierOutput` usa `safeParse` y devuelve `{ ok: false }` sin detalle; nunca expone el `ZodError`. | Un `ZodError` incluye el valor recibido y las rutas (RN-09, SEC-13). | Devolver las issues de Zod para depurar: permite que texto del modelo llegue a un log. |
| DD-5 | `parseClassifierOutput` devuelve los nombres del contrato C-06 (`reason`, `category`, `confidence`); `classifierOutputSchema` conserva los españoles del modelo. | El modelo ve `motivo`, `categoria`, `confianza`; el resto del código, inglés (convenciones del proyecto). T4-05 solo añade modelo, versión, intentos y latencia. | Dejar la traducción a T4-05: la repetirían T4-05 y el clasificador falso. |
| DD-6 | El enumerado sale de `z.enum(CATEGORY_CODES)`. | Una sola fuente de categorías (C-04); T4-11 comprobará que coincide con la tabla. | Lista propia: se desincroniza (R-06). |

## 5. Contratos

- **Usa:** C-04 (`CATEGORY_CODES`, `CategoryCode`) y C-06 (el tipo de `ClassificationSuccess`), ambos congelados.
- **No crea ni cambia** ningún contrato de IMPLEMENTATION_PLAN §5. `classifierOutputSchema` y `parseClassifierOutput` los consumen T4-05 y T4-11.

## 6. Fuera de alcance

Lo de [01-discovery.md](01-discovery.md) § «Fuera de alcance»: llamada a AI SDK y traducción de sus errores (T4-05), reintentos (T4-06), logs (T4-07), enumerado frente a la tabla (T4-11), columnas de la base de datos (T2-04, T3-07) y prompt (T4-03).

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/AI_SPECIFICATION.md` | Borrador v3 | pendiente | §4: viñeta «Forma en código» (esquema exportado, `parseClassifierOutput`, nombres del contrato, fallo sin detalle, recorte antes de contar). |

## 8. Decisiones abiertas

> **DA-1.** ¿Se cuentan los 10 a 300 caracteres del motivo antes o después de recortar? **Propuesta:** después, porque lo que se guarda es el motivo recortado. Alternativa: antes de recortar, que dejaría pasar un motivo con menos de 10 caracteres reales.

> **DA-2.** ¿Qué hace la normalización con una confianza que el modelo devuelve fuera de rango o como texto? **Propuesta:** rechazarla (`invalid_output`) y no corregirla (`1.4` no pasa a `1`; `"0.8"` no pasa a `0.8`), como pide la ficha y AT-08. Alternativa: acotar al rango; ocultaría un modelo que no sigue el esquema y falsearía la señal de baja confianza.

> **DA-3.** ¿Con qué id se titula la prueba de pureza de `schema.ts` (CA-8)? **Propuesta:** `AT-08`, porque es una parte de «el esquema rechaza lo que no cumple» y la ficha solo cita AT-07 y AT-08; TP-22 es de la pureza del contrato C-06 y no se amplía. Alternativa: ampliar TP-22 en TEST_PLAN §3.2 a `schema.ts`, lo que añade un documento a §7.
