# Plan · T5-02 · Servicio de importación

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza `state.md`. El progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Ocho tareas para las dos del backlog: el servicio de importación con su puerto de lectura y sus pruebas (P1 a P3, T5-02), el servicio de reintento (P4 y P5) y las Server Actions (P6 y P7, T5-04). Las unitarias (P1, P4, P6, P7) no dependen de nada sin fusionar; las DB (P2, P3, P5) necesitan `import_email_tickets` de T3-06 (PR 27) en `main`, y P6 y P7 necesitan `requireAdmin()` y el cliente de sistema de T2-11 (L3).

Todas con TDD. En P1, P2, P4, P6 y P7 el RED es el módulo o la constante que no existen. P3 y P5 prueban contra la base real un servicio que ya cumple lo pedido, así que su RED lleva la expectativa invertida a propósito (DA-7). Nivel U con dobles de los puertos y nivel DB con el cliente de sistema, la factoría de T2-08 y el clasificador falso (nunca el modelo real).

## 2. Tareas

### P1 · `importEmails`: validación, llamada a la base e informe

- **Depende de:** —
- **Ficheros:** `src/server/tickets/import-emails.ts`, `tests/unit/tickets/import-doubles.ts`, `tests/unit/tickets/import-emails.test.ts`
- **Pruebas:** AT-01, AT-05
- **Comando:** `npm run test:unit -- tests/unit/tickets/import-emails.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** RED (el módulo no existe): «AT-01 servicio de importación: un fichero inválido no llega a la base ni al clasificador», «AT-01 servicio de importación: llama a import_email_tickets con las seis claves y el id como external_id», «AT-05 servicio de importación: el informe suma lo importado, lo clasificado y la duración», «AT-05 servicio de importación: un error de la base devuelve database_error y no clasifica» y «AT-05 servicio de importación: config_error deja los restantes pendientes y lo dice el informe»; GREEN: pasan con dobles de `SystemRpc` y `SystemTickets` y reloj inyectado (CA-1 a CA-5).

### P2 · Puerto de lectura del sistema e importación contra la base

- **Depende de:** P1
- **Ficheros:** `src/server/tickets/system-tickets.ts`, `tests/db/tickets/import-emails.test.ts`
- **Pruebas:** AT-01, AT-02, AT-03
- **Comando:** `npm run test:db -- tests/db/tickets/import-emails.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** RED (`system-tickets.ts` no existe): «AT-01 servicio con la base: el pool queda importado y clasificado con sus campos, eventos y responsable», «AT-02 servicio con la base: importar otra vez no crea, no reclasifica y no llama al clasificador» y «AT-03 servicio con la base: dos importaciones simultáneas dejan 50 tickets y 50 eventos»; GREEN: pasan con el cliente de sistema, el pool real y el clasificador falso (CA-6 a CA-8). Necesita T3-06 en `main`.

### P3 · Importación con fallos y con un corte previo

- **Depende de:** P2
- **Ficheros:** `tests/db/tickets/import-failures.test.ts`
- **Pruebas:** AT-05
- **Comando:** `npm run test:db -- tests/db/tickets/import-failures.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** RED (DA-7): «AT-05 servicio con la base: 3 fallos dejan 47 clasificados y 3 sin clasificar con el informe» y «AT-05 servicio con la base: un ticket que quedó pendiente por un corte se clasifica al volver a importar» con expectativas invertidas a propósito fallan; GREEN: con las correctas pasan, incluidos los `failed` sin reenviar al clasificador (CA-9, CA-10).

### P4 · `retryClassification`: estados que se aceptan

- **Depende de:** P1
- **Ficheros:** `src/server/tickets/retry-classification.ts`, `tests/unit/tickets/retry-classification.test.ts`
- **Pruebas:** AT-10
- **Comando:** `npm run test:unit -- tests/unit/tickets/retry-classification.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** RED (el módulo no existe): «AT-10 reintentar: un ticket clasificado o inexistente no llama al clasificador» y «AT-10 reintentar: un ticket pendiente o fallido se envía al clasificador»; GREEN: pasan con dobles y reutilizan `classifyTickets` (CA-15).

### P5 · Reintento contra la base

- **Depende de:** P4, P2
- **Ficheros:** `tests/db/tickets/retry-classification.test.ts`
- **Pruebas:** AT-10
- **Comando:** `npm run test:db -- tests/db/tickets/retry-classification.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** RED (DA-7): «AT-10 reintentar con la base: un ticket fallido queda clasificado, nuevo y asignado, y un fallo lo deja fallido con el nuevo código» con la expectativa invertida a propósito falla; GREEN: con la correcta pasa (CA-14).

### P6 · Núcleo de las acciones: guarda primero, errores genéricos

- **Depende de:** P1, P4
- **Ficheros:** `src/server/actions/ingest-core.ts`, `tests/unit/actions/ingest-core.test.ts`
- **Pruebas:** AT-04, TP-10
- **Comando:** `npm run test:unit -- tests/unit/actions/ingest-core.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.2, §3.3
- **Hecho cuando:** RED (el módulo no existe): «AT-04 acciones: sin sesión o con un responsable no se crea el cliente de sistema ni el clasificador», «AT-04 acciones: el administrador importa y recibe el informe tras la guarda», «TP-10 acciones: un id de ticket que no es uuid se rechaza antes de crear nada» «TP-10 acciones: un error interno devuelve el mensaje genérico sin detalles» y «AT-04 acciones: reintentar con un administrador crea el cliente y el clasificador solo tras la guarda»; GREEN: pasan con `requireAdmin` y las fábricas espiadas (CA-11 a CA-13 y CA-16). Necesita el contrato de `requireAdmin` de T2-11.

### P7 · Acciones `use server` y duración máxima

- **Depende de:** P6
- **Ficheros:** `src/server/actions/ingest.ts`, `src/server/actions/ingest-config.ts`, `tests/unit/actions/ingest-config.test.ts`, `tests/unit/actions/ingest-wiring.test.ts`
- **Pruebas:** TP-10
- **Comando:** `npm run test:unit -- tests/unit/actions/ingest-config.test.ts tests/unit/actions/ingest-wiring.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.2
- **Hecho cuando:** RED (la constante y el módulo no existen): «TP-10 la duración máxima de las acciones de administración es de 300 segundos» y «TP-10 las acciones reales solo exportan importEmails y retryClassification y llaman a requireAdmin primero» (con módulos simulados); GREEN: pasan, y `ingest.ts` (`"use server"`, solo `importEmails` y `retryClassification` asíncronas) conecta `requireAdmin`, el cliente de sistema, `getClassifier` y `loadEmailPool` con el núcleo de P6 y pasa `typecheck`, `lint` y `build` (CA-17). Necesita T2-11 en `main`.


### P8 · Errores internos de las acciones (hallazgo I1 de la revisión)

- **Depende de:** P6
- **Ficheros:** `tests/unit/actions/ingest-core.test.ts`
- **Pruebas:** TP-10
- **Comando:** `npm run test:unit -- tests/unit/actions/ingest-core.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** RED con la expectativa invertida a propósito (el núcleo ya cumple lo pedido, como en P3 y P5): «TP-10 acciones: un error de la base al reintentar o una excepción inesperada devuelven el mensaje genérico sin asunto, cuerpo ni ids». GREEN con la expectativa correcta: ni el resultado ni el espía de `console.error` contienen el asunto, el cuerpo, el uuid ni el mensaje de la excepción, en `importEmails` y en `retryClassification`.

## 3. Orden y paralelismo

P1 → P2 → P3; P1 → P4 → P5; y P1 y P4 → P6 → P7, en serie dentro de cada rama. P1 y P4 (U) pueden hacerse con las dependencias en PR; P2, P3 y P5 (DB) esperan a T3-06 en `main`; P6 y P7 esperan a T2-11. Las pruebas DB comparten la pila local: se ejecutan con el candado `.worktrees/.db-lock`, solo los ficheros de la tarea, y la suite completa una vez al final.

## 4. Riesgos del plan

| Riesgo | Qué se hará |
| --- | --- |
| El contrato de `requireAdmin` o del cliente de sistema de T2-11 cambia antes de fusionar. | P6 y P7 empiezan con T2-11 en `main`; hasta entonces solo se prepara. Si cambia, se ajusta el plan sin reabrir. |
| `import_email_tickets` de T3-06 cambia su forma antes de fusionar. | Se revisa el PR 27 antes de P2; si cambia, `reopen --to specification` (DA-2, CA-2). |
| La importación real de 50 correos supera el tiempo (R-08, RNF-10). | El servicio es reanudable (CA-10); la prueba AT-40 y el ensayo con el modelo real son de T7-05 y T8-06. |
| Un error de la base filtra detalle al usuario (SEC-14). | CA-16 lo comprueba; el núcleo solo devuelve códigos de C-04 o el genérico. |
| El clasificador o el cliente se crean antes de la guarda por un descuido de orden. | CA-11 y CA-12 espían las fábricas y fallan si se crean antes de `requireAdmin()`. |
| P2 reúne tres comportamientos y puede pasar de dos horas. | Si ocurre, se parte en dos tareas con el plan ajustado (permitido tras la aprobación) sin cambiar los criterios. |
| La pila local compartida da fallos intermitentes. | Una ejecución a la vez con el candado; si falla, se repite aislando el fichero y se anota. |

## 5. Definition of Done aplicable

- §2 (lista común) en las siete tareas. §2.1 «no incluye trabajo de otra tarea»: excepción de DM-10 para el cambio agrupado `T5-02` (T5-02 + T5-04).
- §3.3 (servicios) en P1 a P6; §3.2 (Server Actions) en P6 y P7.
- Revisión de seguridad obligatoria (`security_review: required`): clave secreta y modelo alcanzables desde una Server Action (SEC-07, crítico).

## 6. Revisión previa

Veredicto: aprobado

Primera pasada: «listo para aprobación», sin bloqueantes y con 13 observaciones. Aplicadas: O1 (nota sobre las pruebas de servicio y de acción), O2 (RNF-10 a §6), O3 (DA-3 dice que se añade el criterio a la ficha de T6-11 si Dani lo acepta), O4 (C-09 en ARCHITECTURE §1 y §5.1), O5 (`durationMs` total), O6 (forma de `getTicketState`), O7 (espía de `console` en CA-16), O8 (concurrencia en CA-3), O9 (prueba de `ingest.ts` real en P7 y CA-17), O11 (orden de tareas), O12 (CA-17 con `ingest-config.ts`) y O13 (CA-12 con las dos acciones). O10: el caso «los fallidos no se reenvían» se prueba también con un doble en CA-5 y P2 queda con la nota de partirse si hace falta; no se parte ahora.

Preguntas para Dani (no se deciden aquí): DA-3 (cerrar T5-04 sin `maxDuration` real en una ruta y aplazarlo a T6-11) y DA-5 (mantener T5-04 en el cambio o separarlo). Esta versión no pasó por una segunda pasada.
