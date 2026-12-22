# Especificación · T5-02 · Servicio de importación

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Dos tareas del backlog en un cambio agrupado (DM-10; el id es el de la primera): **T5-02**, el servicio de importación (`importEmails`: valida el fichero, llama a `import_email_tickets`, clasifica los `pending` de origen `email` con el servicio de T5-01 y devuelve el informe C-10), y **T5-04**, las Server Actions `importEmails` y `retryClassification` del administrador, con la guarda `requireAdmin()` antes de crear el cliente de sistema o el clasificador. Ver [01-discovery.md](01-discovery.md).

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RF-01, RF-03, RF-04, RF-05 | Importar el pool completo, de forma idempotente y sin duplicar con importaciones simultáneas, con los campos del correo | Existente | FUNCTIONAL_REQUIREMENTS |
| RF-10, RF-14 | Un fallo del clasificador no pierde el ticket; los nuevos se asignan al responsable | Existente | FUNCTIONAL_REQUIREMENTS, AD-06 |
| RF-37, DP-10 | Informe con leídos, creados, omitidos, clasificados, fallidos y duración; lo existente no se reclasifica (A-15) | Existente | FUNCTIONAL_REQUIREMENTS, IMPLEMENTATION_PLAN §8 |
| RF-02, RF-25 | Importar y reintentar solo los lanza el administrador | Existente | FUNCTIONAL_REQUIREMENTS |
| SEC-07, SEC-17, SEC-06, SEC-13, SEC-14 | Rol comprobado antes de usar la clave secreta o el modelo; gasto acotado; sin contenido en logs; errores genéricos | Existente | SECURITY_SPEC §3.3, §5, §6 |
| RNF-10 | Importar 50 correos en menos de 2 minutos | Existente | FUNCTIONAL_REQUIREMENTS, ARCHITECTURE §9 |
| C-10 | Forma del informe de importación y de los resultados de las acciones | Nuevo (se concreta aquí) | ARCHITECTURE §5.1 (§7) |

## 3. Criterios de aceptación

Las pruebas DB son ficheros de `tests/db/` (proyecto `db` de Vitest, clientes reales y factoría de T2-08, clasificador falso de T4-04); las unitarias, de `tests/unit/` con dobles de los puertos. Cada título empieza por su id (HC-08). Las pruebas DB necesitan `import_email_tickets` (T3-06) en `main`. Las marcadas «(servicio)» o «(acción)» son pruebas unitarias o DB de la capa que cada AT ejerce de extremo a extremo; TEST_PLAN §2.1 asigna esos AT a T5-02 y T5-04.

### T5-02 · Servicio de importación

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado un fichero que no cumple el esquema del pool (campo ausente, email mal formado, ids repetidos), cuando se importa, entonces devuelve `invalid_input` sin llamar a la base ni al clasificador. | AT-01 (servicio) | U |
| CA-2 | Dado un fichero válido, cuando se importa, entonces llama una vez a `import_email_tickets` con un correo por entrada del fichero y exactamente las claves `external_id` (el `id` del pool), `from_name`, `from_email`, `subject`, `body` y `received_at`, en el orden del fichero. | AT-01 (servicio) | U |
| CA-3 | Dada la respuesta de `import_email_tickets` y los pendientes que lee el servicio, cuando termina, entonces el informe trae `read` (correos del fichero), `created` y `skipped` (filas con `created` verdadero y falso), los recuentos de `classifyTickets` (clasificados, fallidos, ya clasificados, no guardados, no intentados, motivo de la detención) y `durationMs` medida con el reloj inyectado desde el principio de `importEmails`; el servicio pasa a `classifyTickets` la concurrencia recibida (la de `CLASSIFIER_CONCURRENCY`, SEC-17). | AT-05 (servicio) | U |
| CA-4 | Dado un error de la base al importar o al leer los pendientes, cuando se importa, entonces devuelve `database_error` sin detalle del error y no clasifica nada si falló la importación. | AT-05 (servicio) | U |
| CA-5 | Dado un lote en el que el clasificador devuelve `config_error`, cuando se importa, entonces el informe lleva el motivo de la detención y los tickets no intentados, que siguen `pending`; y solo se envían al clasificador los tickets que devuelve la lectura de pendientes (los `failed` y los clasificados no están en ella, A-15). | AT-05 (servicio) | U |
| CA-6 | Dada una base recién creada con el seed y el clasificador falso, cuando se importa el pool, entonces hay 50 tickets de origen `email` con ids `MAIL-001` a `MAIL-050` y nombre, email, asunto, cuerpo y fecha iguales a `emails.json`; todos clasificados, asignados al responsable de su categoría y en `new`; cada uno con un evento `created` y otro `classified`; el informe dice 50 leídos, 50 creados, 0 omitidos, 50 clasificados, 0 fallidos y trae la duración. | AT-01 (DB) | DB |
| CA-7 | Dado el pool ya importado, cuando se importa otra vez con un clasificador que registra las llamadas, entonces siguen 50 tickets, el informe dice 0 creados, 50 omitidos y 0 clasificados, no hay eventos nuevos, ningún `classified_at` cambia y el clasificador recibe 0 llamadas. | AT-02 | DB |
| CA-8 | Dada una base vacía, cuando se lanzan dos importaciones del mismo fichero a la vez, entonces hay exactamente 50 tickets, 50 eventos `created` y 50 eventos `classified`, y la suma de `created` de los dos informes es 50. | AT-03 | DB |
| CA-9 | Dado un clasificador falso que falla para 3 correos, cuando se importa, entonces 47 tickets quedan clasificados y 3 `failed` con su código de error, y el informe dice 50 leídos, 50 creados, 0 omitidos, 47 clasificados y 3 fallidos, con la duración. | AT-05 (DB) | DB |
| CA-10 | Dado un ticket del pool que quedó `pending` por un corte (clasificador con `config_error` en la primera importación), cuando se vuelve a importar, entonces se clasifica; y los `failed` y los ya clasificados no se vuelven a enviar al clasificador (A-15). | AT-05 (DB) | DB |

### T5-04 · Server Actions de importar y reintentar

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-11 | Dado un usuario sin sesión o con rol de responsable, cuando invoca la acción de importar o la de reintentar, entonces recibe `forbidden` (mensaje genérico) y no se crea el cliente de sistema ni el clasificador ni se llama a la base (espías a 0). | AT-04 | U |
| CA-12 | Dado un administrador, cuando invoca la acción de importar, entonces, en las dos acciones, la guarda se evalúa antes de crear el cliente de sistema y el clasificador; importar devuelve el informe de C-10 y reintentar devuelve el resultado de la clasificación del ticket. | AT-04 | U |
| CA-13 | Dado un administrador y un id de ticket que no es un uuid, cuando invoca reintentar, entonces recibe `invalid_input` sin crear el cliente de sistema ni el clasificador. | TP-10 | U |
| CA-14 | Dado un ticket `pending` o `failed`, cuando el administrador lo reintenta y el clasificador responde bien, entonces queda clasificado, en `new`, asignado y con un evento `classified`; con el clasificador fallando, queda `failed` con el nuevo código. | AT-10 (acción) | DB |
| CA-15 | Dado un ticket ya clasificado o inexistente, cuando se reintenta, entonces devuelve `ticket_already_classified` o `ticket_not_found` y el clasificador recibe 0 llamadas. | AT-10 (acción) | U |
| CA-16 | Dado un error interno (de la base o inesperado) en cualquiera de las dos acciones, cuando se produce, entonces el resultado lleva el mensaje genérico de C-04 y ni el mensaje ni el texto del error contienen asunto, cuerpo, ids de ticket ni la clave, y un espía de `console` no recibe asunto ni cuerpo (SEC-13). | TP-10 | U |
| CA-17 | Dada la constante `INGEST_MAX_DURATION_SECONDS` que exporta `src/server/actions/ingest-config.ts` (no el fichero `"use server"`), entonces vale 300 (ARCHITECTURE §9); y dado el módulo real `ingest.ts` con sus dependencias simuladas, entonces solo exporta `importEmails` y `retryClassification`, asíncronas, y llaman a `requireAdmin()` antes que a nada más. | TP-10 | U |


## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | `src/server/tickets/import-emails.ts` (servicio `importEmails(deps, emails)`, sin Next ni `server-only`) con los puertos `SystemRpc` (T5-01) y `SystemTickets` (`listPendingEmailTickets()`, `getTicketState(id)`), que implementa `src/server/tickets/system-tickets.ts` con el cliente de sistema. `getTicketState(id)` devuelve `{ id, subject, body, classification_status } | null` (`null` si no existe). | Lo pide ARCHITECTURE §4; permite probar con dobles y con la base real. | Leer los pendientes dentro del servicio con el cliente de Supabase directo (acoplaría el servicio a la librería). |
| DD-2 | El servicio valida con `parseEmailPool` (T1-10) aunque reciba la lista ya validada de `loadEmailPool()`. | Validar es barato y la base vuelve a restringir; el servicio es reutilizable por T5-03 con otras fuentes. | Confiar en el llamador. |
| DD-3 | Orden de la importación: validar, `import_email_tickets`, leer los `pending` de origen `email` (todos, no solo los recién creados), `classifyTickets` con `CLASSIFIER_CONCURRENCY`, informe. | RF-14 y AT-05 (los de un corte anterior se clasifican); la importación es reanudable (ARCHITECTURE §9). | Clasificar solo los creados en esta ejecución. |
| DD-4 | Informe C-10: `{ read, created, skipped, classified, failed, alreadyClassified, notSaved, notAttempted, stoppedBy, durationMs }`; los dos primeros contadores del lote, los demás de `ClassifyReport`, salvo `durationMs`, que es la duración total desde el principio de `importEmails` y sustituye a la de `ClassifyReport`. Errores del servicio: `invalid_input` y `database_error` (interno, no es código de C-04). | Una sola forma para CLI, acciones y pantallas (C-10). | Dos informes (importación y clasificación). |
| DD-5 | Las acciones viven en `src/server/actions/ingest.ts` (`\"use server\"`, solo exportaciones asíncronas: `importEmails`, `retryClassification`), delegando en `createIngestActions(deps)` de `src/server/actions/ingest-core.ts`, que recibe `requireAdmin`, las fábricas del cliente de sistema y del clasificador y `loadEmailPool` por inyección. La constante `INGEST_MAX_DURATION_SECONDS = 300` vive en un módulo sin `\"use server\"`. | Un fichero `\"use server\"` no puede exportar constantes; el núcleo se prueba sin Next ni sesión real. | Probar solo con la acción real y mocks de módulos. |
| DD-6 | Resultado de las acciones: `{ ok: true, report }` o `{ ok: false, error: DomainErrorCode }`, con el texto por `domainErrorMessage` / `GENERIC_ERROR_MESSAGE` (C-04); `database_error` y excepciones se traducen al genérico. Se alinea con `AuthState`/C-09 de T2-11 y T3-10 al congelar C-09. | SEC-14: sin detalle al usuario. | Devolver el mensaje del error. |
| DD-7 | `retryClassification(ticketId)` valida el uuid, comprueba el estado con `getTicketState` (`pending` o `failed`) y reutiliza `classifyTickets` con un solo ticket. | Reutiliza T5-01 (AT-10) y no añade otra vía de escritura. | Una función de Postgres nueva para el reintento. |
| DD-8 | Directorios de pruebas: `tests/unit/tickets/` y `tests/unit/actions/` (unitarias), `tests/db/tickets/` (DB). | Convención de T5-01. | — |

## 5. Contratos

Usa, sin cambiarlos: C-01 (tablas y `CHECK`), C-02 (arnés de pruebas DB), C-03 (`CLASSIFIER_CONCURRENCY`), C-04 (catálogo de errores y textos genéricos), C-05 (`import_email_tickets` de T3-06; `apply_ticket_classification` y `record_classification_failure` de T3-07), C-06 y C-07 (clasificador y falso). **Crea C-10** (informe de importación, DD-4), que queda congelado al fusionar y consumirán T5-03, T6-11 y T8-06, y concreta en C-09 (ARCHITECTURE §1, resultado en §5.1) las firmas `importEmails()` y `retryClassification(ticketId)` de T5-04. T3-06 (PR 27) y T2-11 (L3: `requireAdmin`, cliente de sistema) deben estar en `main` antes de la primera tarea de implementación (DM-08).

## 6. Fuera de alcance

- `npm run import:emails` (T5-03), la página de administración y sus botones (T6-11), las acciones del detalle (T6-07) y el alta manual (T5-05): usan este servicio o estas acciones pero son otras tareas.
- Cambiar `import_email_tickets` o las funciones de clasificación (T3-06, T3-07), el clasificador o el prompt.
- Aplicar `export const maxDuration = 300` en la ruta: la página no existe hasta T6-11; aquí solo se exporta la constante y se prueba (DA-3).
- Reclasificar en bloque tickets ya clasificados o fallidos (A-15).
- RNF-10 (50 correos en menos de 2 minutos): se demuestra en T7-05 y T8-06 con el modelo real; aquí solo se garantiza que el servicio es reanudable (CA-10).

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/ARCHITECTURE.md` | Borrador v1.5 | pendiente | §5.1: forma del informe de importación (C-10) y de los resultados de las acciones; `INGEST_MAX_DURATION_SECONDS`. |

## 8. Decisiones abiertas

> **DA-1.** ¿Cómo lee el servicio los tickets pendientes? **Propuesta:** un puerto `SystemTickets` (`listPendingEmailTickets`, `getTicketState`) implementado con el cliente de sistema (DD-1), porque mantiene el servicio sin dependencia de Supabase y se prueba con dobles. Alternativa: pasar el cliente de Supabase entero y consultar dentro.

> **DA-2.** ¿Qué forma tiene el informe C-10 y el resultado de las acciones? **Propuesta:** DD-4 y DD-6 (`{ read, created, skipped, classified, failed, alreadyClassified, notSaved, notAttempted, stoppedBy, durationMs }`; `{ ok, report }` / `{ ok: false, error }`), porque reutiliza el informe de T5-01 y el catálogo C-04. Alternativa: informe anidado `{ import, classification }`.

> **DA-3.** `maxDuration = 300` no puede ponerse sin la página de T6-11. **Propuesta:** exportar `INGEST_MAX_DURATION_SECONDS` con su prueba y anotar en T6-11 que la aplique como `maxDuration`. Esto reduce el criterio de la ficha de T5-04 («`maxDuration = 300` en las rutas»): si Dani lo acepta, al cerrar se añade ese criterio a la ficha de T6-11 en TASK_BREAKDOWN. Alternativa: crear aquí una ruta provisional, que sería código muerto.

> **DA-4.** ¿Qué hace «Reintentar» con un ticket clasificado o inexistente? **Propuesta:** `ticket_already_classified` / `ticket_not_found` sin tocar el clasificador (CA-15). Alternativa: ignorarlo en silencio, que ocultaría el error al administrador.

> **DA-5.** T2-11 (L3) aún no está en `main`. **Propuesta:** mantener T5-04 en este cambio y esperar; si T2-11 se retrasa más que T3-06, `reopen` y separar T5-04 en su propio cambio. Alternativa: separarlo ya, a costa de otra aprobación.

> **DA-6.** El resultado de las acciones debe alinearse con C-09 (T3-10, T2-11). **Propuesta:** `{ ok: true, ... } | { ok: false, error }` como arriba y, si T3-10 fija otra forma antes de fusionar, adoptar la suya en una tarea del plan sin reabrir. Alternativa: congelar ya la nuestra.

> **DA-7.** Las pruebas DB de P3 y P5 prueban un servicio que ya cumple lo pedido tras P2 y P4. **Propuesta:** darles un RED con la expectativa invertida a propósito (como DA-6 de T3-07 y DA-7 de T2-07) y corregirla en el GREEN, para dejar registrado un RED real. Alternativa: marcarlas sin TDD, que perdería el registro.
