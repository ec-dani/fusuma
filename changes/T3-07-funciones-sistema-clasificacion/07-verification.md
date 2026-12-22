# Verificación y revisión · T3-07 · Funciones de sistema `apply_ticket_classification` y `record_classification_failure`

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T3-07`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 31.1 |
| lint | `npm run lint` | ok | 30.3 |
| format | `npm run format:check` | ok | 8.7 |
| unit | `npm run test:unit` | ok | 39.4 |
| db | `npm run test:db` | ok | 199 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 23.6 |
| audit | `npm audit --audit-level=high` | ok | 11.5 |
| harness | `node scripts/harness/cli.ts check --change T3-07` | ok | 4.9 |

Commit verificado: `860df9952d72` · Árbol limpio: sí · Fecha (UTC): 2026-12-22T02:10:10Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

Resultados de la ejecución de §1 (`verify`, todos los gates aplicables en verde sobre `dae14e206fae`). Los títulos son los de las pruebas.

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | `AT-32 apply: un usuario autenticado y anon reciben 42501`; `AT-32 solo service_role ejecuta las funciones de sistema` | Pasa | gate db, commit dae14e2 |
| CA-2 | `AT-07 apply guarda la propuesta, asigna al responsable y registra el evento` | Pasa | gate db, commit dae14e2 |
| CA-3 | `AT-10 apply sobre un ticket fallido lo clasifica y una segunda aplicación se ignora` | Pasa | gate db, commit dae14e2 |
| CA-4 | `AT-10 dos apply simultáneos clasifican una sola vez` | Pasa | gate db, commit dae14e2 |
| CA-5 | `AT-13 apply rechaza argumentos inválidos sin tocar el ticket` | Pasa | gate db, commit dae14e2 |
| CA-6 | `AT-14 un ticket nuevo va al responsable vigente de la categoría` | Pasa | gate db, commit dae14e2 |
| CA-7 | `AT-10 record_failure marca el ticket como fallido y suma intentos` | Pasa | gate db, commit dae14e2 |
| CA-8 | `AT-13 record_failure rechaza código fuera de la lista, menos de un intento y ticket clasificado` | Pasa | gate db, commit dae14e2 |
| CA-9 | `AT-13 record_failure acepta los seis códigos del clasificador` | Pasa | gate db, commit dae14e2 |
| CA-10 | `AT-05 servicio: al clasificador solo llegan asunto y cuerpo` | Pasa | gate unit, commit dae14e2 |
| CA-11 | `TP-06 el servicio nunca supera la concurrencia y llega a ella` | Pasa | gate unit, commit dae14e2 |
| CA-12 | `AT-05 servicio: un éxito llama a apply, un fallo a record_failure y un apply que devuelve false cuenta como ya clasificado` | Pasa | gate unit, commit dae14e2 |
| CA-13 | `AT-05 servicio: config_error detiene el lote y deja el resto pendiente` | Pasa | gate unit, commit dae14e2 |
| CA-14 | `AT-05 servicio: el informe cuenta clasificados, fallidos, ya clasificados y no guardados con la duración`; `AT-05 servicio: un error de la base no detiene el resto` | Pasa | gate unit, commit dae14e2 |
| CA-15 | `AT-05 servicio con la base: 50 tickets con 3 fallos quedan 47 clasificados y 3 sin clasificar`; `AT-05 servicio con la base: un ticket que quedó pendiente se clasifica al volver a ejecutar` | Pasa | gate db, commit dae14e2 |
| CA-16 | `AT-10 servicio con la base: un ticket fallido se reclasifica y una segunda ejecución lo ignora` | Pasa | gate db, commit dae14e2 |
| CA-17 | `AT-13 apply acepta los límites válidos` | Pasa | gate db, commit dae14e2 |

Cada CA tiene al menos una prueba; ninguno queda sin evidencia. El RED y el GREEN de cada tarea están en `06-tdd-log.md`.

## 3. Definition of Done

**§2 Lista común**

- 2.1 Alcance: cumple. Los 17 CA tienen prueba (§2); el cambio agrupa T3-07 y T5-01 (DM-10) y nada más. `docs/DATA_MODEL.md` (§5 y §5.2) define las dos funciones y se lista en la §7 de la especificación.
- 2.2 Calidad: cumple. `typecheck`, `lint` y `format` en verde en `verify`; sin `any`, `@ts-ignore`, `console.log` ni dependencias nuevas; identificadores en inglés.
- 2.3 Pruebas: cumple. Las pruebas del plan están en verde y sus títulos empiezan por su id; hay camino de error (AT-13, AT-32, `config_error`, error de la base). Dos pruebas existentes se actualizaron en P8: AT-41 gana la migración nueva en su lista, y TP-04 (`tp-04-trigger-functions`) limita su selección a funciones de trigger, como dice su título, porque las funciones de sistema son `SECURITY DEFINER` por diseño y las cubren AT-32 y `tp-04-catalog`. No se quitó ninguna aserción sobre las funciones de trigger. Ninguna prueba llama al modelo real: el clasificador es el falso.
- 2.4 Seguridad: cumple. Sin secretos; las funciones validan cada argumento (`invalid_input`) y solo `service_role` las ejecuta; el servicio no escribe logs ni devuelve asunto, cuerpo ni respuestas del modelo.
- 2.5 Integración: pendiente de la PR (plantilla, CI y fusión de Dani). Revisión por segundo agente en §4 y §5. No cambia el arranque local, scripts ni variables, así que el README no cambia.

**§3.1 Migraciones y funciones de Postgres**

- Migración nueva con `supabase migration new`; ninguna fusionada se toca. `supabase db reset` y seed funcionan: AT-41 en verde en `verify`.
- Las dos funciones son `SECURITY DEFINER`, `search_path = ''`, con nombres totalmente cualificados, `EXECUTE` revocado de `public`, `anon` y `authenticated` y concedido solo a `service_role` (AT-32, `tp-04-catalog`). El actor es el sistema (`actor_id` nulo), no `auth.uid()`: son operaciones de sistema (DD-3).
- `SELECT … FOR UPDATE` antes de comprobar el estado (AT-10, dos `apply` simultáneos).
- Un evento por cambio en la misma transacción; las operaciones sin efecto (`false`) no insertan evento (AT-10).
- Ticket inexistente: `ticket_not_found` (AT-13). «Ticket no visible» no aplica: las funciones las ejecuta el sistema, sin RLS.
- Los códigos de error son los de DATA_MODEL §5.1 (DA-1) y del catálogo de T3-01.

**§3.3 Servicios y clasificador**

- Sin imports de `next/*` ni `server-only` en `src/server/tickets/`: lo comprueba el lint de arquitectura en verde.
- Cliente de sistema, clasificador y reloj inyectados; las pruebas unitarias corren sin red.
- Al clasificador solo llegan asunto y cuerpo, con el id solo en el contexto (CA-10).
- Concurrencia limitada por `CLASSIFIER_CONCURRENCY` (CA-11) y `config_error` detiene el lote (CA-13).

## 4. Revisión de código

Veredicto: aprobado

Revisor `code-reviewer` (contexto limpio). Sin bloqueantes ni importantes. Valoró correcta la decisión de P8 (TP-04 acotado a funciones de trigger): no se quitó ninguna aserción y las funciones `SECURITY DEFINER` quedan cubiertas por `tp-04-catalog` y AT-32.

Hallazgos menores, sin aplicar (no incumplen nada aprobado):

- M1: el comentario de `tests/db/security/tp-04-catalog.test.ts` («pasa en vacío para las funciones que aún no existen») ya es falso. Se deja como trabajo nuevo para no tocar un fichero fuera del plan; se anota en `08-completion.md`.
- M2: con `concurrency` NaN el servicio no intentaría ningún ticket. C-03 valida el valor en el borde (1 a 20), así que no se alcanza.
- M3: si `rpc` o el clasificador lanzaran, se perdería el informe. El contrato C-06 dice que el clasificador no lanza y supabase-js devuelve el error; se anota como posible blindaje futuro (T5-02 o T5-03).


## 5. Revisión de seguridad

Veredicto: aprobado

Revisor `security-reviewer` (contexto limpio). Sin bloqueantes ni importantes. Confirmó `SECURITY DEFINER`, `search_path` vacío, `EXECUTE` solo para `service_role` (SEC-03), bloqueo de fila, errores uniformes `P0001` con solo el código (SEC-14), eventos sin motivo ni respuesta del modelo (SEC-13) y que un responsable o `anon` no pueden llamar a las funciones (`42501`).

Hallazgos menores, sin aplicar en este cambio:

- S1: `AT-32` no nombra `SECURITY DEFINER` ni `search_path` de las dos funciones. Lo cubre `tests/db/security/tp-04-catalog.test.ts`, que audita todo `public` en vivo y exige ambas cosas; se deja anotado.
- S2: el filtro de TP-04 a funciones de trigger acota el alcance sin relajar el control (ver §3 y §6).
- S3: el servicio no deja rastro de la causa cuando la base devuelve error (solo cuenta `notSaved`). Una clave secreta mal configurada saldría como cifra sin causa. Trabajo nuevo propuesto: incluir el `code` del primer error en el informe, nunca `message` ni datos del ticket.
- S4: si `record_classification_failure` devuelve `false` (ticket ya clasificado), el servicio lo cuenta como `failed` en lugar de «ya clasificado». Solo falsea el informe; trabajo nuevo propuesto junto con S3.
- S5: sin `try/catch` si `classify` o `rpc` lanzaran; riesgo bajo por contrato (igual que M3).


## 6. Ficheros fuera del alcance del plan

- `docs/DATA_MODEL.md`: la especificación que define las dos funciones y la convención de errores; se lista en la §7 de `03-spec.md`.
- `tests/db/schema/at-41-migrations.test.ts`: añade `classification_functions` a la lista esperada de migraciones (P8, hallazgo de `verify`).
- `tests/db/schema/tp-04-trigger-functions.test.ts`: limita su selección a funciones de trigger (P8). Decisión propuesta, para tu revisión (ver `08-completion.md`).
- `tests/unit/tickets/doubles.ts` y `tests/db/functions/helpers.ts`: ayudas compartidas de las pruebas de P1 a P7, añadidas al plan.
