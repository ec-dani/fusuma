# Plan · T6-04 · Tablero de solo lectura

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza `state.md`. El progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Cambio agrupado (DM-10) con una tarea P por comportamiento visible, de lo puro a lo que lee y de ahí a E2E. La lógica y las pantallas se prueban en nivel U con `renderToStaticMarkup`, sin jsdom ni dependencias nuevas (DD-4), y cada página es un fichero fino sobre una función con sus dependencias inyectadas (DD-1), de modo que la guarda de rol y las llamadas a las lecturas se prueban con dobles. Las consultas ya están probadas en DB por T3-09, así que aquí no hay nivel DB. El orden va de la lectura de filtros (P1, sin dependencias externas) al tablero (P2 a P3), la administración (P4 a P7) y los E2E (P8, P9). La implementación de P2, P3 y P7 espera a T6-01 fusionada y la de P8 y P9 a T6-03 (DA-1): solo P1, P5 y P6 no dependen de ellas y pueden empezar antes; P2, P3, P4 y P7 necesitan T6-01 (`formatDateTime`, `getCurrentUser`, aviso y límite de error).

## 2. Tareas

### P1 · Lectura de los filtros de la URL

- **Depende de:** —
- **Ficheros:** `src/app/admin/parse-filters.ts`, `tests/unit/app/admin/parse-filters.test.ts`
- **Pruebas:** AT-24 (CA-8)
- **Comando:** `npm run test:unit -- tests/unit/app/admin/parse-filters.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** RED: «AT-24 parseAdminFilters: los valores válidos dan el TicketFilters equivalente», «AT-24 un estado o categoría fuera de lista, un responsable que no es uuid o un valor repetido se ignoran y se devuelven en ignored», «AT-24 sin parámetros devuelve un objeto vacío». GREEN: exporta `parseAdminFilters(searchParams): { filters, ignored }`, función sin Next que valida clave a clave llamando a `parseFilters({ clave: valor })` de `src/server/tickets/read/filters.ts` y capturando `ReadError` (sin tocar ese módulo congelado); un valor repetido (lista) o una casilla distinta de `on` se ignoran; la prueba pasa.

### P2 · Tarjeta y tablero (vista pura)

- **Depende de:** —
- **Ficheros:** `src/components/board/ticket-card.tsx`, `src/components/board/board-view.tsx`, `tests/unit/components/board/board-view.test.ts`
- **Pruebas:** AT-19 (CA-2), AT-22 (CA-3), AT-18 (CA-4)
- **Comando:** `npm run test:unit -- tests/unit/components/board/board-view.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** RED: «AT-19 el tablero tiene cuatro columnas en el orden de BOARD_COLUMNS con su etiqueta y recuento», «AT-19 una columna vacía muestra Sin tickets», «AT-22 la tarjeta muestra asunto, remitente y fecha de Madrid y enlaza al detalle», «AT-22 un asunto con script sale escapado», «AT-18 la marca Reasignado aparece solo con reassignedUnseen», y la fecha en Europe/Madrid y el escape de `&` de CA-3. Requiere T6-01 fusionada (`formatDateTime`). GREEN con `renderToStaticMarkup`.

### P3 · Página del tablero con guarda de rol

- **Depende de:** P2
- **Ficheros:** `src/app/board/load-board.ts`, `src/app/board/page.tsx`, `tests/unit/app/board/load-board.test.ts`
- **Pruebas:** AT-19 (CA-1, CA-12)
- **Comando:** `npm run test:unit -- tests/unit/app/board/load-board.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** RED: «AT-19 sin sesión redirige a /login», «AT-19 el administrador redirige a /admin y no llama a getBoard», «AT-19 el responsable llama a getBoard con el cliente de usuario y recibe el tablero», «AT-19 una ReadError se propaga sin capturarla (SEC-14)», «AT-19 un rol desconocido o un perfil ilegible redirige a /login sin leer». Requiere T6-01 (`getCurrentUser` y el límite de error, que recoge la ReadError). GREEN: función con dependencias inyectadas y `page.tsx` fino.

### P4 · Tabla de la lista de administración

- **Depende de:** —
- **Ficheros:** `src/components/admin/ticket-table.tsx`, `tests/unit/components/admin/ticket-table.test.ts`
- **Pruebas:** AT-23 (CA-6)
- **Comando:** `npm run test:unit -- tests/unit/components/admin/ticket-table.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** RED: «AT-23 la tabla tiene las cabeceras de RF-20 con scope col», «AT-23 las marcas Sin clasificar y Baja confianza salen con texto», «AT-23 un ticket sin clasificar muestra — en categoría, estado y responsable», «AT-23 sin filas muestra el mensaje de lista vacía», «AT-23 la fecha sale en Europe/Madrid». Requiere T6-01 (`formatDateTime`). GREEN con `renderToStaticMarkup`.

### P5 · Formulario de filtros

- **Depende de:** P1
- **Ficheros:** `src/components/admin/filter-form.tsx`, `tests/unit/components/admin/filter-form.test.ts`
- **Pruebas:** AT-24 (CA-7)
- **Comando:** `npm run test:unit -- tests/unit/components/admin/filter-form.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** RED: «AT-24 es un form GET a /admin con selectores y casillas etiquetados», «AT-24 refleja los filtros activos», «AT-24 tiene el botón Filtrar y el enlace Limpiar a /admin». GREEN con `renderToStaticMarkup`.

### P6 · Tabla del resumen estado × responsable

- **Depende de:** —
- **Ficheros:** `src/components/admin/summary-table.tsx`, `tests/unit/components/admin/summary-table.test.ts`
- **Pruebas:** AT-25 (CA-11)
- **Comando:** `npm run test:unit -- tests/unit/components/admin/summary-table.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** RED: «AT-25 la tabla tiene caption y cabeceras de columna y de fila», «AT-25 hay una fila por responsable con ceros, la fila de totales y la fila Sin clasificar». GREEN con `renderToStaticMarkup`.

### P7 · Vista y página de administración

- **Depende de:** P4, P5, P6
- **Ficheros:** `src/components/admin/admin-view.tsx`, `src/app/admin/load-admin.ts`, `src/app/admin/page.tsx`, `tests/unit/app/admin/load-admin.test.ts`
- **Pruebas:** AT-23 (CA-5, CA-13), AT-24 (CA-9, CA-10, CA-18), AT-23 (CA-12)
- **Comando:** `npm run test:unit -- tests/unit/app/admin/load-admin.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** RED: «AT-23 sin sesión redirige a /login y el responsable a /board sin llamar a ninguna lectura», «AT-24 el administrador llama a listTickets con los filtros parseados y el umbral de la configuración, y a getFilterOptions y getSummary», «AT-24 Sin clasificar con estado, categoría, responsable o Baja confianza muestra el aviso de lista vacía y sin esa combinación no hay aviso», «AT-24 un filtro ignorado se avisa con el nombre del parámetro escapado», «AT-23 el nodo de importación se pinta entre el resumen y la lista», «AT-23 una ReadError se propaga (SEC-14)». Requiere T6-01 (aviso, `getCurrentUser`, límite de error). GREEN: función con dependencias inyectadas y `page.tsx` fino.

### P8 · E2E del tablero

> Ajuste en implementación (sin cambiar criterios): los E2E con base de datos de T6-03 viven en `tests/e2e-db/` y se lanzan con `npm run test:e2e:db`; los 50 tickets de CA-15 se crean con la factoría en lugar de importarlos, porque el servicio de importación es `server-only` y no se carga desde Playwright (el E2E de la importación real es AT-01 de T6-11).

- **Depende de:** P3
- **Ficheros:** `tests/e2e-db/board.spec.ts`
- **Pruebas:** AT-19 (CA-14), AT-22 (CA-14), AT-18 (CA-14)
- **Comando:** `npm run test:e2e:db -- tests/e2e-db/board.spec.ts`
- **TDD:** no aplica: sin código de producción, solo tests/e2e (DA-6)
- **DoD:** §2, §3.4
- **Hecho cuando:** Lucía ve cuatro columnas en orden con solo sus tickets y ninguno sin clasificar, la tarjeta con fecha de Madrid y la marca Reasignado; el administrador que abre /board acaba en /admin. Requiere T6-03 fusionada. Sin TDD (DA-6): no crea código de producción, solo `tests/e2e/**`; la pantalla se probó en U con RED (P2, P3) y T6-03 aún no existe, así que no hay RED posible. Datos según DD-7.

### P9 · E2E de la administración

- **Depende de:** P7, P8
- **Ficheros:** `tests/e2e-db/admin.spec.ts`
- **Pruebas:** AT-23 (CA-15), AT-24 (CA-16), AT-25 (CA-17), AT-28 (CA-17)
- **Comando:** `npm run test:e2e:db -- tests/e2e-db/admin.spec.ts`
- **TDD:** no aplica: sin código de producción, solo tests/e2e (DA-6)
- **DoD:** §2, §3.4
- **Hecho cuando:** El administrador ve 50 filas con el pool importado y un responsable que abre /admin acaba en /board; los filtros se combinan en la URL, la combinación vacía muestra el aviso y Limpiar vuelve a la lista; el resumen coincide con un recuento SQL y el umbral 0,70 separa 0,69 de 0,70. Requiere T6-03. Sin TDD por el mismo motivo que P8 (DA-6). Datos y recuento SQL según DD-7.

## 3. Orden y paralelismo

P2 → P3; P1 → P5; P4, P5 y P6 → P7; P3 → P8; P7 y P8 → P9. P1, P2, P4 y P6 no dependen entre sí; se hacen en el orden de los números. Una sola tarea en curso (los subagentes revisan, no implementan). Ninguna tarea toca ficheros de otra; los de T6-01 y T6-03 no se editan.

## 4. Riesgos del plan

- T6-01 cambia los nombres que se usan (`getCurrentUser`, `formatDateTime`, aviso): se integra `main` antes de P2 y se ajusta el plan, que lo permite sin reabrir.
- T6-03 no llega a tiempo: P8 y P9 se quedan sin ejecutar y el cambio no puede pasar de implementation (HC-19); se avisa a Dani y se decide si se parte en dos cambios.
- Una prueba de página frágil por depender de los internos de Next: la lógica va en funciones con dependencias inyectadas y `redirect` se inyecta.

## 5. Definition of Done aplicable

§2 completa y §3.4 (interfaz). Excepciones: P8 y P9 sin TDD por DA-6; sin migraciones ni cambios de contrato.

## 6. Revisión previa

Primera pasada del `spec-reviewer`: cambios necesarios, con seis bloqueantes (R1 a R6) y varias observaciones. Aplicado: CA-10 amplía a «Baja confianza» (R1); nuevo CA-18 para el aviso de filtros ignorados (R2); P1 valida clave a clave con `parseFilters` sin tocar el módulo congelado (R3); dependencias y estrategia corregidas, con P2, P3, P4 y P7 sujetas a T6-01 (R4); DA-6 y P8/P9 reescritos como desviación explícita sin código de producción (R5); DD-7 con el origen de los datos de los E2E y el SQL de referencia (R6); AT-28 fuera de P7 y de §7 (O1); `getCurrentUser` como única fuente del rol (O2); aclarado que CA-2 no verifica los sin clasificar (O3, O4); lógica de página movida a `src/app/*/load-*.ts` (O5); P2 y P7 revisadas contra los CA (O6); dependencia del límite de error de T6-01 anotada (O9). Segunda pasada: listo para aprobación, sin bloqueantes; aplicadas sus observaciones (`parseAdminFilters` nombrada y movida a `src/app/admin/`, la dependencia de T6-01 queda en la estrategia y en el «Hecho cuando» de P2, P3, P4 y P7, porque la gramática solo admite ids de tarea en «Depende de»).
