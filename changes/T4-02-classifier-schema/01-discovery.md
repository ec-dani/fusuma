# Discovery · T4-02 · Esquema de salida y normalización

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que la respuesta del modelo solo pueda convertirse en un resultado del clasificador si cumple el esquema de AI_SPECIFICATION §4, y que lo que pase llegue ya normalizado (motivo recortado, confianza a 3 decimales). Una respuesta que no cumpla se rechaza sin conservar ni mostrar su contenido.

## Por qué

- RF-08: la respuesta es estructurada y se valida contra un esquema (una de las cuatro categorías, confianza y motivo); una que no cumple no llega a la base de datos.
- RF-30: la confianza es un decimal en [0, 1], validado en el esquema de salida y otra vez en la base de datos.
- AI_SPECIFICATION §4: motivo primero (el modelo argumenta antes de decidir), tres campos obligatorios, sin propiedades adicionales, y las restricciones que el proveedor no aplique de forma nativa las valida Zod al recibir la respuesta.
- RN-09 y SEC-13: el contenido de una respuesta inválida no se guarda ni se registra; aquí, tampoco debe poder salir en el error de validación.

## Problema que resuelve

`src/server/classifier/` solo tiene el contrato C-06 (T4-01). Sin esquema, T4-05 (clasificador real) no tiene qué pasar a `Output.object` ni cómo validar y normalizar lo que devuelve el SDK, y T4-11 (correspondencia de categorías con la tabla `categories`) no tiene enumerado que comparar. Bloquea T4-05 y T4-11 y, por ellas, el resto de F4 y F5.

## Origen

Ficha `T4-02 · Esquema de salida y normalización` de [TASK_BREAKDOWN](../../docs/TASK_BREAKDOWN.md) (F4, tamaño S, depende de T4-01, fusionada con el PR #13). Alcance literal: «Esquema Zod estricto de la salida del modelo y su normalización». Criterios: orden `motivo`, `categoria`, `confianza`; sin propiedades adicionales; enumerado derivado de T3-01; motivo de 10 a 300 caracteres recortado; confianza en [0, 1] redondeada a 3 decimales (0,8234 → 0,823); `otros`, `1.4`, motivo vacío y propiedad extra son inválidos. Pruebas: AT-07 (U) y AT-08 (parte: esquema). Cubre RF-08 y RF-30. Tercera tarea del carril L2 ([MVP_SCOPE](../../docs/MVP_SCOPE.md) §6.3), con T4-01 ya fusionada.

## Fuera de alcance

| Qué | Por qué o quién lo hace |
| --- | --- |
| Llamar a AI SDK, pasar el esquema a `Output.object` y traducir `NoObjectGeneratedError` a `invalid_output` | T4-05 |
| Los 3 intentos con salida inválida (AT-08, parte de reintentos y de «no se guarda nada») | T4-06 y T5-01 |
| Que la respuesta no aparezca en los logs | T4-07 (TP-05) |
| Comparar el enumerado con la tabla `categories` | T4-11 (AT-42), que necesita T2-08 |
| Aplicar la clasificación y las columnas `numeric(4,3)` y `CHECK` de la base de datos | T3-07 y T2-04 (AT-07, parte de base de datos) |
| Prompt y mensaje | T4-03 |
| Campo `resumen` y marca de manipulación (RF-43, §11) | Extensiones previstas, fuera de esta versión |

## Preguntas abiertas

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | ¿Se cuentan los 10 a 300 caracteres antes o después de recortar? | AI_SPECIFICATION §4 | DA en la especificación (propuesta: después de recortar, porque lo que se guarda es el motivo recortado). |
| 2 | ¿Cómo se redondea a 3 decimales sin errores de coma flotante (por ejemplo 0,8235) y qué pasa con `NaN`, `Infinity` y cadenas numéricas? | AI_SPECIFICATION §4, DATA_MODEL §3.3 | Decisión de diseño en la especificación (propuesta: `Math.round(x * 1000) / 1000`, y los no finitos y las cadenas son inválidos). |
| 3 | El esquema se pasa también al proveedor (`Output.object`): ¿puede llevar el recorte y el redondeo sin romper la conversión a JSON Schema? | AI_SPECIFICATION §2.1, §4; guía de Zod 4 | DA en la especificación (propuesta: dos piezas, el esquema de formato que va al proveedor y la normalización que se aplica al recibir; comprobar con la prueba de la conversión a JSON Schema). |
| 4 | ¿Qué devuelve la validación cuando falla? Un error de Zod trae el valor recibido y podría filtrar la respuesta (RN-09). | AI_SPECIFICATION §7, RN-09, SEC-13 | Decisión de diseño en la especificación (propuesta: resultado `{ ok: false }` sin detalle; nunca un `ZodError`). |
| 5 | ¿Dónde vive el enumerado? CA-8 de T3-01 prohíbe Zod en `src/domain/`. | Cierre de T3-01 §6 | Resuelta: en `src/server/classifier/schema.ts`, derivado de `CATEGORY_CODES`. |
| 6 | Los nombres de campo del modelo son en español (`motivo`, `categoria`, `confianza`) y los del contrato C-06 en inglés (`reason`, `category`, `confidence`). ¿Quién traduce? | AI_SPECIFICATION §1.1, §4 | Decisión de diseño en la especificación (propuesta: la normalización devuelve ya los nombres del contrato; T4-05 solo añade modelo, versión, intentos y latencia). |
