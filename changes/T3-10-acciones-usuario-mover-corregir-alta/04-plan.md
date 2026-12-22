# Plan · T3-10 · Server Actions de usuario: mover, marcar visto, corregir categoría y alta manual

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza el plan con `state.md`.

## 1. Estrategia

Todo es nivel U (Vitest): las acciones se prueban con dobles de `requireUser`, `requireAdmin`, `createUserClient`, `createSystemClient`, `next/cache` y el clasificador (DD-6), como `tests/unit/actions/auth.test.ts`. Ninguna prueba usa base de datos, modelo ni secretos reales; las funciones de Postgres ya están cubiertas por el cambio T3-02.

Orden: primero el tipo `ActionResult` y la traducción de errores (puro, base de las demás), después cada acción de menor a mayor. Dentro de cada acción se escribe antes el camino con llamada y errores con código mínimo y después la guarda de sesión y la validación, de modo que cada RED posterior falla por una razón real (sin guarda, el doble de sesión «sin sesión» sí llama a la base de datos). Las acciones nuevas completas (`markTicketSeen`, `createManualTicket`) arrancan en RED porque la función no existe.

## 2. Tareas

### P1 · `ActionResult` y traducción de errores

- **Depende de:** —
- **Ficheros:** `src/domain/action-result.ts`, `tests/unit/domain/action-result.test.ts`
- **Pruebas:** AT-33, TP-10
- **Comando:** `npm run test:unit -- tests/unit/domain/action-result.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.2
- **Hecho cuando:** RED: «AT-33 un error con código del catálogo da ese código y su mensaje», «AT-33 un código desconocido o un mensaje crudo da el mensaje genérico sin copiar el texto original», «TP-10 el éxito y el fallo con errores por campo tienen la forma de ActionResult»; GREEN con `ActionResult`, `succeed`, `fail` y `fromRpcError`, y todo en verde.

### P2 · `moveTicket`: llamada, errores y revalidación

- **Depende de:** P1
- **Ficheros:** `src/server/actions/move-ticket.ts`, `tests/unit/actions/move-ticket.test.ts`
- **Pruebas:** AT-33, TP-10
- **Comando:** `npm run test:unit -- tests/unit/actions/move-ticket.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.2
- **Hecho cuando:** RED: «AT-33 moveTicket llama a move_ticket con el cliente de usuario y revalida», «AT-33 moveTicket traduce un error de la base de datos al catálogo, sin el mensaje crudo y sin revalidar», «AT-33 un código fuera del catálogo da el mensaje genérico y el detalle va al log sin el id del ticket»; GREEN con código mínimo (sin guarda ni Zod) y todo en verde (CA-3, CA-4).

### P3 · `moveTicket`: sesión y entrada

- **Depende de:** P2
- **Ficheros:** `src/server/actions/move-ticket.ts`, `tests/unit/actions/move-ticket.test.ts`
- **Pruebas:** AT-33, TP-10
- **Comando:** `npm run test:unit -- tests/unit/actions/move-ticket.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.2
- **Hecho cuando:** RED: «TP-10 moveTicket sin sesión devuelve forbidden sin validar, sin crear el cliente y sin llamar a la base de datos», «TP-10 moveTicket con un id que no es UUID, un estado desconocido, un campo de menos o de más devuelve invalid_input sin llamar a la base de datos»; GREEN con `requireUser` y Zod estricto delante de la llamada y todo en verde (CA-1, CA-2).

### P4 · `markTicketSeen`

- **Depende de:** P3
- **Ficheros:** `src/server/actions/move-ticket.ts`, `tests/unit/actions/mark-ticket-seen.test.ts`
- **Pruebas:** AT-33, TP-10
- **Comando:** `npm run test:unit -- tests/unit/actions/mark-ticket-seen.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.2
- **Hecho cuando:** RED: «TP-10 markTicketSeen sin sesión devuelve forbidden sin llamar a la base de datos», «TP-10 markTicketSeen con un id inválido devuelve invalid_input», «AT-33 markTicketSeen llama a mark_ticket_seen con el cliente de usuario, devuelve el booleano y revalida», «AT-33 markTicketSeen traduce el error de la base de datos»; GREEN y todo en verde (CA-1 a CA-4 para esta acción).

### P5 · `correctTicketCategory`: llamada y errores

- **Depende de:** P1
- **Ficheros:** `src/server/actions/correct-category.ts`, `tests/unit/actions/correct-category.test.ts`
- **Pruebas:** TP-10
- **Comando:** `npm run test:unit -- tests/unit/actions/correct-category.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.2
- **Hecho cuando:** RED: «TP-10 correctTicketCategory llama a correct_ticket_category con el cliente de usuario, p_resolved_action nulo si no se envía y revalida», «TP-10 correctTicketCategory pasa la opción de Resuelto», «TP-10 correctTicketCategory traduce resolved_action_required y resolved_action_not_allowed al catálogo»; GREEN con código mínimo (sin guarda ni Zod) y todo en verde (CA-7, CA-8).

### P6 · `correctTicketCategory`: rol y entrada

- **Depende de:** P5
- **Ficheros:** `src/server/actions/correct-category.ts`, `tests/unit/actions/correct-category.test.ts`
- **Pruebas:** TP-10
- **Comando:** `npm run test:unit -- tests/unit/actions/correct-category.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.2
- **Hecho cuando:** RED: «TP-10 correctTicketCategory sin sesión o con un responsable devuelve forbidden sin validar y sin llamar a la base de datos», «TP-10 correctTicketCategory con una categoría desconocida, una opción fuera de las tres o campos de más devuelve invalid_input sin llamar a la base de datos»; GREEN con `requireAdmin` y Zod estricto delante de la llamada y todo en verde (CA-5, CA-6).

### P7 · `createManualTicket`: rol, validación y creación

- **Depende de:** P1
- **Ficheros:** `src/server/actions/create-manual-ticket.ts`, `tests/unit/actions/create-manual-ticket.test.ts`
- **Pruebas:** AT-26 (U), AT-12 (acción), TP-10
- **Comando:** `npm run test:unit -- tests/unit/actions/create-manual-ticket.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.2
- **Hecho cuando:** RED: «TP-10 createManualTicket sin sesión o con un responsable devuelve forbidden sin crear ningún cliente ni llamar al clasificador», «AT-26 createManualTicket con nombre, email, asunto o cuerpo fuera de límites devuelve invalid_input con errores por campo, sin ticket y sin clasificador», «AT-26 un campo category del formulario no llega a la función», «AT-12 createManualTicket llama a create_manual_ticket con el cliente de usuario y devuelve el id», «TP-10 createManualTicket traduce un error de la función sin crear el cliente de sistema»; GREEN y todo en verde (CA-9, CA-10, CA-11, CA-14, y la mitad de CA-12 sin clasificar).

### P8 · `createManualTicket`: clasificación y fallo

- **Depende de:** P7
- **Ficheros:** `src/server/actions/create-manual-ticket.ts`, `tests/unit/actions/create-manual-ticket.test.ts`
- **Pruebas:** AT-12 (acción), TP-10
- **Comando:** `npm run test:unit -- tests/unit/actions/create-manual-ticket.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.2
- **Hecho cuando:** RED: «AT-12 createManualTicket clasifica el ticket creado con el cliente de sistema y el clasificador, y devuelve classified», «AT-12 si el servicio informa de un fallo, no guarda el resultado o lanza, devuelve ok con unclassified y conserva el ticket», «TP-10 createManualTicket no escribe nombre, email, asunto ni cuerpo en el log en ningún camino»; GREEN con la llamada al servicio de T5-01 después de la creación y todo en verde (CA-12, CA-13, CA-15). La prueba del log puede pasar en RED si el código no registra nada; se anota con `note` como regresión.

## 3. Orden y paralelismo

P1 → P2 → P3 → P4, P1 → P5 → P6 y P1 → P7 → P8, en serie dentro de un cambio (una tarea en curso). Orden de ejecución: P1, P2, P3, P4, P5, P6, P7, P8. Los tres ficheros de acciones no se tocan entre sí, pero el harness permite una sola tarea en curso por cambio.

## 4. Riesgos del plan

- **Mocks que no reflejan el entorno real:** el doble de `next/cache` o de `createUserClient` puede ocultar un fallo de integración. Mitigación: las funciones reales están cubiertas por DB (T3-02), y el E2E de las pantallas (T6-xx) ejercitará las acciones de extremo a extremo; el gate `build` comprueba que los ficheros `"use server"` compilan.
- **Contrato C-09 que cambie al integrar T5-04 (L1):** si L1 define otro tipo de resultado, habrá que alinear. Mitigación: `ActionResult` en `src/domain/` y aviso al coordinador al fusionar.
- **Clasificador real en pruebas:** se usa solo el falso o un doble; si aparece una llamada al modelo, se detiene la tarea.
- **Hallazgo de revisión:** se añade una tarea al plan sin reabrir, según las reglas.

## 5. Definition of Done aplicable

DEFINITION_OF_DONE §2 (común) y §3.2 (Server Actions). Sin excepciones de §4. Revisión de seguridad obligatoria (`security_review: required`).

## 6. Revisión previa

<!-- RELLENAR tras el spec-reviewer. -->
