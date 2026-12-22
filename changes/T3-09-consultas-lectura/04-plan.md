# Plan · T3-09 · Consultas de lectura

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza `state.md`. El progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Las lecturas se construyen de dentro afuera: primero la forma de datos (C-08), los mapeadores y la validación, que son puros y se prueban en U sin base de datos; después cada lectura contra la base local con sesiones reales y la factoría (C-02), una por tarea. La autorización no se prueba con dobles: cada prueba DB lee con el cliente de un usuario demo y comprueba lo que RLS deja ver (AD-03). Como la base local es compartida y las pruebas DB vuelven a crearla, cada tarea corre solo sus ficheros DB y bajo el candado `.worktrees/.db-lock`; las pruebas crean sus propios tickets con la factoría y comprueban con ids únicos y relaciones de orden, no con recuentos absolutos, salvo el resumen, que se compara con SQL en la misma prueba.

## 2. Tareas

### P1 · Forma de los datos (C-08), mapeadores y errores de lectura

- **Depende de:** —
- **Ficheros:** `src/server/tickets/read/types.ts`, `src/server/tickets/read/mappers.ts`, `src/server/tickets/read/errors.ts`, `tests/unit/tickets/read/mappers.test.ts`, `tests/unit/tickets/read/errors.test.ts`, `tests/unit/tickets/read/purity.test.ts`
- **Pruebas:** AT-19, AT-24, AT-31
- **Comando:** `npm run test:unit -- tests/unit/tickets/read`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-14 (parte de importaciones) y la parte de traducción de errores de CA-13 en verde. Los tipos de C-08 existen; los mapeadores convierten las filas (snake_case) a `TicketCard`, `TicketListItem`, `TicketDetail` y `TicketEventView`, con `lowConfidence` calculado con `isLowConfidence`, `null` en los campos opcionales y `modelConfidence` como número (también si llega como texto); el traductor lanza un error de lectura con código genérico sin copiar el mensaje de la base; una prueba comprueba que ningún fichero de `read/` importa `next/*`, `server-only`, `system-client` ni la clave secreta, y se vuelve a ejecutar con cada lectura nueva. La tarjeta de CA-2 sale del mapeador.

### P2 · Filtros y umbral validados

- **Depende de:** P1
- **Ficheros:** `src/server/tickets/read/filters.ts`, `tests/unit/tickets/read/filters.test.ts`
- **Pruebas:** AT-24, AT-28
- **Comando:** `npm run test:unit -- tests/unit/tickets/read/filters.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** La parte de validación de CA-8 en verde (las pruebas con cliente espía de cada lectura llegan en P4 y P5). `parseFilters` y `parseThreshold` aceptan los valores válidos (listas cerradas de `src/domain/`, `uuid`, umbral en (0, 1) exclusivos) y lanzan `invalid_input` con cualquier otro, sin consultar la base de datos.

### P3 · Tablero

- **Depende de:** P1
- **Ficheros:** `src/server/tickets/read/board.ts`, `tests/db/tickets/read-board.test.ts`, `tests/unit/tickets/read/board.test.ts`
- **Pruebas:** AT-19, AT-31, AT-24
- **Comando:** `npm run test:unit -- tests/unit/tickets/read/board.test.ts` y `npm run test:db -- tests/db/tickets/read-board.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-1, CA-2 y CA-16 (en `getBoard`) y la parte de `getBoard` de CA-13 y CA-14 en verde. `getBoard(client)` (un solo parámetro) devuelve las cuatro columnas en el orden de `BOARD_COLUMNS`, solo con tickets que el cliente de Lucía puede ver, por `received_at` descendente, sin sin-clasificar y con las tarjetas de CA-2; con un cliente que devuelve error lanza el error de lectura; con el cliente `anon` no devuelve tickets. Las pruebas DB fijan `received_at` con `overrides`, asertan sobre ids propios y, como toda prueba DB, corren bajo el candado de la base.

### P4 · Lista, filtros y opciones de filtro

- **Depende de:** P1, P2
- **Ficheros:** `src/server/tickets/read/list.ts`, `src/server/tickets/read/options.ts`, `tests/db/tickets/read-list.test.ts`, `tests/db/tickets/read-options.test.ts`, `tests/unit/tickets/read/list.test.ts`
- **Pruebas:** AT-24, AT-28, AT-31
- **Comando:** `npm run test:unit -- tests/unit/tickets/read/list.test.ts` y `npm run test:db -- tests/db/tickets/read-list.test.ts tests/db/tickets/read-options.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-3, CA-4, CA-5, CA-6, CA-7, CA-15, CA-16 (en `listTickets`) y la parte de `listTickets` y `getFilterOptions` de CA-8, CA-13 y CA-14 en verde. `listTickets(client, filters, threshold)` aplica los filtros con AND en la consulta y la marca `lowConfidence` coincide con `isLowConfidence` para 0,70 y 0,8; con un filtro o un umbral inválidos lanza `invalid_input` sin tocar el cliente espía; con un cliente que devuelve error lanza el error de lectura; `getFilterOptions(client)` devuelve categorías y responsables. El ticket «0,69 revisado» se crea con la factoría rellenando `reviewed_at` y `reviewed_by` (`tickets_review_pair`) y las comprobaciones de conjunto usan los ids creados en la prueba.

### P5 · Detalle con historial

- **Depende de:** P1
- **Ficheros:** `src/server/tickets/read/detail.ts`, `tests/db/tickets/read-detail.test.ts`, `tests/unit/tickets/read/detail.test.ts`
- **Pruebas:** AT-22, AT-31, AT-24
- **Comando:** `npm run test:unit -- tests/unit/tickets/read/detail.test.ts` y `npm run test:db -- tests/db/tickets/read-detail.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-9, CA-10 y CA-16 (en `getTicketDetail`) y la parte de `getTicketDetail` de CA-8, CA-13 y CA-14 en verde. `getTicketDetail(client, id, threshold)` devuelve el ticket y sus eventos en orden cronológico (eventos insertados con `secretClient()` y `created_at` desordenado, y un empate por `id`) con los nombres; `null` igual para un ticket inexistente que para uno ajeno; el responsable anterior deja de verlo y el nuevo lo ve completo tras cambiar `assignee_id` con `secretClient()`; con un id que no es `uuid` o un umbral inválido lanza `invalid_input` sin tocar el cliente; con un cliente que devuelve error lanza el error de lectura; con `anon` devuelve `null`.

### P6 · Resumen y punto de entrada

- **Depende de:** P1
- **Ficheros:** `src/server/tickets/read/summary.ts`, `src/server/tickets/read/index.ts`, `tests/db/tickets/read-summary.test.ts`, `tests/unit/tickets/read/summary.test.ts`
- **Pruebas:** AT-25, AT-31, AT-24
- **Comando:** `npm run test:unit -- tests/unit/tickets/read/summary.test.ts` y `npm run test:db -- tests/db/tickets/read-summary.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-11, CA-12 y CA-16 (en `getSummary`) y la parte de `getSummary` de CA-13 y CA-14 en verde. `getSummary(client)` arma la tabla cruzada desde `ticket_summary` y `profiles` y coincide con un recuento SQL hecho en la misma prueba (el oráculo es `query()` del arnés sobre toda la tabla, con un responsable `owner` del seed sin tickets para el caso de ceros); con un cliente que devuelve error lanza el error de lectura; con `anon` no devuelve tickets; `index.ts` reexporta las lecturas y los tipos de C-08.

## 3. Orden y paralelismo

P1 → P2 → P3 → P4 → P5 → P6, en serie (una tarea en curso por cambio). P3, P4, P5 y P6 solo dependen de P1 (y P4 de P2) y podrían ir en cualquier orden, pero comparten el directorio y la base local; se hacen seguidas. Ninguna tarea toca ficheros de otro carril.

## 4. Riesgos del plan

- **La base local compartida se rompe o está ocupada:** cada tarea DB espera el candado `.worktrees/.db-lock` y corre solo sus ficheros; si la pila falla (`supabase db reset`), se avisa en el hilo y no se reinicia sin el candado.
- **Pruebas DB que dependen de datos de otras pruebas:** cada prueba crea sus tickets con la factoría y comprueba con sus ids; el resumen compara con SQL en la misma prueba.
- **Flotantes en el umbral:** `model_confidence` es `numeric(4,3)`; las pruebas usan 0,69, 0,70, 0,75 y 0,8 exactos y comprueban el borde.
- **Cambio de C-08 tras fusionar:** el tipo exportado y las pruebas de forma lo fijan; cualquier cambio posterior exige actualizar DATA_MODEL §4 en un cambio aprobado.
- **Una lectura necesita algo que RLS no deja:** se para y se propone como trabajo nuevo; no se usa el cliente de sistema.

## 5. Definition of Done aplicable

§2 (lista común) y §3.3 (servicios) en todas las tareas; §3.1 no aplica (sin migraciones). Sin excepciones de §4. Revisión de seguridad obligatoria (`security_review: required`) por las lecturas bajo RLS.

## 6. Revisión previa

Veredicto: cambios necesarios en la primera pasada (R1 a R6 bloqueantes, O1 a O12 observaciones). Aplicados: R1 (encabezado `## 7.` sobrante borrado); R2 (partes U y DB anotadas en las filas de TEST_PLAN de AT-19, AT-24 y AT-31, CA-10 pasa a AT-31, DA-6); R3 (P1 solo traductor e importaciones, y cada lectura repite CA-13 y CA-14 con una prueba U de cliente con error); R4 (prueba U con cliente espía en P4 y P5); R5 (CA-10: reasignar con `secretClient()`); R6 (CA-9: eventos con `secretClient()` y `created_at` desordenado); O1 (versiones reales), O2 y O4 (comprobaciones sobre ids de la prueba y `received_at` fijado), O3 (`tickets_review_pair`), O5 (oráculo SQL y responsable sin tickets), O6 (nulos y `modelConfidence` en C-08), O7 (el rango (0, 1) exclusivo ya es el de C-03), O10 (T3-08 está en `main`: PR 27), O11 (CA-16 con `anon`), O12 (candado en P3). O8 queda como DA-3 para la puerta. O9 (partir P1) descartada: P1 ya solo tiene tipos, mapeadores y traductor. Segunda pasada: listo para aprobación, sin bloqueantes; O1 (CA-8 sin `getBoard`) y O3 (`getFilterOptions` fuera de CA-16) aplicadas; O2 (el criterio de CA-14 se queda en que el tablero tiene un solo parámetro y la lista no recibe el usuario), O4 y O5 aceptadas.
