# Plan · T3-02 · Funciones move_ticket, mark_ticket_seen, correct_ticket_category y create_manual_ticket

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza `state.md`. El progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Siete tareas (más una de endurecimiento, P8, añadida tras la revisión) para las tres del backlog, todas con TDD, todas contra la pila local con los clientes reales y la factoría de T2-08 (sin código de aplicación): `move_ticket` (P1, P2) y `mark_ticket_seen` (P3) para T3-02; `correct_ticket_category` en tres pasos, camino correcto, reapertura y errores (P4 a P6), para T3-03; y `create_manual_ticket` (P7) para T3-05. Orden por dependencia de las pruebas: la prueba de la marca «Reasignado» (CA-11) necesita `move_ticket`, `mark_ticket_seen` y la corrección a la vez, así que va en P6.

Las tareas P1 a P5 implementan el **código mínimo** de su prueba: sin bloqueo `FOR UPDATE`, sin comprobar rol ni visibilidad, sin validar argumentos y con `reassigned_unseen = true` en toda corrección; esas garantías nacen con su RED en P2 y P6 (así cada RED de P2 y P6 es real). Si una carrera no falla de forma natural sin el bloqueo, la prueba repite 10 veces el par de llamadas y, si aun así pasa, se aplica el criterio de DA-6 de T3-07 (expectativa invertida a propósito, RED registrado, expectativa corregida).

Una sola migración (DD-1): P1 la crea y el resto la amplía, porque ninguna versión está fusionada (DP-02). Como T3-07 aprendió (P8 de su plan), cada función nueva rompe a la vez las listas de AT-41 (migraciones esperadas) y de TP-04 (funciones permitidas para `authenticated`); por eso P1 añade el nombre de la migración a AT-41 **antes** de crearla (lo pide el comentario de ese fichero) y cada tarea añade su función a la lista de `tp-04-catalog.test.ts` en el mismo paso, sin quitar ni relajar ninguna aserción. Las pruebas nuevas usan un fichero de ayudas propio, `tests/db/functions/user-helpers.ts`, para no chocar con `helpers.ts` ni con el PR 27.

El RED de cada tarea es «la función (o la rama) no existe»: la llamada devuelve `PGRST202` o no hace lo pedido. Las pruebas de permisos (`anon` con `42501`, `EXECUTE`, clave secreta sin usuario) viven en `at-32-user-functions.test.ts`, creado en P1 y ampliado por cada función con su firma; al terminar P7 verifica las cuatro (CA-1).

## 2. Tareas

### P1 · `move_ticket`: mover estado, mismo estado y permisos de llamada

- **Depende de:** —
- **Ficheros:** `supabase/migrations/` (nueva `<marca>_user_functions.sql`), `tests/db/schema/at-41-migrations.test.ts`, `tests/db/security/tp-04-catalog.test.ts`, `tests/db/functions/user-helpers.ts`, `tests/db/functions/at-20-move-ticket.test.ts`, `tests/db/functions/at-32-user-functions.test.ts`
- **Pruebas:** AT-20, AT-32, AT-41, TP-04
- **Comando:** `npm run test:db -- tests/db/functions/at-20-move-ticket.test.ts tests/db/functions/at-32-user-functions.test.ts tests/db/schema/at-41-migrations.test.ts tests/db/security/tp-04-catalog.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.1
- **Hecho cuando:** RED: «AT-41 db reset aplica exactamente las migraciones esperadas, en orden y con prefijo de fecha» (con `user_functions` ya en la lista), «AT-20 el responsable mueve su ticket y queda un evento status_changed con su usuario», «AT-20 mover al mismo estado no cambia nada ni crea evento», «AT-20 se permite cualquier par de estados, también reabrir un Resuelto» y «AT-32 las funciones de usuario las ejecuta authenticated y no public ni anon» y «AT-32 anon recibe 42501 al llamar a las funciones de usuario» fallan porque la migración y la función no existen. GREEN: la migración crea `move_ticket` (`SECURITY DEFINER`, `search_path` vacío, actor `auth.uid()`, evento `status_changed`, `EXECUTE` revocado de `public` y `anon`, concedido a `authenticated`), con código mínimo (sin bloqueo, rol ni visibilidad) y «mismo estado → `false`»; `tp-04-catalog` con `public.move_ticket` en la lista permitida y en verde (CA-1 parcial, CA-2, CA-4, CA-17).

### P2 · `move_ticket`: marca «Reasignado», errores y concurrencia

- **Depende de:** P1
- **Ficheros:** `supabase/migrations/` (la de P1), `tests/db/functions/at-20-move-ticket.test.ts`, `tests/db/functions/at-29-admin-move.test.ts`, `tests/db/functions/at-32-user-functions.test.ts`
- **Pruebas:** AT-18, AT-20, AT-29, AT-32
- **Comando:** `npm run test:db -- tests/db/functions/at-20-move-ticket.test.ts tests/db/functions/at-29-admin-move.test.ts tests/db/functions/at-32-user-functions.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.1
- **Hecho cuando:** RED: «AT-18 el responsable que mueve su ticket quita la marca Reasignado», «AT-29 el administrador mueve un ticket de Irene y es el actor, y la marca se mantiene», «AT-32 move_ticket: un ticket ajeno o inexistente da ticket_not_found, uno sin clasificar da ticket_not_classified, un estado o un id nulos invalid_input y la clave secreta sin usuario forbidden» y «AT-20 dos movimientos simultáneos al mismo estado generan un solo evento» fallan con la versión de P1, que no distingue quién actúa ni valida. GREEN: la función añade `FOR UPDATE`, usuario presente (`auth.uid()` nulo → `forbidden`), quita `reassigned_unseen` solo si actúa el responsable, reproduce a mano la visibilidad (`ticket_not_found` idéntico para ajeno e inexistente), valida argumentos y aplica el orden de DD-3 (CA-3, CA-5, CA-6).

### P3 · `mark_ticket_seen`

- **Depende de:** P2
- **Ficheros:** `supabase/migrations/` (la de P1), `tests/db/security/tp-04-catalog.test.ts`, `tests/db/functions/at-18-mark-seen.test.ts`, `tests/db/functions/at-32-user-functions.test.ts`
- **Pruebas:** AT-18, AT-32, TP-04
- **Comando:** `npm run test:db -- tests/db/functions/at-18-mark-seen.test.ts tests/db/functions/at-32-user-functions.test.ts tests/db/security/tp-04-catalog.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.1
- **Hecho cuando:** RED: «AT-18 el responsable marca el ticket como visto, la marca desaparece y no hay evento», «AT-18 una segunda llamada devuelve false», «AT-18 el administrador no quita la marca ni recibe error» y «AT-32 mark_ticket_seen: un ticket ajeno o inexistente da ticket_not_found, un id nulo invalid_input y anon recibe 42501» fallan porque la función no existe. GREEN: la función en la misma migración, con el mismo endurecimiento y el orden de DD-3, devuelve `true` solo si quita la marca y no inserta evento; `tp-04-catalog` con `public.mark_ticket_seen` permitida y en verde (CA-1 parcial, CA-5 parcial, CA-7).

### P4 · `correct_ticket_category`: corrección, responsable, revisión y visibilidad

- **Depende de:** P3
- **Ficheros:** `supabase/migrations/` (la de P1), `tests/db/security/tp-04-catalog.test.ts`, `tests/db/functions/at-15-correct-category.test.ts`, `tests/db/functions/at-18-correct-reassigned.test.ts`, `tests/db/functions/at-32-user-functions.test.ts`
- **Pruebas:** AT-15, AT-18, AT-32, TP-04
- **Comando:** `npm run test:db -- tests/db/functions/at-15-correct-category.test.ts tests/db/functions/at-18-correct-reassigned.test.ts tests/db/functions/at-32-user-functions.test.ts tests/db/security/tp-04-catalog.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.1
- **Hecho cuando:** RED: «AT-15 el administrador corrige reservas a facturacion: Marc es el responsable, sigue En curso, conserva la propuesta del modelo y queda revisado y marcado como Reasignado», «AT-15 hay un único evento category_corrected con categorías y responsables anterior y nuevo» «AT-15 Lucía deja de ver el ticket y su historial y Marc los ve completos» y «AT-18 Marc quita la marca de un ticket reasignado al marcarlo visto o al moverlo y el administrador no la quita» fallan porque la función no existe. GREEN (código mínimo): la función corrige el ticket clasificado, responsable = `owner_id` vigente, `reviewed_by/at`, `reassigned_unseen = true`, evento `category_corrected`, y sin tocar `model_category_code` ni `classification_source`; `tp-04-catalog` con `public.correct_ticket_category` permitida (CA-1 parcial, CA-8, CA-11 primera parte).

### P5 · `correct_ticket_category`: reapertura de un Resuelto y misma categoría

- **Depende de:** P4
- **Ficheros:** `supabase/migrations/` (la de P1), `tests/db/functions/at-16-correct-resolved.test.ts`, `tests/db/functions/at-17-correct-same-category.test.ts`
- **Pruebas:** AT-16, AT-17
- **Comando:** `npm run test:db -- tests/db/functions/at-16-correct-resolved.test.ts tests/db/functions/at-17-correct-same-category.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.1
- **Hecho cuando:** RED: «AT-16 un Resuelto sin opción falla con resolved_action_required», «AT-16 keep_resolved, reopen_in_progress y reopen_new dejan el estado esperado y guardan la opción y los estados en el evento», «AT-16 una opción sobre un ticket no resuelto falla con resolved_action_not_allowed» y «AT-17 corregir a la misma categoría no cambia nada ni crea evento, con o sin opción» fallan con la versión de P4, que ignora la opción. GREEN: la función valida la opción según DD-3 (la misma categoría gana a la opción), aplica la reapertura y guarda `details` y los estados solo si cambian (CA-9, CA-10).

### P6 · `correct_ticket_category`: errores, mismo responsable, marca y concurrencia

- **Depende de:** P5
- **Ficheros:** `supabase/migrations/` (la de P1), `tests/db/functions/at-18-correct-reassigned.test.ts`, `tests/db/functions/at-32-correct-errors.test.ts`, `tests/db/functions/at-17-correct-concurrent.test.ts`
- **Pruebas:** AT-17, AT-18, AT-32
- **Comando:** `npm run test:db -- tests/db/functions/at-18-correct-reassigned.test.ts tests/db/functions/at-32-correct-errors.test.ts tests/db/functions/at-17-correct-concurrent.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.1
- **Hecho cuando:** RED: «AT-18 dos categorías con el mismo responsable no marcan Reasignado pero sí registran la corrección», «AT-32 correct_ticket_category: un responsable recibe forbidden, un ticket sin clasificar ticket_not_classified, un id inexistente ticket_not_found y una categoría inexistente o nula invalid_input» y «AT-17 dos correcciones simultáneas a la misma categoría generan un solo evento» fallan con la versión de P5 (código mínimo: sin rol, argumentos, orden, bloqueo ni condición de la marca). GREEN: `FOR UPDATE`, usuario presente y rol antes del bloqueo, argumentos y el orden completo de DD-3, y la marca solo si cambia el responsable; las llamadas fallidas no cambian nada. La prueba de dos categorías con el mismo responsable cambia temporalmente `categories.owner_id` con la clave secreta, como ya hace AT-14 de T3-07, y lo restaura en un `finally`; con el candado de DB tomado (CA-11, CA-12, CA-13).

### P7 · `create_manual_ticket`

- **Depende de:** P6
- **Ficheros:** `supabase/migrations/` (la de P1), `tests/db/security/tp-04-catalog.test.ts`, `tests/db/functions/at-12-create-manual-ticket.test.ts`, `tests/db/functions/at-32-user-functions.test.ts`
- **Pruebas:** AT-12, AT-32, TP-04
- **Comando:** `npm run test:db -- tests/db/functions/at-12-create-manual-ticket.test.ts tests/db/functions/at-32-user-functions.test.ts tests/db/security/tp-04-catalog.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.1
- **Hecho cuando:** RED: «AT-12 el administrador crea un ticket manual pending con created_by, received_at y un evento created», «AT-12 los campos inválidos o nulos dan invalid_input y no crean nada, y los límites exactos se aceptan» y «AT-32 create_manual_ticket: un responsable recibe forbidden aunque los datos sean inválidos, la clave secreta sin usuario también y anon recibe 42501» fallan porque la función no existe. GREEN: la función con rol de administrador, recorte de espacios, límites de los `CHECK` de `tickets`, `INSERT` con `created_by = auth.uid()`, `received_at = now()` y evento `created` con `details` nulo, devolviendo el `uuid`; `tp-04-catalog` con las cuatro funciones permitidas y en verde (CA-1, CA-14, CA-15, CA-16).

### P8 · Endurecimiento por la revisión: visibilidad antes del bloqueo y pruebas que faltaban

- **Depende de:** P7
- **Ficheros:** `supabase/migrations/` (la de P1), `tests/db/functions/at-18-mark-seen.test.ts`, `tests/db/functions/at-20-move-ticket.test.ts`, `tests/db/functions/at-12-create-manual-ticket.test.ts`
- **Pruebas:** AT-12, AT-18, AT-20, AT-32
- **Comando:** `npm run test:db -- tests/db/functions/at-18-mark-seen.test.ts tests/db/functions/at-20-move-ticket.test.ts tests/db/functions/at-12-create-manual-ticket.test.ts`
- **TDD:** no aplica: tarea añadida tras la revisión de código y de seguridad; endurece sin cambiar el comportamiento observable (S1: `move_ticket` y `mark_ticket_seen` filtran la visibilidad en el `WHERE` del `FOR UPDATE`, para que un responsable no bloquee tickets ajenos) y añade pruebas de regresión de comportamiento que ya cumple el código (I1: clave secreta sin usuario en `mark_ticket_seen`; M2: mover al mismo estado no quita la marca; M3: recorte de email y cuerpo; M1: título). No hay RED natural; el comando demuestra que todo sigue en verde.
- **DoD:** §2, §3.1
- **Hecho cuando:** las pruebas anteriores y las de P1 a P7 siguen en verde con la visibilidad en el `WHERE`, y existen las pruebas de I1, M2 y M3 (CA-4, CA-5, CA-14, CA-1).

### P9 · Formato de las pruebas y ubicación de una aserción (hallazgo de `verify`)

- **Depende de:** P8
- **Ficheros:** `tests/db/functions/at-15-correct-category.test.ts`, `tests/db/functions/at-16-correct-resolved.test.ts`, `tests/db/functions/at-29-admin-move.test.ts`, `tests/db/functions/at-18-mark-seen.test.ts`
- **Pruebas:** AT-15, AT-16, AT-18, AT-29, TP-01
- **Comando:** `npm run format:check`
- **TDD:** no aplica: solo formato con Prettier y mover una aserción ya existente a la prueba que corresponde (la de la clave secreta sin usuario de `mark_ticket_seen`, que quedó en la prueba del administrador); no cambia ningún comportamiento ni se quita ninguna aserción. `verify` falló en `format` y, por la prueba TP-01 CA-1, en `unit`.
- **DoD:** §2
- **Hecho cuando:** `npm run format:check` termina sin avisos y las pruebas de los cuatro ficheros siguen pasando en la siguiente `verify`.

## 3. Orden y paralelismo

P1 → P2 → P3 → P4 → P5 → P6 → P7 → P8 → P9, en serie: todas amplían la misma migración y los mismos ficheros de lista (AT-41, TP-04); `task start` admite una sola tarea en curso. Las pruebas DB comparten la pila local con los demás carriles: se toma `.worktrees/.db-lock` (si existe, se espera; se borra solo el propio) para `test:db` y `db reset`, y durante las tareas solo se ejecutan las pruebas de la tarea; la suite completa y `verify` se ejecutan una sola vez, al final.

## 4. Riesgos del plan

| Riesgo | Qué se hará |
| --- | --- |
| El PR 27 se fusiona antes y cambia AT-41, TP-04 o DATA_MODEL. | Se integra `main` con merge (no hay `push --force`): la migración propia se conserva con su marca, la lista de AT-41 recibe las dos entradas y la de TP-04 las suyas. No toca los criterios. |
| Un doble envío o dos pestañas del mismo usuario producen eventos duplicados. | CA-6 y CA-13 lanzan dos llamadas reales en paralelo; si falla, se relee el estado tras el bloqueo. |
| Una función revela la existencia de tickets ajenos por el orden de errores. | DD-3 y AT-32 prueban el mismo `ticket_not_found` para ajeno e inexistente; la revisión de seguridad lo comprueba aparte. |
| La prueba de «mismo responsable» deja la categoría cambiada si falla a medias y rompe a los demás carriles (base compartida). | Restaurar `owner_id` en un `finally` y, además, ejecutarla con el candado de DB tomado. |
| Dos pruebas DB en paralelo de distintos carriles dan fallos intermitentes (visto en T2-07). | Candado de `.worktrees/.db-lock`; una sola ejecución de `test:db` a la vez; si falla, repetir aislando el fichero y anotarlo. |
| `received_at = now()` sale del reloj de la base y la prueba compara con el reloj del cliente. | La prueba compara con `now()` de la base (antes y después de la llamada), no con el reloj de Node. |
| Se rompe TP-04 al añadir funciones para `authenticated`. | Es lo previsto: se añade solo el nombre de cada función a la lista permitida; no se relaja ninguna aserción. |

## 5. Definition of Done aplicable

- §2 (lista común) en las siete tareas. §2.1 «no incluye trabajo de otra tarea»: excepción por petición de dani (22/12/2026, por analogía con DP-08; DA-5) para el cambio agrupado `T3-02` (T3-02 + T3-03 + T3-05).
- §3.1 (migraciones y funciones de Postgres) en todas. No hay tareas de §3.2 (Server Actions) ni de interfaz.
- Revisión de seguridad obligatoria (`security_review: required`): funciones `SECURITY DEFINER` ejecutables por usuarios, SEC-02 y SEC-03 críticos.

## 6. Revisión previa

Veredicto: aprobado tras una primera pasada de «cambios necesarios» con tres bloqueantes, resueltos:

- R1 (bloqueante) los RED de P2 y P6 no eran reales: P1 a P5 pasan a código mínimo (sin bloqueo, rol, visibilidad ni validación) y la prueba de la marca de Marc se mueve a P4, donde nace; la concurrencia declara cómo obtener un RED fiable.
- R2 (bloqueante) `service_role` en CA-1 contradecía DATA_MODEL §5.1: las funciones son solo de `authenticated`; sin usuario (`auth.uid()` nulo, la clave secreta) fallan con `forbidden` (DD-3, contrato C-05).
- R3 (bloqueante) la agrupación citaba DM-10: ahora cita la petición de dani del 22/12/2026 por analogía con DP-08, y DA-5 le pide confirmarlo.
- O1 a O6 aplicadas: preámbulo y columna de errores de DATA_MODEL, `p_ticket_id` nulo, blancos del recorte (tabuladores y saltos de línea, con caso en CA-15), alternativa de la prueba del mismo responsable (como AT-14 de T3-07), verificación de las cuatro firmas al final y DA-6 (mismo estado no quita la marca).
- Preguntas para dani: DA-5 (agrupación), DA-6 (marca y mismo estado) y DA-4 (se recorta también el cuerpo).
- Esta versión no pasó por una segunda pasada del `spec-reviewer`: las correcciones son las que él propuso.
