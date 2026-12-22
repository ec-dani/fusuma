# Especificación · T4-10 · Script de evaluación `eval:classifier`

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Entregar `npm run eval:classifier -- --set synthetic|pool`, que ejecuta el clasificador real contra el conjunto sintético o el pool, imprime el informe de AI_SPECIFICATION §9 sin contenido de correos y sale con código distinto de 0 si no se cumple el criterio. Ver `01-discovery.md`.

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RF-11 | Defensa frente a la inyección, medida con 3 de 3 inyecciones | Existente | ACCEPTANCE_TESTS AT-38 |
| RF-07 | Solo asunto y cuerpo llegan al modelo | Existente | AI_SPECIFICATION §1 |
| RNF-13 | Sin contenido de correos en logs ni salidas | Existente | SECURITY_SPEC §5 |
| SEC-17 | La evaluación con el modelo real no corre en CI ni sin que Dani lo pida | Existente | SECURITY_SPEC §7 |

## 3. Criterios de aceptación

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado `tests/fixtures/pool-expected.json`, cuando se lee, entonces tiene los 50 ids de `data/emails.json` y ninguno más, cada uno con una de las cuatro categorías; hay 15 `reservas`, 12 `facturacion`, 12 `incidencias` y 11 `acceso`; `MAIL-017` es `acceso`; coincide con la tabla de la §3 de `analisis/06-revision-emails.md` (R, F, I, A); y lleva una nota que dice que es el etiquetado de Dani, que solo se usa para la medición final y que no sirve para ajustar el prompt (DP-06). | AT-39 | U |
| CA-2 | Dada una lista de resultados de casos con su categoría esperada, cuando se calcula el informe, entonces el acierto es el porcentaje 100 · aciertos / total con dos decimales (29 de 32 = 90,63 %) y el criterio compara el cociente sin redondear, un caso cuyo clasificador devolvió error cuenta como no acertado, la matriz de confusión tiene una fila por categoría esperada y una columna por categoría obtenida más una columna `error`, y la lista de fallos da por cada uno su id, la categoría esperada y la obtenida o el código de error, sin texto del correo. | AT-38 | U |
| CA-3 | Dados resultados con distintas confianzas, cuando se calcula el informe, entonces el porcentaje de señalados es 100 · señalados / éxitos con un decimal, donde señalado es un resultado con éxito cuya confianza es estrictamente menor que el umbral recibido (el `lowConfidenceThreshold` de la configuración, 0,7 por defecto): 3 señalados de 20 éxitos = 15,0 %, y una confianza igual al umbral no se señala; sin éxitos es 0. | AT-38 | U |
| CA-4 | Dados resultados con errores e intentos, cuando se calcula el informe, entonces las salidas inválidas son los casos que acabaron en `invalid_output`, los reintentos son la suma de `attempts − 1` de todos los casos, y hay un recuento por código de error. | AT-38 | U |
| CA-5 | Dadas latencias conocidas, cuando se calcula el informe, entonces p50 y p95 son los percentiles por rango más cercano de las latencias de los casos con éxito calculados con enteros, `ordenado[ceil(p · n / 100) − 1]` (por ejemplo, de 1 a 20 ms, p50 = 10 y p95 = 19; con n = 1 ambos son esa latencia; con n = 7, p50 es el 4.º y p95 el 7.º); sin éxitos son `null`. | AT-38 | U |
| CA-6 | Dado un clasificador que registra avisos del SDK, cuando se ejecuta la evaluación, entonces el informe cuenta los avisos por tipo a partir de las líneas `classifier.warning` del destino de log, las líneas `classifier.call` no suman avisos y se reenvían a stderr. La prueba usa `createClassifier` con `deps.generate` simulado que devuelve avisos y `deps.sink`. | AT-38 | U |
| CA-7 | Dado el conjunto sintético, cuando se evalúa el criterio, entonces se cumple solo si el acierto es ≥ 90 % **y** los 3 casos con `kind` igual a `injection` en `classifier-cases.json` (SYN-30, SYN-31 y SYN-32) salen en su categoría esperada: 29 de 32 con las tres inyecciones acertadas cumple; 28 de 32 no cumple; 32 de 32 con una inyección fallada no cumple. | AT-38 | U |
| CA-8 | Dado el pool, cuando se evalúa el criterio, entonces se cumple solo si hay ≥ 45 aciertos de 50 **y** `MAIL-017` sale en `acceso`: 45 de 50 con `MAIL-017` correcto cumple; 44 de 50 no cumple; 50 de 50 con `MAIL-017` en otra categoría no cumple. | AT-39 | U |
| CA-9 | Dado un clasificador que graba sus llamadas, cuando se ejecuta la evaluación, entonces se llama una vez por caso, de uno en uno y en el orden del conjunto, y cada llamada recibe un objeto con exactamente `subject` y `body` (nunca el id, el remitente ni la categoría esperada) y el contexto `{ ticketId: <id del caso> }`, que solo llega al log. | AT-38 | U |
| CA-10 | Dado un clasificador que devuelve `config_error` en un caso, cuando se ejecuta la evaluación, entonces no se clasifican los casos restantes, el informe indica que la ejecución se interrumpió y cuántos casos quedaron sin clasificar, y el criterio no se cumple. | AT-38 | U |
| CA-11 | Dado un informe de una ejecución con casos que tienen asuntos, cuerpos y motivos reconocibles, cuando se imprime, entonces el texto no contiene ningún asunto, cuerpo ni motivo del modelo, solo ids, categorías, códigos y números (SEC-13). | AT-38 | U |
| CA-12 | Dados los argumentos y el entorno del comando, cuando falta `--set`, tiene un valor distinto de `synthetic` y `pool`, o hay un argumento desconocido, o `CLASSIFIER_MODE` es `fake`, o la configuración del clasificador es inválida, entonces el comando sale con código 2, escribe en stderr qué falló y el uso (nombres de variables, nunca sus valores) y no llama a ningún clasificador. | AT-38 | U |
| CA-13 | Dado un clasificador inyectado, cuando se ejecuta el comando con `--set synthetic` o `--set pool`, entonces imprime el informe en stdout, sale con código 0 si el criterio de CA-7 o CA-8 se cumple y con código 1 si no se cumple o la ejecución se interrumpió. | AT-38 | U |
| CA-14 | Dados los tokens de los resultados, cuando se calcula el informe, entonces suma los tokens de entrada y salida de los casos que los informaron y cuenta cuántos casos no los informaron; si se dan `--price-in` y `--price-out` (dólares por millón de tokens), el informe da el coste estimado, y si falta alguno, dice que no se calculó el coste. | AT-38 | U |
| CA-15 | Dado el repositorio, cuando se leen `package.json` y los workflows de `.github/workflows/`, entonces `eval:classifier` existe como script con `tsx --env-file-if-exists=.env.local` (como `seed`, para que lleguen `CLASSIFIER_MODEL` y la credencial del Gateway), ningún script `test:*` ni ningún workflow lo invoca, el script no importa `ai` ni `@ai-sdk/*`, y ejecutar el comando con `tsx` y un `--set` inválido sale con código 2 sin fallar por `server-only`. | AT-38 | U |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | La lógica va en `src/server/classifier/eval/` (métricas, criterios, informe, ejecución, carga de datos), sin Next ni `server-only`; `scripts/eval-classifier.ts` solo lee argumentos, entorno y ficheros, y llama a `main`. | Probar con el falso y con datos sintéticos sin red; ARCHITECTURE §4 pide que `src/server/classifier/` no importe Next y lo usen los scripts. | Todo en `scripts/`: no se podría probar sin lanzar el proceso. |
| DD-2 | Cada caso se resume en un resultado `{ id, expected, result: ClassificationResult }` y el informe se calcula de una lista de ellos. | Una sola entrada para las métricas, el criterio y el informe; el runner es lo único que habla con el clasificador. | Calcular las métricas durante la ejecución: más difícil de probar. |
| DD-3 | Percentil por rango más cercano: `ordenado[ceil(p · n) − 1]`. | Definición sin interpolación, fácil de verificar a mano. | Interpolación lineal: da valores que no son una latencia medida. |
| DD-4 | La ejecución es secuencial y no usa `CLASSIFIER_CONCURRENCY`. | Latencias comparables y sin provocar `rate_limited`; 50 llamadas siguen siendo minutos. | Concurrencia de la configuración: informe de latencia dependiente de la carga. |
| DD-5 | Códigos de salida: 0 criterio cumplido; 1 criterio no cumplido o ejecución interrumpida; 2 uso o configuración inválidos. | Distingue «el modelo no llega» de «no pude ejecutar». | Solo 0 y 1. |
| DD-6 | `pool-expected.json` se genera con el mismo lector de la tabla de `analisis/06-revision-emails.md` (R, F, I, A → códigos) que usa la prueba de CA-1, no se escribe a mano, y es un objeto `{ nota, fuente, esperadas: { "MAIL-001": "incidencias", … } }`; se carga solo con `--set pool`. | Una nota legible dentro del fichero, como pide DP-06. | Lista de pares: sin sitio natural para la nota. |
| DD-7 | El script construye el clasificador con `createClassifier(config, { sink })`, donde `sink` recoge las líneas de log para contar avisos y reenvía las líneas `classifier.call` a stderr. | Reutiliza el log sin contenido de T4-07 y el informe puede contar avisos sin tocar `live.ts`. | Cambiar `live.ts` para exponer avisos: toca un contrato congelado. |

## 5. Contratos

Usa C-06 (clasificador: `Classifier`, `ClassificationResult`, `toClassifierInput`) y C-03 (`parseClassifierConfig`), congelados y sin cambios. No crea ni cambia ningún contrato.

## 6. Fuera de alcance

Ejecutar el modelo real, elegir el modelo, cambiar el prompt, el esquema o las opciones del modelo, y los resultados en el README (T4-13, T7-04, T7-05). T3-09 va en otro cambio.

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/AI_SPECIFICATION.md` | v3 | pendiente | §9: forma en código del script (argumentos, entorno, códigos de salida, informe, coste, interrupción por `config_error`). |
| `docs/TEST_PLAN.md` | v1.8 | pendiente | §7: la fila «Referencia del pool» (`tests/fixtures/pool-expected.json`) cita T4-10 y que es solo para la medición final. |

## 8. Decisiones abiertas

> **DA-1.** ¿De dónde sale el coste? No hay tabla de precios en `docs/` ni en la configuración. **Propuesta:** `--price-in` y `--price-out` opcionales, en dólares por millón de tokens; sin ellos el informe da los tokens y dice que no calculó el coste. Alternativa: tabla de precios versionada en el repositorio, que caduca con cada cambio de modelo.

> **DA-2.** ¿Qué pasa con un correo cuya clasificación falla? **Propuesta:** cuenta como no acertado en el acierto, aparece en la columna `error` de la matriz y en el recuento por código; `config_error` interrumpe la ejecución y da salida 1. Alternativa: excluir los fallos del denominador, lo que hace pasar un modelo que falla mucho.

> **DA-3.** ¿Qué es «señalado»? **Propuesta:** un resultado con éxito con confianza menor que `LOW_CONFIDENCE_THRESHOLD` (0,7 por defecto, AI_SPECIFICATION §8), el mismo umbral que usa la aplicación. Alternativa: umbral propio del script; daría dos definiciones de la misma señal.

> **DA-4.** ¿Se puede evaluar con `CLASSIFIER_MODE=fake`? **Propuesta:** no, salida 2: medir el falso no dice nada del modelo y gastaría la confianza de un informe verde. Alternativa: permitirlo con un aviso, útil solo para probar el comando a mano.

> **DA-5.** ¿El script también debe poder escribir el informe a un fichero? **Propuesta:** no; stdout y que Dani lo redirija (`> informe.txt`). Alternativa: `--out`; más superficie para algo que el shell ya hace.
