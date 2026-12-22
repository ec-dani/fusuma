# Especificación · T6-05 · Mover tarjetas con arrastre, teclado y actualización optimista

> Nivel ligero (docs/HARNESS_SPEC.md §3.6): un solo fichero con lo que debe cumplir el cambio y las tareas para hacerlo. Lo que aprueba Dani son los criterios de la sección 2; las tareas se pueden ajustar después sin reaprobar. Cita las especificaciones de `docs/` por id; no las copies.

## 1. Objetivo

Cada tarjeta del tablero tiene un menú «Mover a…» que se maneja solo con teclado y mueve el ticket a otra columna con actualización optimista: la tarjeta cambia al instante, vuelve con un aviso si el servidor rechaza el cambio, y el estado persiste al recargar. Cubre RF-18, RNF-09, RNF-10 y RNF-11 sin arrastre (DA-1): usa la acción `moveTicket` ya fusionada (T3-10) y el tablero de lectura (T6-04).

## 2. Criterios de aceptación

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado el tablero con tickets, cuando se renderiza, entonces cada tarjeta tiene un botón «Mover a…» alcanzable con Tab que, abierto, lista los otros tres estados con su etiqueta (también «Resuelto» → cualquiera, la reapertura de RF-18) y nunca el actual. | AT-21 | U |
| CA-2 | Dado un ticket en una columna, cuando se elige otro estado, entonces la tarjeta pasa a la columna destino y los recuentos de las dos columnas cambian antes de que el servidor responda; la tarjeta queda en el orden del tablero (fecha de recepción descendente, desempate por id). | AT-20 | U |
| CA-3 | Dado un movimiento que el servidor rechaza (`ok: false`) o una llamada que lanza, cuando termina, entonces la tarjeta vuelve a su columna original y aparece un aviso `role="alert"` con el mensaje genérico del servidor, sin ids ni contenido de correos. | AT-20 | U |
| CA-4 | Dado un movimiento a la columna en la que ya está, entonces no se llama a la acción. | AT-20 | U |
| CA-5 | Dada la responsable Lucía con un ticket en «Nuevo», cuando lo mueve a «En curso» con el menú y recarga la página, entonces la tarjeta sigue en «En curso» y hay un evento `status_changed` con Lucía como actor. | AT-20 | E2E |
| CA-6 | Dado un ticket que el servidor rechazará (su categoría y responsable cambian en la base después de cargar la página), cuando Lucía intenta moverlo, entonces la tarjeta vuelve a su columna y aparece el aviso. | AT-20 | E2E |
| CA-7 | Dada Lucía solo con teclado, cuando enfoca «Mover a…» con Tab, lo abre con Enter, elige un estado con Tab y Enter y recarga, entonces el cambio se guarda, Escape cierra el menú devolviendo el foco al botón y el foco es visible en todo momento (el elemento enfocado tiene contorno de foco). | AT-21 | E2E |
| CA-8 | Dado el tablero de lectura de T6-04, entonces sus pruebas (AT-18 en parte, AT-19, AT-22) siguen pasando y el contenido de las tarjetas (asunto, remitente, fecha, «Reasignado») sigue en el HTML del servidor. | AT-19 | U |

## 3. Tareas

### P1 · Lógica pura del movimiento optimista

- **Depende de:** —
- **Ficheros:** `src/components/board/board-moves.ts`, `tests/unit/components/board/board-moves.test.ts`
- **Pruebas:** AT-20
- **Comando:** `npm run test:unit -- tests/unit/components/board/board-moves.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** RED (el módulo no existe): «AT-20 mover una tarjeta la pasa a la columna destino con los recuentos nuevos y en el orden del tablero», «AT-20 mover a la misma columna no cambia nada ni llama a la acción», «AT-20 un ticket desconocido no cambia el tablero», «AT-20 si la acción rechaza o lanza, devuelve el aviso genérico y el tablero original». GREEN con `applyMove(columns, ticketId, status)` y `runMove(move, ticketId, status)` puras, sin React ni Next.

### P2 · Menú «Mover a…» de la tarjeta

- **Depende de:** P1
- **Ficheros:** `src/components/board/move-menu.tsx`, `tests/unit/components/board/move-menu.test.ts`
- **Pruebas:** AT-21
- **Comando:** `npm run test:unit -- tests/unit/components/board/move-menu.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** RED: «AT-21 el menú ofrece los otros tres estados con su etiqueta y nunca el actual», «AT-21 desde Resuelto se puede mover a cualquier otro estado», «AT-21 el botón abre y cierra el menú con aria-expanded y tiene contorno de foco visible», «AT-21 mientras hay un movimiento en curso el menú no deja lanzar otro». GREEN con un componente cliente: botón «Mover a…» que despliega una lista de botones (DA-2), con Escape que cierra y devuelve el foco al botón.

### P3 · Tablero interactivo y cableado en la página

- **Depende de:** P1, P2
- **Ficheros:** `src/components/board/interactive-board.tsx`, `src/components/board/board-view.tsx`, `src/components/board/ticket-card.tsx`, `src/app/board/page.tsx`, `tests/unit/components/board/board-view.test.ts`, `tests/unit/components/board/interactive-board.test.ts`
- **Pruebas:** AT-19, AT-20, AT-21
- **Comando:** `npm run test:unit -- tests/unit/components/board`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** RED (la ranura no existe y no hay tablero interactivo): «AT-19 el HTML del servidor sigue llevando el contenido de las tarjetas y la ranura de acciones va dentro de cada tarjeta» y «AT-21 el tablero interactivo pinta un «Mover a…» por tarjeta y el contenido de las tarjetas». GREEN con `InteractiveBoard` (componente cliente con `useOptimistic` y `useTransition` que recibe la acción como propiedad, la llama con `runMove` y muestra `Notice` de error), una ranura opcional de acciones en `BoardView` y `TicketCardView`, y la página pasando `moveTicket`.

### P4 · E2E de mover con el menú

- **Depende de:** P3
- **Ficheros:** `tests/e2e-db/move-card.spec.ts`
- **Pruebas:** AT-20, AT-21
- **Comando:** `npm run test:e2e:db -- tests/e2e-db/move-card.spec.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** RED con la expectativa invertida a propósito, porque P3 ya cumple lo pedido y el E2E necesita el candado de la base: «AT-20 Lucía mueve un ticket con el menú, recarga y sigue en la columna con un evento status_changed suyo», «AT-20 si el servidor rechaza el movimiento la tarjeta vuelve a su columna y aparece un aviso» y «AT-21 solo con teclado el cambio se guarda, Escape cierra el menú y el foco es visible». GREEN con las expectativas correctas.

## 4. Fuera de alcance

- El arrastre con `@dnd-kit` (DA-1): `@dnd-kit/core` ya está en `package.json`, no se usa aquí y no se añade ninguna dependencia.
- Mover desde el detalle del ticket y reintentar la clasificación (T6-07, del carril L1, después de T6-06).
- El detalle, la corrección de categoría y la marca «visto» (T6-06 y T6-08, de L4): no se tocan sus ficheros.
- Tiempo real y cambios de otros usuarios sin recargar (AD-09, RF-44).
- Ordenar manualmente dentro de una columna.

## 5. Documentos de especificación afectados

Ninguno.

Los textos de AT-20 y AT-21 mencionan arrastrar; este cambio los cumple por el camino del menú y no los reescribe (DA-1). La ficha de T6-05 de TASK_BREAKDOWN se cierra al terminar con una nota del recorte.

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |

## 6. Decisiones abiertas

> **DA-1.** ¿Se recorta el arrastre con `@dnd-kit`? **Propuesta:** sí: este cambio entrega solo el menú «Mover a…» accesible, con actualización optimista, aviso y persistencia, porque queda poco tiempo y el menú es el camino que exige RNF-11. Efecto en las pruebas: AT-20 se verifica moviendo con el menú (la parte «arrastra» del enunciado no se ejercita) y AT-21 queda igual; no se edita `docs/ACCEPTANCE_TESTS.md`. El arrastre queda como trabajo nuevo propuesto (T6-05b) en `08-completion.md` y puede añadirse después sobre `board-moves.ts` sin rehacer nada. Alternativa: mantener el arrastre y retrasar la entrega de T6-05.

> **DA-2.** ¿Cómo es el menú? **Propuesta:** un botón «Mover a…» que despliega una lista de botones (`aria-expanded`, Tab para recorrerlos, Enter para elegir, Escape para cerrar). Alternativa descartada: un `<select>` nativo, porque en Chromium cambia el valor y lanza el evento al pulsar las flechas con el desplegable cerrado, y un usuario de teclado movería el ticket varias veces sin querer.

> **DA-3.** ¿Cómo se simula el rechazo del servidor en el E2E (AT-20)? **Propuesta:** de forma real y sin dobles: tras cargar la página se cambian en la base la categoría y el responsable del ticket, de modo que Lucía ya no lo ve y la acción devuelve `ticket_not_found`. Alternativa: interceptar la petición de la acción con `page.route` y forzar un fallo, más frágil porque depende del formato interno de las Server Actions.

> **DA-4.** ¿Nivel ligero o completo? **Propuesta:** ligero: es solo interfaz, no toca `supabase/**`, `src/server/actions/**`, `src/proxy.ts` ni el clasificador, y reutiliza la acción de T3-10 sin cambiarla. Su control de acceso ya lo cubren T3-10 y las políticas RLS.

> **DA-5.** Conflictos con otros carriles. **Propuesta:** solo toco `src/app/board/page.tsx` y `src/components/board/**`, que son de T6-04 (ya fusionada). L3 (T6-12, alta manual) podría añadir algo a `page.tsx`; si coincide, se resuelve en el PR con una fusión trivial. No toco los ficheros del detalle de L4.
