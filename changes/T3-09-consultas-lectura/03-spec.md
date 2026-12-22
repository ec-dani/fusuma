# Especificación · T3-09 · Consultas de lectura

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Las pantallas de F6 leen el tablero, la lista de administración, el detalle y el resumen mediante cuatro funciones de servidor que usan el cliente de usuario y devuelven una forma de datos fija (C-08), con RLS como única autorización. Ver [01-discovery.md](01-discovery.md).

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RF-16, RF-17 | Tablero propio, cuatro columnas, de más reciente a más antiguo | Existentes | FUNCTIONAL_REQUIREMENTS |
| RF-20, RF-21 | Lista con marcas y filtros combinables | Existentes | FUNCTIONAL_REQUIREMENTS |
| RF-22 | Resumen estado × responsable con totales | Existente | FUNCTIONAL_REQUIREMENTS, DATA_MODEL §4 |
| RF-31, INV-10 | Baja confianza con el umbral de configuración | Existentes | FUNCTIONAL_REQUIREMENTS, DOMAIN_MODEL |
| RF-40 | Historial cronológico | Existente | FUNCTIONAL_REQUIREMENTS |
| AD-03 | Lecturas con cliente de usuario y RLS | Existente | ARCHITECTURE §3 |
| C-08 | Forma de los datos de lectura (la crea esta tarea) | Nuevo contrato | DATA_MODEL §4 (sección nueva «Forma de los datos de lectura», §7) |

## 3. Criterios de aceptación

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dados Lucía y otro responsable con tickets propios clasificados en los cuatro estados (con `received_at` fijado en la prueba para que el orden sea determinista), un ticket sin clasificar y uno de otro responsable, cuando Lucía lee el tablero con su cliente, entonces recibe cuatro columnas en el orden de `BOARD_COLUMNS` (aunque alguna esté vacía), todo ticket devuelto tiene como responsable a Lucía (también los que no creó la prueba), los suyos aparecen cada uno en la columna de su estado por `received_at` descendente (empate por `id`), y no aparece ni el sin clasificar ni el ajeno. | AT-19 | DB |
| CA-2 | Dado el tablero de CA-1, cuando se mira una tarjeta, entonces tiene exactamente `id`, `subject`, `fromName`, `receivedAt` (texto ISO 8601), `categoryCode`, `status` y `reassignedUnseen`, y nada del cuerpo ni del email del remitente. | AT-19 (parte U) | U |
| CA-3 | Dado el administrador y varios tickets creados en la prueba de distintos estados, cuando lee la lista sin filtros, entonces entre los resultados están todos los de la prueba (también los sin clasificar), en orden por `received_at` descendente, con asunto, nombre y email del remitente, fecha, categoría, estado, responsable (id y nombre) y las marcas `unclassified` y `lowConfidence`. Las comprobaciones de conjunto se hacen sobre los ids creados en la prueba, porque la base es compartida. | AT-24 | DB |
| CA-4 | Dados tickets creados en la prueba que cumplen unas condiciones y otros que cumplen solo algunas (con un responsable cuyos tickets controla la prueba), cuando se filtra por estado `in_progress`, categoría `reservas` y ese responsable a la vez, entonces, entre los ids de la prueba, solo aparecen los que cumplen las tres; cada filtro suelto y cualquier combinación de dos devuelven exactamente los que cumplen sus condiciones (AND). | AT-24 | DB |
| CA-5 | Dado el filtro `unclassified`, cuando se aplica, entonces devuelve los tickets `pending` y `failed` y ninguno clasificado; combinado con estado, categoría o responsable devuelve una lista vacía (INV-01: no tienen esos valores); combinado con `lowConfidence` devuelve una lista vacía. | AT-24 | DB |
| CA-6 | Dado el umbral 0,70 y tickets creados en la prueba, cuando se filtra `lowConfidence`, entonces, entre los ids de la prueba, aparece el ticket de origen `llm` con confianza 0,69 y sin revisar, y no el de confianza 0,70, ni el 0,69 con `reviewed_at` y `reviewed_by` no nulos (como lo deja `correct_ticket_category`; la restricción `tickets_review_pair` exige los dos; creado con la factoría sin llamar a la función), ni uno de `manual_assignment`; la marca `lowConfidence` de cada fila coincide con `isLowConfidence` del dominio. | AT-28 | DB |
| CA-7 | Dado el mismo conjunto de CA-6 más un ticket `llm` de 0,75, cuando se repite con el umbral 0,8 (el de `LOW_CONFIDENCE_THRESHOLD=0.8`) sin tocar la base de datos, entonces, entre los ids de la prueba, el 0,69 sigue señalado y el 0,75 pasa a estarlo. | AT-28 | DB |
| CA-8 | Dado un filtro con un valor fuera de las listas cerradas (estado, categoría), un id de responsable que no es un `uuid`, o un umbral que no está entre 0 y 1 (exclusivos, como `LOW_CONFIDENCE_THRESHOLD` en C-03), cuando se llama a `listTickets` o `getTicketDetail` con un cliente espía, entonces la función lanza un error de código `invalid_input` y el cliente no recibe ninguna llamada. | AT-24 (parte U) | U |
| CA-9 | Dado un ticket al que la prueba añade eventos con `secretClient()` y `created_at` explícitos en un orden de inserción distinto del cronológico, y dos eventos con el mismo `created_at`, cuando se lee el detalle con la sesión que puede verlo, entonces devuelve el ticket con todos sus campos de C-08 (remitente, asunto, cuerpo con sus saltos de línea, fecha, categoría vigente, categoría del modelo, confianza, motivo, estado, responsable con nombre, revisión, marca de reasignado y `lowConfidence`) y sus eventos ordenados por `created_at` y `id` ascendentes, con el nombre del actor (`null` = sistema). | AT-22 (parte DB) | DB |
| CA-10 | Dado un ticket que un responsable no puede ver (de otro) o un id que no existe, cuando ese responsable lee su detalle, entonces el resultado es el mismo en los dos casos (`null`), sin revelar su existencia; el administrador sí lo ve. Si la prueba reasigna el ticket creado con la factoría cambiando `assignee_id` con `secretClient()`, el responsable anterior deja de verlo (detalle `null`, ausente del tablero) y el nuevo lo ve completo con todo su historial. | AT-31 (parte DB) | DB |
| CA-11 | Dado un conjunto de tickets creados en la prueba y el estado de la base en ese momento, cuando el administrador lee el resumen, entonces cada celda estado × responsable, el total por responsable, el total por estado, el total general y la fila «Sin clasificar» (pending y failed) coinciden con un recuento hecho por SQL en la misma prueba sobre toda la tabla (`query()` del arnés, que lee como administrador de la base), con ceros explícitos donde no hay tickets y una fila por cada perfil con rol `owner` del seed aunque no tenga tickets. | AT-25 (parte DB) | DB |
| CA-12 | Dado un responsable, cuando lee el resumen, entonces solo cuenta sus tickets y no ve la fila de sin clasificar (RLS sobre la vista, T3-08); el resumen es una función distinta de la lista, no la reconstruye en memoria. | AT-25 | DB |
| CA-13 | Dado un cliente de Supabase cuya consulta devuelve un error, cuando se llama a cualquiera de las cuatro lecturas y a las opciones de filtro, entonces lanza un error de lectura con un código genérico (SEC-14) y sin copiar el mensaje del proveedor, asunto ni cuerpo. | AT-24 (parte U) | U |
| CA-14 | Dado el módulo de lecturas, cuando se leen sus importaciones, entonces no importa `next/*`, `server-only`, `system-client` ni la clave secreta; y `getBoard` y `listTickets` no reciben el id del usuario (el tablero tiene un solo parámetro) ni escriben un filtro por usuario para autorizar. | AT-31 (parte U) | U |
| CA-15 | Dadas las opciones de filtro, cuando un usuario autenticado las lee, entonces recibe las categorías (`code`, `name`) por `sort_order` y los responsables (`id`, `name`, solo con rol `owner`) por nombre. | AT-24 | DB |
| CA-16 | Dado el cliente `anon`, cuando se llama a `getBoard`, `listTickets`, `getTicketDetail` y `getSummary`, entonces cada una devuelve vacío o `null` o lanza el error de lectura, y nunca datos de tickets (`getFilterOptions` queda fuera: categorías y perfiles son legibles por todos los autenticados). | AT-31 (parte DB) | DB |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Las lecturas son funciones puras de `(cliente, parámetros)`: reciben el cliente de Supabase y el umbral, nunca los leen del entorno. | Las pruebas DB inyectan el cliente de la factoría (C-02) y la capa de Next, `createUserClient()`; el módulo no importa Next (ARCHITECTURE §4). | Llamar a `createUserClient()` dentro: ata las lecturas a `cookies()` y a `server-only`. |
| DD-2 | El filtro de baja confianza y «Sin clasificar» se aplican en la consulta (`classification_source = 'llm'`, `model_confidence < umbral`, `reviewed_at is null`; `classification_status in ('pending','failed')`); la marca de cada fila usa `isLowConfidence` del dominio. | Una sola fórmula (INV-10), probada contra la del dominio. | Traer todo y filtrar en memoria. |
| DD-3 | Los filtros se combinan con AND y se validan con Zod en el borde (listas cerradas, `uuid`, umbral en (0, 1)); un valor inválido lanza `invalid_input`. | SECURITY_SPEC §4 (entrada validada con Zod en el borde) y el catálogo de errores C-04. | Ignorar en silencio un filtro inválido: devolvería datos que el usuario no pidió. |
| DD-4 | El resumen se arma desde `ticket_summary` y `profiles` en la lectura: ceros explícitos, totales, una fila por responsable (rol `owner`) y la fila de sin clasificar; las celdas con estado y responsable nulos son el sin clasificar. | DATA_MODEL §4 lo asigna a «la consulta de lectura»; con 4 estados y pocos responsables el armado es trivial. | Calcularlo en SQL: añade una migración que la tarea no necesita. |
| DD-5 | Los errores de la base se traducen a un error de lectura con código genérico; el detalle va al log del servidor sin contenido de correos. | SEC-13, SEC-14. | Propagar el mensaje del proveedor. |
| DD-6 | La forma de C-08 usa camelCase y los tipos de `src/domain/` (`TicketStatus`, `CategoryCode`, …); las fechas son texto ISO 8601; la conversión a hora de Madrid es de la interfaz (RNF-12). | Una sola forma estable para F6 y para las pruebas. | Devolver las filas de la base tal cual. |

## 5. Contratos

**Usa (congelados en `main`):** C-01 (tablas, tipos y RLS), C-02 (factoría y clientes de pruebas DB), C-03 (`LOW_CONFIDENCE_THRESHOLD`) y C-04 (tipos de dominio y catálogo de errores).

**Crea y congela:** C-08, la forma de los datos de lectura: `BoardColumn`, `TicketCard`, `TicketListItem`, `TicketDetail`, `TicketEventView`, `SummaryTable`, `TicketFilters` y `FilterOptions`, con las cuatro lecturas y las opciones de filtro. Se define en DATA_MODEL §4 (sección nueva) y se exporta de `src/server/tickets/` (DA-1). No cambia sin actualizar antes ese documento en un cambio aprobado.

## 6. Fuera de alcance

- Server Actions de escritura (T3-10 a T3-12) y funciones de usuario de Postgres (T3-02, T3-03, T3-05).
- Pantallas, componentes y la conversión a hora de Madrid (T6-xx).
- La vista `model_accuracy` y la pantalla de aciertos (RF-41).
- Paginación, búsqueda de texto y ordenación configurable: 50 tickets.
- Migraciones, vistas o índices nuevos.

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/DATA_MODEL.md` | Borrador v1.3, 20/12/2026 | pendiente | §4: sección «Forma de los datos de lectura (C-08)» con los tipos, el orden, los filtros y el significado de las marcas |
| `docs/TEST_PLAN.md` | Borrador v1.8, 20/12/2026 | pendiente | Filas de AT-19, AT-22, AT-24, AT-25 y AT-31 anotan la parte U o DB que escribe T3-09 (AT-28 ya la citaba) |
| `docs/ARCHITECTURE.md` | Borrador v1.5, 20/12/2026 | pendiente | §4: la carpeta `server/tickets/` añade `read/` (lecturas, C-08) |

## 8. Decisiones abiertas

> **DA-1.** ¿Dónde viven las lecturas? ARCHITECTURE §4 no tiene una carpeta para ellas. **Propuesta:** `src/server/tickets/read/` (`types.ts` con C-08, `board.ts`, `list.ts`, `detail.ts`, `summary.ts`, `filters.ts` y un `index.ts`), porque `server/tickets/` ya no importa Next y es donde van las operaciones de tickets. Alternativa: `src/server/queries/`, que obligaría a añadir una carpeta a ARCHITECTURE §4.

> **DA-2.** ¿Cómo se obtienen los nombres del responsable y del actor? **Propuesta:** una segunda lectura de `profiles` (legible por todos los autenticados, DATA_MODEL §6) y unión en memoria, para no depender de la sintaxis de relaciones de PostgREST. Alternativa: seleccionar con relación incrustada (`profiles!assignee_id`), una sola consulta pero más frágil.

> **DA-3.** ¿El tablero recibe el id del usuario? **Propuesta:** no; el tablero lee los tickets clasificados que RLS deja ver y por eso un administrador, si abriera el tablero, vería todos (la ruta, no la consulta, decide quién llega a él, T6-xx). Cumple AD-03 a la letra: el código no filtra por usuario. Alternativa: `getBoard(client, userId)` con `.eq('assignee_id', userId)` como selección, que repite lo que ya hace RLS.

> **DA-4.** ¿Cómo se combinan «Sin clasificar» y «Baja confianza» con el resto? **Propuesta:** AND, como los demás filtros; «Sin clasificar» con estado, categoría o responsable da vacío (INV-01), y «Sin clasificar» con «Baja confianza» también (un ticket no puede ser ambas cosas). Alternativa: tratar «Sin clasificar» como un valor del filtro de categoría y del de estado en vez de un filtro propio, lo que cambia C-08.

> **DA-5.** ¿El resumen incluye responsables sin tickets? **Propuesta:** sí, una fila por cada perfil con rol `owner` (y por cualquier responsable que aparezca en los datos), con ceros, porque AT-25 pide una tabla cruzada con totales y un responsable sin tickets es información. Alternativa: solo los que tienen tickets.

> **DA-6.** ¿Cómo se anotan en TEST_PLAN las partes U y DB que escribe T3-09 de AT-19, AT-24 y AT-31? **Propuesta:** ampliar sus filas de §3.1 (opción b del spec-reviewer), como ya hacen otras filas con partes, sin ids TP nuevos; ARCHITECTURE §4 añade la carpeta `read/`. Alternativa: ids TP nuevos para las partes U.
