# Plan · T6-06 · Detalle del ticket

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza `state.md`. El progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Cambio agrupado de T6-06 y T6-08 (DM-10). El comportamiento se prueba sobre todo en nivel U con Vitest y sin dependencias nuevas (DD-6 de T6-01): componentes puros con `renderToStaticMarkup`, lógica pura con dobles de las Server Actions y la página con dobles de la lectura. Lo que depende del navegador real (precarga que no marca, foco y Escape del `<dialog>`, devolución del foco, RLS) se prueba en E2E con el arnés de T6-03 (`tests/e2e-db/`). Orden: de lo puro a lo compuesto (formato, historial, corrección, marca de visto, zona de acciones, vista del detalle), después la página con su E2E (T6-06) y por último el E2E de la corrección (T6-08). Los E2E se escriben antes que el código que los hace pasar cuando eso es posible, para tener RED real.

## 2. Tareas

### P1 · Formato de la confianza

- **Depende de:** —
- **Ficheros:** `src/domain/format.ts`, `tests/unit/domain/format.test.ts`
- **Pruebas:** AT-22 (CA-3)
- **Comando:** `npm run test:unit -- tests/unit/domain/format.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** RED: «AT-22 formatConfidence muestra dos decimales con coma» (0,92; 0,7 como 0,70; 1 como 1,00; 0 como 0,00) y «AT-22 formatConfidence rechaza con un guion lo que no es un número finito».

### P2 · Historial del ticket

- **Depende de:** —
- **Ficheros:** `src/components/ticket-history.tsx`, `tests/unit/components/ticket-history.test.ts`
- **Pruebas:** AT-22 (CA-4)
- **Comando:** `npm run test:unit -- tests/unit/components/ticket-history.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** RED: «AT-22 el historial respeta el orden recibido y muestra tipo, actor y fecha en Europe/Madrid», «AT-22 un actor nulo se muestra como Sistema», «AT-22 los cambios de estado, categoría y responsable se muestran de a», «AT-22 una corrección de un Resuelto muestra la opción elegida», «AT-37 un nombre o un motivo con HTML se muestra escapado».

### P3 · Corrección de categoría: lógica y vista

- **Depende de:** —
- **Ficheros:** `src/components/category-correction-view.tsx`, `tests/unit/components/category-correction-view.test.ts`
- **Pruebas:** AT-15, AT-16 (CA-9, CA-10, CA-11)
- **Comando:** `npm run test:unit -- tests/unit/components/category-correction-view.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** RED: «AT-15 el selector lista las cuatro categorías con la vigente preseleccionada y el botón deshabilitado mientras no cambie», «AT-15 el botón queda deshabilitado mientras la petición está en curso», «AT-15 runCorrection llama a correctTicketCategory sin opción de Resuelto y devuelve el mensaje del fallo», «AT-16 un ticket Resuelto necesita opción y uno no Resuelto no», «AT-16 el modal es un dialog con título asociado, tres opciones y Reabrir en Nuevo preseleccionada», «AT-16 Cancelar es un botón de tipo button que no envía el formulario». La lógica pura (`needsResolvedAction`, `runCorrection`) y el marcado van en este módulo sin `use client`, para usarlo desde el servidor y el cliente.

### P4 · Marca de visto al montar

- **Depende de:** —
- **Ficheros:** `src/components/mark-seen.tsx`, `tests/unit/components/mark-seen.test.ts`
- **Pruebas:** TP-16 (CA-6)
- **Comando:** `npm run test:unit -- tests/unit/components/mark-seen.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** RED: «TP-16 runMarkSeen llama a markTicketSeen y refresca solo si devuelve true», «TP-16 un fallo de la acción no refresca ni lanza», «TP-16 MarkSeen no pinta nada». El efecto (`useEffect`) solo llama a `runMarkSeen`.

### P5 · Zona de acciones del detalle

- **Depende de:** P3
- **Ficheros:** `src/components/category-correction.tsx`, `src/components/ticket-status-actions.tsx`, `src/components/ticket-actions.tsx`, `tests/unit/components/ticket-actions.test.ts`
- **Pruebas:** AT-15, AT-22 (CA-8, CA-9)
- **Comando:** `npm run test:unit -- tests/unit/components/ticket-actions.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** RED: «AT-22 TicketActions incluye StatusActions y no pinta nada si StatusActions no pinta nada», «AT-15 el administrador ve el selector en un ticket clasificado», «AT-15 el responsable no ve el selector», «AT-15 un ticket sin clasificar no tiene selector». `category-correction.tsx` es el envoltorio de cliente (`use client`) que une `CategoryCorrectionView` con `correctTicketCategory`, el refresco y el `<dialog>`; `ticket-status-actions.tsx` devuelve `null` y es el fichero que T6-07 sustituye.

### P6 · Vista del detalle

- **Depende de:** P1, P2, P4, P5
- **Ficheros:** `src/components/ticket-detail-view.tsx`, `tests/unit/components/ticket-detail-view.test.ts`
- **Pruebas:** AT-22, AT-37, TP-16 (CA-1, CA-2, CA-3, CA-6, CA-8, CA-13)
- **Comando:** `npm run test:unit -- tests/unit/components/ticket-detail-view.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** RED: «AT-22 el detalle muestra remitente, asunto, cuerpo, fecha, estado y responsable», «AT-22 la categoría del modelo solo aparece si difiere de la vigente», «AT-22 confianza, motivo y origen aparecen en un ticket del modelo y no en uno de asignación manual», «AT-22 un ticket sin clasificar muestra su estado de clasificación y las marcas», «AT-37 el cuerpo con HTML se muestra como texto escapado, con sus saltos de línea y sin enlaces», «TP-16 MarkSeen solo se monta para el responsable con la marca puesta», «AT-22 el enlace de vuelta depende del rol».

### P7 · Página del detalle y E2E de lectura

- **Depende de:** P6
- **Ficheros:** `src/app/tickets/[id]/page.tsx`, `tests/unit/app/ticket-page.test.ts`, `tests/e2e-db/ticket-detail.spec.ts`
- **Pruebas:** AT-22, AT-37, AT-18, TP-16 (CA-1, CA-2, CA-4, CA-5, CA-7)
- **Comando:** `npm run test:e2e:db -- tests/e2e-db/ticket-detail.spec.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** primero la prueba U de la página («AT-22 un id que no es UUID y un ticket ausente llaman a notFound», «AT-22 un fallo de lectura distinto no se oculta», «AT-22 la página pasa el rol, el umbral y los datos al detalle»), con RED por módulo inexistente; después el E2E, que se escribe antes de la página y falla con 404: «AT-22 el detalle muestra el correo, la clasificación y el historial en orden», «AT-37 el cuerpo con img onerror y script aparece literal y no se abre ningún diálogo», «AT-22 un ticket ajeno y uno inexistente dan la misma página no encontrada», «TP-16 una precarga no quita la marca Reasignado», «AT-18 el responsable que abre el ticket quita la marca y el administrador no». Se anota en el registro si algún escenario pasa de entrada.

### P8 · E2E de la corrección de categoría

- **Depende de:** P7
- **Ficheros:** `tests/e2e-db/category-correction.spec.ts`
- **Pruebas:** AT-15, AT-16 (CA-11, CA-12)
- **Comando:** `npm run test:e2e:db -- tests/e2e-db/category-correction.spec.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** RED/GREEN de «AT-15 el administrador corrige la categoría y el detalle muestra el nuevo responsable y el evento», «AT-16 en un ticket Resuelto el modal aparece con Reabrir en Nuevo preseleccionada y Cancelar no cambia nada», «AT-16 cada opción del modal deja el estado esperado y la opción en el evento», «AT-16 con el teclado el foco queda dentro del modal, Escape lo cierra y el foco vuelve al botón», «AT-15 el responsable no ve el selector». Puede pasar de entrada porque P5 y P7 ya cumplen el comportamiento; se anota con `note` como regresión.


## 3. Orden y paralelismo

P1 a P4 no dependen entre sí; P5 espera a P3; P6 a P1, P2, P4 y P5; P7 a P6; P8 a P7. Una sola tarea en curso por cambio, en el orden P1 a P8. Solo se añaden ficheros nuevos: este cambio no edita ninguno de otro carril. `src/components/ticket-status-actions.tsx` queda para que T6-07 lo sustituya.

## 4. Riesgos del plan

- **`<dialog>` en Playwright:** `showModal()` y el foco real solo se ven en navegador; el E2E de P8 los cubre y, si el foco no vuelve al botón, se añade un `focus()` explícito al cerrar.
- **Datos de E2E:** la factoría crea los tickets (`createTicket`) y el arnés reinicia los datos por suite; los tickets con HTML se crean con `overrides.body`.
- **Precarga (TP-16):** se reproduce con una petición `GET` con la cabecera `Next-Router-Prefetch` y las cookies de la sesión; si Next 16 no la trata distinto, la prueba sigue valiendo porque lo que se comprueba es que el render del servidor no escribe.
- **Colisión con T6-07:** solo si T6-07 edita ficheros de este cambio; el hueco `ticket-status-actions.tsx` lo evita.
- **R-14:** leer `node_modules/next/dist/docs/` sobre `notFound`, `params` asíncrono y componentes de cliente antes de P7 y P5.

## 5. Definition of Done aplicable

DEFINITION_OF_DONE §2 (común) y §3.4 (interfaz): español, Europe/Madrid, teclado y etiquetas, estados de error previstos, sin `dangerouslySetInnerHTML`, botón deshabilitado en curso y AT en E2E (P7 y P8). La comprobación manual de teclado, foco y contraste se anota en `07-verification.md`. Revisión de seguridad obligatoria (`security_review: required`, SEC-11 crítico). Sin excepciones de §4.

## 6. Revisión previa

Pendiente de la revisión del subagente `spec-reviewer`.
