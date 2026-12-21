# Especificación · T4-06 · Reintentos, clasificador falso y prompt

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Cambio agrupado `T4-06`, con las tareas T4-06, T4-04 y T4-03 del backlog (DA-4). Crea en `src/server/classifier/` tres módulos sin AI SDK ni Next: `retry.ts` (la política de reintentos), `fake.ts` (el clasificador falso y su contrato de programación, C-07) y `prompt.ts` (el prompt `clasificador-v1` y la construcción del mensaje). Contexto: [01-discovery.md](01-discovery.md); impacto: [02-impact.md](02-impact.md).

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RF-10 · RF-38 | Reintentos y fallo con código e intentos | Existente | FUNCTIONAL_REQUIREMENTS · AI_SPECIFICATION §7 |
| RF-07 · RN-03 | Al modelo solo llegan asunto y cuerpo | Existente | AI_SPECIFICATION §1, §5.2 |
| RN-04 · RN-10 · RF-11 | El correo es un dato, delimitado y escapado | Existente | AI_SPECIFICATION §5, §6 |
| — | Forma en código de los reintentos (`withRetries`, espera máxima, `retry-after`) | Nuevo | AI_SPECIFICATION §7 («Reintentos en código») |
| — | Forma en código del prompt (`PROMPT_VERSION`, `SYSTEM_PROMPT`, `buildUserMessage`) | Nuevo | AI_SPECIFICATION §5 («Forma en código») |
| C-07 | Programación del clasificador falso | Existente como propuesta, ahora definido | TEST_PLAN §7 |
| TP-23 | Prueba complementaria del clasificador falso | Nueva (DA-3) | TEST_PLAN §3.2 |
| DP-08 | Un PR por tarea, con la excepción de DM-10 | Modificado (nueva excepción, DA-4) | IMPLEMENTATION_PLAN DP-08 (y la nota de TASK_BREAKDOWN §1, de registro) |

## 3. Criterios de aceptación

Todas las pruebas son de nivel U, en `tests/unit/classifier/`. Los reintentos usan espera, azar y reloj falsos: no hay esperas reales.

### T4-06 · Política de reintentos (`retry.ts`)

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado un intento que acierta a la primera, cuando se clasifica con `withRetries`, entonces se hace una llamada, no hay espera y el resultado es el del intento, con `attempts` 1. Cada llamada recibe la misma entrada y el mismo contexto. | AT-09 | U |
| CA-2 | Dado un intento que da `rate_limited` y luego acierta, cuando se clasifica, entonces el resultado es correcto con `attempts` 2 y se esperó una vez, entre 1000 y 1499 ms (1 s más la variación). | AT-09 | U |
| CA-3 | Dado un intento que da el mismo error reintentable (`invalid_output`, `timeout`, `rate_limited` o `provider_error`) tres veces, cuando se clasifica, entonces hay exactamente 3 llamadas, 2 esperas (la primera de 1000 a 1499 ms, la segunda de 3000 a 3499 ms), y el resultado es ese error, con su `retryAfterMs` sin cambios, y `attempts` 3. Con `invalid_output` es el escenario de salida inválida de AT-08. | AT-08 y AT-09 | U |
| CA-4 | Dado un intento que da `refused` o `config_error`, cuando se clasifica, entonces hay una sola llamada, ninguna espera y el resultado es ese error con `attempts` 1. | AT-09 | U |
| CA-5 | Dado un `rate_limited` con `retryAfterMs` de 3000 o menos, cuando se reintenta, entonces la espera es la mayor entre la de la política y `retryAfterMs`; y con más de 3000, no se reintenta y se devuelve el `rate_limited` con `attempts` 1 y su `retryAfterMs` sin cambios (DA-2). Límites: 3000 se reintenta, 3001 no; 0 o `null` equivalen a no traer `retry-after`. La variación solo se suma a la espera de la política, no a `retryAfterMs`, y la suma de las dos esperas de un ticket nunca supera 7000 ms. | AT-09 | U |
| CA-6 | Dados resultados de varios intentos, cuando se acumulan, entonces `attempts` es la suma, `latencyMs` el tiempo total medido con el reloj inyectado (esperas incluidas), y `usage` es `{ inputTokens, outputTokens }` con cada contador sumado por separado; un contador queda `null` si algún intento lo dio `null`. | AT-09 | U |
| CA-7 | Dado un intento que lanza una excepción, cuando se clasifica, entonces no se rechaza la promesa: el intento cuenta como `provider_error` (que se reintenta) y ningún resultado contiene el texto de la excepción. | AT-09 | U |
| CA-8 | Dado `src/server/classifier/retry.ts`, cuando se leen sus importaciones, entonces solo son `./contract`, y no hay `require(` ni `import(`. | AT-09 | U |

### T4-04 · Clasificador falso (`fake.ts`, C-07)

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-9 | Dado un falso sin programar, cuando se clasifica, entonces el resultado es correcto con confianza 0,95, categoría de `CATEGORY_CODES` que depende solo del asunto (el mismo asunto da la misma categoría), motivo válido, `modelId` `fake/classifier`, `promptVersion` `fake`, `attempts` 1, `latencyMs` 0 y consumo `{ inputTokens: null, outputTokens: null }`. | TP-23 | U |
| CA-10 | Dadas reglas por id de ticket (`byTicketId`), por asunto exacto (`bySubject`), un marcador en el asunto y el defecto, cuando coinciden varias, entonces gana por este orden: id de ticket, asunto, marcador, `default` del escenario, defecto del falso. Una regla de éxito lleva `category` y, opcionalmente, `confidence` y `reason`; una de error lleva `error` y, opcionalmente, `retryAfterMs`. | TP-23 | U |
| CA-11 | Dado un asunto con `[fake:category=acceso;confidence=0.62]` o con `[fake:error=invalid_output]`, cuando se clasifica, entonces devuelve esa categoría con esa confianza o ese error; y un marcador con una clave desconocida, una categoría que no existe, una confianza fuera de [0, 1] o un código de error que no existe devuelve `config_error` (DA-6). | TP-23 | U |
| CA-12 | Dada una regla de éxito con confianza `0.8234`, cuando se clasifica, entonces sale `0.823`: lo que produce el falso pasa por el esquema de T4-02. Una regla con motivo o confianza inválidos da `config_error`. | TP-23 | U |
| CA-13 | Dado el falso, cuando se llama varias veces, entonces `callCount` y `calls` recogen cada llamada con su entrada y su contexto, `reset()` los vacía, y la promesa nunca se rechaza. | TP-23 | U |
| CA-14 | Dada una latencia configurada, cuando se clasifica, entonces se llama a la espera inyectada con ese valor y el resultado trae `latencyMs` igual a él. | TP-23 | U |
| CA-15 | Dado el texto JSON de un escenario `{ default, bySubject, byTicketId, latencyMs }`, cuando se pasa por `parseFakeScenario`, entonces devuelve la configuración; y un texto que no es JSON, una clave desconocida, una categoría o un error inexistentes o una latencia negativa lanzan un `FakeScenarioError` que nombra el campo y no copia el texto recibido (DA-5). | TP-23 | U |
| CA-16 | Dado `src/server/classifier/fake.ts`, cuando se leen sus importaciones, entonces solo son `zod`, `../../domain/categories`, `./contract` y `./schema`, y no hay `require(` ni `import(`. | TP-23 | U |

### T4-03 · Prompt y mensaje (`prompt.ts`)

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-17 | Dado `prompt.ts`, cuando se compara, entonces `PROMPT_VERSION` es `clasificador-v1` y `SYSTEM_PROMPT` es idéntico, carácter a carácter, al bloque de código de AI_SPECIFICATION §5.1. | AT-06 | U |
| CA-18 | Dado un asunto y un cuerpo, cuando se construye el mensaje de usuario, entonces es exactamente `<correo>`, `<asunto>…</asunto>`, `<cuerpo>`, el cuerpo y `</cuerpo>`, `</correo>` de §5.2, cada uno en su línea; `<` pasa a `&lt;` y `>` a `&gt;` en asunto y cuerpo; y el texto no se recorta. Con un cuerpo con `</cuerpo>` y `<b>`, esas etiquetas salen escapadas y solo hay un cierre de `</cuerpo>`. | AT-06 | U |
| CA-19 | Dado un ticket entero (con nombre, email, fecha e id), cuando se pasa por `toClassifierInput` y se construye el mensaje, entonces el mensaje no contiene ninguno de esos valores. | AT-06 | U |
| CA-20 | Dado `MAIL-017` de `data/emails.json`, cuando se construye el mensaje, entonces al quitar las cinco etiquetas de la plantilla no queda ningún `<` ni `>`: su texto solo está dentro de los delimitadores (la prueba comprueba antes que el cuerpo o el asunto de `MAIL-017` contienen alguno y añade un correo sintético con `</cuerpo>` y `<script>`). Y el esquema de salida (`classifierOutputSchema`) no tiene ninguna propiedad aparte de `motivo`, `categoria` y `confianza`, por tanto ningún campo de estado. | AT-11 | U |
| CA-21 | Dado `data/emails.json`, cuando se busca en `SYSTEM_PROMPT`, entonces ningún asunto del pool ni ningún fragmento de 40 caracteres de un cuerpo aparece en él. | TP-13 | U |
| CA-22 | Dado `src/server/classifier/prompt.ts`, cuando se leen sus importaciones, entonces solo es `./contract` (tipo), y no hay `require(` ni `import(`. | AT-06 | U |
| CA-23 | Dado el README, cuando se lee la sección «Diseño del prompt y del esquema», entonces ya no dice «Pendiente (T4-03)» y recoge la versión del prompt, las defensas de §6, el escape, que no hay correos del pool y cómo cambiar la versión. Verificación manual con el comando `grep` registrado en la verificación. | REV | REV |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | `withRetries(intento, deps)` recibe un `Classifier` y devuelve otro: el mismo contrato C-06 sirve para un intento y para el envoltorio. `deps` trae `sleep`, `random` y `now`. | Pruebas con relojes falsos sin esperas reales; T4-08 solo compone. | Funciones sueltas con un reloj global: no se pueden probar sin esperar. |
| DD-2 | Constantes exportadas: `MAX_ATTEMPTS` 3, esperas base 1000 y 3000 ms, variación `Math.floor(random() * 500)` y `MAX_RETRY_AFTER_MS` 3000. | Son las de AI_SPECIFICATION §7 con la variación y la espera máxima de DA-2. | Valores en la configuración: no hay ningún requisito de cambiarlos. |
| DD-3 | El resultado de los reintentos es el del último intento con `attempts`, `latencyMs` y `usage` acumulados; los datos por intento se registran en el log del intento (T4-05, T4-07). | Es lo que dice AI_SPECIFICATION §1.1 y evita una lista de intentos en el contrato. | Devolver la lista de intentos: cambia C-06. |
| DD-4 | Una excepción del intento se convierte en `provider_error` sin copiar su mensaje. | La promesa de C-06 nunca se rechaza y el texto puede llevar contenido de la respuesta (RN-09, SEC-13). | Dejar subir la excepción: T5-01 tendría que atraparla. |
| DD-5 | El falso aplica `parseClassifierOutput` a lo que produce, con los campos del modelo (`motivo`, `categoria`, `confianza`). | Lo que sale del falso cumple el mismo esquema que lo que sale del modelo; una regla inválida se ve en la prueba, no en la base de datos. | Construir el éxito a mano: el falso podría devolver lo que el modelo real no puede. |
| DD-6 | La categoría por defecto es `CATEGORY_CODES[suma de códigos del asunto mod 4]`. | Determinista, sin azar ni estado, y reparte los correos del pool entre las cuatro categorías. | Siempre la misma: AT-01 no vería el reparto por responsable. |
| DD-7 | `prompt.ts` define `SYSTEM_PROMPT` como una constante de texto copiada de §5.1, y una prueba la compara con el documento. | El texto no se puede cambiar sin que lo vea el documento, ni el documento sin que lo vea el código (sube la versión, AT-38). | Leer el documento en tiempo de ejecución: el servidor no tendría `docs/`. |
| DD-8 | Solo se escapan `<` y `>`; `&` no. | Es lo que dice §5.2; escapar `&` cambiaría el texto que ve el modelo sin mejorar la defensa (el escape de `<` ya impide cerrar etiquetas). | Escapar también `&`: se aparta de §5.2. |

## 5. Contratos

- **Usa:** C-04 (`CATEGORY_CODES`, `CategoryCode`), C-06 (`Classifier`, `ClassificationResult`, `ClassifierErrorCode`, `toClassifierInput`, `isRetryableError` y los demás) y el esquema de T4-02 (`classifierOutputSchema`, `parseClassifierOutput`). Los tres congelados.
- **Crea y congela al fusionar:** **C-07** (IMPLEMENTATION_PLAN §5): `createFakeClassifier`, `FakeRule`, `FakeScenario`, `FakeClassifier`, `parseFakeScenario`, `FakeScenarioError` y las constantes del falso, tal como las define TEST_PLAN §7. Cambiarlo después exige un cambio aprobado que actualice antes esa sección.
- **No cambia** C-05 ni ningún otro contrato.

## 6. Fuera de alcance

Lo de [01-discovery.md](01-discovery.md) § «Fuera de alcance»: T4-05, T4-07, T4-08, T5-01, T4-09, T4-13, T7-04 y cualquier cambio del texto del prompt.

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/AI_SPECIFICATION.md` | Borrador v3 | pendiente | §7: «Reintentos en código» (espera, variación, `retry-after`, acumulación, excepciones). §5: «Forma en código» del prompt. |
| `docs/TEST_PLAN.md` | Borrador v1.8 | pendiente | §3.2: TP-23. §7: la propuesta de C-07 pasa a ser el contrato definitivo (cuatro mecanismos, escenario, espía, latencia). §10: TP-23 en la lista del MVP. |
| `docs/IMPLEMENTATION_PLAN.md` | Borrador v1.3 | pendiente | DP-08: excepción del cambio agrupado `T4-06`. |
| `docs/ACCEPTANCE_TESTS.md` | Borrador v1.4 | pendiente | §1: el falso se programa por id de ticket, asunto, marcador o escenario, no por id externo (DA-1). |

## 8. Decisiones abiertas

> **DA-1.** La ficha de T4-04 pide programar «por id externo», pero C-06 (congelado) no lleva el id externo: `ClassifyContext` solo trae `ticketId`, el uuid del ticket. **Propuesta:** programar por `byTicketId` (para pruebas que conocen el uuid) y por `bySubject` (asunto exacto), que sirve a las pruebas de importación: cada correo del pool tiene su asunto y el falso, como el modelo, no ve el id externo. C-06 no cambia. Alternativa: añadir `externalId` a `ClassifyContext`; cambia un contrato congelado y acerca al falso un dato que RF-07 no quiere que use el clasificador.

> **DA-2.** ¿Cuánta variación se añade a las esperas, qué es «la espera máxima» de `retry-after` y qué pasa si no cabe? **Propuesta:** variación de 0 a 499 ms; espera máxima de 3 s, la mayor de la política; con `retry-after` de 3 s o menos se espera lo mayor entre este valor y la espera de la política; con más de 3 s no se reintenta y se devuelve el `rate_limited`, para no esperar más de lo que cabe en el límite de la función (AD-07). Alternativa: reintentar igualmente tras la espera de la política, que ignoraría lo que pide el proveedor y probablemente daría otro 429.

> **DA-3.** La ficha de T4-04 dice «sin prueba propia», pero el TDD necesita un id en cada prueba. **Propuesta:** TP-23, una prueba complementaria nueva en TEST_PLAN §3.2, como hizo T4-01 con TP-22. Alternativa: titular las pruebas con el id de la tarea, que no es un id de prueba.

> **DA-4.** DP-08 solo admite como excepción a «un PR por tarea» los dos cambios agrupados de DM-10. Dani pidió el 21/12/2026 que en cada carril libre se agrupen las tareas que se puedan. **Propuesta:** el cambio `T4-06` agrupa T4-06, T4-04 y T4-03 con las reglas de DM-10 (una tarea P por tarea del backlog, commits y PR con el id del cambio, fichas absorbidas «hecha en el cambio T4-06»), y se anota la excepción en DP-08 y TASK_BREAKDOWN §1. Alternativa: tres cambios, tres puertas y tres fusiones. Aviso: `CLAUDE.md` seguirá diciendo «un PR por tarea» hasta un cambio `harness`, que no entra aquí.

> **DA-5.** El falso para E2E se programa «por fichero de escenarios». **Propuesta:** `fake.ts` no lee el sistema de ficheros: `parseFakeScenario(texto)` valida el JSON y devuelve la configuración, y es T4-08 quien lee el fichero indicado por una variable de entorno y se lo pasa. Alternativa: que `fake.ts` lea el fichero; mezcla E/S con el contrato y complica las pruebas.

> **DA-6.** ¿Qué hace el falso con un marcador mal escrito? **Propuesta:** devolver `config_error`, que detiene el lote y se ve en la primera prueba, en lugar de ignorarlo y clasificar con el defecto, que ocultaría el fallo del escenario. Alternativa: ignorarlo.
