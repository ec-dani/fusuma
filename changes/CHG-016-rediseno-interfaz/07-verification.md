# Verificación y revisión · CHG-016 · Rediseño de la interfaz y arrastre en el tablero

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify CHG-016`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 13.4 |
| lint | `npm run lint` | ok | 25.1 |
| format | `npm run format:check` | ok | 11.4 |
| unit | `npm run test:unit` | ok | 91.4 |
| db | `npm run test:db (sin pruebas relacionadas)` | no aplica | 0 |
| e2e | `npm run test:e2e` | ok | 64.3 |
| build | `npm run build` | ok | 42.4 |
| audit | `npm audit --audit-level=high` | ok | 10.2 |
| harness-tests | `node --test (sin pruebas afectadas)` | no aplica | 0 |
| harness | `node scripts/harness/cli.ts check --change CHG-016` | ok | 16.8 |

Commit verificado: `0685c296c045` · Árbol limpio: sí · Fecha (UTC): 2026-12-23T12:22:30Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | TP-25 (`board-moves.test.ts` «resolveDrop», `interactive-board.test.ts`); AT-20 (`board-moves.test.ts` «runMove»: reversión y aviso) | En verde | Gate unit, `8d0979d`; `test:e2e:db` 45/45 (`move-card.spec.ts`, AT-20 con rechazo simulado) |
| CA-2 | TP-25 (`interactive-board.test.ts`: asa con nombre accesible, único `touch-none`, menú y columnas conservados; `drag-announcements.test.ts`); AT-21 (`move-menu.test.ts`) | En verde | Gate unit, `8d0979d`; `test:e2e:db` 45/45 (`move-card.spec.ts`, AT-21 con teclado) |
| CA-3 | TP-26 (pruebas «rediseñad…» de cada componente) y las pruebas de componentes existentes | En verde | Gate unit, `8d0979d` (1101 pruebas) |
| CA-4 | TP-26 y TP-15 (`ui-contracts.test.ts`) | En verde | Gate unit y build, `8d0979d` |
| CA-5 | REV-11 | Cumple | [rev-11.md](rev-11.md): desborde 0 px y ningún control < 40 px en móvil en las 6 pantallas medibles × 6 anchos × claro/oscuro; el primer pase encontró el desborde del tablero móvil, corregido en `62938e4` con prueba TP-26 |
| CA-6 | REV-11 (gates) | Cumple | Bloque de §1 sobre `8d0979d`; `git diff --name-only origin/main...HEAD` sin `src/server/**`, `src/domain/**`, `supabase/**` ni `package*.json` |

Nota sobre el gate unit: la primera ejecución de `verify` sobre `8d0979d` dio «unit: falla» sin detalle en el registro (122 s, con otra sesión usando la máquina). `npm run test:unit` justo después pasó entero (143 ficheros, 1101 pruebas) y la segunda ejecución de `verify`, la del bloque de §1, pasó todos los gates. Se anota como fallo intermitente del entorno; si se repite en la CI, se investiga con `back`.

Pruebas E2E con base de datos (`npm run test:e2e:db`, fuera de `verify`): primera pasada 2 fallos (nombre accesible «Nuevo ( 2 )» de las columnas), corregidos con prueba TP-26; después 45/45 en verde dos veces, la última tras el último commit de código.

## 3. Definition of Done

**§2.1 Alcance**
- Criterios de aceptación: cumple, tabla de §2.
- Sin trabajo de otra tarea: cumple; el arrastre es el T6-05b que proponía la ficha de T6-05, aprobado en DA-1.
- Contratos: no cambia ningún C-xx; RF-18, ARCHITECTURE §2 y TEST_PLAN listados en la §5 de la especificación con versión `pendiente`.

**§2.2 Calidad del código**
- TypeScript strict sin `any` ni `@ts-ignore`: cumple (gate typecheck).
- Lint y formato: cumple (gates lint y format; 3 avisos previos en `tests/unit/classifier/schema-reason.test.ts`, ajenos).
- Sin código muerto, `console.log` ni `TODO`: cumple.
- Sin dependencias nuevas: cumple; `@dnd-kit/core` 6.3.1 ya estaba en `package.json`, que no cambia.
- Identificadores en inglés y textos en español: cumple; los anuncios de @dnd-kit se traducen (`drag-announcements.ts`).

**§2.3 Pruebas**
- Pruebas de la especificación escritas, en verde y con id: cumple (TP-25, TP-26, TP-15, REV-11).
- Camino de error: cumple (soltar fuera, en la misma columna, con movimiento en curso o sin estado; rechazo del servidor en AT-20; campos inválidos).
- Ninguna prueba desactivada o relajada: cumple. Ajustes deliberados, sin cambiar valores esperados, anotados con `note`: extracción de texto de títulos de columna (board-view, interactive-board), `usePathname` en el mock de authenticated-shell, y dos selectores de `tests/e2e-db` acotados a la tabla y a `main`.
- Sin modelo real ni secretos: cumple (E2E con `CLASSIFIER_MODE=fake`).

**§2.4 Seguridad**
- Sin secretos: cumple.
- Validación con Zod: no aplica; no hay entradas nuevas ni cambios en Server Actions.
- Logs sin contenido de correos: cumple; no añade logs.
- Errores genéricos: cumple; se reutilizan los mensajes del catálogo vía `runMove`.

**§2.5 Integración**
- PR con plantilla, CI en verde, fusión squash: pendiente de completion.
- Revisión por un segundo agente: §4.
- README: no aplica; no cambian arranque, scripts ni variables.

**§3.4 Interfaz**
- Español y Europe/Madrid: cumple (`formatDateTime` sin cambios; pruebas AT-22).
- Teclado, etiquetas, foco visible y contraste: cumple. Foco global `:focus-visible` con el acento; «Mover a…» sigue siendo la vía de teclado (AT-21 E2E en verde) y el asa admite `KeyboardSensor`; etiquetas `<label>` conservadas; marcas en texto. Contraste: tokens elegidos para AA (texto principal #111827 sobre #ffffff y #f6f7f9; marcas con texto oscuro sobre fondo suave); sin auditoría axe, que es TP-08 (T7-03, fuera del MVP).
- axe: no aplica en el MVP (DM-03).
- P9 (Nomadia Travel): REV-11 no se repite; el nombre más largo lleva `truncate` y la cabecera móvil se pliega (revisión de código, M2). TP-26 comprueba la marca en título, cabecera y login.
- REV-11 no mide `error.tsx`, que solo aparece ante un fallo del servidor; usa la misma tarjeta que `not-found.tsx`, medida a todos los anchos.
- Estados de carga, vacío y error: cumple (indicador en Entrar, Crear ticket y Reintentar; vacíos del tablero y de la lista; avisos `Notice`).
- Sin `dangerouslySetInnerHTML`: cumple (TP-26 lo comprueba en `src/components` y `src/app`).
- Acciones según rol: cumple; la tarjeta «Acciones» del detalle solo se pinta si hay acciones (`hasTicketActions`).
- Botón deshabilitado durante su petición: cumple (`pending` en menú, asa, Reintentar, Corregir, Entrar y Crear ticket).
- AT E2E en verde: `test:e2e:db` 45/45 en local; en CI, pendiente del PR.

## 4. Revisión de código

Subagente `code-reviewer` sobre `8d0979d` (contexto limpio).

Veredicto: aprobado

- **Bloqueantes:** ninguno.
- **I1 (importante):** los dos arreglos de `board-view.tsx` de P8 (`0edb2cb`, `aria-label` exacto; `62938e4`, columnas `relative`) llevan prueba TP-26, pero P8 es «TDD: no aplica» y `06-tdd-log.md` no tiene su RED/GREEN. Resuelto con una nota del cambio: las pruebas se escribieron primero y su RED se vio a mano («1 failed» antes de cada arreglo). No se reescribe el registro, que solo escribe el CLI.
- **I2 (importante):** §2 a §6 estaban sin rellenar cuando se lanzó la revisión; están completos en este fichero, con §6 ampliada.
- **M1 (menor):** `error.tsx` sin medir en REV-11; la excepción queda en `rev-11.md` y en §3.4 de este fichero.
- **M2 (menor):** las instrucciones del arrastre dicen «muévela con las flechas» y `KeyboardSensor` mueve 25 px por pulsación. No se cambia aquí: el texto ya remite a «Mover a…» como vía de teclado; un `coordinateGetter` de columna a columna se propone como trabajo nuevo.
- **M3 (menor):** comentario para la aserción negativa de `admin.spec.ts`. No se hace: el comentario de la línea anterior ya explica por qué la positiva va acotada a la tabla.

**P9 (marca Nomadia Travel, añadida tras abrir el PR #54).** Subagente `code-reviewer` sobre el diff `c335054..0685c29`.

Veredicto: aprobado

- **Bloqueantes e importantes:** ninguno.
- **M1 (menor):** el comentario de cabecera de `brand.tsx` es más largo; no rompe lint ni formato. No se toca, para no reabrir el código por un comentario.
- **M2 (menor):** REV-11 se midió con «Fusuma». El nombre nuevo es más largo; el revisor comprobó en el código que no desborda (nombre con `truncate` dentro de `min-w-0`, cabecera `flex-wrap` hasta `md` y subtítulo oculto bajo `sm`). REV-11 no se repite en navegador porque P9 no cambia estructura ni clases salvo ese `truncate`; queda anotado en §3.4.

## 5. Revisión de seguridad

No aplica: `state.md` dice `security_review: not-required`; el cambio no toca Supabase, sesión, Server Actions, secretos ni el clasificador.

## 6. Ficheros fuera del alcance del plan

- `src/components/spinner.tsx`: indicador de envío compartido por Entrar, Crear ticket y Reintentar (P6 y P7); extraído en el refactor de P7 para no repetir el SVG.
- `src/components/status-style.ts`: clases de color por estado compartidas por tablero, menú, KPI y detalle (P3, P5, P6); un solo sitio con los literales que Tailwind debe generar.
- `tests/unit/components/ticket-actions.test.ts`: prueba TP-26 de `hasTicketActions`, que decide si el detalle pinta la tarjeta «Acciones» (P6).
- `src/components/board/board-view.tsx` y `tests/unit/components/board/board-view.test.ts` en P8: dos arreglos hallados al verificar (nombre accesible de columna en `test:e2e:db`; desborde móvil en REV-11), con prueba TP-26; ficheros de P3.
- `docs/FUNCTIONAL_REQUIREMENTS.md`, `docs/ARCHITECTURE.md`, `docs/TEST_PLAN.md`: los de la §5 de la especificación, con versión `pendiente` (cambio `feature`).
- `changes/CHG-016-rediseno-interfaz/rev-11.md`: evidencia literal de REV-11 (P8).
- `tests/unit/components/admin/admin-view.test.ts`, `filter-form.test.ts`, `summary-table.test.ts`, `ticket-table.test.ts`: las pruebas de P5, que el plan nombra con el patrón `tests/unit/components/admin/*.test.ts`.
