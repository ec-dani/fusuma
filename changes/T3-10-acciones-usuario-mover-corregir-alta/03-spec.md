# Especificación · T3-10 · Server Actions de usuario: mover, marcar visto, corregir categoría y alta manual

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Tres tareas del backlog en un cambio agrupado, con la misma justificación que el cambio T3-02 (DA-5 de ese cambio: petición del carril L4 aceptada por dani y analogía con DP-08; el id es el de la primera): **T3-10**, acciones `moveTicket` y `markTicketSeen`; **T3-11**, acción `correctTicketCategory`; y **T5-05**, acción `createManualTicket`. Cada acción comprueba primero sesión y rol, valida la entrada, llama a su función de Postgres con el cliente de usuario y traduce el error al catálogo. Ver [01-discovery.md](01-discovery.md).

## 2. Requisitos

Este cambio no define requisitos nuevos; implementa y verifica los existentes.

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RF-18, RF-35, RF-36 | Mover un ticket; el administrador mueve cualquiera; marca «Reasignado» | Existente | FUNCTIONAL_REQUIREMENTS |
| RF-24, RF-33, RF-34 | Corregir la categoría, con la opción de un ticket Resuelto | Existente | FUNCTIONAL_REQUIREMENTS |
| RF-31 | La corrección retira la baja confianza (lo hace la función de base de datos; la acción solo la llama) | Existente | FUNCTIONAL_REQUIREMENTS |
| RF-05, RF-12, RF-23 | Alta manual: origen, sin categoría a mano, límites de campo | Existente | FUNCTIONAL_REQUIREMENTS |
| SEC-06, SEC-07, SEC-13, SEC-14, SEC-15 | Sesión y rol antes de nada; clave secreta solo tras comprobar administrador; logs sin contenido; errores genéricos; validación en acción y base de datos | Existente | SECURITY_SPEC |

## 3. Criterios de aceptación

Las funciones de Postgres ya están probadas (AT-12, AT-15 a AT-18, AT-20, AT-29, AT-32, cambio T3-02): aquí se prueban las acciones con el cliente, la sesión y el clasificador sustituidos por dobles, a nivel U. Ninguna prueba usa la base de datos real, el modelo real ni secretos reales.

### T3-10 · `moveTicket` y `markTicketSeen`

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dada una petición sin sesión, cuando se llama a `moveTicket` o a `markTicketSeen`, entonces devuelve `forbidden` sin validar la entrada, sin crear el cliente de usuario y sin llamar a la base de datos. | AT-33 (acción), TP-10 | U |
| CA-2 | Dada una sesión válida, cuando el id no es un UUID, el estado no es uno de los cuatro, falta un campo o sobra uno, entonces devuelve `invalid_input` sin llamar a la base de datos. | TP-10 | U |
| CA-3 | Dada una sesión y una entrada válidas, cuando se llama a `moveTicket`, entonces llama a `move_ticket` con `p_ticket_id` y `p_status` y con el cliente de usuario (nunca el de sistema), devuelve `{ ok: true, data }` con el booleano de la función y revalida la ruta. `markTicketSeen` hace lo mismo con `mark_ticket_seen` y `p_ticket_id`. | AT-33 (acción) | U |
| CA-4 | Dado un error de la función (`ticket_not_found`, `ticket_not_classified`, `forbidden`, `invalid_input`), cuando la acción lo recibe, entonces devuelve `{ ok: false, error, message }` con `error` igual al código y el texto del catálogo de T3-01; un error con un código fuera del catálogo devuelve `error: "internal_error"` con el mensaje genérico; en ningún caso aparece el mensaje crudo de la base de datos, y el detalle va al log del servidor con `console.error` en el formato `[actions] <acción> falló: <código>` (sin ids de ticket ni contenido; DD-7). No se revalida en un error. | AT-33 (acción), TP-10 | U |

### T3-11 · `correctTicketCategory`

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-5 | Dada una petición sin sesión o con un responsable (`owner`), cuando se llama, entonces devuelve `forbidden` sin validar la entrada y sin llamar a la base de datos. | TP-10 | U |
| CA-6 | Dado un administrador, cuando la categoría no es una de las cinco, la opción no es `keep_resolved`, `reopen_in_progress` o `reopen_new`, o la entrada tiene campos de más o de menos, entonces devuelve `invalid_input` sin llamar a la base de datos. | TP-10 | U |
| CA-7 | Dado un administrador y una entrada válida, cuando se llama, entonces llama a `correct_ticket_category` con `p_ticket_id`, `p_category` y `p_resolved_action` (`null` si no se envía), con el cliente de usuario y nunca el de sistema, devuelve el booleano de la función y revalida la ruta. | TP-10 | U |
| CA-8 | Dado un error de la función (entre ellos `resolved_action_required`, `resolved_action_not_allowed`, `ticket_not_classified`, `forbidden`), cuando la acción lo recibe, entonces devuelve el mensaje del catálogo, sin detalle interno, igual que CA-4. | TP-10 | U |

### T5-05 · `createManualTicket`

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-9 | Dada una petición sin sesión o con un responsable, cuando se llama, entonces devuelve `forbidden` sin validar, sin crear el cliente de usuario ni el de sistema y sin llamar a la base de datos ni al clasificador. | TP-10 | U |
| CA-10 | Dado un administrador y un formulario con los campos `fromName`, `fromEmail`, `subject` y `body`, cuando el nombre tiene 0 o más de 120 caracteres, el email no tiene formato `x@y.z` o supera 254, el asunto tiene 0 o más de 200 o el cuerpo 0 o más de 10.000 (tras recortar los extremos), entonces devuelve `invalid_input` con `fieldErrors` cuyas claves son esos cuatro nombres, sin crear ticket y sin llamar al clasificador. Si el `.email()` de Zod acepta algo que el `CHECK` de la tabla rechaza, la base de datos devuelve `invalid_input` sin `fieldErrors` (CA-14). | AT-26 (U), TP-10 | U |
| CA-11 | Dado un formulario válido con un campo `category` o cualquier otro no esperado (como los `$ACTION_*` que añade Next), cuando se llama, entonces el esquema del alta toma solo los cuatro campos y los demás se ignoran: no llegan a la función ni al clasificador y no provocan error (RF-12). Los esquemas de `moveTicket`, `markTicketSeen` y `correctTicketCategory` sí rechazan campos de más (CA-2, CA-6). | AT-26 (U) | U |
| CA-12 | Dado un administrador y datos válidos, cuando se llama, entonces llama a `create_manual_ticket` con `p_from_name`, `p_from_email`, `p_subject` y `p_body` con el cliente de usuario; después, y solo con el id devuelto, crea el cliente de sistema y llama al servicio de clasificación (T5-01) con ese ticket, con el clasificador de `createClassifier(getConfig().classifier)` y la concurrencia de esa configuración (DD-8); devuelve `{ ok: true, data: { ticketId, classification: "classified" } }` y revalida la ruta. | AT-12 (acción) | U |
| CA-13 | Dado que la clasificación falla (el informe del servicio no tiene `classified === 1`, es decir, fallo, no guardado, otro proceso lo clasificó antes, lote detenido, o se lanza una excepción), cuando termina la acción, entonces el ticket creado se conserva, se devuelve `{ ok: true, data: { ticketId, classification: "unclassified" } }` y se revalida la ruta. | AT-12 (acción) | U |
| CA-14 | Dado un error de `create_manual_ticket` (`forbidden`, `invalid_input`), cuando la acción lo recibe, entonces devuelve el mensaje del catálogo, no crea el cliente de sistema ni llama al clasificador. | TP-10 | U |
| CA-15 | Dado un error de la función y un fallo de clasificación forzados con valores centinela en los cuatro campos, cuando se inspeccionan todas las llamadas a `console.error`, `console.warn` y `console.log`, entonces ninguna contiene el nombre, el email, el asunto ni el cuerpo (SEC-13). | TP-10 | U |

### Transversal

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-16 | Dados los tres ficheros de acciones, cuando una prueba lee su código fuente, entonces solo `create-manual-ticket.ts` importa `@/server/supabase/system-client`, y cada fichero empieza con `"use server"` y solo exporta funciones asíncronas. | TP-10 | U |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Un fichero `"use server"` por tarea en `src/server/actions/`: `move-ticket.ts` (`moveTicket`, `markTicketSeen`), `correct-category.ts` (`correctTicketCategory`) y `create-manual-ticket.ts` (`createManualTicket`). | IMPLEMENTATION_PLAN §6.4: un fichero por tarea; evita choques con T5-04. | Un único `tickets.ts`: choca con T5-04 y T3-12. |
| DD-2 | Orden fijo en cada acción: guarda (`requireUser` o `requireAdmin`) → Zod (`safeParse`, nunca `parse`) → cliente de usuario → RPC → traducción → `revalidatePath` solo si hay éxito. | SEC-06, SEC-07, ARCHITECTURE §6. | Validar antes de la sesión: filtra qué entradas son válidas a quien no tiene sesión. |
| DD-3 | El tipo de resultado y la traducción del error de la base de datos viven en `src/domain/action-result.ts` (puro, sin Next), con los textos de `src/domain/errors.ts` (C-04). | Reutilizable por T5-04, T3-12 y las pantallas; se prueba sin Next. | Duplicar el tipo en cada fichero de acciones. |
| DD-4 | En `createManualTicket` el cliente de sistema se crea solo después de que `create_manual_ticket` haya devuelto el id, y se usa solo para clasificar ese ticket. | SEC-07, mínimo privilegio. | Crearlo al empezar: expone la clave secreta antes de saber si hace falta. |
| DD-5 | Si la clasificación del alta lanza o falla, la acción no deshace el ticket: lo informa y queda reintentable desde T5-04. | Criterio de T5-05 («queda Sin clasificar y la acción lo informa»), DP de reintento. | Borrar el ticket: pierde el dato del usuario. |
| DD-6 | Las pruebas sustituyen `requireUser`, `requireAdmin`, `createUserClient`, `createSystemClient`, `next/cache`, `@/server/classifier` y `@/server/config` con dobles (`vi.doMock`), como `tests/unit/actions/auth.test.ts`. | Sin base de datos ni modelo en pruebas U. | Pruebas DB de las acciones: no hay servidor de Next en ese nivel. |
| DD-7 | El detalle de un error va a `console.error(`[actions] ${action} falló: ${code}`)`: nombre de la acción y código, nada más; mismo formato que las acciones de ingesta de T5-02 (`[ingest] <ámbito> falló: <código>`). Las pruebas espían `console.error`. | No existe otro logger en `src/server` fuera del clasificador; el texto fijo garantiza SEC-13 y es coherente con ARCHITECTURE §5.1. | Un logger nuevo: sin necesidad en el MVP. |
| DD-8 | `createManualTicket` obtiene el clasificador con `getClassifier()` de `@/server/classifier` (equivale a `createClassifier(getConfig().classifier)` con caché) y la concurrencia de `getConfig().classifier.concurrency`, y decide `classified` solo si `report.classified === 1`; cualquier otro resultado es `unclassified`. | Una acción de Next no admite inyección de dependencias; el módulo ya elige el falso o el real según la configuración. | Inyectar el clasificador por parámetro: imposible con la firma de `useActionState`. |

## 5. Contratos

- **Usa (congelados):** C-04 (catálogo de errores y tipos de dominio), C-05 (firmas y errores de las funciones), C-06 y C-07 (clasificador), C-03 (`CLASSIFIER_CONCURRENCY` y modo del clasificador).
- **Nombres de campo del alta (parte de C-09):** `fromName`, `fromEmail`, `subject` y `body`; las claves de `fieldErrors` son las mismas.
- **Define y congela al fusionar:** parte de **C-09** (firmas de las Server Actions de T3-10, T3-11 y T5-05) y el tipo `ActionResult` de `src/domain/action-result.ts`, que usarán T5-04, T3-12 y las pantallas. Queda descrito en ARCHITECTURE §5.5 (§7 de este documento); la columna «Definido en» de C-09 en IMPLEMENTATION_PLAN §5 dice «ARCHITECTURE §1» y se alinea en la consolidación.

## 6. Fuera de alcance

T3-12 y T3-04 (asignar y confirmar; fuera del MVP, DM-02); T5-04 (importar y reintentar; L1); pantallas y componentes (T6-05, T6-06, T6-08, T6-12); cambios en las funciones de Postgres; el clasificador real; el reintento desde la interfaz.

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/ARCHITECTURE.md` | Borrador (línea Estado) | pendiente | Nueva §5.5 con el contrato C-09: nombres, entradas, forma de `ActionResult`, orden de comprobaciones y qué hace el alta si falla la clasificación; el diagrama de §5.3 usa `moveTicket` en lugar de `moverTicket` |

## 8. Decisiones abiertas

> **DA-1.** ¿Cómo se llaman las acciones, qué reciben y qué devuelven? ARCHITECTURE §5.3 usa `moverTicket` y no hay tipo de resultado común; CLAUDE.md pide identificadores en inglés. Es parte de C-09. **Propuesta:** `moveTicket({ ticketId, status })`, `markTicketSeen({ ticketId })`, `correctTicketCategory({ ticketId, category, resolvedAction? })` con objetos planos (los llaman manejadores del cliente), y `createManualTicket(previous, formData)` con `FormData` (campos `fromName`, `fromEmail`, `subject`, `body`; las mismas claves en `fieldErrors`) y la firma de `useActionState`, igual que `signIn`. Todas devuelven `ActionResult<T> = { ok: true; data: T } | ActionFailure`, con `ActionFailure = { ok: false; error: DomainErrorCode | "internal_error"; message: string; fieldErrors?: Record<string, string[]> }`: la misma forma de fallo que `importEmails` y `retryClassification` de T5-02 (ARCHITECTURE §5.1), con `fieldErrors` solo en el alta. En el éxito, T5-02 devuelve `report` y estas acciones `data`; el fallo es idéntico, así que las pantallas lo tratan igual y T5-02 puede alinear su tipo con `ActionFailure` en una consolidación sin repetir su `verify`. `internal_error` cubre un código fuera del catálogo y las excepciones. Alternativa: `FormData` en las cuatro, peor para el arrastre del tablero.

> **DA-2.** ¿Qué devuelve el alta si el ticket se crea pero la clasificación falla? El criterio de T5-05 dice que la acción lo informa. **Propuesta:** `{ ok: true, data: { ticketId, classification: "unclassified" } }` (éxito parcial, sin error) para que la pantalla muestre «creado, pendiente de clasificar»; `"classified"` en el camino feliz. Alternativa: `ok: false` con un código nuevo, que obligaría a ampliar el catálogo de C-04.

> **DA-3.** ¿Qué rutas revalidan las acciones, si las pantallas aún no existen y sus rutas no están fijadas (solo `/board` y `/admin` en `destinationForRole`)? **Propuesta:** `revalidatePath("/", "layout")` tras cada éxito, que cubre tablero, detalle y administración sin acoplarse a rutas que T6-xx todavía no ha definido. Alternativa: lista explícita de rutas, que habría que cambiar en cada pantalla.

> **DA-4.** ¿Quién recorta los campos del alta? La función de Postgres recorta solo espacios ASCII (DA-4 de T3-02) y Zod `trim()` también espacios Unicode. **Propuesta:** la acción recorta con Zod y pasa a la función y al clasificador esos mismos valores ya recortados, así que el texto guardado y el que recibe el modelo son idénticos; lo único que cambia es que se recorta algo más que en la función. Alternativa: releer el ticket guardado con el cliente de usuario, una lectura más por alta.
