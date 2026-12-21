# Especificación · T4-05 · Clasificador real, logs y factoría

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Cambio agrupado `T4-05` con las tareas T4-05, T4-07 y T4-08 del backlog (DA-5). Crea en `src/server/classifier/`: `live.ts` (un intento sobre AI SDK y la traducción de errores), `provider-options.ts` (el único módulo de opciones propias del modelo), `log.ts` (la línea de log), `factory.ts` (composición según el modo) e `index.ts` (`getClassifier()`); y ajusta `retry.ts` (gancho `onAttempt` y tope de `retry-after` solo para `rate_limited`). Contexto: [01-discovery.md](01-discovery.md) y [02-impact.md](02-impact.md).

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RF-07 · RF-08 · SEC-10 | Entrada solo con asunto y cuerpo; salida estructurada | Existente | AI_SPECIFICATION §1, §3, §4 |
| RF-10 · RF-38 | Seis códigos de error y reintentos | Existente | AI_SPECIFICATION §7 |
| RNF-03 | Modelo por configuración; `model_id` de la respuesta | Existente | AI_SPECIFICATION §2.1 |
| RNF-13 · SEC-13 | Una línea de log por llamada sin contenido | Existente | AI_SPECIFICATION §10 |
| — | Forma en código de `live`, de la traducción de errores, del log y de la factoría | Nuevo | AI_SPECIFICATION §3, §7, §10 |
| — | Tope de `retry-after` solo con `rate_limited`; gancho `onAttempt` | Modificado | AI_SPECIFICATION §7 |
| DP-08 | Excepción del cambio agrupado `T4-05` | Modificado | IMPLEMENTATION_PLAN DP-08 (y la nota de TASK_BREAKDOWN §1, de registro) |

## 3. Criterios de aceptación

Todas las pruebas son unitarias en `tests/unit/classifier/`, con el modelo simulado de AI SDK (`MockLanguageModelV4` de `ai/test`), el falso y relojes y destinos de log falsos. Ninguna llama a la red ni al modelo real.

### T4-05 · Intento real (`live.ts`)

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado un modelo simulado que acierta, cuando se clasifica un asunto y un cuerpo, entonces, con la entrada de AT-06 (un cuerpo con `</cuerpo>` y `<b>`), la llamada al modelo simulado (`doGenerateCalls`) lleva el mensaje de sistema `SYSTEM_PROMPT`, un único mensaje de usuario igual a `buildUserMessage(entrada)` con `<` y `>` escapados y sin nombre, email ni fecha, `maxOutputTokens` 2000, el `reasoning` configurado, ninguna herramienta, ninguna temperatura, `topP` ni `seed`, y un formato de respuesta JSON con las propiedades `motivo`, `categoria` y `confianza` y sin propiedades adicionales; y un espía de `deps.generate` ve `timeout` 30000 ms y `maxRetries` 0. El contexto (`ticketId`) no llega al modelo. | AT-06 | U |
| CA-2 | Dada una respuesta válida, cuando se clasifica, entonces el resultado es un éxito con la categoría, la confianza (redondeada a 3 decimales) y el motivo (recortado) normalizados por `parseClassifierOutput`, `modelId` igual al `modelId` de la respuesta del modelo (no al configurado), `promptVersion` `clasificador-v1`, `attempts` 1, `latencyMs` con el reloj inyectado y `usage` con los tokens de entrada y de salida, o `null` si el modelo no los da. | AT-06, AT-43 | U |
| CA-3 | Dado un modelo configurado `creador/modelo` y un `deps.generate` falso que devuelve una respuesta sin `modelId`, cuando se clasifica, entonces `modelId` es el configurado (con `generateText` real el SDK ya rellena el id del modelo simulado). Dado un id `creador/modelo` válido, entonces el espía de `deps.generate` recibe esa misma cadena como `model`. | AT-43 (modelo) | U |
| CA-4 | Dada una respuesta con avisos del SDK, cuando se clasifica, entonces `onWarnings` recibe los tipos de los avisos y el contexto, el resultado no cambia y no se pasa `onWarning` a AI SDK; sin avisos no se llama. | AT-06 | U |
| CA-5 | Dado un modelo que devuelve texto que no es JSON o no cumple el esquema, o termina con `finishReason` `length` (también con el texto vacío), cuando se clasifica, entonces el resultado es `invalid_output`; con `finishReason` `content-filter` (con texto vacío, con texto no válido o con una salida válida), `refused`. La `finishReason` se comprueba antes de leer `output`. | AT-09 (traducción) | U |
| CA-6 | Dado un error con `name` `TimeoutError` o `AbortError`, un `GatewayTimeoutError` o un estado 408, cuando se clasifica, entonces el resultado es `timeout`. | AT-09 (traducción) | U |
| CA-7 | Dado un estado 429, cuando se clasifica, entonces el resultado es `rate_limited` con `retryAfterMs` leído de `retry-after-ms` o, si no está, de `retry-after` en segundos (`"2"` da 2000), primero en `error.responseHeaders` y, si faltan, en `error.cause.responseHeaders` (caso del Gateway); con una cabecera ausente, no numérica, infinita o negativa, `retryAfterMs` es `null`. | AT-09 (traducción) | U |
| CA-8 | Dado un estado 401, 403, 404, 400, 402, 422 o 424, un `LoadAPIKeyError`, un `NoSuchModelError` o un error sin `statusCode` con `name` `GatewayAuthenticationError` o `GatewayError`, cuando se clasifica, entonces el resultado es `config_error`; el estado se lee también de `error.cause.statusCode`. Dado un estado 500 o 503, un 409, un error de red u otro error desconocido, entonces es `provider_error`. | AT-09 (traducción) | U |
| CA-9 | Dado cualquier error, cuando se traduce, entonces la promesa no se rechaza, el resultado lleva `attempts` 1, la latencia del reloj inyectado, los tokens `null` o los de `NoObjectGeneratedError.usage` si es ese error (y los de la respuesta si falla `parseClassifierOutput`), y ningún campo del resultado contiene el mensaje del error ni el texto del modelo (centinelas). | AT-09, TP-05 | U |
| CA-10 | Dado `src/server/classifier/live.ts`, cuando se leen sus importaciones, entonces son exactamente `../config/schema` (solo tipos), `./contract`, `./prompt`, `./provider-options`, `./schema` y `ai`, sin `require(` ni `import(`; y `provider-options.ts` no importa nada y exporta `PROVIDER_OPTIONS`, vacío por defecto. | AT-06 | U |

### T4-05 · Ajustes de los reintentos (`retry.ts`, DA-3)

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-11 | Dado un error que no es `rate_limited` con `retryAfterMs` de 5000, cuando se clasifica con `withRetries`, entonces se reintenta con la espera de la política (el tope de 3 s solo vale para `rate_limited`). | AT-09 | U |
| CA-12 | Dado un `rate_limited` con `retryAfterMs` `NaN`, infinito o negativo, cuando se clasifica, entonces se trata como si no trajera `retry-after` (espera de la política) y el resultado conserva el valor recibido. | AT-09 | U |

### T4-07 · Logs (`log.ts` y gancho de `retry.ts`)

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-13 | Dado un `withRetries` con `onAttempt`, cuando se clasifica con 2 intentos, entonces se llama una vez por intento con el número de intento (1, 2), el contexto y el resultado de ese intento; un intento que lanza se informa como `provider_error`. `onAttempt` es síncrono y, si lanza, `withRetries` lo ignora: la clasificación no se pierde. | AT-08 | U |
| CA-14 | Dado el log de un éxito, cuando se emite, entonces es una sola línea JSON con exactamente las claves `event` (`classifier.call`), `ticketId`, `modelId`, `promptVersion`, `attempt`, `latencyMs`, `inputTokens`, `outputTokens`, `result` (`ok`) y `errorCode` (`null`); el de un fallo lleva `result` `error`, el código y, sin `modelId` en el resultado, el configurado. | TP-05 | U |
| CA-15 | Dado un asunto, un cuerpo y una respuesta del modelo inválida con centinelas, cuando se clasifica con el intento real y el log, entonces, con el clasificador de `createClassifier` en modo `live`, ninguna línea de log contiene el asunto, el cuerpo ni el texto de la respuesta, tanto en un éxito como en un fallo y en un aviso. | TP-05 | U |
| CA-16 | Dado un modelo que devuelve siempre una salida inválida, cuando se clasifica con `createClassifier` en modo `live` (reintentos y log), entonces hay 3 líneas con `attempt` 1, 2 y 3 y `errorCode` `invalid_output`, y el resultado final es `invalid_output` con `attempts` 3. | AT-08 | U |
| CA-17 | Dados avisos del SDK, cuando se registran, entonces `createWarningLogger({ modelId }, sink)` da una función `(tipos, contexto)` que escribe una línea `classifier.warning` con `ticketId`, `modelId` y los tipos de los avisos, sin más campos. | TP-05 | U |
| CA-18 | Dado un destino de log que lanza una excepción, cuando se clasifica, entonces el resultado es el mismo y no se rechaza la promesa. Sin destino, se usa `console.info` con la línea JSON. | TP-05 | U |
| CA-19 | Dado `src/server/classifier/log.ts`, cuando se leen sus importaciones, entonces son exactamente `./contract` (solo tipos), sin `require(` ni `import(`. | TP-05 | U |

### T4-08 · Factoría (`factory.ts`, `index.ts`)

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-20 | Dado `createClassifier` con la configuración `fake`, cuando se clasifica, entonces responde el falso, sin esperas ni reintentos: un error programado `timeout` da un resultado de error con `attempts` 1 y no se llama a la espera. | AT-43 (modo) | U |
| CA-21 | Dado `createClassifier` con la configuración `live` y un modelo simulado, cuando se clasifica, entonces compone intento real, reintentos y log: ante dos salidas inválidas y un acierto, el resultado es un éxito con `attempts` 3 y hay 3 líneas de log. | AT-43 (modo) | U |
| CA-22 | Dado `getClassifier()` con la configuración validada simulada, cuando se llama varias veces, entonces devuelve siempre la misma instancia, lee la configuración una sola vez y elige falso o real según `mode`; `resetClassifierForTests()` hace que la siguiente llamada construya otra. | AT-43 (modo) | U |
| CA-23 | Dados `factory.ts` e `index.ts`, cuando se leen sus importaciones, entonces las de `factory.ts` son exactamente `../config/schema` (solo tipos), `./contract`, `./fake`, `./live`, `./log`, `./prompt` y `./retry`, y las de `index.ts`, `../config`, `./contract` y `./factory`. Ningún otro módulo fuera de `live.ts` importa `ai`. | AT-43 (modo) | U |

**Requisito de proceso (no es un criterio de prueba).** El PR y `08-completion.md` enlazan la documentación de `ai` 7.1.15 usada para la traducción de errores y el modelo simulado (ficha de T4-05); se anota en `07-verification.md` §6.

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | `live.ts` valida la salida otra vez con `parseClassifierOutput` aunque `Output.object` ya valida el esquema. | La normalización (redondeo y recorte) vive en una sola función y el contrato de la respuesta no depende de la versión del SDK. | Fiarse de `result.output`. |
| DD-2 | El estado HTTP se lee de `error.statusCode` y los tipos con `name` y las guardas de `ai` (`NoObjectGeneratedError.isInstance`, `LoadAPIKeyError`, `NoSuchModelError`); no se importa `@ai-sdk/gateway`. | `@ai-sdk/gateway` no es una dependencia declarada y DP-15 prohíbe añadirla; sus errores tienen `statusCode`. | Importar sus clases. |
| DD-3 | `onAttempt` en `RetryDeps` en lugar de un envoltorio de log por intento. | El número de intento solo lo conoce `withRetries`; así el contrato C-06 no cambia (DA-1). | Añadir el intento a `ClassifyContext`: cambia un contrato congelado. |
| DD-4 | El falso no pasa por reintentos ni por el log de intentos. | Los escenarios de E2E esperan el resultado programado sin esperar 4 s (DA-4). | Envolverlo: pruebas lentas. |
| DD-5 | El log y los avisos se escriben por un `sink` inyectable que traga sus propios errores. | Un fallo de logging no puede perder una clasificación; las pruebas capturan el destino. | Llamar a `console` directamente. |
| DD-6 | `getClassifier()` guarda una instancia en una variable de módulo y expone `resetClassifierForTests()`. | Una instancia por proceso (ficha de T4-08) y pruebas aisladas. | Un singleton sin reinicio. |

## 5. Contratos

- **Usa:** C-03 (`ClassifierConfig`), C-04, C-06 y C-07. Ninguno se cambia.
- **Crea:** ninguno. `RetryDeps` gana un campo opcional; no es un contrato congelado.
- **No cambia** C-05 ni la base de datos.

## 6. Fuera de alcance

Lo de [01-discovery.md](01-discovery.md) § «Fuera de alcance». En particular, no se añade ninguna dependencia y no se lee ninguna variable de entorno en `live.ts`, `log.ts` ni `factory.ts`.

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/AI_SPECIFICATION.md` | Borrador v3 | pendiente | §3 «Forma en código» de `live`; §7 orden de la traducción de errores (incluido el Gateway) y tope de `retry-after`; §10 forma del log, de los avisos y de la factoría con sus `deps`. |
| `docs/IMPLEMENTATION_PLAN.md` | Borrador v1.3 | pendiente | DP-08: segundo cambio agrupado, `T4-05`. |
| `docs/TEST_PLAN.md` | Borrador v1.8 | pendiente | §7: la lectura del fichero de escenarios del falso la hace la tarea de E2E que la necesite, no T4-08 (DA-4). |

## 8. Decisiones abiertas

> **DA-1.** El log pide el número de intento y C-06 no lo lleva. **Propuesta:** `RetryDeps.onAttempt` (campo opcional) llamado por `withRetries` tras cada intento con el número, el contexto y el resultado; el log se construye en la factoría. Alternativa: añadir `attempt` a `ClassifyContext`, que cambia un contrato congelado y acerca un dato de reintentos al intento real.

> **DA-2.** `ClassificationFailure` no lleva `modelId`. **Propuesta:** el log de un fallo usa el modelo configurado (`config.classifier.model`) y el de un éxito, el de la respuesta. Alternativa: añadir `modelId` al fallo (cambia C-06).

> **DA-3.** T4-06 dejó anotado que el tope de `retry-after` debe valer solo para `rate_limited` y que hay que normalizar `retryAfterMs`. **Propuesta:** hacerlo aquí, porque T4-05 es quien produce `retryAfterMs` (CA-11 y CA-12); el cambio de `retry.ts` es pequeño y sus pruebas actuales siguen valiendo. Alternativa: dejarlo como trabajo nuevo.

> **DA-4.** ¿Qué hace la factoría con el modo `fake`? **Propuesta:** devuelve el falso sin reintentos ni log de intentos, para que las pruebas DB y E2E reciban el resultado programado al instante. La lectura de un fichero de escenarios del falso para E2E no está en la ficha de T4-08, pero TEST_PLAN §7 y T4-06 (DA-5 y `08-completion.md` §6) se la asignaban: se corrige TEST_PLAN §7 y se deja a la tarea de E2E que la necesite, que podrá llamar a `parseFakeScenario` y construir el falso. **Dani decide.** Alternativa: leerlo ahora con una variable de entorno nueva, que cambia C-03 (T1-05 ya fusionada).

> **DA-5.** DP-08 solo admite como excepciones los cambios agrupados de DM-10. Dani pidió agrupar otra vez el 21/12/2026. **Propuesta:** el cambio `T4-05` agrupa T4-05, T4-07 y T4-08 con las reglas de DM-10 y se anota en DP-08 y en TASK_BREAKDOWN §1. T4-09 se deja fuera porque sus etiquetas las revisa Dani. Alternativa: tres cambios. `CLAUDE.md` sigue diciendo «un PR por tarea» hasta un cambio `harness`.

> **DA-6.** ¿Cómo se detecta un tiempo agotado sin importar clases del Gateway? **Propuesta:** por `name` (`TimeoutError`, `AbortError`, `GatewayTimeoutError`) y por estado 408; cualquier otro caso se trata como `provider_error`, que también se reintenta, así que el peor caso es la clasificación del código y no un fallo. Alternativa: declarar `@ai-sdk/gateway` como dependencia (DP-15 lo prohíbe fuera de un cambio `deps`).

> **DA-7.** El orden de §7 manda a `config_error` cualquier 4xx (menos 408, 409 y 429), y `config_error` detiene el lote. Eso incluye 402 (créditos), 422 y 424 del Gateway, que podrían ser de un proveedor concreto. **Propuesta:** aceptarlo, porque es la regla ya fijada en AI_SPECIFICATION §7 y es lo más seguro frente al gasto (SEC-17). Alternativa: tratar 402, 422 y 424 como `provider_error` y reintentarlos.
