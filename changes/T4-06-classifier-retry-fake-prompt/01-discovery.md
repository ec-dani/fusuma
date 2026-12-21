# Discovery · T4-06 · Reintentos, clasificador falso y prompt

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que el clasificador tenga, además de su contrato (C-06) y su esquema de salida, las tres piezas que no necesitan AI SDK y que bloquean al resto de F4 y F5: la política que reintenta según el código de error (T4-06), el clasificador falso con el que se prueba todo lo demás sin modelo (T4-04) y el prompt `clasificador-v1` con la construcción del mensaje delimitado y escapado (T4-03).

Es un **cambio agrupado**: un solo cambio, `T4-06`, con tres tareas del backlog (T4-06, T4-04 y T4-03), como ya se hizo con los cambios de base de datos (DM-10). Lo pidió Dani el 21/12/2026: «en cada carril libre haz que se agrupen las tareas que se puedan. Que sea rápido». Se agrupan porque ninguna depende de otra, ya están fusionadas las tres dependencias (T4-01, T4-02 y T1-10) y entre las tres solo tocan ficheros nuevos de `src/server/classifier/` y `tests/unit/classifier/`. Quedan fuera de este cambio T4-05 (depende de T4-03, que entra en este mismo cambio y aún no está fusionado) y T4-07 y T4-08 (dependen de T4-05).

## Por qué

- RF-10 y RF-38: un fallo del modelo se reintenta y, si persiste, el ticket queda «Sin clasificar» con el código y los intentos. AI_SPECIFICATION §7 fija 3 intentos, esperas de 1 s y 3 s con variación y `retry-after` si cabe.
- AD-08 y TEST_PLAN §1 (punto 2): el modelo real nunca entra en CI; todo lo automático usa el clasificador falso. Sin él no pueden escribirse ni T5-01 (servicio), ni T5-02 (importación), ni las pruebas DB y E2E de clasificación (AT-01, AT-04, AT-05, AT-26).
- RF-07, RN-03, RN-04 y RN-10; AI_SPECIFICATION §5 y §6: el texto del prompt es literal, el correo entra solo en el mensaje de usuario, delimitado y escapado, y sin remitente, fecha ni id. R-06: ningún correo del pool en el prompt.
- IMPLEMENTATION_PLAN §5: C-07 (programación del clasificador falso) se congela con T4-04 y lo usan pruebas U, DB y E2E.

## Problema que resuelve

Con T4-01 y T4-02 existen el contrato y el esquema, pero nada que los use: no hay forma de simular un clasificador, ni de reintentar, ni de construir el mensaje. Bloquea T4-05 (necesita el prompt), T5-01 (necesita el falso y los reintentos), T4-08 (factoría), T4-09 y todo F5. Lo que más tarda en destrabarse es C-07, porque cada prueba de DB y E2E posterior depende de él.

## Origen

Fichas `T4-06`, `T4-04` y `T4-03` de [TASK_BREAKDOWN](../../docs/TASK_BREAKDOWN.md) (F4). Carril L2 de [MVP_SCOPE](../../docs/MVP_SCOPE.md) §6.3. Agrupación pedida por Dani el 21/12/2026 y trasladada por el coordinador en esa fecha.

| Tarea | Alcance de la ficha | Depende de |
| --- | --- | --- |
| T4-06 | Envoltorio independiente del SDK que reintenta según el código de error. Hasta 3 intentos; esperas de 1 s y 3 s con variación; respeta `retry-after` si cabe; no reintenta `refused` ni `config_error`; devuelve los intentos acumulados. Pruebas con relojes falsos: AT-09 y AT-08. | T4-01 |
| T4-04 | Implementación programable del contrato para pruebas U, DB y E2E: respuestas o errores por id externo, por marcador en el asunto o por fichero de escenarios; por defecto, clasificación válida con confianza 0,95 y categoría determinista; cuenta las llamadas; puede simular latencia; el contrato de programación se congela al fusionar. | T4-02 |
| T4-03 | Mensaje de sistema literal de AI_SPECIFICATION §5.1 con `PROMPT_VERSION = 'clasificador-v1'`; mensaje de usuario con `<correo>`, `<asunto>` y `<cuerpo>` con `<` y `>` escapados; TP-13; sección del README. Pruebas: AT-06 (construcción), AT-11 (U), TP-13. | T1-10, T4-01 |

## Fuera de alcance

| Qué | Por qué o quién lo hace |
| --- | --- |
| Llamada a AI SDK, `model_id` de la respuesta, traducción de errores del SDK | T4-05 |
| Logs de cada llamada, con su prueba sin contenido (TP-05) | T4-07 |
| `getClassifier()` y la selección de `CLASSIFIER_MODE` (incluida la lectura del fichero de escenarios del falso en E2E) | T4-08 |
| Servicio de clasificación, concurrencia y detención del lote | T5-01 |
| Casos sintéticos, evaluación con el modelo real y AT-38 y AT-39 | T4-09, T4-13, T7-04 |
| Ejemplos sintéticos dentro del prompt (hasta cuatro, §5.3) | Solo si la evaluación lo pide |
| Cualquier cambio de texto del prompt | Sube la versión y repite AT-38; este cambio crea `clasificador-v1` |

## Preguntas abiertas

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | La ficha de T4-04 pide programar «por id externo», pero el contrato C-06 (congelado) no lleva el id externo: `ClassifyContext` solo trae `ticketId`, que es el uuid del ticket y puede ser `null`. | TASK_BREAKDOWN T4-04, TEST_PLAN §7 (propuesta de C-07), `contract.ts` | DA en la especificación. |
| 2 | ¿Cuánta variación se añade a las esperas, y qué es «la espera máxima» a la que `retry-after` debe caber? ¿Qué pasa si no cabe? | AI_SPECIFICATION §7 | DA en la especificación (propuesta: variación de 0 a 500 ms; máxima de 3 s; si no cabe, no se reintenta). |
| 3 | ¿Cómo programa el falso un fichero de escenarios para E2E sin que la carpeta del clasificador lea el sistema de ficheros? | TASK_BREAKDOWN T4-04 y T4-08 | Decisión de diseño (propuesta: T4-04 valida el contenido; leer el fichero es de T4-08). |
| 4 | El falso no tiene prueba propia en la ficha («sin prueba propia»), pero cada prueba necesita un id. | TEST_PLAN §3.2, T4-01 DA-1 | DA en la especificación (propuesta: una prueba complementaria nueva en TEST_PLAN §3.2, como hizo T4-01). |
| 5 | AT-11 pide que `MAIL-017` aparezca solo dentro de los delimitadores y TP-13 que ningún correo del pool esté en el prompt: ¿una prueba puede leer `data/emails.json`? | ACCEPTANCE_TESTS AT-11, TEST_PLAN TP-13 | Resuelta: sí; las pruebas pueden leer el pool, es el prompt el que no puede contenerlo. |
| 6 | La regla de agrupación de DP-08 solo admite los cambios de DM-10. | IMPLEMENTATION_PLAN DP-08, MVP_SCOPE DM-10 | DA en la especificación: nueva excepción pedida por Dani (propuesta: la misma que DM-10, un PR que cita el id del cambio y nombra las otras tareas en el cuerpo). |
