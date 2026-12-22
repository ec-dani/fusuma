# Plan · T3-07 · Funciones de sistema `apply_ticket_classification` y `record_classification_failure`

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza `state.md`. El progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Siete tareas para las dos del backlog: la migración con las dos funciones, construida por comportamiento (P1 a P3, T3-07), y el servicio con sus pruebas unitarias y DB (P4 a P7, T5-01). El servicio necesita las funciones y se prueba contra ellas, por eso el orden.

Todas con TDD. En P1 y P3 el RED es la función que no existe; en P2 las validaciones que la versión mínima de P1 no tiene. En P4 a P6 el RED es el módulo y sus ramas (dobles, concurrencia, `config_error`). P7 prueba contra la base real un servicio que ya cumple lo pedido, así que su RED lleva expectativa invertida (DA-6, criterio de DA-7 de T2-07).

Nivel DB de Vitest contra la pila local, con clientes reales y la factoría de T2-08, para las funciones y el servicio con el clasificador falso; nivel U con dobles para el servicio. Una sola migración (DD-1): P1 la crea y P2 y P3 la amplían, porque ninguna está fusionada (DP-02).

## 2. Tareas

### P1 · `apply_ticket_classification`: camino correcto y permisos

- **Depende de:** —
- **Ficheros:** `supabase/migrations/`, `tests/db/functions/helpers.ts`, `tests/db/functions/at-07-apply-classification.test.ts`, `tests/db/functions/at-14-current-owner.test.ts`, `tests/db/functions/at-32-system-functions.test.ts`
- **Pruebas:** AT-07, AT-10, AT-14, AT-32
- **Comando:** `npm run test:db -- tests/db/functions/at-07-apply-classification.test.ts tests/db/functions/at-14-current-owner.test.ts tests/db/functions/at-32-system-functions.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.1
- **Hecho cuando:** RED: «AT-07 apply guarda la propuesta, asigna al responsable y registra el evento», «AT-10 apply sobre un ticket fallido lo clasifica y una segunda aplicación se ignora», «AT-10 dos apply simultáneos clasifican una sola vez», «AT-14 un ticket nuevo va al responsable vigente de la categoría» y «AT-32 apply: un usuario autenticado y anon reciben 42501» fallan porque la función no existe. GREEN: una migración nueva crea la función `SECURITY DEFINER` con `search_path` vacío, `EXECUTE` solo para `service_role`, `FOR UPDATE`, el responsable leído de `categories` en el momento, los cambios y el evento de CA-2 y CA-3, y devuelve `false` si ya estaba clasificado (CA-1 parcial, CA-2, CA-3, CA-4, CA-6).

### P2 · `apply_ticket_classification`: argumentos y ticket inexistente

- **Depende de:** P1
- **Ficheros:** `supabase/migrations/`, `tests/db/functions/at-13-apply-validation.test.ts`
- **Pruebas:** AT-13
- **Comando:** `npm run test:db -- tests/db/functions/at-13-apply-validation.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.1
- **Hecho cuando:** RED: «AT-13 apply rechaza argumentos inválidos sin tocar el ticket» y «AT-13 apply acepta los límites válidos» fallan con la versión mínima de P1, que no valida ni lanza `P0001`. GREEN: validación de argumentos antes del bloqueo con `invalid_input`, `ticket_not_found` y el error con `errcode = 'P0001'` (DA-1, DD-2) (CA-5, CA-17).

### P3 · `record_classification_failure`, permisos de ambas y lista de códigos

- **Depende de:** P2
- **Ficheros:** `supabase/migrations/`, `tests/db/functions/at-10-record-failure.test.ts`, `tests/db/functions/at-13-record-failure-validation.test.ts`, `tests/db/functions/at-32-system-functions.test.ts`
- **Pruebas:** AT-10, AT-13, AT-32, TP-04
- **Comando:** `npm run test:db -- tests/db/functions tests/db/security/tp-04-catalog.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.1
- **Hecho cuando:** RED: «AT-10 record_failure marca el ticket como fallido y suma intentos», «AT-13 record_failure rechaza código fuera de la lista, menos de un intento y ticket clasificado», «AT-13 record_failure acepta los seis códigos del clasificador» y «AT-32 solo service_role ejecuta las funciones de sistema» fallan porque `record_classification_failure` no existe. GREEN: la función en la misma migración y `EXECUTE` solo para `service_role`; `tp-04-catalog.test.ts` sigue en verde con las dos funciones (CA-1, CA-7, CA-8, CA-9).

### P4 · Servicio de clasificación: asunto y cuerpo, éxito, fallo e informe (T5-01)

- **Depende de:** P3
- **Ficheros:** `src/server/tickets/classify-tickets.ts`, `tests/unit/tickets/doubles.ts`, `tests/unit/tickets/classify-tickets.test.ts`
- **Pruebas:** AT-05
- **Comando:** `npm run test:unit -- tests/unit/tickets/classify-tickets.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** RED: «AT-05 servicio: al clasificador solo llegan asunto y cuerpo», «AT-05 servicio: un éxito llama a apply, un fallo a record_failure y un apply que devuelve false cuenta como ya clasificado» y «AT-05 servicio: el informe cuenta clasificados, fallidos, ya clasificados y no guardados con la duración» fallan porque el módulo no existe. GREEN: `classifyTickets(deps, tickets)` con el puerto `SystemRpc`, el clasificador y el reloj inyectados, sin imports de Next, y el informe de CA-14 (CA-10, CA-12, CA-14).

### P5 · Servicio: concurrencia limitada (TP-06)

- **Depende de:** P4
- **Ficheros:** `src/server/tickets/classify-tickets.ts`, `tests/unit/tickets/classify-concurrency.test.ts`
- **Pruebas:** TP-06
- **Comando:** `npm run test:unit -- tests/unit/tickets/classify-concurrency.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** RED: «TP-06 el servicio nunca supera la concurrencia y llega a ella» falla porque P4 procesa en serie. GREEN: trabajadores que toman el siguiente ticket, con tope `concurrency` (CA-11).

### P6 · Servicio: `config_error` detiene el lote y errores de base

- **Depende de:** P5
- **Ficheros:** `src/server/tickets/classify-tickets.ts`, `tests/unit/tickets/classify-stop.test.ts`
- **Pruebas:** AT-05
- **Comando:** `npm run test:unit -- tests/unit/tickets/classify-stop.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** RED: «AT-05 servicio: config_error detiene el lote y deja el resto pendiente» y «AT-05 servicio: un error de la base no detiene el resto» fallan con P5. GREEN: el servicio deja de tomar tickets tras `config_error`, no registra ese ticket como fallido (DA-4), espera a los que están en vuelo y cuenta los errores de base como «no guardados» (DA-5) (CA-13, CA-14).

### P7 · Servicio contra la base real con el clasificador falso

- **Depende de:** P6
- **Ficheros:** `tests/db/tickets/classify-tickets.test.ts`
- **Pruebas:** AT-05, AT-10
- **Comando:** `npm run test:db -- tests/db/tickets/classify-tickets.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** RED (DA-6): «AT-05 servicio con la base: 50 tickets con 3 fallos quedan 47 clasificados y 3 sin clasificar» «AT-05 servicio con la base: un ticket que quedó pendiente se clasifica al volver a ejecutar» (primer lote sin él, segundo con él) y «AT-10 servicio con la base: un ticket fallido se reclasifica y una segunda ejecución lo ignora» con expectativas invertidas a propósito fallan; GREEN: con las expectativas correctas pasan, con el cliente de la clave secreta, la factoría y el clasificador falso de T4-04 (CA-15, CA-16).

### P8 · Listas de pruebas existentes: migraciones esperadas y funciones de `public` (hallazgo de `verify`)

- **Depende de:** P7
- **Ficheros:** `tests/db/schema/at-41-migrations.test.ts`, `tests/db/schema/tp-04-trigger-functions.test.ts`
- **Pruebas:** AT-41, TP-04
- **Comando:** `npm run test:db -- tests/db/schema/at-41-migrations.test.ts tests/db/schema/tp-04-trigger-functions.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** RED: con la migración y las dos funciones de P1 a P3, «AT-41 db reset aplica exactamente las migraciones esperadas, en orden y con prefijo de fecha» y «TP-04 las funciones de trigger de public tienen search_path vacío y EXECUTE cerrado» fallan tal como están (listan solo lo anterior y TP-04 exige que toda función de `public` sea `SECURITY DEFINER` falso); GREEN: AT-41 añade `classification_functions` a la lista y TP-04 limita su alcance a las funciones de trigger, como dice su título, porque las dos funciones de sistema son `SECURITY DEFINER` por diseño y ya las cubren AT-32 y `tp-04-catalog`. No se quita ninguna aserción ni se relaja ninguna comprobación sobre las funciones de trigger.

## 3. Orden y paralelismo

P1 → P2 → P3 → P4 → P5 → P6 → P7 → P8, en serie: P2 y P3 amplían la migración de P1; el servicio de P4 se prueba contra las funciones de P3; P5 y P6 amplían el mismo fichero. Las pruebas DB comparten la pila local y el proyecto `db` corre sus ficheros en serie.

## 4. Riesgos del plan

| Riesgo | Qué se hará |
| --- | --- |
| `numeric(4,3)` redondea distinto de la expectativa de AT-07 (0.8234 → 0.823). | El RED de P1 lo comprueba; si no coincide, `round(p_confidence, 3)` explícito. |
| Un `apply` simultáneo no se serializa con `FOR UPDATE` sobre un ticket que otra transacción acaba de clasificar. | CA-4 lo prueba con dos llamadas reales en paralelo; si falla, se relee el estado tras el bloqueo. |
| El mensaje del error de PostgREST no es `<código>` limpio. | El RED de P2 fija cómo llega el mensaje con `supabase-js` y el servicio lo mapea; si difiere, `reopen --to specification` para ajustar DA-1. |
| T3-02 a T3-06 (L2) fijan otra convención de errores antes de fusionar. | Se alinea esta migración con la fusionada; no cambia los criterios. |
| El clasificador falso no reproduce `config_error` o el orden que necesita CA-13. | P6 usa dobles propios; el falso solo en P7 (3 fallos de código ordinario). |
| La pila local compartida da fallos intermitentes (visto en T2-07). | Una sola ejecución a la vez de `test:db`; si falla, se repite aislando el fichero y se anota. |
| Las funciones aparecen en TP-04 y lo rompen. | Es lo previsto (CA-1, CA-9): se actualiza la lista permitida solo si la prueba lo pide, nunca se relaja. |

## 5. Definition of Done aplicable

- §2 (lista común) en las siete tareas. §2.1 «no incluye trabajo de otra tarea»: excepción de DM-10 para el cambio agrupado `T3-07` (T3-07 + T5-01).
- §3.1 (migraciones y funciones de Postgres) en P1 a P3; §3.3 (servicios) en P4 a P7. P7, que solo prueba, lleva igualmente §3.3.
- Revisión de seguridad obligatoria (`security_review: required`): funciones `SECURITY DEFINER`, clave secreta en el servicio y SEC-03 crítico.

## 6. Revisión previa

Veredicto: aprobado

Primera pasada: «cambios necesarios», con cuatro bloqueantes, todos resueltos en el plan y la especificación.

- R1 (bloqueante) los RED de AT-14 y de la concurrencia no fallaban en P2: se movieron a P1, donde el RED es «la función no existe».
- R2 (bloqueante) CA-15 no tenía prueba para el ticket pendiente: se añadió a P7 con primer lote sin él y segundo con él.
- R3 (bloqueante) faltaba el límite del motivo y los límites válidos: CA-5 y DATA_MODEL §5.2 incluyen el motivo de más de 500 caracteres y se añadió CA-17 (confianza 0 y 1, motivo de 500, un intento).
- R4 (bloqueante) CA-9 sin método: ahora llama con cada código de `CLASSIFIER_ERROR_CODES` y con un séptimo (AT-13, `at-13-record-failure-validation.test.ts`).
- O1 a O10 (observaciones) aceptadas y aplicadas: C-05 se concreta (no se crea), cabecera huérfana quitada, CA-8 con menos de un intento, redacción de DATA_MODEL, `P0001` en los CA, nota de `config_error`, referencia de DA-6 a P7 y a DA-7 de T2-07, aserción de permiso de `apply` en P1 y título de P4 con «ya clasificado». O8 (TEST_PLAN) no aplica al usar AT-13 en CA-9.
- Preguntas para Dani: DA-1 (convención de errores que afecta a L2) y DA-4 (ticket con `config_error` queda pendiente); ambas figuran en la puerta de aprobación.
- Esta nueva versión no pasó por una segunda pasada del `spec-reviewer`: las correcciones son las que él propuso.

