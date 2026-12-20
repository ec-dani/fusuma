# Especificación · T4-01 · Contrato del clasificador

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Crear en `src/server/classifier/contract.ts` el contrato **C-06**: la entrada (solo asunto y cuerpo), el contexto de log, la interfaz `classify`, los resultados correcto y de error, los seis códigos de error con su política de reintento y su mensaje breve, y cuál detiene el lote. Es código sin AI SDK ni Next, probado con TP-22 y congelado al fusionar. Contexto: [01-discovery.md](01-discovery.md); impacto: [02-impact.md](02-impact.md).

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RF-07 | Al modelo solo llegan asunto y cuerpo | Existente | FUNCTIONAL_REQUIREMENTS · AI_SPECIFICATION §1 |
| RF-08 | Salida con categoría, confianza y motivo | Existente | FUNCTIONAL_REQUIREMENTS · AI_SPECIFICATION §1, §4 |
| RF-10 · RF-38 | Un fallo deja el ticket «Sin clasificar» con el tipo de error y los intentos | Existente | FUNCTIONAL_REQUIREMENTS · AI_SPECIFICATION §7 |
| RN-09 | La respuesta inválida no se guarda | Existente | DOMAIN_MODEL §8 |
| — | Contrato del clasificador: entrada, salidas, errores y efectos | Existente | AI_SPECIFICATION §1 |
| — | Forma en código del contrato (nombres, tipos y límites de los campos, contexto de log, latencia, consumo, `retryAfterMs`, funciones de política y mensajes breves) | Nuevo | AI_SPECIFICATION §1.1 |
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
| CA-5 | Dado cada código, cuando se lee `CLASSIFIER_ERROR_MESSAGES[código]`, entonces es exactamente el mensaje de la columna «Mensaje breve» de AI_SPECIFICATION §7, y `` `${código}: ${mensaje}` `` mide como mucho 500 caracteres (límite de `last_classification_error`, DATA_MODEL §3.3). El mapa es una constante sin parámetros, así que no puede llevar texto del modelo ni del SDK (RN-09). | TP-22 | U |
| CA-6 | Dados los tipos del contrato, cuando se compilan, entonces: `ClassificationSuccess` tiene `ok: true`, `category: CategoryCode` (C-04), `confidence: number`, `reason: string`, `modelId: string`, `promptVersion: string`, `attempts: number`, `latencyMs: number` y `usage: TokenUsage`; `ClassificationFailure` tiene `ok: false`, `error: ClassifierErrorCode`, `attempts`, `latencyMs`, `usage` y `retryAfterMs: number \| null`; `TokenUsage` tiene `inputTokens` y `outputTokens`, cada uno `number \| null`; `ClassificationResult` es la unión de los dos y `ok` la discrimina; `isClassificationSuccess(result)` devuelve `true` para un éxito y `false` para un error, y estrecha el tipo; `ClassifyContext` es `{ ticketId: string \| null }`; y `Classifier.classify` recibe `(ClassifierInput, ClassifyContext)` y devuelve `Promise<ClassificationResult>`. Los rangos (confianza de 0 a 1, motivo de 10 a 300, intentos ≥ 1, `retryAfterMs` solo con `rate_limited`) son obligaciones de las implementaciones documentadas en AI_SPECIFICATION §1.1, que prueban T4-02, T4-04, T4-05 y T4-06. Comprobado con `expectTypeOf` en la prueba y `npm run typecheck`. | TP-22 | U |
| CA-7 | Dado `src/server/classifier/contract.ts`, cuando se leen sus importaciones, entonces no importa `ai`, `@ai-sdk/*`, `next`, `server-only`, `react` ni módulos de Node; su único especificador de importación es `../../domain/categories`, y no contiene `require(` ni `import(` (ARCHITECTURE §4, `.claude/rules/classifier.md`). | TP-22 | U |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Resultado como unión discriminada por `ok`. | Quien llama (T5-01) decide entre `apply_ticket_classification` y `record_classification_failure` con un solo `if`, y TypeScript estrecha los campos. | Lanzar una excepción para los errores: mezclaría fallos esperados con errores de programación. |
| DD-2 | `classify` nunca rechaza la promesa: todo fallo es un resultado de error. Una excepción inesperada dentro de una implementación la traduce esa implementación (T4-05 a `provider_error`). | Un lote de 50 no se corta por un error no previsto, salvo `config_error` (AI_SPECIFICATION §7). | Dejar que la excepción suba: T5-01 tendría que envolver cada llamada. |
| DD-3 | La misma interfaz para un intento (T4-05) y para el envoltorio que reintenta (T4-06), que recibe un `Classifier` y devuelve otro. El error de un intento trae `retryAfterMs` para que el envoltorio respete `retry-after`. | Un solo contrato; el clasificador falso (T4-04) puede usarse con o sin reintentos. | Dos contratos (intento y clasificación): más tipos y nada que ganar. |
| DD-4 | `toClassifierInput` copia solo `subject` y `body` de cualquier objeto que los tenga. | TypeScript no rechaza propiedades de más cuando se pasa una variable (por ejemplo, un ticket entero); la copia lo garantiza en tiempo de ejecución (RF-07). | Confiar en el tipo: un `classify(ticket)` compilaría y enviaría el remitente si la implementación serializa la entrada. |
| DD-5 | El mensaje breve de cada código es una constante del contrato, sin texto libre, y el resultado de error no lleva mensaje. | Los mensajes de error del SDK pueden incluir el texto que devolvió el modelo (`NoObjectGeneratedError`); así no puede llegar a la base de datos ni al log (RN-09, SEC-13). | Llevar `error.message` recortado en el resultado: podría filtrar la respuesta. |
| DD-7 | El resultado agrega todos los intentos; los datos por intento van al log que emite el clasificador de un intento (T4-05), con el `ticketId` del contexto. | T4-07 registra cada llamada (AI_SPECIFICATION §10) sin que el contrato cargue una lista de intentos. | Una lista de intentos en el resultado: más contrato que nadie más consume. |
| DD-6 | Códigos como tupla `as const` con tipo derivado, como C-04; la categoría del éxito es `CategoryCode` de C-04 importado como tipo con ruta relativa (`../../domain/categories`). | Una sola fuente de categorías; la importación de tipo desaparece al ejecutar, así que los scripts con eliminación de tipos no necesitan resolverla. | Alias `@/domain/…`: Node no lo resuelve en los scripts. |

## 5. Contratos

- **Usa:** C-04 (`CategoryCode`), congelado en `main` desde el PR #10.
- **No cambia:** C-05. `record_classification_failure(p_ticket_id, p_error_code, p_attempts)` (DATA_MODEL §5.2) sigue recibiendo solo el código (DA-5).
- **Crea y congela al fusionar:** **C-06** (IMPLEMENTATION_PLAN §5), formado por las exportaciones públicas de `src/server/classifier/contract.ts`: `ClassifierInput`, `toClassifierInput`, `ClassifyContext`, `CLASSIFIER_ERROR_CODES`, `ClassifierErrorCode`, `isRetryableError`, `stopsBatch`, `CLASSIFIER_ERROR_MESSAGES`, `TokenUsage`, `ClassificationSuccess`, `ClassificationFailure`, `ClassificationResult`, `isClassificationSuccess` y `Classifier`. Fuentes: AI_SPECIFICATION §1, §1.1 y §7, que este cambio actualiza (§7 de esta especificación). Cambiarlo después exige un cambio aprobado que actualice antes esas secciones.

## 6. Fuera de alcance

Lo de [01-discovery.md](01-discovery.md) § «Fuera de alcance»: esquema Zod y normalización (T4-02), prompt y mensaje (T4-03), clasificador falso y C-07 (T4-04), llamada a AI SDK y traducción de sus errores (T4-05), bucle de reintentos con esperas (T4-06), logs (T4-07), aplicar el resultado y detener el lote (T5-01) y elección del modelo (T4-12).

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/AI_SPECIFICATION.md` | Borrador v3 | pendiente | §1.1 nueva (forma en código de C-06: campos con tipos y límites, contexto de log, latencia, consumo, `retryAfterMs`, funciones de política y mensajes breves); §7: columna «Mensaje breve». |
| `docs/TEST_PLAN.md` | Borrador v1.8 | pendiente | §3.2: TP-22; §10: TP-22 en la lista del MVP. |

## 8. Decisiones abiertas

> **DA-1.** La ficha dice «sin prueba propia», pero con TDD obligatorio cada prueba necesita un id en el título. **Propuesta:** una prueba complementaria nueva, TP-22, como hicieron T1-04 (TP-20) y T1-05 (TP-21); además, las tareas que dependen del contrato lo verificarán con sus propias pruebas. Alternativa: titular las pruebas con el id de la tarea, que no es un id de prueba y T7-01 no sabría trazar.

> **DA-2.** ¿Qué «mensaje breve» acompaña al código en `last_classification_error` (DATA_MODEL §3.3)? **Propuesta:** un mensaje fijo por código, en la nueva columna de AI_SPECIFICATION §7 y en `CLASSIFIER_ERROR_MESSAGES` (por ejemplo, `timeout` → «El modelo no respondió a tiempo.»), con el formato `<código>: <mensaje>`. Alternativa: solo el código; más simple, pero DATA_MODEL §3.3 pide «código y mensaje breve» y el administrador vería un identificador técnico.

> **DA-3.** ¿Qué mide `latencyMs`? **Propuesta:** el tiempo total de `classify`, esperas entre intentos incluidas: es lo que tarda el ticket y lo que cuenta para el límite de tiempo de Vercel (AD-07). La latencia de cada intento la registra el log de T4-07 (AI_SPECIFICATION §10), y la evaluación (§9) la saca de ahí. Alternativa: solo el tiempo de las llamadas al modelo, sin esperas, que mide mejor el modelo pero no el ticket.

> **DA-4.** ¿Qué es el «consumo» de la ficha? **Propuesta:** `usage` con `inputTokens` y `outputTokens` sumados en todos los intentos, también en los resultados de error, porque los intentos fallidos también cuestan (SEC-17, AI_SPECIFICATION §9). Si algún intento no informa de un recuento, ese recuento es `null` en vez de una suma incompleta. Alternativa: solo el consumo del intento que acertó, que infravaloraría el coste real de la evaluación.

> **DA-5.** ¿Quién compone `<código>: <mensaje>` si `record_classification_failure` (C-05, DATA_MODEL §5.2) solo recibe el código? **Propuesta:** C-05 no cambia. La función SQL de T3-07 compone el texto desde el código con los mensajes de AI_SPECIFICATION §7, y una prueba DB de T3-07 compara su salida con `CLASSIFIER_ERROR_MESSAGES`, para que las dos copias no se separen. T4-01 solo publica los mensajes. Alternativa: añadir `p_error_message` a la función; obliga a cambiar C-05 y DATA_MODEL §5.2 en un cambio aprobado, y abre la puerta a que alguien pase texto del SDK.

> **DA-6.** El log de cada llamada lleva el ticket (AI_SPECIFICATION §10), pero la entrada no puede llevar el id (RF-07). **Propuesta:** un segundo parámetro, `ClassifyContext = { ticketId: string | null }`, que solo usa el log y nunca llega al modelo; AT-06 (T4-05) comprobará que el mensaje no lo lleva. `null` para la evaluación, que no tiene tickets. Alternativa: que T5-01 registre el ticket y el clasificador registre sin id; las dos líneas no se podrían correlacionar con llamadas concurrentes.
