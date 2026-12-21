# Especificación · T3-06 · Importación de sistema, resumen y correspondencia de categorías

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Cambio agrupado `T3-06` con las tareas T3-06, T3-08 y T4-11 del backlog (DA-6). Crea dos migraciones en `supabase/migrations/`: la función de sistema `public.import_email_tickets(p_emails jsonb)` (T3-06) y la vista `public.ticket_summary` (T3-08); y una prueba de base de datos, AT-42, que compara el enumerado del esquema de salida del clasificador con la tabla `categories` (T4-11). Todo se prueba en el proyecto `db` de Vitest con los clientes de la factoría de T2-08, sin modelo real.

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RF-03 · RF-01 · RF-04 · RF-05 | Importación idempotente, también en paralelo; correo original completo; entra como `pending` | Existente | FUNCTIONAL_REQUIREMENTS, DATA_MODEL §5.2 |
| SEC-03 · INV-06 · INV-08 | Función de sistema solo para `service_role`; un evento `created` por ticket nuevo | Existente | SECURITY_SPEC §3.4, DATA_MODEL §3.4 |
| RF-22 · SEC-01 | Resumen por estado y responsable con el RLS de quien consulta | Existente | DATA_MODEL §4 |
| RF-08 | El enumerado del esquema y `categories` son el mismo conjunto | Existente | AI_SPECIFICATION §4, AT-42 |
| — | Forma del lote, de la respuesta y de los errores de `import_email_tickets` | Nuevo | DATA_MODEL §5.2 |
| — | Columnas de `ticket_summary` | Nuevo | DATA_MODEL §4 |
| DP-08 | Excepción del cambio agrupado `T3-06` | Modificado | IMPLEMENTATION_PLAN DP-08 (y la nota de TASK_BREAKDOWN §1, de registro) |

## 3. Criterios de aceptación

Todas las pruebas son de nivel DB (proyecto `db` de Vitest, base local recreada con `supabase db reset` y seed). Cada prueba parte de una base sin tickets: un ayudante de las pruebas ejecuta `truncate public.tickets, public.ticket_events` como superusuario con `query` (el cliente secreto no puede truncar eventos) y usa `secretClient()` para la función y `clientFor(email)` para los usuarios. El pool es `data/emails.json` (50 correos), con los campos `id`, `received_at`, `from_name`, `from_email`, `subject` y `body`; el lote que se envía lo construye la prueba con `id` como `external_id`. Ninguna llama a la red ni al modelo.

### T3-06 · `import_email_tickets`

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dada la función en el catálogo, cuando se lee, entonces es `SECURITY DEFINER`, tiene `search_path` vacío y `EXECUTE` solo para `service_role` (no para `public`, `anon` ni `authenticated`). | TP-04 | DB |
| CA-2 | Dada una base sin tickets y el pool completo, cuando se importa con la clave secreta, entonces devuelve 50 filas `(external_id, ticket_id, created)` en el orden del lote, todas con `created = true`; hay 50 tickets de origen `email`, `pending`, sin `created_by`, con asunto, cuerpo y remitente idénticos y `received_at` igual como instante (se compara como `Date`, no como texto, porque la base lo normaliza a UTC); y hay 50 eventos `created`, uno por ticket, con actor nulo y sin otros campos. | AT-02 | DB |
| CA-3 | Dado el pool ya importado y un ticket del pool ya clasificado, cuando se importa otra vez, entonces hay 50 tickets, la respuesta dice 0 creados y 50 omitidos (`created = false` con el `ticket_id` existente), no hay eventos nuevos y ningún campo de clasificación (`status`, `classified_at`) cambia. | AT-02 | DB |
| CA-4 | Dada una base sin tickets, cuando se lanzan dos importaciones del mismo lote a la vez, entonces hay exactamente 50 tickets y 50 eventos `created`, entre las dos respuestas hay 50 filas con `created = true`, ningún `ticket_id` de ninguna respuesta es nulo y las dos respuestas coinciden en el `ticket_id` de cada correo. | AT-03 | DB |
| CA-5 | Dado un lote con el mismo `external_id` dos veces y asuntos distintos, cuando se importa, entonces hay un ticket y un evento, con el contenido de la primera aparición; la primera fila lleva `created = true` y la segunda `created = false` con el mismo `ticket_id`. | AT-02 | DB |
| CA-6 | Dado un `p_emails` nulo o que no es un array, un elemento que no es un objeto, con una clave obligatoria ausente, con una clave de más, con un valor que no es texto o con un `received_at` que no es una fecha válida, cuando se importa, entonces falla con `invalid_input` (`raise exception` con `errcode` `P0001` y mensaje igual al código, la convención de las funciones de sistema) y no se inserta nada; un caso de prueba por cada una. Dado un correo que viola una restricción de `tickets` (asunto vacío, email mal formado), entonces el lote entero falla y no queda ningún ticket ni evento. | AT-02 | DB |
| CA-7 | Dado un array vacío, cuando se importa, entonces devuelve cero filas y no inserta nada. | AT-02 | DB |
| CA-8 | Dados un JWT de responsable, uno de administrador y el cliente `anon`, cuando llaman a `import_email_tickets`, entonces la base devuelve permiso denegado (`42501`) y no se inserta nada. | AT-32 | DB |
| CA-13 | Dada la prueba existente de funciones de trigger (`tests/db/schema/tp-04-trigger-functions.test.ts`), cuando existen funciones de sistema o de usuario en `public`, entonces la prueba sigue exigiendo a las tres funciones de trigger no ser `SECURITY DEFINER` y no tener `EXECUTE`, y solo mira las funciones que devuelven `trigger`. | TP-04 | DB |

### T3-08 · `ticket_summary`

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-9 | Dada la vista, cuando se lee el catálogo, entonces `reloptions` incluye `security_invoker=true`, `authenticated` tiene solo `SELECT` en la vista y en sus columnas, y `anon` no tiene ningún privilegio ni en la vista ni en sus columnas; `service_role` conserva los que Supabase le da por defecto. La prueba lleva el título `TP-04 …`. | TP-04 | DB |
| CA-10 | Dado un conjunto conocido (tickets `pending`, `failed` y clasificados en distintos estados y responsables), cuando el administrador lee la vista, entonces las filas `(status, assignee_id, ticket_count)` son exactamente las de un recuento SQL de referencia, incluida la fila sin clasificar (`status` y `assignee_id` nulos, con los `pending` y los `failed` juntos), y la suma de `ticket_count` es el total de tickets. Los totales por estado y responsable y la fila «Sin clasificar» como línea de presentación los arma la consulta de lectura (DA-5). | AT-25 | DB |
| CA-11 | Dado el mismo conjunto, cuando un responsable lee la vista, entonces solo cuenta sus tickets, no aparece la fila sin clasificar; y `anon` no recibe filas ni permiso. | AT-31 | DB |

### T4-11 · Correspondencia de categorías

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-12 | Dada la base con el seed, cuando se comparan el enumerado de `categoria` de `classifierOutputSchema`, `CATEGORY_CODES` de `src/domain/categories` y los `code` de `categories`, entonces son el mismo conjunto de cuatro valores, sin repetidos ni sobrantes. El enumerado del esquema se lee de `classifierOutputSchema.shape.categoria.options`; como el esquema se construye con `CATEGORY_CODES`, el valor de la prueba es compararlos con la base. Una mutación manual (un código distinto en la comparación) hace fallar la prueba y se registra en `07-verification.md`. | AT-42 | DB |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Función `plpgsql` con dos sentencias: (1) un CTE con `INSERT … SELECT … ON CONFLICT (source, external_id) DO NOTHING RETURNING` y un `INSERT` de eventos desde las filas devueltas, que guarda los `external_id` creados; (2) una consulta nueva que resuelve `ticket_id` y `created`. | Atómico y sin ventana entre ticket y evento (INV-08). La segunda sentencia toma un snapshot nuevo, así que ve también las filas que otra transacción confirmó mientras esta esperaba (READ COMMITTED); un único `SELECT` final no vería ni las filas del CTE ni las de la otra transacción. | Una sola sentencia con `LEFT JOIN` a `tickets`: da `ticket_id` nulo. |
| DD-2 | El lote se inserta ordenado por `(external_id, orden en el lote)` y, si un `external_id` se repite, solo entra su primera aparición. | Dos importaciones concurrentes toman los bloqueos del índice único en el mismo orden y no se interbloquean. | Orden de llegada: riesgo de interbloqueo con lotes en distinto orden. |
| DD-3 | La respuesta (sentencia 2) une el lote (`WITH ORDINALITY`) con `tickets` por `(source, external_id)` y marca `created = true` solo en la primera aparición de un `external_id` que la sentencia 1 creó. | El orden de la respuesta es el del lote, las omitidas devuelven su `ticket_id` existente y una copia repetida nunca cuenta como creada. | Devolver solo los creados: el importador no sabría cuáles clasificar. |
| DD-4 | La función valida solo la forma del `jsonb` (array de objetos con las seis claves de tipo texto); el resto lo deciden las restricciones de la tabla. | Una sola fuente de verdad para límites y formato (DATA_MODEL §3.3). | Duplicar los límites en la función. |
| DD-5 | `ticket_summary` agrupa por `(status, assignee_id)` y no incluye totales. | El total y la fila «Sin clasificar» visual los arma la consulta de T3-09 y T6-10; la vista solo cuenta. | `GROUPING SETS` con totales: mezcla filas de recuento y de total. |
| DD-7 | `invalid_input` se lanza con `raise exception using errcode = 'P0001', message = 'invalid_input'`; un `received_at` no parseable se detecta con un bloque de excepción sobre el cast. | Mismo código que el catálogo de T3-01 (DATA_MODEL §5.1) y la convención de L1 para las funciones de sistema (`P0001`, mensaje = código), que la prueba puede afirmar. | Dejar el 22007 del cast: no es un código del catálogo. |
| DD-6 | AT-42 lee los códigos con `secretClient()` y compara con `classifierOutputSchema` y `CATEGORY_CODES` ya existentes; no añade código de producción. | Es una prueba de caracterización sobre dos fuentes existentes. | Duplicar la lista en la prueba. |

## 5. Contratos

- **Crea:** la firma y los errores de `import_email_tickets` (parte de C-05) y las columnas de `ticket_summary` (parte de C-08).
- **Usa:** C-01, C-02 y C-04; ninguno se cambia.
- **No cambia** ninguna tabla, restricción ni política.

## 6. Fuera de alcance

Lo de [01-discovery.md](01-discovery.md) § «Fuera de alcance». En particular, no se toca `src/` ni el importador, no se añade ninguna dependencia y no se edita ninguna migración ya fusionada.

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/DATA_MODEL.md` | Borrador v1.3 | pendiente | §4: columnas de `ticket_summary`. §5.2: forma del lote, de la respuesta y del error de `import_email_tickets`. |
| `docs/IMPLEMENTATION_PLAN.md` | Borrador v1.3 | pendiente | DP-08: tercer cambio agrupado, `T3-06`. |

`docs/TASK_BREAKDOWN.md` (nota de §1 y fichas T3-06, T3-08 y T4-11) es documento de registro y no se lista aquí.

## 8. Decisiones abiertas

> **DA-1.** La ficha dice «devuelve por correo si se creó o ya existía» sin fijar la forma. **Propuesta:** `returns table (external_id text, ticket_id uuid, created boolean)`, una fila por correo del lote y en su orden. El `ticket_id` permite a T5-02 clasificar los pendientes sin otra consulta. Alternativa: devolver solo `(external_id, created)`.

> **DA-2.** ¿Qué hace la función con un correo inválido? **Propuesta:** el lote es atómico: una restricción violada o un `jsonb` mal formado (`invalid_input`) lo rechaza entero y T5-02 valida el fichero antes de llamar (C-10). Alternativa: devolver `created = false` y un motivo por correo, que obliga a duplicar los límites de la tabla.

> **DA-3.** ¿Qué lleva el evento `created`? **Propuesta:** `details` nulo, igual que lo crea la factoría de pruebas de T2-08, con `actor_id` nulo y los campos de estado y categoría vacíos. Alternativa: `{"source": "email"}`, sin valor porque el ticket ya lo dice.

> **DA-4.** Si el mismo `external_id` aparece dos veces en el lote. **Propuesta:** se crea una sola vez y la segunda fila se informa como omitida (CA-5). Alternativa: rechazar el lote como inválido.

> **DA-5.** Forma de `ticket_summary`. **Propuesta:** columnas `status` (`ticket_status`, nulo = sin clasificar), `assignee_id` (nulo = sin clasificar) y `ticket_count` (`bigint`), una fila por combinación existente y sin filas de cero ni totales (DD-5). Alternativa: filas de cero para todas las combinaciones, que mezcla datos con presentación. Nota: AT-25 dice «incluidos los totales»; la vista no los trae y los pone la consulta de T3-09 y T6-10, que es donde AT-25 los comprobará en E2E.

> **DA-6.** DP-08 solo admite como excepciones los cambios agrupados anteriores. Dani pidió agrupar de nuevo el 21/12/2026. **Propuesta:** el cambio `T3-06` agrupa T3-06, T3-08 y T4-11 con las reglas de DM-10 y se anota en DP-08 y en TASK_BREAKDOWN §1. T3-09 queda fuera (espera a T2-11).

> **DA-7.** Dos tareas no tienen RED natural: la prueba de concurrencia AT-03 (P4, la garantía la da el índice único y el diseño de P2 y P3 ya la cumple) y AT-42 (P6, caracterización de dos fuentes que ya existen). **Propuesta:** aceptarlas como `TDD: no aplica` con motivo, y registrar en `07-verification.md` la mutación manual que demuestra que AT-42 detecta un desajuste. Alternativa: exigir un RED con una mutación temporal en cada una.

> **DA-8.** Dos pruebas existentes de `tests/db/schema/` fallan al añadir funciones (`tp-04-trigger-functions` exige que toda función de `public` sea de trigger) o migraciones (`at-41-migrations` lista las esperadas). **Propuesta:** corregirlas aquí (CA-13 y la lista de migraciones) con el cambio mínimo; L1 tocará las mismas líneas y el conflicto se resuelve en el rebase. Alternativa: una tarea previa común a todos los carriles.
