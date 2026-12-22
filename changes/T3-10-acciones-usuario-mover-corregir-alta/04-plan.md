# Plan · T3-10 · Server Actions de usuario: mover, marcar visto, corregir categoría y alta manual

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza el plan con `state.md`.

## 1. Estrategia

Todo es nivel U (Vitest): las acciones se prueban con dobles de `requireUser`, `requireAdmin`, `createUserClient`, `createSystemClient`, `next/cache` y el clasificador (DD-6), como `tests/unit/actions/auth.test.ts`. Ninguna prueba usa base de datos, modelo ni secretos reales; las funciones de Postgres ya están cubiertas por el cambio T3-02.

Orden: primero el tipo `ActionResult` y la traducción de errores (puro, base de las demás), después cada acción de menor a mayor. Dentro de cada acción se escribe antes el camino con llamada y errores con código mínimo y después la guarda de sesión y la validación, de modo que cada RED posterior falla por una razón real (sin guarda, el doble de sesión «sin sesión» sí llama a la base de datos). `markTicketSeen` arranca en RED completo porque la función no existe; `createManualTicket` sigue el mismo patrón incremental que las otras (creación, después rol y validación, después clasificación). La acción obtiene el clasificador de `createClassifier(getConfig().classifier)` (DD-8) y las pruebas doblan la fábrica y la configuración.

## 2. Tareas

### P1 · `ActionResult` y traducción de errores

- **Depende de:** —
- **Ficheros:** `src/domain/action-result.ts`, `tests/unit/domain/action-result.test.ts`
- **Pruebas:** AT-33, TP-10
- **Comando:** `npm run test:unit -- tests/unit/domain/action-result.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.2
- **Hecho cuando:** RED: «AT-33 un error con código del catálogo da ese código y su mensaje», «AT-33 un código desconocido o un mensaje crudo da error internal_error y el mensaje genérico sin copiar el texto original», «TP-10 el éxito y el fallo con errores por campo tienen la forma de ActionResult»; GREEN con `ActionResult`, `succeed`, `fail` y `fromRpcError`, y todo en verde.

### P2 · `moveTicket`: llamada, errores y revalidación

- **Depende de:** P1
- **Ficheros:** `src/server/actions/move-ticket.ts`, `tests/unit/actions/move-ticket.test.ts`
- **Pruebas:** AT-33, TP-10
- **Comando:** `npm run test:unit -- tests/unit/actions/move-ticket.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.2
- **Hecho cuando:** RED: «AT-33 moveTicket llama a move_ticket con el cliente de usuario y revalida», «AT-33 moveTicket traduce un error de la base de datos al catálogo, sin el mensaje crudo y sin revalidar», «AT-33 un código fuera del catálogo da internal_error con el mensaje genérico y el detalle va a console.error con el formato [actions] moveTicket falló sin el id del ticket»; GREEN con código mínimo (sin guarda ni Zod) y todo en verde (CA-3, CA-4).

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
- **Hecho cuando:** RED: «TP-10 markTicketSeen sin sesión devuelve forbidden sin validar, sin crear el cliente y sin llamar a la base de datos», «TP-10 markTicketSeen con un id inválido devuelve invalid_input», «AT-33 markTicketSeen llama a mark_ticket_seen con el cliente de usuario, devuelve el booleano y revalida», «AT-33 markTicketSeen traduce el error de la base de datos»; GREEN y todo en verde (CA-1 a CA-4 para esta acción).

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

### P7 · `createManualTicket`: creación y error de la función

- **Depende de:** P1
- **Ficheros:** `src/server/actions/create-manual-ticket.ts`, `tests/unit/actions/create-manual-ticket.test.ts`
- **Pruebas:** AT-12 (acción), TP-10
- **Comando:** `npm run test:unit -- tests/unit/actions/create-manual-ticket.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.2
- **Hecho cuando:** RED: «AT-12 createManualTicket llama a create_manual_ticket con el cliente de usuario y devuelve el id y unclassified», «TP-10 createManualTicket traduce un error de la función sin crear el cliente de sistema»; GREEN con código mínimo (sin guarda ni Zod, sin clasificar) y todo en verde (parte de CA-12 y CA-14). Si «sin crear el cliente de sistema» pasa de entrada porque el código mínimo aún no lo crea, se anota con `note` como regresión.

### P8 · `createManualTicket`: rol y validación

- **Depende de:** P7
- **Ficheros:** `src/server/actions/create-manual-ticket.ts`, `tests/unit/actions/create-manual-ticket.test.ts`
- **Pruebas:** AT-26 (U), TP-10
- **Comando:** `npm run test:unit -- tests/unit/actions/create-manual-ticket.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.2
- **Hecho cuando:** RED: «TP-10 createManualTicket sin sesión o con un responsable devuelve forbidden sin validar, sin crear ningún cliente ni llamar al clasificador», «AT-26 createManualTicket con nombre, email, asunto o cuerpo fuera de límites devuelve invalid_input con fieldErrors fromName, fromEmail, subject y body, sin ticket y sin clasificador», «AT-26 un campo category y los $ACTION_ del formulario se ignoran y no llegan a la función»; GREEN con `requireAdmin` y el esquema Zod de los cuatro campos y todo en verde (CA-9, CA-10, CA-11).

### P9 · `createManualTicket`: clasificación, fallo y log sin contenido

- **Depende de:** P8
- **Ficheros:** `src/server/actions/create-manual-ticket.ts`, `tests/unit/actions/create-manual-ticket.test.ts`
- **Pruebas:** AT-12 (acción), TP-10
- **Comando:** `npm run test:unit -- tests/unit/actions/create-manual-ticket.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.2
- **Hecho cuando:** RED: «AT-12 createManualTicket crea el cliente de sistema solo tras crear el ticket, clasifica con createClassifier(getConfig().classifier) y devuelve classified si el informe tiene classified igual a 1», «AT-12 si el informe no tiene classified igual a 1 o el servicio lanza, devuelve ok con unclassified y conserva el ticket», «TP-10 con valores centinela en los cuatro campos y fallos forzados, ninguna llamada a console.error, warn o log los contiene»; GREEN con la llamada al servicio de T5-01 después de la creación (módulos doblados: `@/server/classifier/factory`, `@/server/config`, `@/server/supabase/system-client`) y todo en verde (CA-12, CA-13, CA-15). Si la prueba del log pasa de entrada, se anota con `note` como regresión.

### P10 · Contrato de los ficheros de acciones

- **Depende de:** P9
- **Ficheros:** `tests/unit/actions/actions-contract.test.ts`
- **Pruebas:** TP-10
- **Comando:** `npm run test:unit -- tests/unit/actions/actions-contract.test.ts`
- **TDD:** no aplica: regresión de CA-16 que lee el código fuente de las acciones y no añade comportamiento; P2 a P9 ya cumplen el contrato, así que no existe un RED natural (el harness rechazó el RED porque la prueba pasa). El comando demuestra la condición de «Hecho cuando».
- **DoD:** §2, §3.2
- **Hecho cuando:** pasan «TP-10 solo create-manual-ticket.ts importa el cliente de sistema» y «TP-10 los tres ficheros de acciones empiezan con use server y solo exportan funciones asíncronas» (CA-16).

### P11 · Endurecimiento por la revisión: id devuelto por la función y contrato de exportaciones

- **Depende de:** P10
- **Ficheros:** `src/server/actions/create-manual-ticket.ts`, `tests/unit/actions/create-manual-ticket.test.ts`, `tests/unit/actions/actions-contract.test.ts`
- **Pruebas:** AT-12 (acción), TP-10
- **Comando:** `npm run test:unit -- tests/unit/actions/create-manual-ticket.test.ts tests/unit/actions/actions-contract.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.2
- **Hecho cuando:** RED: «AT-12 createManualTicket con una función que no devuelve un id de ticket da internal_error, no crea el cliente de sistema y no clasifica» (hallazgo de la revisión de código: el valor de la RPC se usaba sin comprobar); GREEN con la guarda del tipo del id. Además, el contrato de TP-10 rechaza cualquier exportación que no sea `export async function` o `export type` (hallazgo S3 de seguridad: `export { x }`, `export default` y `export * from` no se detectaban), con una fuente sintética que demuestra que la regla los detecta; esa parte puede pasar de entrada si el código actual ya lo cumple y se anota con `note`.

## 3. Orden y paralelismo

P1 → P2 → P3 → P4, P1 → P5 → P6 y P1 → P7 → P8 → P9 → P10, en serie dentro de un cambio (una tarea en curso). Orden de ejecución: P1 a P11. Los tres ficheros de acciones no se tocan entre sí, pero el harness permite una sola tarea en curso por cambio.

## 4. Riesgos del plan

- **Mocks que no reflejan el entorno real:** el doble de `next/cache` o de `createUserClient` puede ocultar un fallo de integración. Mitigación: las funciones reales están cubiertas por DB (T3-02), y el E2E de las pantallas (T6-xx) ejercitará las acciones de extremo a extremo; el gate `build` comprueba que los ficheros `"use server"` compilan.
- **Contrato C-09 que cambie al integrar T5-04 (L1):** si L1 define otro tipo de resultado, habrá que alinear. Mitigación: `ActionResult` en `src/domain/` y aviso al coordinador al fusionar.
- **Clasificador real en pruebas:** se usa solo el falso o un doble; si aparece una llamada al modelo, se detiene la tarea.
- **Hallazgo de revisión:** se añade una tarea al plan sin reabrir, según las reglas.

## 5. Definition of Done aplicable

DEFINITION_OF_DONE §2 (común) y §3.2 (Server Actions). Sin excepciones de §4. Revisión de seguridad obligatoria (`security_review: required`).

## 6. Revisión previa

Ajuste posterior (22/12/2026, antes de la aprobación): la forma del fallo pasa a `{ ok: false, error, message, fieldErrors? }` con `internal_error`, igual que las acciones de ingesta de T5-02 (el coordinador lo propone para no obligar a L1 a repetir `verify`); el log usa el formato `[actions] <acción> falló: <código>`. No cambia el alcance ni las tareas. T3-10 no depende del código de T5-02: define su propio tipo con la misma forma de fallo.

Veredicto de `spec-reviewer`: cambios necesarios, sin bloqueantes. Importantes resueltos: I-1 (CA-16 sin prueba real: ahora TP-10 en P10 que lee el código fuente), I-2 (clasificador sin inyección: DD-8, módulos doblados en P9), I-3 (mecanismo del log: DD-7 con `console.error` y payload fijo, prueba con valores centinela), I-4 (nombres de campo `fromName`, `fromEmail`, `subject`, `body` y esquema del alta no estricto: CA-10, CA-11, §5) e I-5 (P7 partida en P7, P8 y P9). Nits resueltos: RF-31 en §2, título de P4, motivo de DA-4, `.email()` de Zod frente al `CHECK`, y la referencia de C-09 anotada para la consolidación. Pregunta para Dani, sin cambiar la propuesta: DA-2 (`createManualTicket` devuelve éxito con `classification: "unclassified"` si falla la clasificación; condiciona a T6-12 y T5-04).
