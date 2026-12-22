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
| CA-1 | Dados Lucía y otro responsable con tickets propios clasificados en los cuatro estados, un ticket sin clasificar y uno de otro responsable, cuando Lucía lee el tablero con su cliente, entonces recibe cuatro columnas en el orden de `BOARD_COLUMNS` (aunque alguna esté vacía), solo con sus tickets, cada columna ordenada por `received_at` descendente (empate por `id`), y ninguno sin clasificar. | AT-19 | DB |
| CA-2 | Dado el tablero de CA-1, cuando se mira una tarjeta, entonces tiene exactamente `id`, `subject`, `fromName`, `receivedAt` (texto ISO 8601), `categoryCode`, `status` y `reassignedUnseen`, y nada del cuerpo ni del remitente (email). | AT-19 | U |
| CA-3 | Dado el administrador y varios tickets de distintos estados, cuando lee la lista sin filtros, entonces recibe todos (también los sin clasificar) ordenados por `received_at` descendente, con asunto, nombre y email del remitente, fecha, categoría, estado, responsable (id y nombre) y las marcas `unclassified` y `lowConfidence`. | AT-24 | DB |
| CA-4 | Dados tickets que cumplen unas condiciones y otros que cumplen solo algunas, cuando se filtra por estado `in_progress`, categoría `reservas` y un responsable a la vez, entonces solo aparecen los que cumplen las tres; cada filtro suelto y cualquier combinación de dos devuelven exactamente los tickets que cumplen sus condiciones (AND). | AT-24 | DB |
| CA-5 | Dado el filtro `unclassified`, cuando se aplica, entonces devuelve los tickets `pending` y `failed` y ninguno clasificado; combinado con estado, categoría o responsable devuelve una lista vacía (INV-01: no tienen esos valores); combinado con `lowConfidence` devuelve una lista vacía. | AT-24 | DB |
| CA-6 | Dado el umbral 0,70, cuando se filtra `lowConfidence`, entonces aparece el ticket de origen `llm` con confianza 0,69 y sin revisar, y no el de confianza 0,70, ni el 0,69 con `reviewed_at` no nulo (confirmado o corregido, creado con la factoría sin llamar a las funciones), ni uno de `manual_assignment`; la marca `lowConfidence` de cada fila coincide con `isLowConfidence` del dominio. | AT-28 | DB |
| CA-7 | Dado el mismo conjunto de CA-6, cuando se repite con el umbral 0,8 (el de `LOW_CONFIDENCE_THRESHOLD=0.8`) sin tocar la base de datos, entonces el conjunto de señalados cambia y el de 0,69 sigue señalado y el de 0,75 pasa a estarlo. | AT-28 | DB |
| CA-8 | Dado un filtro con un valor fuera de las listas cerradas (estado, categoría) o un id de responsable que no es un `uuid`, o un umbral que no está entre 0 y 1 (exclusivos), cuando se llama, entonces la función lanza un error de código `invalid_input` sin consultar la base de datos. | AT-24 | U |
| CA-9 | Dado un ticket con eventos creados en otro orden de inserción que el cronológico, cuando se lee el detalle con la sesión que puede verlo, entonces devuelve el ticket con todos sus campos de C-08 (remitente, asunto, cuerpo con sus saltos de línea, fecha, categoría vigente, categoría del modelo, confianza, motivo, estado, responsable con nombre, revisión, marca de reasignado y `lowConfidence`) y sus eventos ordenados por `created_at` y `id` ascendentes, con el nombre del actor (`null` = sistema). | AT-22 | DB |
| CA-10 | Dado un ticket que un responsable no puede ver (de otro) o un id que no existe, cuando ese responsable lee su detalle, entonces el resultado es el mismo en los dos casos (`null`), sin revelar su existencia; el administrador sí lo ve. Tras corregir la categoría (con la factoría, reasignando), el responsable anterior deja de verlo con su historial y el nuevo lo ve completo. | AT-31, AT-33 | DB |
| CA-11 | Dado un conjunto conocido de tickets, cuando el administrador lee el resumen, entonces cada celda estado × responsable, el total por responsable, el total por estado, el total general y la fila «Sin clasificar» (pending y failed) coinciden con un recuento hecho por SQL en la misma prueba, con ceros explícitos donde no hay tickets y una fila por cada responsable aunque no tenga tickets. | AT-25 | DB |
| CA-12 | Dado un responsable, cuando lee el resumen, entonces solo cuenta sus tickets y no ve la fila de sin clasificar (RLS sobre la vista, T3-08); el resumen es una función distinta de la lista, no la reconstruye en memoria. | AT-25 | DB |
| CA-13 | Dado un cliente de Supabase cuya consulta devuelve un error, cuando se llama a cualquiera de las cuatro lecturas, entonces lanza un error con un código genérico (SEC-14) y sin copiar el mensaje del proveedor, asunto ni cuerpo. | AT-24 | U |
| CA-14 | Dado el módulo de lecturas, cuando se leen sus importaciones, entonces no importa `next/*`, `server-only`, `system-client` ni la clave secreta, y ninguna consulta contiene un filtro por usuario escrito a mano para autorizar (el tablero y la lista no reciben el id del usuario). | AT-31 | U |
| CA-15 | Dadas las opciones de filtro, cuando un usuario autenticado las lee, entonces recibe las categorías (`code`, `name`) por `sort_order` y los responsables (`id`, `name`, solo con rol `owner`) por nombre. | AT-24 | DB |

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

## 7.

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/DATA_MODEL.md` | la de su línea Estado en `main` | pendiente | §4: sección «Forma de los datos de lectura (C-08)» con los tipos, el orden, los filtros y el significado de las marcas |
| `docs/TEST_PLAN.md` | la de su línea Estado en `main` | pendiente | Filas de AT-22 (parte DB: detalle e historial) y AT-25 (DB: lectura del resumen) citan T3-09; AT-19, AT-24 y AT-28 ya la citaban |

## 8. Decisiones abiertas

> **DA-1.** ¿Dónde viven las lecturas? ARCHITECTURE §4 no tiene una carpeta para ellas. **Propuesta:** `src/server/tickets/read/` (`types.ts` con C-08, `board.ts`, `list.ts`, `detail.ts`, `summary.ts`, `filters.ts` y un `index.ts`), porque `server/tickets/` ya no importa Next y es donde van las operaciones de tickets. Alternativa: `src/server/queries/`, que obligaría a añadir una carpeta a ARCHITECTURE §4.

> **DA-2.** ¿Cómo se obtienen los nombres del responsable y del actor? **Propuesta:** una segunda lectura de `profiles` (legible por todos los autenticados, DATA_MODEL §6) y unión en memoria, para no depender de la sintaxis de relaciones de PostgREST. Alternativa: seleccionar con relación incrustada (`profiles!assignee_id`), una sola consulta pero más frágil.

> **DA-3.** ¿El tablero recibe el id del usuario? **Propuesta:** no; el tablero lee los tickets clasificados que RLS deja ver y por eso un administrador, si abriera el tablero, vería todos (la ruta, no la consulta, decide quién llega a él, T6-xx). Cumple AD-03 a la letra: el código no filtra por usuario. Alternativa: `getBoard(client, userId)` con `.eq('assignee_id', userId)` como selección, que repite lo que ya hace RLS.

> **DA-4.** ¿Cómo se combinan «Sin clasificar» y «Baja confianza» con el resto? **Propuesta:** AND, como los demás filtros; «Sin clasificar» con estado, categoría o responsable da vacío (INV-01), y «Sin clasificar» con «Baja confianza» también (un ticket no puede ser ambas cosas). Alternativa: tratar «Sin clasificar» como un valor del filtro de categoría y del de estado en vez de un filtro propio, lo que cambia C-08.

> **DA-5.** ¿El resumen incluye responsables sin tickets? **Propuesta:** sí, una fila por cada perfil con rol `owner` (y por cualquier responsable que aparezca en los datos), con ceros, porque AT-25 pide una tabla cruzada con totales y un responsable sin tickets es información. Alternativa: solo los que tienen tickets.
