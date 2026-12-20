# Especificación · T4-01 · Contrato del clasificador

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Crear en `src/server/classifier/contract.ts` el contrato **C-06**: la entrada (solo asunto y cuerpo), la interfaz `classify`, los resultados correcto y de error, los seis códigos de error con su política de reintento y su mensaje breve, y cuál detiene el lote. Es código sin AI SDK ni Next, probado con TP-22 y congelado al fusionar. Contexto: [01-discovery.md](01-discovery.md); impacto: [02-impact.md](02-impact.md).

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RF-07 | Al modelo solo llegan asunto y cuerpo | Existente | FUNCTIONAL_REQUIREMENTS · AI_SPECIFICATION §1 |
| RF-08 | Salida con categoría, confianza y motivo | Existente | FUNCTIONAL_REQUIREMENTS · AI_SPECIFICATION §1, §4 |
| RF-10 · RF-38 | Un fallo deja el ticket «Sin clasificar» con el tipo de error y los intentos | Existente | FUNCTIONAL_REQUIREMENTS · AI_SPECIFICATION §7 |
| RN-09 | La respuesta inválida no se guarda | Existente | DOMAIN_MODEL §8 |
| — | Contrato del clasificador: entrada, salidas, errores y efectos | Existente | AI_SPECIFICATION §1 |
| — | Forma en código del contrato (nombres de campos, latencia, consumo, `retryAfterMs`, mensaje breve) | Nuevo | AI_SPECIFICATION §1.1 |
| — | Códigos de error, política de reintento y mensaje breve | Modificado (columna «Mensaje breve») | AI_SPECIFICATION §7 |
| TP-22 | Prueba complementaria del contrato del clasificador | Nueva (DA-1) | TEST_PLAN §3.2 |

## 3. Criterios de aceptación

Todas las pruebas son de nivel U, en `tests/unit/classifier/`, y su título empieza por `TP-22`. Las cuatro casillas de la ficha de TASK_BREAKDOWN están cubiertas: entrada (CA-1), resultados (CA-6), códigos y lote (CA-2, CA-4) y congelación al fusionar (§5).

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado un objeto con `subject`, `body`, `fromName`, `fromEmail`, `receivedAt`, `id` y `externalId`, cuando se pasa por `toClassifierInput`, entonces el resultado tiene exactamente las claves `subject` y `body` con los mismos valores (RF-07). Y el tipo `ClassifierInput` rechaza en compilación un literal con `fromEmail`, `receivedAt` o `id`, y uno sin `body` (`@ts-expect-error` en la prueba, demostrado por `npm run typecheck` en la verificación). | TP-22 | U |
| CA-2 | Dado el contrato, cuando se leen sus códigos de error, entonces son exactamente `invalid_output`, `timeout`, `rate_limited`, `provider_error`, `refused` y `config_error`, en el orden de AI_SPECIFICATION §7, como tupla `as const` de la que se deriva el tipo `ClassifierErrorCode`. | TP-22 | U |
| CA-3 | Dado cada código, cuando se pregunta si se reintenta, entonces `invalid_output`, `timeout`, `rate_limited` y `provider_error` dan `true`, y `refused` y `config_error` dan `false` (AI_SPECIFICATION §7). | TP-22 | U |
| CA-4 | Dado cada código, cuando se pregunta si detiene el lote, entonces solo `config_error` da `true`; los otros cinco dan `false`. | TP-22 | U |
| CA-5 | Dado cada código, cuando se pide el resumen que se guarda en `last_classification_error`, entonces es `<código>: <mensaje>` con el mensaje de la columna «Mensaje breve» de AI_SPECIFICATION §7 (DA-2), mide como mucho 500 caracteres (DATA_MODEL §3.3) y la función solo recibe el código, así que no puede llevar texto del modelo ni del SDK (RN-09). | TP-22 | U |
| CA-6 | Dados los tipos del contrato, cuando se compilan, entonces `ClassificationResult` es la unión de un éxito (`ok: true`, `category: CategoryCode` de C-04, `confidence`, `reason`, `modelId`, `promptVersion`, `attempts`, `latencyMs`, `usage`) y un error (`ok: false`, `error: ClassifierErrorCode`, `attempts`, `latencyMs`, `usage`, `retryAfterMs: number \| null`); `ok` discrimina entre los dos; `usage` tiene `inputTokens` y `outputTokens`, cada uno `number \| null`; y `Classifier.classify` recibe `ClassifierInput` y devuelve `Promise<ClassificationResult>`. Comprobado con `expectTypeOf` en la prueba y `npm run typecheck` en la verificación. | TP-22 | U |
| CA-7 | Dado `src/server/classifier/contract.ts`, cuando se leen sus importaciones, entonces no importa `ai`, `@ai-sdk/*`, `next`, `server-only`, `react` ni módulos de Node; solo importa tipos de `src/domain/` con ruta relativa (ARCHITECTURE §4, `.claude/rules/classifier.md`). | TP-22 | U |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Resultado como unión discriminada por `ok`. | Quien llama (T5-01) decide entre `apply_ticket_classification` y `record_classification_failure` con un solo `if`, y TypeScript estrecha los campos. | Lanzar una excepción para los errores: mezclaría fallos esperados con errores de programación. |
| DD-2 | `classify` nunca rechaza la promesa: todo fallo es un resultado de error. Una excepción inesperada dentro de una implementación la traduce esa implementación (T4-05 a `provider_error`). | Un lote de 50 no se corta por un error no previsto, salvo `config_error` (AI_SPECIFICATION §7). | Dejar que la excepción suba: T5-01 tendría que envolver cada llamada. |
| DD-3 | La misma interfaz para un intento (T4-05) y para el envoltorio que reintenta (T4-06), que recibe un `Classifier` y devuelve otro. El error de un intento trae `retryAfterMs` para que el envoltorio respete `retry-after`. | Un solo contrato; el clasificador falso (T4-04) puede usarse con o sin reintentos. | Dos contratos (intento y clasificación): más tipos y nada que ganar. |
| DD-4 | `toClassifierInput` copia solo `subject` y `body` de cualquier objeto que los tenga. | TypeScript no rechaza propiedades de más cuando se pasa una variable (por ejemplo, un ticket entero); la copia lo garantiza en tiempo de ejecución (RF-07). | Confiar en el tipo: un `classify(ticket)` compilaría y enviaría el remitente si la implementación serializa la entrada. |
| DD-5 | El resumen de error se construye desde el código con un mensaje fijo, sin parámetro de texto libre. | Los mensajes de error del SDK pueden incluir el texto que devolvió el modelo (`NoObjectGeneratedError`); así no puede llegar a la base de datos (RN-09, SEC-13). | Guardar `error.message` recortado: podría filtrar la respuesta. |
| DD-6 | Códigos como tupla `as const` con tipo derivado, como C-04; la categoría del éxito es `CategoryCode` de C-04 importado como tipo con ruta relativa (`../../domain/categories`). | Una sola fuente de categorías; la importación de tipo desaparece al ejecutar, así que los scripts con eliminación de tipos no necesitan resolverla. | Alias `@/domain/…`: Node no lo resuelve en los scripts. |

## 5. Contratos

- **Usa:** C-04 (`CategoryCode`), congelado en `main` desde el PR #10.
- **Crea y congela al fusionar:** **C-06** (IMPLEMENTATION_PLAN §5), formado por las exportaciones públicas de `src/server/classifier/contract.ts`: `ClassifierInput`, `toClassifierInput`, `CLASSIFIER_ERROR_CODES`, `ClassifierErrorCode`, `isRetryableError`, `stopsBatch`, `classificationFailureSummary`, `TokenUsage`, `ClassificationSuccess`, `ClassificationFailure`, `ClassificationResult` y `Classifier`. Fuentes: AI_SPECIFICATION §1, §1.1 y §7, que este cambio actualiza (§7 de esta especificación). Cambiarlo después exige un cambio aprobado que actualice antes esas secciones.

## 6. Fuera de alcance

Lo de [01-discovery.md](01-discovery.md) § «Fuera de alcance»: esquema Zod y normalización (T4-02), prompt y mensaje (T4-03), clasificador falso y C-07 (T4-04), llamada a AI SDK y traducción de sus errores (T4-05), bucle de reintentos con esperas (T4-06), logs (T4-07), aplicar el resultado y detener el lote (T5-01) y elección del modelo (T4-12).

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/AI_SPECIFICATION.md` | Borrador v3 | pendiente | §1.1 nueva (forma en código de C-06: campos, latencia, consumo, `retryAfterMs`, mensaje breve); §7: columna «Mensaje breve». |
| `docs/TEST_PLAN.md` | Borrador v1.8 | pendiente | §3.2: TP-22; §10: TP-22 en la lista del MVP. |

## 8. Decisiones abiertas

> **DA-1.** La ficha dice «sin prueba propia», pero con TDD obligatorio cada prueba necesita un id en el título. **Propuesta:** una prueba complementaria nueva, TP-22, como hicieron T1-04 (TP-20) y T1-05 (TP-21); además, las tareas que dependen del contrato lo verificarán con sus propias pruebas. Alternativa: titular las pruebas con el id de la tarea, que no es un id de prueba y T7-01 no sabría trazar.

> **DA-2.** ¿Qué «mensaje breve» acompaña al código en `last_classification_error`? **Propuesta:** formato `<código>: <mensaje>` con el mensaje fijo de la nueva columna de AI_SPECIFICATION §7 (por ejemplo, `timeout: El modelo no respondió a tiempo.`), construido solo desde el código. Alternativa: guardar solo el código; más seguro aún, pero DATA_MODEL §3.3 pide «código y mensaje breve» y el administrador vería un identificador técnico en el detalle.

> **DA-3.** ¿Qué mide `latencyMs`? **Propuesta:** el tiempo total de `classify`, esperas entre intentos incluidas: es lo que tarda el ticket y lo que cuenta para el límite de tiempo de Vercel (AD-07). La latencia de cada intento la registra el log de T4-07 (AI_SPECIFICATION §10), y la evaluación (§9) la saca de ahí. Alternativa: solo el tiempo de las llamadas al modelo, sin esperas, que mide mejor el modelo pero no el ticket.

> **DA-4.** ¿Qué es el «consumo» de la ficha? **Propuesta:** `usage` con `inputTokens` y `outputTokens` sumados en todos los intentos, también en los resultados de error, porque los intentos fallidos también cuestan (SEC-17, AI_SPECIFICATION §9). Si algún intento no informa de un recuento, ese recuento es `null` en vez de una suma incompleta. Alternativa: solo el consumo del intento que acertó, que infravaloraría el coste real de la evaluación.
