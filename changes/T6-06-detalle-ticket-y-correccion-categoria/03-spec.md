# Especificación · T6-06 · Detalle del ticket

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Dos tareas del backlog en un cambio agrupado, a petición del coordinador (22/12/2026), con las reglas de DM-10: **T6-06** (detalle del ticket) y **T6-08** (corrección de categoría y modal de Resuelto). Resultado: `/tickets/<id>` muestra el correo completo como texto, la clasificación y el historial; el responsable que abre un ticket reasignado le quita la marca «Reasignado» desde el cliente; el administrador corrige la categoría con un selector y, si el ticket está Resuelto, con un modal accesible de tres opciones. Contexto en `01-discovery.md`.

## 2. Requisitos

Este cambio no define requisitos nuevos; implementa y verifica RF-09, RF-19, RF-24, RF-33, RF-34, RF-36, RF-40, RNF-11, RNF-12 y SEC-11. Pruebas existentes: AT-22, AT-37, AT-18 (al abrir), TP-16, AT-15 y AT-16 (interfaz).


## 3. Criterios de aceptación

Los títulos de las pruebas U se prefijan con el id del escenario («AT-22 …», «AT-37 …», «TP-16 …», «AT-15 …», «AT-16 …») y se anotan como «parte U», con el precedente de T6-01. Los escenarios E2E corren con el arnés de T6-03 en `tests/e2e-db/`, con datos de la factoría (`createTicket`) y sesiones por API.

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado un ticket visible para quien lo abre, cuando se muestra `/tickets/<id>`, entonces aparecen nombre y email del remitente, asunto, cuerpo, fecha de recepción en Europe/Madrid (`formatDateTime`), estado (etiqueta en español) y responsable; para un ticket sin clasificar, su estado de clasificación en lugar del estado. | AT-22 (parte U) | U |
| CA-2 | Dado un asunto, un nombre o un cuerpo con `<img src=x onerror=alert(1)>`, `<script>alert(1)</script>` y una URL, cuando se muestra el detalle, entonces todo es texto escapado (sin elementos `img`, `script` ni `a` generados por el contenido, sin `dangerouslySetInnerHTML`) y el cuerpo conserva sus saltos de línea. | AT-37 (parte U) y AT-37, AT-22 | U, E2E |
| CA-3 | Dada una clasificación, cuando se muestra, entonces aparecen la categoría vigente y, solo si difiere, la del modelo; la confianza con dos decimales y coma (`0,92`); el motivo; el origen (`CLASSIFICATION_SOURCE_LABELS`); y las marcas «Sin clasificar» y «Baja confianza» cuando correspondan. Un ticket de asignación manual no muestra confianza ni motivo. | AT-22 (parte U) | U |
| CA-4 | Dado un historial, cuando se muestra, entonces los eventos salen en el orden recibido (cronológico), cada uno con su tipo (`TICKET_EVENT_TYPE_LABELS`), el actor («Sistema» si es nulo), la fecha en Europe/Madrid y sus cambios de estado, categoría y responsable (de → a); y, en una corrección de un Resuelto, la opción elegida. | AT-22 (parte U) y AT-22 | U, E2E |
| CA-5 | Dado un identificador que no es UUID, un ticket inexistente o uno que RLS no deja ver, cuando se pide `/tickets/<id>`, entonces la respuesta tiene el mismo estado 404 y el mismo texto «Página no encontrada» en los tres casos (el E2E compara el ticket ajeno con el inexistente); cualquier otro fallo de lectura llega a `error.tsx`. | AT-22 (parte U) y AT-22 | U, E2E |
| CA-6 | Dado un responsable que abre un ticket con la marca «Reasignado», cuando se monta el detalle, entonces un componente de cliente llama a `markTicketSeen` una vez y refresca la página solo si la acción devolvió `true`; si la acción falla, no refresca ni lanza; el render del servidor no llama a ninguna acción; el componente no se monta para el administrador ni si no hay marca. | TP-16 (parte U) | U |
| CA-7 | Dada una precarga del enlace (`GET` con la cabecera `Next-Router-Prefetch`), cuando se pide `/tickets/<id>`, entonces `reassigned_unseen` sigue en `true`; cuando después el responsable abre el ticket en el navegador, entonces pasa a `false` (la prueba espera el efecto de cliente con `expect.poll` sobre la base de datos); y si quien lo abre es el administrador, se mantiene en `true`. | TP-16, AT-18 | E2E |
| CA-8 | Dado el detalle, cuando se compone la zona de acciones, entonces existe un componente `TicketActions` que reúne `CategoryCorrection` (este cambio) y `StatusActions` (fichero propio que T6-07 sustituye; hoy no pinta nada), de modo que T6-07 no edita ningún fichero de este cambio. | AT-22 (parte U) | U |
| CA-9 | Dado el selector de categoría, cuando se muestra el detalle, entonces solo aparece para el administrador y en tickets clasificados; lista las cuatro categorías con su nombre, con la vigente preseleccionada; y el botón «Corregir categoría» está deshabilitado mientras no cambie la selección y mientras su propia petición está en curso (en el modal, también «Confirmar»). | AT-15 (parte U) | U |
| CA-10 | Dada una corrección de un ticket que no está Resuelto, cuando el administrador pulsa «Corregir categoría», entonces se llama a `correctTicketCategory` con el id y la categoría, sin opción de Resuelto; si va bien se refresca el detalle y si falla se muestra el mensaje del resultado en un aviso con `role="alert"` junto al selector. | AT-15 (parte U) | U |
| CA-11 | Dada una corrección de un ticket Resuelto, cuando el administrador pulsa «Corregir categoría», entonces se abre un modal accesible (`<dialog>` con título asociado) con las tres opciones de `RESOLVED_CORRECTION_ACTION_LABELS`, «Reabrir en Nuevo» preseleccionada; «Confirmar» envía la opción elegida junto con la categoría; «Cancelar» y Escape cierran sin enviar nada; el foco queda dentro del modal mientras está abierto y vuelve al botón al cerrarlo; si el envío falla, el modal se cierra y el mensaje se muestra en el aviso junto al selector. | AT-16 (parte U) y AT-16 | U, E2E |
| CA-12 | Dada una corrección con éxito, cuando se refresca el detalle, entonces muestra la nueva categoría, el nuevo responsable y un evento «Categoría corregida» con los valores anterior y nuevo y, en un Resuelto, la opción. | AT-15 | E2E |
| CA-13 | Dado el detalle, cuando se renderiza, entonces incluye un enlace de vuelta a la pantalla del rol («Volver al tablero» para el responsable, «Volver a la lista» para el administrador). | AT-22 (parte U) | U |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | `src/app/tickets/[id]/page.tsx` es un Server Component que lee `params` (asíncrono en Next 16), crea el cliente de usuario, lee la configuración y el usuario (`getCurrentUser`) y llama a `getTicketDetail` (C-08). Delega el pintado en componentes puros de `src/components/`: `ticket-detail-view.tsx`, `ticket-history.tsx`, `ticket-actions.tsx`, `category-correction-view.tsx` (lógica y vista puras, sin `use client`), `category-correction.tsx` (envoltorio de cliente, como `LoginForm`), `ticket-status-actions.tsx` (el hueco de T6-07) y `mark-seen.tsx` (cliente). | Lo puro se prueba con `renderToStaticMarkup` sin dependencias nuevas (DD-6 de T6-01) y el cliente queda mínimo. | Pintar todo en la página: no se puede probar sin navegador. |
| DD-2 | Un id que no es UUID (`ReadError("invalid_input")`) y un `null` de `getTicketDetail` llaman a `notFound()`; las demás `ReadError` se dejan subir a `error.tsx`. | Un ticket ajeno y uno inexistente deben ser indistinguibles (SECURITY_SPEC §3.4) y un enlace mal escrito no debe dar un error 500. | Capturar todo y dar 404: ocultaría fallos reales de lectura. |
| DD-3 | El cuerpo, el asunto y el nombre se pintan como hijos de texto de React; el cuerpo usa `whitespace-pre-wrap` y `break-words` para conservar saltos de línea. Sin autolinks ni `dangerouslySetInnerHTML`. | SEC-11 y R-07. | Convertir saltos en `<br>`: más código para lo mismo. |
| DD-4 | `MarkSeen` es un componente de cliente que no pinta nada; llama a `markTicketSeen` en un `useEffect` al montar y, si devuelve `true`, `router.refresh()`. Solo se monta si el usuario es responsable y `reassignedUnseen` es `true`. La acción es idempotente (devuelve `false` si no hay nada que quitar), así que el doble efecto del modo de desarrollo no daña. | IR-07: un render de servidor, y con él una precarga, nunca debe escribir. | Marcar en el render del servidor o en el layout: lo rompe la precarga (TP-16). |
| DD-5 | El modal usa el elemento nativo `<dialog>` con `showModal()`: el navegador atrapa el foco, hace inerte el resto, cierra con Escape y devuelve el foco al botón que lo abrió. Las opciones son un grupo de `radio` con `fieldset` y `legend`. Para un ticket no Resuelto no hay modal. | Accesible sin dependencias (DP-15). | Una librería de diálogos o un modal propio con `role="dialog"` y gestión de foco manual: dependencia nueva o más código con más fallos. |
| DD-6 | La lógica pura (si hace falta modal, qué opción va por defecto, el cuerpo de la petición, si el botón está activo, el estado del envoltorio como un reductor de abrir, cancelar, enviar, fallar y terminar) vive en funciones exportadas de `category-correction-view.tsx` y se prueba como U; las que llaman a una Server Action reciben la acción inyectada (`runCorrection(action, input)`, `runMarkSeen(action, refresh, ticketId)`), así que las pruebas no importan módulos `use server`; el comportamiento del `<dialog>` (foco, Escape, devolución de foco) se prueba en E2E con Playwright. | Sin jsdom no se puede ejecutar `showModal()` en U. | Añadir jsdom y Testing Library: dependencias nuevas. |
| DD-7 | `formatConfidence(value)` (nuevo, `src/domain/format.ts`, puro) da dos decimales con coma («0,92») con `Intl.NumberFormat("es-ES")`; límite conocido: 0,695 se ve «0,70» aunque sea baja confianza (ver DA-3). | El umbral y AT-23 usan decimales («0,70»); un porcentaje obligaría a convertir. | Porcentaje: ver DA-3. |
| DD-8 | El historial describe cada evento con una función pura `describeEvent` (en `ticket-history.tsx`) que usa solo las etiquetas de `src/domain/` y los nombres que ya trae `TicketEventView`; el actor nulo se muestra «Sistema». | Una sola definición de textos (C-04). | Pintar los campos en bruto. |
| DD-9 | El selector de categoría y el modal se muestran solo al administrador y a tickets con `classificationStatus === "classified"`; un ticket sin clasificar no tiene corrección (su asignación manual es T6-12 y el administrador la hace desde la lista). | Ficha de T6-08: «solo para el administrador y en tickets clasificados». La barrera real es la función de Postgres (SEC-06). | Mostrarlo siempre y fallar con `forbidden`: mala experiencia. |

## 5. Contratos

Usa sin cambiarlos C-08 (`getTicketDetail`, `TicketDetailView`, `TicketDetail`, `TicketEventView`), C-09 (`markTicketSeen`, `correctTicketCategory` y `ActionResult`) y C-04 (etiquetas, categorías y catálogo de errores), todos congelados en `main`. No crea ni cambia ningún contrato.

## 6. Fuera de alcance

- Las acciones de estado y reintento del detalle (T6-07, carril L1): solo se deja su hueco.
- La marca «Reasignado» en la tarjeta del tablero y la parte de AT-18 que mira la tarjeta (T6-04).
- Asignar categoría a un ticket sin clasificar (T6-12 y T6-09).
- Cambios en `src/server/**`, en `supabase/**` o en cualquier contrato.
- Pruebas de axe (T7-03, fuera del MVP).

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/ARCHITECTURE.md` | v1.5 | pendiente | §4: `src/components/` con detalle, historial, corrección de categoría y acciones del ticket |

## 8. Decisiones abiertas

> **DA-1.** ¿El modal de Resuelto usa el `<dialog>` nativo? **Propuesta:** sí (DD-5), porque no añade dependencias (DP-15) y resuelve el foco atrapado, Escape y la devolución del foco. Alternativa: un modal propio, con más código y más riesgo de accesibilidad.

> **DA-2.** Los tres textos de las opciones de Resuelto ya los fija C-04 (`RESOLVED_CORRECTION_ACTION_LABELS`: «Mantener en Resuelto», «Reabrir en En curso», «Reabrir en Nuevo») y no se cambian aquí. Textos de interfaz nuevos propuestos: «Corregir categoría» (botón y etiqueta del selector), «Confirmar» y «Cancelar» (modal, con título «Corregir categoría de un ticket Resuelto»), «Historial», «Sistema», «Volver al tablero» / «Volver a la lista». **Propuesta:** usar estos. Alternativa: los que decida dani.

> **DA-3.** ¿La confianza se muestra con dos decimales («0,92») o como porcentaje («92 %»)? **Propuesta:** dos decimales, para que coincida con el umbral de configuración y con AT-23 y AT-28; límite a vigilar: AT-07 guarda tres decimales, así que 0,695 (baja confianza frente a 0,70) se muestra «0,70», y la marca «Baja confianza» del detalle lo aclara. Alternativas: tres decimales (sin ese límite) o porcentaje.

> **DA-4.** ¿El detalle muestra la marca «Reasignado» al responsable? **Propuesta:** no; solo se quita al abrir (RF-36 la define en la tarjeta), porque se borraría al montar. Alternativa: mostrarla un instante con el aviso «Este ticket se te reasignó», que obliga a retrasar el borrado.

La revisión de seguridad es obligatoria si `state.md` la marca `required` (SEC-11 es crítico): no es una decisión abierta.
