# Discovery · T4-01 · Contrato del clasificador

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que todo el código que clasifica tickets (clasificador real, clasificador falso, política de reintentos, servicio de clasificación, evaluación) hable con el clasificador a través de una única interfaz propia, sin AI SDK ni Next. Esa interfaz recibe solo asunto y cuerpo y devuelve un éxito con categoría, confianza, motivo y metadatos, o un error con un código cerrado y los intentos. Además, el contrato dice qué errores se reintentan y cuál detiene el lote.

## Por qué

- [IMPLEMENTATION_PLAN](../../docs/IMPLEMENTATION_PLAN.md) §5 define el contrato **C-06** (contrato del clasificador), que congela esta tarea. Sus fuentes son AI_SPECIFICATION §1 y §7, y lo consumen F4 y F5.
- AD-08: el clasificador está detrás de una interfaz propia con dos implementaciones, la real y la falsa, para tener pruebas deterministas sin red y cambiar de modelo sin tocar código.
- RF-07 y AI_SPECIFICATION §1: al modelo solo llegan asunto y cuerpo; nunca remitente, fecha ni id.
- AI_SPECIFICATION §7: seis códigos de error cerrados, con su política de reintento, y `config_error` detiene el lote. RF-10 y RF-38: un fallo deja el ticket «Sin clasificar» con el tipo de error y los intentos.
- AD-06 y AI_SPECIFICATION §1: el clasificador no tiene efectos. El resultado lo aplica quien lo llama, con `apply_ticket_classification` o `record_classification_failure` (DATA_MODEL §5.2).

## Problema que resuelve

`src/server/classifier/` solo tiene un `.gitkeep`. Sin el contrato, T4-04 (clasificador falso), T4-05 (clasificador real) y T4-06 (reintentos) no tienen una forma común de entrada, resultado y error. T5-01 (servicio de clasificación) no sabe qué aplicar ni cuándo detener el lote. Quedan bloqueadas por dependencia directa T4-02 y T4-06, y en cadena todo F4 y F5 (importación, alta manual y reintento desde la interfaz).

## Origen

Ficha `T4-01 · Contrato del clasificador` de [TASK_BREAKDOWN](../../docs/TASK_BREAKDOWN.md) (F4, tamaño S, depende de T3-01, fusionada en `main` con el PR #10). Segunda tarea del carril L2 ([MVP_SCOPE](../../docs/MVP_SCOPE.md) §6.3). Alcance literal: «Interfaz, tipos de resultado y códigos de error del clasificador, sin dependencias de AI SDK ni de Next». Criterios de la ficha: entrada sin remitente, fecha ni id; resultado correcto con categoría, confianza, motivo, modelo, versión del prompt, intentos, latencia y consumo; resultado de error con código cerrado e intentos; `config_error` marca que el lote se detiene; congelado al fusionar. Pruebas: «sin prueba propia».

## Fuera de alcance

| Qué | Por qué o quién lo hace |
| --- | --- |
| Esquema Zod de la salida del modelo y su normalización | T4-02 |
| Texto del prompt, construcción del mensaje y escape de delimitadores | T4-03 |
| Clasificador falso y su contrato de programación (C-07) | T4-04 |
| Llamada a AI SDK, `model_id` de la respuesta y traducción de los errores del SDK a códigos | T4-05 |
| Bucle de reintentos con esperas de 1 s y 3 s, variación y `retry-after` | T4-06. Este contrato solo dice qué códigos se reintentan. |
| Logs de cada llamada sin contenido (SEC-13, TP-05) | T4-07 |
| Aplicar el resultado en la base de datos y detener el lote | T5-01, con las funciones de T3-07 |
| Elegir el modelo (D-07) | T4-12, de Dani |

## Preguntas abiertas

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | La ficha dice «sin prueba propia», pero con TDD obligatorio y el id en cada título hace falta una prueba con id. ¿Cuál? | TASK_BREAKDOWN, TEST_PLAN §3.2, ACCEPTANCE_TESTS | DA en la especificación (propuesta: una prueba complementaria nueva en TEST_PLAN §3.2, como hicieron T1-04 y T1-05). |
| 2 | ¿Qué «mensaje breve» se guarda en `last_classification_error` (DATA_MODEL §3.3)? Los mensajes de error de AI SDK pueden incluir el texto que devolvió el modelo, y eso no puede guardarse (RN-09). | DATA_MODEL §3.3, AI_SPECIFICATION §7, §10 | DA en la especificación (propuesta: mensaje fijo por código, definido en el contrato). |
| 3 | ¿La latencia del resultado es la de la última llamada, la suma de llamadas o el tiempo total con las esperas? | AI_SPECIFICATION §1, §9, §10 | DA en la especificación. |
| 4 | ¿Qué es el «consumo» y qué pasa si el proveedor no informa de los tokens? | AI_SPECIFICATION §2.2, §9, §10 | Decisión de diseño en la especificación (tokens de entrada y salida, `null` si no se informan). |
| 5 | ¿Cómo encaja la política de reintentos (T4-06, «envoltorio independiente del SDK») con la interfaz? ¿Hay un contrato para un intento y otro para la clasificación completa? | TASK_BREAKDOWN T4-05 y T4-06, AI_SPECIFICATION §7 | Decisión de diseño en la especificación (propuesta: la misma interfaz para un intento y para el envoltorio). |
| 6 | Un tipo `{ subject, body }` no impide en tiempo de ejecución pasar un objeto ticket entero con más campos (TypeScript solo rechaza propiedades de más en literales). | RF-07, TASK_BREAKDOWN T5-01 | Decisión de diseño en la especificación (propuesta: una función que copia solo los dos campos). |
| 7 | ¿El contrato se documenta en AI_SPECIFICATION §1 con los nombres de los campos, o basta con el código? | DEFINITION_OF_DONE §2.1, IMPLEMENTATION_PLAN §5 | DA en la especificación. |
