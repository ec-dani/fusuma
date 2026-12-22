# Especificación · T3-07 · Funciones de sistema `apply_ticket_classification` y `record_classification_failure`

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Dos tareas del backlog en un cambio agrupado (DM-10, opción B; el id es el de la primera): **T3-07**, las funciones de sistema `apply_ticket_classification` y `record_classification_failure`, y **T5-01**, el servicio que clasifica una lista de tickets con concurrencia limitada y aplica cada resultado con ellas. Ver [01-discovery.md](01-discovery.md).

## 2. Requisitos

Este cambio no define requisitos nuevos; implementa y verifica los existentes.

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RF-09, RF-30, INV-02 | Guardar propuesta, confianza en [0, 1], motivo, modelo y versión del prompt | Existente | FUNCTIONAL_REQUIREMENTS, DATA_MODEL §3.3 |
| RF-10, RF-14, RF-38, INV-01 | El fallo no pierde el ticket; solo se aplica si sigue sin clasificar; la política de reintentos vive en el clasificador | Existente | FUNCTIONAL_REQUIREMENTS, AD-06 |
| RF-13, INV-07 | Responsable vigente de la categoría al clasificar | Existente | DATA_MODEL §5.2 |
| RF-29 | Un evento por cambio, en la misma transacción | Existente | DATA_MODEL §5 |
| RNF-10 | Informe con recuentos y duración | Existente | FUNCTIONAL_REQUIREMENTS |
| SEC-03, SEC-13 | Funciones endurecidas con `EXECUTE` mínimo; sin contenido de correos ni del modelo en logs | Existente | SECURITY_SPEC §3.4, §5 |

## 3. Criterios de aceptación

Las pruebas DB son ficheros de `tests/db/` del proyecto `db` de Vitest (arnés C-02, clientes reales y factoría de T2-08); las unitarias, de `tests/unit/`. Cada título empieza por su id (HC-08).

### T3-07 · Funciones de sistema


| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dadas las dos funciones, cuando se consulta el catálogo y se llaman con el cliente de un usuario autenticado y con `anon`, entonces solo `service_role` tiene `EXECUTE` (revocado de `public`, `anon` y `authenticated`), ambas son `SECURITY DEFINER` con `search_path` vacío, y las llamadas de usuario y de `anon` reciben `42501`. | AT-32 (sistema), TP-04 | DB |
| CA-2 | Dado un ticket sin clasificar, cuando se llama a `apply_ticket_classification` con `facturacion`, confianza `0.8234`, motivo, modelo, versión del prompt y 2 intentos, entonces devuelve `true` y el ticket queda clasificado por `llm`, con categoría vigente y del modelo `facturacion`, confianza `0.823`, el motivo, el modelo, la versión, `classified_at`, responsable = `owner_id` de la categoría, estado `new`, intentos sumados, error limpio y `reassigned_unseen = false`, con un evento `classified` (actor nulo, categoría, responsable y estado nuevos, detalles con confianza, modelo, versión e intentos). | AT-07 (DB) | DB |
| CA-3 | Dado un ticket `failed` con intentos previos, cuando se aplica una clasificación correcta, entonces queda clasificado, en `new` y asignado, con los intentos sumados y el error anterior limpio. Y cuando se aplica una segunda clasificación al mismo ticket, entonces devuelve `false`, no cambia nada y no añade evento. | AT-10 (DB) | DB |
| CA-4 | Dadas dos llamadas simultáneas a `apply_ticket_classification` sobre el mismo ticket, cuando terminan, entonces exactamente una devuelve `true`, la otra `false`, y hay un solo evento `classified`. | AT-10 (DB) | DB |
| CA-5 | Dado un ticket sin clasificar, cuando se aplica con confianza `1.2` o `-0.1`, con una categoría inexistente, con motivo vacío o de más de 500 caracteres, con modelo o versión vacíos o con menos de 1 intento, entonces falla con `code` `P0001` y `message` `invalid_input` y el ticket y su historial no cambian; con un ticket inexistente falla con `P0001` y `ticket_not_found`. | AT-13 | DB |
| CA-6 | Dado que el responsable de `facturacion` cambia en la base de datos, cuando se clasifica un ticket nuevo de esa categoría, entonces se asigna al nuevo responsable y los tickets clasificados antes conservan el suyo. | AT-14 | DB |
| CA-7 | Dado un ticket sin clasificar, cuando se llama a `record_classification_failure` con un código de error y 3 intentos, entonces devuelve `true`, el ticket queda `failed` con los intentos sumados y el código guardado (≤ 500) y sin categoría, responsable ni estado, con un evento `classification_failed` cuyos detalles llevan solo el código y los intentos. Un segundo fallo suma intentos y añade otro evento. | AT-10 (DB) | DB |
| CA-8 | Dado un ticket ya clasificado, cuando se llama a `record_classification_failure`, entonces devuelve `false` y no cambia nada; con un código fuera de los seis de AI_SPECIFICATION §7 o con menos de 1 intento falla con `P0001` e `invalid_input`; con un ticket inexistente, con `P0001` y `ticket_not_found`; y ninguna llamada fallida cambia el ticket. | AT-13 | DB |
| CA-9 | Dada la constante `CLASSIFIER_ERROR_CODES`, cuando se llama a `record_classification_failure` con cada uno de sus seis códigos, entonces todos se aceptan (también `config_error`, por completitud de la lista, aunque el servicio no lo registre, DA-4); y con un séptimo código cualquiera falla con `invalid_input`. | AT-13 | DB |
| CA-17 | Dados los límites válidos, cuando se aplica una clasificación con confianza `0`, con confianza `1`, con un motivo de exactamente 500 caracteres y con 1 intento, entonces se acepta en cada caso y el ticket queda clasificado. | AT-13 | DB |

### T5-01 · Servicio de clasificación

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-10 | Dado un ticket con más campos que asunto y cuerpo, cuando el servicio lo clasifica, entonces al clasificador solo llegan asunto y cuerpo, y el id del ticket va solo en el contexto. | AT-05 (servicio) | U |
| CA-11 | Dada una lista de tickets y `concurrency = N`, cuando el servicio la procesa con un clasificador que se resuelve a mano, entonces nunca hay más de N llamadas en vuelo y se llega a N. | TP-06 | U |
| CA-12 | Dado un resultado correcto, cuando el servicio lo recibe, entonces llama a `apply_ticket_classification` con la categoría, confianza, motivo, modelo, versión e intentos del resultado; con un fallo, llama a `record_classification_failure` con el código y los intentos; si `apply` devuelve `false`, cuenta el ticket como ya clasificado. | AT-05 (servicio) | U |
| CA-13 | Dado un lote en el que un ticket da `config_error`, cuando el servicio lo procesa, entonces no empieza más tickets, espera a los que ya estaban en vuelo, no registra ese ticket como fallido y devuelve el motivo de la detención y los tickets no intentados. | AT-05 (servicio) | U |
| CA-14 | Dado un lote, cuando termina, entonces el informe trae clasificados, fallidos, ya clasificados, no guardados (error al llamar a la base), no intentados, motivo de la detención y la duración medida con el reloj inyectado; un error de la base en un ticket no detiene el resto. | AT-05 (servicio) | U |
| CA-15 | Dados 50 tickets pendientes y un clasificador falso que falla para 3, cuando el servicio los procesa contra la base real, entonces 47 quedan clasificados y 3 «Sin clasificar» (`failed`) con su código, el informe lo refleja y un ticket que quedó pendiente porque no estaba en el primer lote se clasifica al volver a ejecutar el servicio con él. | AT-05 (servicio) | DB |
| CA-16 | Dado un ticket `failed`, cuando el servicio lo reprocesa con un clasificador que responde bien, entonces queda clasificado, en `new`, asignado y con evento `classified`; y una segunda ejecución sobre el mismo ticket lo ignora. | AT-10 (servicio) | DB |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Una sola migración `supabase/migrations/<marca>_classification_functions.sql` con las dos funciones y sus permisos. | Una unidad de cambio; DATA_MODEL §8 las coloca después de tablas y RLS. | Una migración por función: sin ventaja. |
| DD-2 | Cada función valida sus argumentos antes de bloquear la fila y devuelve `false` si el ticket ya estaba clasificado; el orden de errores es argumentos (`invalid_input`), ticket (`ticket_not_found`), estado (`false`). | Falla pronto y de forma determinista; AT-13 pide que un argumento inválido no cambie nada. | Confiar solo en los `CHECK` y las FK: el error sería técnico (`23514`, `23503`) y distinto en cada caso. |
| DD-3 | `apply` redondea la confianza a 3 decimales al guardarla y escribe el evento con `to_category_code`, `to_assignee_id`, `to_status = new` y detalles `{confidence, model_id, prompt_version, attempts}`; `record_failure` escribe `{error_code, attempts}`. | AT-07; el historial muestra la propuesta sin la respuesta del modelo (SEC-13). | Guardar el motivo en el evento: ya está en el ticket. |
| DD-4 | El servicio `classifyTickets` vive en `src/server/tickets/classify-tickets.ts`, recibe un puerto `SystemRpc` (`rpc(name, args)`) y el `Classifier`, y no importa Next ni `server-only`. | Probar con dobles y con el cliente real de la clave secreta sin cambiar el servicio. | Recibir el cliente de Supabase completo: acopla el servicio a la librería. |
| DD-5 | Reparto de la concurrencia con un conjunto de trabajadores que toman el siguiente ticket de la lista; el reloj y la concurrencia se inyectan. | TP-06 y la duración del informe deterministas, sin esperas reales. | Lotes por tandas de N: más lento y no limita «en vuelo». |
| DD-6 | Pruebas en `tests/db/functions/` (funciones), `tests/db/tickets/` (servicio con clasificador falso) y `tests/unit/tickets/` (servicio con dobles). | Siguen la estructura de T2-10 y ARCHITECTURE §4. | — |


## 5. Contratos

Usa, ya congelados en `main`: C-01 (tablas y `CHECK`), C-02 (arnés y factoría), C-03 (`CLASSIFIER_CONCURRENCY`), C-04 (errores de dominio: `ticket_not_found` e `invalid_input` ya existen), C-06 (clasificador) y C-07 (clasificador falso). **Concreta C-05** para estas dos funciones (firma, valor devuelto y errores), en DATA_MODEL §5.2; el contrato queda completo cuando se fusione el último de T3-02 a T3-07. No cambia ningún contrato existente.

## 6. Fuera de alcance

- `import_email_tickets` (T3-06, carril L2) y el servicio de importación (T5-02), que necesita T3-06.
- Server Actions de importar y reintentar (T5-04), pantallas y E2E (T6-07, T7-01).
- `set_category_owner` (RF-42, opcional) y los comandos de usuario de DATA_MODEL §5.1 (T3-02 a T3-05).
- Cambiar la política de reintentos o los códigos de error del clasificador (T4-06): el servicio solo los aplica.
- Registrar logs del servicio con contenido de correos: el servicio no escribe logs propios; los de cada llamada los escribe el clasificador (T4-05).

## 7. Documentos de especificación afectados


| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/DATA_MODEL.md` | v1.3 | pendiente | §5: convención de errores de las funciones (DA-1); §5.2: argumentos, valor devuelto, orden de errores y detalles del evento de `apply_ticket_classification` y `record_classification_failure` (contrato C-05) |

## 8. Decisiones abiertas

> **DA-1.** ¿Cómo se señalan los errores de las funciones (`ticket_not_found`, `invalid_input`, `forbidden`…)? DATA_MODEL §5 los nombra pero no dice SQLSTATE ni formato. **Propuesta:** `raise exception using errcode = 'P0001', message = '<código>'`, con el mensaje igual al código del catálogo de `src/domain/errors.ts` (C-04) y sin más texto; el servidor lo mapea con `domainErrorMessage`. Se documenta en DATA_MODEL §5 para que T3-02 a T3-06 (L2) la sigan. Alternativa: un SQLSTATE propio por código (`'UT001'`…): más estricto, pero más piezas que mantener sin aportar al usuario.

> **DA-2.** ¿`apply_ticket_classification` rechaza una categoría inexistente o una confianza fuera de [0, 1] con un error propio o con la restricción de la tabla? **Propuesta:** error propio `invalid_input`, comprobado antes de bloquear la fila (DD-2); los `CHECK` y la FK quedan como segunda defensa. Alternativa: dejar caer la restricción (`23514`/`23503`): menos SQL, error distinto y técnico en cada caso.

> **DA-3.** ¿Qué devuelve `record_classification_failure`? DATA_MODEL §5.2 no lo dice. **Propuesta:** `boolean`, igual que `apply`: `true` si registró el fallo y `false` si el ticket ya estaba clasificado (carrera con otra clasificación). Alternativa: `void` y error `ticket_already_classified`: obliga al servicio a distinguirlo de un fallo real.

> **DA-4.** ¿Qué pasa con el ticket que provoca `config_error`? ARCHITECTURE §5.2 dice que detiene el lote. **Propuesta:** ese ticket **no** se marca `failed` y se cuenta como no intentado junto al resto: el error no es suyo y, si se corrige la configuración, la siguiente importación lo recoge. `record_classification_failure` acepta igualmente `config_error` por completitud de la lista de AI_SPECIFICATION §7. Alternativa: marcarlo `failed`, lo que obliga a «Reintentar» a mano tras arreglar la clave.

> **DA-5.** ¿Qué hace el servicio si la llamada a la base falla tras clasificar bien un ticket? **Propuesta:** no lanza ni detiene el lote: cuenta el ticket como «no guardado» (queda como estaba, pendiente) y sigue con los demás; el log lleva solo el código, no el contenido. Alternativa: abortar el lote al primer error de base: más simple, pero pierde la clasificación de los tickets restantes por un fallo puntual.

> **DA-6.** ¿Cómo se registra el RED de una prueba que verifica un comportamiento ya cubierto por código anterior del mismo cambio (por ejemplo, las pruebas DB del servicio en P7, que ya cumple P6)? **Propuesta:** el mismo criterio que Dani aprobó en T2-07 (DA-7, en `changes/T2-07-seed-arnes-pruebas-db/03-spec.md`): se escribe la prueba con una expectativa invertida a propósito (o contra una fila defectuosa escrita a mano), se registra el RED, se corrige la expectativa y se registra el GREEN; el plan lo dice en «Hecho cuando». Alternativa: dejar esas pruebas sin RED registrado con `TDD: no aplica`, que el harness rechaza para tareas con pruebas nuevas.
