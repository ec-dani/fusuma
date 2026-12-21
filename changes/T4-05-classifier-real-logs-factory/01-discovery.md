# Discovery · T4-05 · Clasificador real, logs y factoría

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Cerrar el clasificador de F4 con las tres piezas que quedan encadenadas: el intento real sobre AI SDK con la traducción de errores a los códigos del contrato (T4-05), los logs estructurados de cada llamada sin contenido (T4-07) y la factoría `getClassifier()` que elige falso o real según la configuración y compone intento, reintentos y logs (T4-08).

Es un **cambio agrupado** `T4-05`, como pidió Dani el 21/12/2026 («lo mismo que antes, intenta agrupar T4-05 con alguna más»). Se agrupan porque T4-07 y T4-08 solo esperaban a T4-05 y T4-06 y T4-04 (ya fusionadas con el PR 21), las tres tocan solo `src/server/classifier/` y sus pruebas, y T4-07 y T4-08 cuestan poco (tamaño S). Dentro del cambio el orden es T4-05 → T4-07 → T4-08, como en DM-10. Quedan fuera T4-09 (necesita la revisión de etiquetas de Dani), T4-10 y T4-13 (dependen de T4-09 y de la clave de Dani).

## Por qué

- RF-07, RF-08, RNF-03, SEC-10: el clasificador real sobre AI SDK con salida estructurada y modelo por configuración.
- RF-10, RF-38: los errores del SDK se traducen a los seis códigos cerrados de AI_SPECIFICATION §7 para que T4-06 reintente y T5-01 fije el estado.
- RNF-13, SEC-13: una línea de log por llamada sin asunto, cuerpo ni respuesta del modelo (TP-05).
- AD-08, RNF-03, SEC-18: una sola puerta, `getClassifier()`, para obtener el clasificador; el resto del código no importa `ai`.

## Problema que resuelve

Hoy existen el contrato, el esquema, los reintentos, el falso y el prompt, pero nada llama al modelo ni elige entre falso y real. Bloquea T5-01 (servicio), T4-10 y T4-13 (evaluación) y el ensayo con el modelo real de T7-04.

## Origen

Fichas `T4-05`, `T4-07` y `T4-08` de [TASK_BREAKDOWN](../../docs/TASK_BREAKDOWN.md) (F4). Carril L2 de [MVP_SCOPE](../../docs/MVP_SCOPE.md) §6.3. Agrupación pedida por Dani el 21/12/2026.

| Tarea | Alcance de la ficha | Depende de |
| --- | --- | --- |
| T4-05 | Un intento con `generateText` y `Output.object` a través de AI Gateway; `model_id` y `warnings` de la respuesta; errores traducidos a `invalid_output`, `timeout`, `rate_limited` (con `retry-after`), `provider_error`, `refused` y `config_error`; pruebas con el modelo simulado de AI SDK (AT-06, AT-43 parte modelo, un caso por código); el PR enlaza la documentación de la versión exacta de `ai`. | T1-05, T4-02, T4-03 (en `main`) |
| T4-07 | Una línea JSON por llamada al modelo con ticket, modelo, versión del prompt, intento, latencia, tokens, resultado y código de error; TP-05 con centinelas (también la parte de logs de AT-08). | T4-05, T4-06 |
| T4-08 | `getClassifier()` según `CLASSIFIER_MODE` de la configuración validada; compone intento, reintentos y logs; una instancia por proceso; prueba de selección de modo (AT-43). | T4-04, T4-07 |

## Fuera de alcance

| Qué | Por qué o quién lo hace |
| --- | --- |
| Servicio de clasificación, concurrencia y detención del lote por `config_error` | T5-01 |
| Aplicar el resultado a la base de datos | T3-06, T3-07 (carril L1) |
| Conjunto sintético, `eval:classifier` y la primera validación con el modelo real | T4-09, T4-10, T4-13 |
| Elegir el modelo (`D-07`) | T4-12, lo decide Dani |
| Llamar al modelo real en cualquier prueba | Prohibido (TEST_PLAN §1) |
| Cualquier cambio de texto del prompt | Sube la versión (clasificador-v2) |
| Las mejoras menores anotadas en T4-06 (`Object.hasOwn` en el falso, tope de `latencyMs`) | Trabajo nuevo; solo se toca lo que T4-05 necesita de retry (DA-3) |

## Preguntas abiertas

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | El log pide el número de intento, pero el contrato (C-06) y el intento real no lo conocen: los reintentos viven en otro módulo. | AI_SPECIFICATION §10, `retry.ts` | DA en la especificación. |
| 2 | ¿De dónde sale el `modelId` de una llamada fallida, que `ClassificationFailure` no lleva? | `contract.ts`, §10 | DA en la especificación (propuesta: del modelo configurado). |
| 3 | T4-06 dejó anotado que el tope de `retry-after` debe valer solo para `rate_limited` y que `retryAfterMs` se normalice. | `08-completion.md` de T4-06 §6 | DA en la especificación; entra en este cambio porque lo produce T4-05. |
| 4 | ¿Dónde se comprueba que `CLASSIFIER_MODE=fake` no arranca con `VERCEL_ENV=production`? | ARCHITECTURE §7.1, AT-43 | Ya lo hace la configuración (T1-05); la factoría solo lee `getConfig()`. Sin pregunta nueva. |
| 5 | La regla de agrupación de DP-08. | IMPLEMENTATION_PLAN DP-08 | Se repite la excepción de T4-06 (DA en la especificación). |
