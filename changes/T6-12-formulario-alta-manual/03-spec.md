# Especificación · T6-12 · Formulario de alta manual

> Nivel ligero (docs/HARNESS_SPEC.md §3.6): un solo fichero con lo que debe cumplir el cambio y las tareas para hacerlo. Lo que aprueba Dani son los criterios de la sección 2; las tareas se pueden ajustar después sin reaprobar. Cita las especificaciones de `docs/` por id; no las copies.

## 1. Objetivo

El administrador puede dar de alta un ticket a mano en `/admin/tickets/new`: rellena remitente, email, asunto y cuerpo, el ticket se crea con la acción `createManualTicket` (T5-05) y se clasifica con el LLM sin que nadie elija la categoría (RF-12, RF-23). Si el ticket se crea pero la clasificación falla, el administrador lo ve avisado en la pantalla. Es la primera pantalla que usa el arnés E2E con base de datos (T6-03), con AT-12 y AT-26 en E2E.

Referencias: RF-05 · RF-12 · RF-23 · AT-12 · AT-26 · C-09 (firma de `createManualTicket`) · T3-10 DA-2 (éxito parcial `unclassified`) · RNF-11 (accesibilidad).

Estado de las dependencias: T5-05 (acción) y T6-03 (arnés E2E) están en `main`. T6-01 (layout, `getCurrentUser`, `Notice`) está en su verificación final: este cambio se prepara hasta la aprobación con su API leída de la rama de T6-01 y no empieza la implementación hasta que T6-01 esté fusionado (DM-08, DEFINITION_OF_DONE §1).

## 2. Criterios de aceptación

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado el formulario de alta, cuando se renderiza, entonces tiene cuatro campos con su `label` asociado y los límites de RF-23 (remitente 120, email de tipo `email` con 254, asunto 200 y cuerpo 10.000 caracteres), un botón «Crear ticket» de tipo `submit` dentro del `form` y ningún selector, lista ni campo de categoría. | AT-12 (parte U) | U |
| CA-2 | Dado un fallo de validación de la acción (`invalid_input` con `fieldErrors`), cuando el formulario lo recibe, entonces muestra el mensaje de cada campo junto a él, asociado con `aria-describedby` y `aria-invalid`, en un aviso `role="alert"`, y conserva lo escrito en los demás campos; un fallo sin errores por campo (`forbidden`, `database_error`, `internal_error`) muestra solo el mensaje genérico de la acción. | AT-26 (U) | U |
| CA-3 | Dado el administrador, cuando envía el alta con un email inválido, un campo vacío o un texto más largo de lo permitido, entonces ve el error en el campo, no se crea ningún ticket y la URL no cambia. | AT-26 (E2E) | E2E |
| CA-4 | Dado el administrador en el formulario con datos válidos, cuando lo envía, entonces el ticket se crea con origen `manual_entry`, `created_by` del administrador y fecha de recepción actual, se clasifica con el clasificador falso, entra en «Nuevo» del responsable asignado y el navegador acaba en `/tickets/<id>` de ese ticket. | AT-12 (E2E) | E2E |
| CA-5 | Dado un alta cuya acción devuelve `ok: true` con `classification: "unclassified"`, cuando el formulario la recibe, entonces no redirige: muestra un aviso informativo «Ticket creado, pendiente de clasificar» con un enlace «Ver ticket» a `/tickets/<id>`; con `classification: "classified"` redirige al detalle. | AT-12 (parte U) | U |
| CA-6 | Dada la página `/admin/tickets/new`, cuando la pide un responsable, entonces redirige a su tablero (`/board`) sin renderizar el formulario; sin sesión redirige a `/login` y un administrador ve el título «Nuevo ticket» y el formulario. | AT-12 (parte U) | U |
| CA-7 | Dada la página que aloja la acción, cuando se lee su código, entonces declara `export const maxDuration` como literal numérico igual a `INGEST_MAX_DURATION_SECONDS` (la clasificación puede tardar), porque Next solo acepta un literal. | AT-12 (parte U) | U |
| CA-8 | Dado el formulario, cuando el envío está en curso, entonces el botón queda deshabilitado; y todo el formulario se puede completar y enviar solo con teclado, con foco visible. | AT-26 (U), RNF-11 | U |
| CA-9 | Dada la pantalla de administración (`/admin`) de un administrador, cuando se renderiza, entonces muestra un enlace «Nuevo ticket» a `/admin/tickets/new`, accesible con teclado; y desde ese enlace el administrador llega al formulario. | AT-12 (parte U), AT-12 (E2E) | U, E2E |

## 3. Tareas

### P1 · Vista del formulario de alta manual

- **Depende de:** —
- **Ficheros:** `src/components/manual-ticket-form.tsx`, `tests/unit/components/manual-ticket-form.test.ts`
- **Pruebas:** AT-12, AT-26
- **Comando:** `npm run test:unit -- tests/unit/components/manual-ticket-form.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** una vista pura (`ManualTicketFormView`) y su envoltorio con `useActionState` sobre `createManualTicket` cumplen CA-1, CA-2, CA-5 y CA-8 con pruebas de renderizado, incluido el camino de error de cada campo y el éxito parcial `unclassified`.

### P2 · Página `/admin/tickets/new`

- **Depende de:** P1
- **Ficheros:** `src/app/admin/tickets/new/page.tsx`, `tests/unit/app/admin-ticket-new-page.test.ts`
- **Pruebas:** AT-12
- **Comando:** `npm run test:unit -- tests/unit/app/admin-ticket-new-page.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** la página comprueba la sesión y el rol con `getCurrentUser` (sin sesión a `/login`, responsable a `/board`), muestra el título «Nuevo ticket» y el formulario, y exporta `maxDuration` como literal igual a `INGEST_MAX_DURATION_SECONDS` (CA-6, CA-7).

### P3 · AT-12 y AT-26 en E2E

- **Depende de:** P1, P2
- **Ficheros:** `tests/e2e-db/manual-ticket.spec.ts`
- **Pruebas:** AT-12, AT-26
- **Comando:** `npm run test:e2e:db -- tests/e2e-db/manual-ticket.spec.ts`
- **TDD:** no aplica: prueba de integración E2E sobre P1 y P2, que ya tienen su RED; la acción y la base de datos las probaron T5-05 y T3-05
- **DoD:** §2, §3.4
- **Hecho cuando:** con el candado de la base tomado, el administrador crea un ticket válido y acaba en `/tickets/<id>`; la base de datos tiene ese ticket con `manual_entry`, `created_by` del administrador, clasificado por el clasificador falso y en «Nuevo» del responsable (CA-4), y los envíos inválidos de CA-3 no crean ningún ticket (recuento antes y después) y dejan la URL.

### P4 · Enlace «Nuevo ticket» en la pantalla de administración

- **Depende de:** P2
- **Ficheros:** `src/components/admin/admin-view.tsx`, `tests/unit/components/admin/admin-view.test.ts`, `tests/e2e-db/manual-ticket.spec.ts`
- **Pruebas:** AT-12
- **Comando:** `npm run test:unit -- tests/unit/components/admin/admin-view.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.4
- **Hecho cuando:** con la vista de `/admin` de T6-04 ya en `main`, `AdminView` (o el componente que T6-04 deje como vista de `/admin`) muestra el enlace «Nuevo ticket» a `/admin/tickets/new` y la prueba E2E de P3 parte de `/admin` pulsando ese enlace (CA-9).

## 4. Fuera de alcance

- El detalle del ticket (`/tickets/<id>`, T6-06): este cambio solo lleva a esa ruta. Hasta que T6-06 exista, el E2E comprueba la URL y la base de datos, no el contenido del detalle.
- El resto de la pantalla de administración (importación, resumen y demás): este cambio solo añade el enlace «Nuevo ticket» (CA-9, DA-5).
- Cambios en la acción `createManualTicket`, en las funciones de Postgres o en el clasificador (C-05, C-06, C-09 congelados).
- Comprobar en E2E que el clasificador no recibe llamadas ante un alta inválida (AT-26): el servidor E2E ejecuta el clasificador falso en otro proceso y no se puede contar desde la prueba. Lo cubre la prueba unitaria de la acción (T5-05) y aquí se comprueba que no se crea ningún ticket.

## 5. Documentos de especificación afectados

Ninguno.

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |

## 6. Decisiones abiertas

> **DA-1.** ¿Qué hace la pantalla cuando el ticket se crea pero queda sin clasificar (DA-2 de T3-10)? La ficha dice «lleva al detalle con su clasificación o como “Sin clasificar”», pero el detalle (T6-06) aún no existe y el administrador debe enterarse del fallo. **Propuesta:** con `classified`, redirigir al detalle; con `unclassified`, no redirigir y mostrar un aviso «Ticket creado, pendiente de clasificar» con enlace «Ver ticket» (CA-5), porque una redirección inmediata ocultaría el aviso. Alternativa: redirigir siempre y que el detalle muestre «Sin clasificar» (sin aviso previo; el administrador depende de T6-06 para enterarse).

> **DA-2.** ¿Cómo se redirige tras un alta correcta? **Propuesta:** `redirect` desde el cliente con `router.push` al recibir `ok: true` y `classified` (la acción devuelve estado, no redirige, porque T5-05 está congelada en C-09). Alternativa: cambiar la acción para que haga `redirect()`, lo que obliga a reabrir C-09.

> **DA-3.** ¿Se mantiene lo escrito en los campos tras un error de validación (CA-2)? **Propuesta:** sí, con `defaultValue` tomado del último `FormData` enviado, para que el administrador no reescriba un cuerpo largo. Alternativa: formulario vacío tras cada error (más simple, peor uso).

> **DA-4.** ¿Quién fija `maxDuration` en la ruta (CA-7)? **Propuesta:** la página `/admin/tickets/new` exporta un literal `300`, y una prueba unitaria comprueba que coincide con `INGEST_MAX_DURATION_SECONDS`, porque Next no admite una constante importada. Alternativa: ninguna `maxDuration`, con el riesgo de cortar una clasificación lenta con el valor por defecto de la plataforma.

> **DA-5.** ¿Quién añade el enlace «Nuevo ticket» a la pantalla de administración? L2 ha comprobado que ni T6-04 ni T6-11 lo incluyen, así que lo asume este cambio (CA-9, P4), a propuesta de la coordinación. **Propuesta:** añadirlo aquí con su prueba unitaria y el E2E, y ordenar este cambio después de T6-04 (que crea la vista de `/admin`). Al redactar esto no he encontrado `AdminView` en `main` ni en las ramas locales que puedo leer, por lo que el nombre y el fichero de P4 (`src/components/admin-view.tsx`) son una suposición: se ajustan al componente real de T6-04 antes de implementar. Alternativa: un cambio propio de una línea cuando T6-04 esté fusionado.
