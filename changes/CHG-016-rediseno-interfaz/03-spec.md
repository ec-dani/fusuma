# Especificación · CHG-016 · Rediseño de la interfaz y arrastre en el tablero

> Nivel ligero (docs/HARNESS_SPEC.md §3.6): un solo fichero con lo que debe cumplir el cambio y las tareas para hacerlo. Lo que aprueba Dani son los criterios de la sección 2; las tareas se pueden ajustar después sin reaprobar. Cita las especificaciones de `docs/` por id; no las copies.

## 1. Objetivo

Pasar la interfaz de HTML semántico casi sin estilo a una herramienta de soporte profesional y coherente (sistema de diseño con tokens, modo claro y oscuro, cabecera, tablero, administración, detalle, formularios y páginas de sistema), usable de 360 px a escritorio, y añadir el arrastre de tarjetas con `@dnd-kit/core` como segunda vía de RF-18 junto al menú «Mover a…». Origen: petición de rediseño del 23/12/2026. Solo cambia la presentación y el cliente del tablero: ni datos, ni Server Actions, ni reglas de dominio.

## 2. Criterios de aceptación

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado el responsable en `/board`, cuando suelta una tarjeta en otra columna, entonces se pide el mismo movimiento que con «Mover a…» (`runMove`): la tarjeta cambia al instante y, si el servidor lo rechaza, vuelve sola y aparece el aviso de error. Soltarla en su columna, fuera de una columna o con un movimiento en curso no llama a la acción. | TP-25 | U |
| CA-2 | Dado el tablero, cuando se renderiza, entonces cada tarjeta con estado tiene un asa de arrastre con nombre accesible, que es el único elemento con `touch-none`; el enlace al detalle y «Mover a…» siguen funcionando con clic (activación del arrastre a 6 px) y el menú conserva `data-move-toggle`, `data-status`, `aria-expanded`, `Escape`, cierre al pulsar fuera y la vuelta del foco. | TP-25, AT-21 (menú) | U |
| CA-3 | Dado cualquier componente rediseñado, cuando se renderiza, entonces las marcas «Reasignado», «Sin clasificar» y «Baja confianza» y el estado se leen como texto; se conservan el enlace «Saltar al contenido», los textos de navegación y de prueba («Tablero», «Administración», «Nuevo ticket», «Cerrar sesión», «Volver al tablero», «Volver a la lista», «Correo», «Clasificación», «Historial», «Mover a…»), `role="alert"`/`role="status"` con su prefijo y las tablas con `<caption>` y `scope`. | TP-26 y las pruebas de componentes existentes | U |
| CA-4 | Dado el código de la interfaz, entonces ningún componente usa `dangerouslySetInnerHTML`, asuntos y cuerpos conservan `whitespace-pre-wrap` y `break-words`, y `layout.tsx` no carga fuentes remotas (el build pasa sin red). | TP-26, TP-15 | U |
| CA-5 | Dado el seed local, en modo claro y oscuro, cuando se recorren login, tablero, detalle, administración, alta, error y 404 a 360, 390, 768, 1024, 1280 y 1440 px, entonces ninguna pantalla tiene desplazamiento horizontal fuera del carril del tablero móvil y de las tablas, y los controles miden al menos 40 px de alto en móvil. | REV-11 | REV |
| CA-6 | Dado el cambio terminado, entonces `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run test:unit` y `npm run build` pasan, sin dependencias nuevas ni cambios en `src/server/**`, `src/domain/**` ni `supabase/**`. | REV-11 | REV |

## 3. Tareas

### P1 · Tokens de diseño, tipografía de sistema y layout raíz

- **Depende de:** —
- **Ficheros:** `src/app/globals.css`, `src/app/layout.tsx`, `tests/unit/components/ui-contracts.test.ts`
- **Pruebas:** TP-26, TP-15
- **Comando:** `npm run test:unit -- tests/unit/components/ui-contracts.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** `@theme inline` define superficies, bordes, textos, acento y un color por estado del tablero y por marca, con variante `prefers-color-scheme: dark`; pila tipográfica de sistema; TP-26 comprueba que no hay `dangerouslySetInnerHTML` en `src/components` ni `src/app` y que `layout.tsx` no importa `next/font`.

### P2 · Cabecera, shell y avisos

- **Depende de:** P1
- **Ficheros:** `src/components/app-header.tsx`, `src/components/authenticated-shell.tsx`, `src/components/notice.tsx`, `src/components/brand.tsx`, `src/components/nav-links.tsx`, `src/components/nav-links-view.tsx`, `tests/unit/components/nav-links.test.ts`, `tests/unit/components/app-header.test.ts`, `tests/unit/components/authenticated-shell.test.ts`, `tests/unit/components/notice.test.ts`
- **Pruebas:** TP-26
- **Comando:** `npm run test:unit -- tests/unit/components/app-header.test.ts tests/unit/components/authenticated-shell.test.ts tests/unit/components/notice.test.ts tests/unit/components/nav-links.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** cabecera fija con logotipo SVG en línea, navegación por rol con enlace activo (`aria-current="page"`), iniciales, nombre y rol truncables y «Cerrar sesión»; `<main id="contenido">` con padding responsive; `Notice` con su `role` y prefijo en texto e icono decorativo `aria-hidden`.

### P3 · Tablero responsive, tarjeta y menú «Mover a…» en popover

- **Depende de:** P1
- **Ficheros:** `src/app/board/page.tsx`, `src/components/board/board-view.tsx`, `src/components/board/ticket-card.tsx`, `src/components/board/move-menu.tsx`, `tests/unit/components/board/board-view.test.ts`, `tests/unit/components/board/move-menu.test.ts`
- **Pruebas:** AT-19, AT-21 (partes unitarias existentes), TP-26
- **Comando:** `npm run test:unit -- tests/unit/components/board`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** columnas en carril con scroll-snap en móvil, dos columnas en tablet y cuatro en `xl`, con punto de color, título y contador; tarjeta con jerarquía nueva y «Reasignado» en texto; estado vacío «Sin tickets»; el menú es un popover que no empuja la columna, con indicador de color por destino, `disabled` en `pending` y cierre al pulsar fuera.

### P4 · Arrastrar y soltar con `@dnd-kit/core`

- **Depende de:** P3
- **Ficheros:** `src/components/board/board-moves.ts`, `src/components/board/drag-announcements.ts`, `src/components/board/drag-handle.tsx`, `tests/unit/components/board/drag-announcements.test.ts`, `src/components/board/interactive-board.tsx`, `src/components/board/board-view.tsx`, `src/components/board/ticket-card.tsx`, `tests/unit/components/board/board-moves.test.ts`, `tests/unit/components/board/interactive-board.test.ts`
- **Pruebas:** TP-25
- **Comando:** `npm run test:unit -- tests/unit/components/board`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** una función pura de `board-moves.ts` decide a partir de origen, destino y `pending` si hay movimiento; `InteractiveBoard` monta `DndContext` (`PointerSensor` con distancia 6, `KeyboardSensor`, `closestCorners`, `DragOverlay`) y reutiliza `onMove`; la columna destino se tiñe con `isOver`; el origen baja a `opacity-40`; el asa es el único `touch-none`; arrastre desactivado en `pending`; las vistas siguen siendo puras.

### P5 · Administración: cabecera, KPI, resumen, filtros y lista en tarjetas

- **Depende de:** P1
- **Ficheros:** `src/app/admin/page.tsx`, `src/components/admin/admin-view.tsx`, `src/components/admin/summary-table.tsx`, `src/components/admin/summary-kpis.tsx`, `src/components/badges.ts`, `src/components/admin/filter-form.tsx`, `src/components/admin/ticket-table.tsx`, `tests/unit/components/admin/*.test.ts`
- **Pruebas:** AT-23 a AT-26 (partes unitarias existentes), TP-26
- **Comando:** `npm run test:unit -- tests/unit/components/admin`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** botón primario «Nuevo ticket»; tarjetas KPI derivadas de `data.summary`; tabla cruzada con primera columna fija, `tabular-nums` y fila Total; filtros en rejilla con controles de 40 px; tabla en `md` y tarjetas apiladas en móvil con los mismos datos y marcas; estado vacío con enlace para limpiar filtros.

### P6 · Detalle del ticket, historial, clasificación y acciones

- **Depende de:** P1
- **Ficheros:** `src/app/tickets/[id]/page.tsx`, `src/components/ticket-detail-view.tsx`, `src/components/ticket-history.tsx`, `src/components/ticket-actions.tsx`, `src/components/category-correction-view.tsx`, `src/components/retry-classification-view.tsx`, `tests/unit/components/ticket-detail-view.test.ts`, `tests/unit/components/ticket-history.test.ts`, `tests/unit/components/category-correction-view.test.ts`, `tests/unit/components/retry-classification-view.test.ts`
- **Pruebas:** AT-15, AT-16, AT-18 (partes unitarias existentes), TP-26
- **Comando:** `npm run test:unit -- tests/unit/components`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** dos columnas en `lg` (principal y lateral fija) y una en móvil en orden semántico; cuerpo con `whitespace-pre-wrap break-words`; historial en línea de tiempo; confianza con barra y porcentaje de `formatConfidence`; «Reintentar» con `aria-busy`; `<dialog>` de Resuelto responsive con opciones en tarjeta.

### P7 · Login, alta manual, error y 404

- **Depende de:** P1
- **Ficheros:** `src/app/login/page.tsx`, `src/components/login-form.tsx`, `src/app/admin/tickets/new/page.tsx`, `src/components/manual-ticket-form.tsx`, `src/app/error.tsx`, `src/app/not-found.tsx`, `tests/unit/components/login-form.test.ts`, `tests/unit/components/manual-ticket-form.test.ts`, `tests/unit/app/login-page.test.ts`, `tests/unit/app/admin-ticket-new-page.test.ts`, `tests/unit/app/error-pages.test.ts`
- **Pruebas:** AT-30 y AT-29 (partes unitarias existentes), TP-26
- **Comando:** `npm run test:unit -- tests/unit/components/login-form.test.ts tests/unit/components/manual-ticket-form.test.ts tests/unit/app/login-page.test.ts tests/unit/app/admin-ticket-new-page.test.ts tests/unit/app/error-pages.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** login centrado en tarjeta con marca y botón «Entrar» a ancho completo con estado de carga; alta en `max-w-2xl` con nota del clasificador, campos con error en rojo cuando `aria-invalid="true"` y botón «Crear ticket»; error y 404 en tarjetas coherentes con el login.

### P8 · Revisión responsive y de contraste

- **Depende de:** P2, P3, P4, P5, P6, P7
- **Ficheros:** `changes/CHG-016-rediseno-interfaz/07-verification.md`, `changes/CHG-016-rediseno-interfaz/rev-11.md`, `tests/e2e-db/admin.spec.ts`, `tests/e2e-db/manual-ticket.spec.ts`
- **Pruebas:** REV-11
- **Comando:** `npm run build` y medición manual con el seed local
- **TDD:** no aplica: revisión manual con evidencia en texto
- **DoD:** §2
- **Hecho cuando:** la salida literal de la medición de REV-11 está en `07-verification.md` y cada desbordamiento encontrado se ha corregido con su prueba en la tarea correspondiente.

### P9 · Marca Nomadia Travel

- **Depende de:** P2, P7
- **Ficheros:** `src/app/layout.tsx`, `src/components/brand.tsx`, `src/app/login/page.tsx`, `tests/unit/components/ui-contracts.test.ts`, `tests/unit/components/app-header.test.ts`, `tests/unit/app/login-page.test.ts`
- **Pruebas:** TP-26
- **Comando:** `npm run test:unit -- tests/unit/components/ui-contracts.test.ts tests/unit/components/app-header.test.ts tests/unit/app/login-page.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** la marca visible de la interfaz (título de la pestaña, cabecera y login) dice «Nomadia Travel» en lugar de «Fusuma», a petición de Dani tras abrir el PR; identificadores, README y `docs/` no cambian.

## 4. Fuera de alcance

- Cambios en datos, consultas, Server Actions, dominio, base de datos o clasificador (`src/server/**`, `src/domain/**`, `supabase/**`).
- Dependencias nuevas (DP-15): solo `@dnd-kit/core`, ya instalado; sin `@dnd-kit/sortable` ni reordenación dentro de una columna (el orden lo fija `getBoard`).
- Las E2E de AT-20 y AT-21 y la auditoría axe (TP-08): siguen en T7-01 y T7-03, fuera del MVP.
- Selector de modo claro/oscuro manual: solo `prefers-color-scheme`.
- Importación desde `/admin` (T6-11) y acciones de revisión (T6-13).

## 5. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/FUNCTIONAL_REQUIREMENTS.md` | v1.5 | pendiente | RF-18: arrastre como segunda vía junto al menú; cita TP-25 |
| `docs/ARCHITECTURE.md` | v1.6 | pendiente | §2, fila UI: `@dnd-kit/core` desde CHG-016 |
| `docs/TEST_PLAN.md` | v1.12 | pendiente | TP-25 (arrastre), TP-26 (contratos de la interfaz) y REV-11 (revisión responsive) |

## 6. Decisiones abiertas

> **DA-1.** DM-11 (MVP_SCOPE §8), aceptada por Dani, dejó T6-05 «solo el menú, sin arrastre» y ARCHITECTURE dice «sin biblioteca de arrastrar y soltar». La petición pide el arrastre con `@dnd-kit/core`. ¿Se añade? **Propuesta:** sí, como segunda vía junto al menú (que sigue siendo la de teclado, lector y móvil), con RF-18, ARCHITECTURE y TEST_PLAN ajustados como en la §5; es el trabajo T6-05b que ya proponía la ficha de T6-05. Alternativa: rediseño sin arrastre (se quitan CA-1, CA-2 en su parte de arrastre, P4 y TP-25).

> **DA-2.** ¿Cuándo se fusiona, dado que la entrega está en curso (T8)? **Propuesta:** no bloquea la entrega ni la puerta de despliegue: se fusiona cuando esté verificado y, si coincide con T8-05, después del despliegue, para no cambiar la interfaz bajo las pruebas de humo (AT-40). Alternativa: antes de T8-05, para entregar ya con la interfaz nueva.

> **DA-3.** El cambio toca casi todos los componentes de una vez. ¿Nivel ligero y un solo PR? **Propuesta:** sí: ningún fichero es sensible (HC-21), no cambia contratos y cada tarea deja el repositorio en verde; un commit por tarea facilita la revisión. Alternativa: partirlo en tres cambios (base y cabecera, tablero con arrastre, resto de pantallas).
