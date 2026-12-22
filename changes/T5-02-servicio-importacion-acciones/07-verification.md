# Verificación y revisión · T5-02 · Servicio de importación

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T5-02`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 10.9 |
| lint | `npm run lint` | ok | 13 |
| format | `npm run format:check` | ok | 6.6 |
| unit | `npm run test:unit` | ok | 46.3 |
| db | `npm run test:db` | ok | 342.5 |
| e2e | `npm run test:e2e` | ok | 25.7 |
| build | `npm run build` | ok | 14.5 |
| audit | `npm audit --audit-level=high` | ok | 5.7 |
| harness-tests | `node --test (sin pruebas afectadas)` | no aplica | 0 |
| harness | `node scripts/harness/cli.ts check --change T5-02` | ok | 2.5 |

Commit verificado: `2e2b83bb1172` · Árbol limpio: sí · Fecha (UTC): 2026-12-22T14:27:01Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | AT-01 servicio de importación: un fichero inválido no llega a la base ni al clasificador (U) | ok | gate `unit` o `db` del verify en 2e2b83b |
| CA-2 | AT-01 servicio de importación: llama a import_email_tickets con las seis claves y el id como external_id (U) | ok | gate `unit` o `db` del verify en 2e2b83b |
| CA-3 | AT-05 servicio de importación: el informe suma lo importado, lo clasificado y la duración; y «solo envía al clasificador lo que devuelve la lectura de pendientes y con la concurrencia recibida» (U) | ok | gate `unit` o `db` del verify en 2e2b83b |
| CA-4 | AT-05 servicio de importación: un error de la base devuelve database_error y no clasifica (U) | ok | gate `unit` o `db` del verify en 2e2b83b |
| CA-5 | AT-05 servicio de importación: config_error deja los restantes pendientes y lo dice el informe (U) | ok | gate `unit` o `db` del verify en 2e2b83b |
| CA-6 | AT-01 servicio con la base: el pool queda importado y clasificado con sus campos, eventos y responsable (DB) | ok | gate `unit` o `db` del verify en 2e2b83b |
| CA-7 | AT-02 servicio con la base: importar otra vez no crea, no reclasifica y no llama al clasificador (DB) | ok | gate `unit` o `db` del verify en 2e2b83b |
| CA-8 | AT-03 servicio con la base: dos importaciones simultáneas dejan 50 tickets y 50 eventos (DB) | ok | gate `unit` o `db` del verify en 2e2b83b |
| CA-9 | AT-05 servicio con la base: 3 fallos dejan 47 clasificados y 3 sin clasificar con el informe (DB) | ok | gate `unit` o `db` del verify en 2e2b83b |
| CA-10 | AT-05 servicio con la base: un ticket que quedó pendiente por un corte se clasifica al volver a importar (DB) | ok | gate `unit` o `db` del verify en 2e2b83b |
| CA-11 | AT-04 acciones: sin sesión o con un responsable no se crea el cliente de sistema ni el clasificador (U) | ok | gate `unit` o `db` del verify en 2e2b83b |
| CA-12 | AT-04 acciones: el administrador importa y recibe el informe tras la guarda; y «reintentar con un administrador crea el cliente y el clasificador solo tras la guarda» (U) | ok | gate `unit` o `db` del verify en 2e2b83b |
| CA-13 | TP-10 acciones: un id de ticket que no es uuid se rechaza antes de crear nada (U) | ok | gate `unit` o `db` del verify en 2e2b83b |
| CA-14 | AT-10 reintentar con la base: un ticket fallido queda clasificado, nuevo y asignado, y un fallo lo deja fallido con el nuevo código (DB); y AT-10 reintentar: un ticket pendiente o fallido se envía al clasificador (U) | ok | gate `unit` o `db` del verify en 2e2b83b |
| CA-15 | AT-10 reintentar: un ticket clasificado o inexistente no llama al clasificador (U) | ok | gate `unit` o `db` del verify en 2e2b83b |
| CA-16 | TP-10 acciones: un error interno devuelve el mensaje genérico sin detalles; y «un error de la base al reintentar o una excepción inesperada devuelven el mensaje genérico sin asunto, cuerpo ni ids» (U) | ok | gate `unit` o `db` del verify en 2e2b83b |
| CA-17 | TP-10 la duración máxima de las acciones de administración es de 300 segundos; TP-10 las acciones reales solo exportan importEmails y retryClassification y llaman a requireAdmin primero (U) | ok | gate `unit` o `db` del verify en 2e2b83b |

## 3. Definition of Done

Lista común (DEFINITION_OF_DONE §2) y §3.2 y §3.3.

- §2.1 Alcance: cumple. Los 17 criterios de arriba, sin trabajo de otra tarea (T5-03, T5-05 y T6-11 quedan fuera). El contrato C-10 (informe de importación) se documenta en ARCHITECTURE §5.1, que figura en la §7 de la especificación.
- §2.2 Calidad: cumple. `typecheck`, `lint` y `format` en verde en el verify; sin `any`, sin dependencias nuevas, sin código muerto ni `console.log` (el único `console.error` de `ingest-core.ts` registra ámbito y código, nunca contenido).
- §2.3 Pruebas: cumple. Las pruebas de la tabla de §2 existen con su id al inicio del título, incluyen el camino de error (CA-1, CA-4, CA-5, CA-9, CA-11, CA-13, CA-15, CA-16) y no se ha desactivado ni relajado ninguna existente. Ninguna llama al modelo real: usan el clasificador falso.
- §2.4 Seguridad: cumple. Sin secretos; la entrada del pool se revalida con `parseEmailPool` y la base la restringe de nuevo; el uuid se valida con Zod tras la guarda; mensajes genéricos al usuario y logs sin contenido (CA-16, revisión de seguridad §5).
- §2.5 Integración: pendiente de la PR (plantilla, CI y fusión por Dani). Revisión por un segundo agente hecha (§4 y §5). El README no cambia: no hay arranque, scripts ni variables nuevos.
- §3.2 Server Actions: cumple en lo aplicable. Primero `requireAdmin`, después Zod y después el cliente de sistema (CA-11, CA-12, CA-13, CA-17); las operaciones de sistema usan la clave secreta solo tras la guarda. «Revalidan las rutas afectadas»: no aplica todavía, no existe la pantalla de administración (T6-11), que revalidará al llamar a estas acciones.
- §3.3 Servicios: cumple. `src/server/tickets/*` no importa `next/*` ni `server-only`; dependencias inyectadas (base, clasificador, reloj, concurrencia); al clasificador solo llegan asunto y cuerpo (`classifyTickets` de T5-01).

## 4. Revisión de código

Veredicto: aprobado

Revisión del subagente `code-reviewer` sobre la rama (sin base de datos). Sin bloqueantes.

- I1 (importante): CA-16 solo se probaba por `importEmails`. Resuelto con la tarea P8 (prueba con error de la base al reintentar y excepciones inesperadas, sin asunto, cuerpo ni ids en el resultado ni en `console.error`; RED con expectativa invertida porque el núcleo ya lo cumplía) y registrado en el log TDD.
- I2 (importante): `src/server/tickets/classify-tickets.ts` (T5-01) no estaba en los «Ficheros» del plan. Ver §6.
- I3 (importante): el resultado de las acciones lleva `internal_error` y `message`, no previstos en DD-6. Resuelto: ARCHITECTURE §5.1 documenta la forma exacta `{ ok: false, error, message }` y `internal_error` como código interno.
- M1 (menor): la prueba de cableado real solo ejercita el camino denegado; el camino favorable está cubierto con dobles en `ingest-core.test.ts`. Se deja así.
- M2 (menor): la aserción del informe de la acción usa `toMatchObject`; la forma completa de C-10 la comprueba la prueba del servicio (CA-3). Se deja así.
- M3 (menor): `listPendingEmailTickets` no pagina; con el pool de 50 correos no afecta. Se acepta.
- M4 (menor): `plan_sha256` y `docs_sha256` vacíos en `05-approval.md`: formato del CLI, ajeno a este cambio.

## 5. Revisión de seguridad

Veredicto: aprobado

Revisión del subagente `security-reviewer`. Sin bloqueantes ni importantes.

- S1 (menor, SEC-17): dos importaciones simultáneas clasifican los mismos pendientes y duplican el gasto de modelo; el resultado es correcto (funciones idempotentes, AT-03). Acción solo de administrador y concurrencia acotada: se deja como está; queda anotado como posible trabajo nuevo si se quiere un bloqueo.
- S2 (menor, SEC-07): los puertos usan el cliente de sistema para leer `tickets`; está dentro de DD-1, la guarda va antes y solo se leen `id`, `subject`, `body` y el estado.
- Fuera de este cambio: comprobar en Vercel que la clave secreta no lleva prefijo `NEXT_PUBLIC_` (verificación manual para T6-11, donde se fija `maxDuration`).

## 6. Ficheros fuera del alcance del plan

- `src/server/tickets/classify-tickets.ts`: la unión de nombres de `SystemRpc.rpc` admite `import_email_tickets` para que `importEmails` reutilice el puerto de T5-01. Es un cambio solo de tipos (sin comportamiento), cubierto por `typecheck` y por las pruebas de T5-01 sin cambios.
