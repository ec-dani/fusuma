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
- **Hecho cuando:** CA-2, CA-13 y CA-14 en verde. Los tipos de C-08 existen; los mapeadores convierten las filas (snake_case) a `TicketCard`, `TicketListItem`, `TicketDetail` y `TicketEventView` con `lowConfidence` calculado con `isLowConfidence`; un error de la base se traduce a un error de lectura de código genérico sin copiar su mensaje; una prueba comprueba que ningún fichero de `read/` importa `next/*`, `server-only`, `system-client` ni la clave secreta.

### P2 · Filtros y umbral validados

- **Depende de:** P1
- **Ficheros:** `src/server/tickets/read/filters.ts`, `tests/unit/tickets/read/filters.test.ts`
- **Pruebas:** AT-24, AT-28
- **Comando:** `npm run test:unit -- tests/unit/tickets/read/filters.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-8 en verde. `parseFilters` y `parseThreshold` aceptan los valores válidos (listas cerradas de `src/domain/`, `uuid`, umbral en (0, 1) exclusivos) y lanzan `invalid_input` con cualquier otro, sin consultar la base de datos.

### P3 · Tablero

- **Depende de:** P1
- **Ficheros:** `src/server/tickets/read/board.ts`, `tests/db/tickets/read-board.test.ts`
- **Pruebas:** AT-19
- **Comando:** `npm run test:db -- tests/db/tickets/read-board.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-1 en verde. `getBoard(client)` (un solo parámetro) devuelve las cuatro columnas en el orden de `BOARD_COLUMNS`, solo con los tickets que el cliente de Lucía puede ver, por `received_at` descendente, sin ningún ticket sin clasificar y con las tarjetas de CA-2.

### P4 · Lista, filtros y opciones de filtro

- **Depende de:** P1, P2
- **Ficheros:** `src/server/tickets/read/list.ts`, `src/server/tickets/read/options.ts`, `tests/db/tickets/read-list.test.ts`, `tests/db/tickets/read-options.test.ts`
- **Pruebas:** AT-24, AT-28
- **Comando:** `npm run test:db -- tests/db/tickets/read-list.test.ts tests/db/tickets/read-options.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-3, CA-4, CA-5, CA-6, CA-7 y CA-15 en verde. `listTickets(client, filters, threshold)` aplica los filtros con AND en la consulta, la marca `lowConfidence` coincide con `isLowConfidence` para umbral 0,70 y 0,8, y `getFilterOptions(client)` devuelve categorías y responsables.

### P5 · Detalle con historial

- **Depende de:** P1
- **Ficheros:** `src/server/tickets/read/detail.ts`, `tests/db/tickets/read-detail.test.ts`
- **Pruebas:** AT-22, AT-31, AT-33
- **Comando:** `npm run test:db -- tests/db/tickets/read-detail.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-9 y CA-10 en verde. `getTicketDetail(client, id, threshold)` devuelve el ticket y sus eventos en orden cronológico con los nombres, `null` igual para un ticket inexistente que para uno ajeno, y el responsable anterior deja de verlo tras una reasignación hecha con la factoría.

### P6 · Resumen y punto de entrada

- **Depende de:** P1
- **Ficheros:** `src/server/tickets/read/summary.ts`, `src/server/tickets/read/index.ts`, `tests/db/tickets/read-summary.test.ts`
- **Pruebas:** AT-25
- **Comando:** `npm run test:db -- tests/db/tickets/read-summary.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-11 y CA-12 en verde. `getSummary(client)` arma la tabla cruzada desde `ticket_summary` y `profiles` y coincide con un recuento SQL de la misma prueba; `index.ts` reexporta las lecturas y los tipos de C-08.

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

Pendiente.
