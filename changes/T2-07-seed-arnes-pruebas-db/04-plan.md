# Plan · T2-07 · Script de seed

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza `state.md`. El progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Nueve tareas del plan para las tres del backlog, en el orden de la cadena de dependencias: arnés base (P1), seed (P2, que el arnés necesita), arnés completo (P3 y P4, contrato C-02), migración de las pruebas existentes a Vitest (P5 y P6) y las pruebas nuevas de T2-10 (P7 a P9). P1, P3 y P4 son T2-08, P2 es T2-07 y P5 a P9 son T2-10.

Todas con TDD (nivel DB de Vitest contra la pila local, más una prueba unitaria en P2 y P5). En el arnés, el RED es una prueba que usa lo que aún no existe. En P6 a P8 las pruebas verifican un esquema que ya cumple lo pedido, así que el RED solo puede ser una prueba bien escrita que falla antes de acertar: se escribe con una expectativa invertida a propósito (por ejemplo, esperar que `anon` lea) y se corrige a la correcta en GREEN (DA-7). Si un caso se descubre que el esquema no cumple, se anota y se corrige en un cambio aparte, no aquí.

No hay migraciones nuevas. El arnés usa `supabase db query` para SQL de superusuario (una sentencia por llamada) y `supabase-js` para actuar como cada rol. Las pruebas de `tests/db/schema/` se mueven con su título y su SQL (DD-6).

## 2. Tareas

### P1 · Arnés base: entorno local y SQL (T2-08)

- **Depende de:** —
- **Ficheros:** `tests/db/harness/env.ts`, `tests/db/harness/sql.ts`, `tests/db/harness/globalSetup.ts`, `tests/db/harness/harness.test.ts`, `vitest.config.ts`
- **Pruebas:** TP-20
- **Comando:** `npm run test:db -- tests/db/harness/harness.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** RED: «TP-20 el arnés recrea la base y expone el entorno local» falla porque `tests/db/harness/` no existe. GREEN: `globalSetup` arranca la pila si hace falta, hace `supabase db reset` una vez, lee URL y claves de `supabase status -o env` (nunca las imprime) y `sql.ts` ejecuta una sentencia con `supabase db query`; el proyecto `db` declara el `globalSetup`. REFACTOR: `sql.ts` toma el contenido de `tests/db/schema/stack.ts`, que aún no se borra.

### P2 · Script de seed (T2-07)

- **Depende de:** P1
- **Ficheros:** `scripts/seed.ts`, `scripts/seed/seed.ts`, `package.json`, `README.md`, `tests/db/seed.test.ts`, `tests/unit/seed/seed-script.test.ts`
- **Pruebas:** AT-41, AT-30
- **Comando:** `npx vitest run --project db --project unit tests/db/seed.test.ts tests/unit/seed/seed-script.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** RED: tres pruebas fallan porque no existe `runSeed`: «AT-41 tras el arranque hay 5 usuarios, 5 perfiles y 4 categorías», «AT-41 una segunda ejecución con otra contraseña no duplica nada» y «AT-30 los cinco usuarios inician sesión con la contraseña demo» (más la unitaria «AT-41 el script no importa `server-only` y exige las variables»). GREEN: `runSeed` y `scripts/seed.ts` (DD-1, DD-2) y el script `seed` de `package.json` (`tsx --env-file-if-exists=.env.local`). REFACTOR: una sola función por entidad (usuarios, perfiles, categorías). `README.md` figura aquí por CA-5 pero se edita en completion (DA-6), con REV-04.

### P3 · El arnés ejecuta el seed y ofrece clientes por rol (T2-08)

- **Depende de:** P2
- **Ficheros:** `tests/db/harness/globalSetup.ts`, `tests/db/harness/clients.ts`, `tests/db/harness/harness.test.ts`
- **Pruebas:** TP-20
- **Comando:** `npm run test:db -- tests/db/harness/harness.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** RED: «TP-20 tras el arranque están los cinco usuarios demo» y «TP-20 cada cliente actúa con su rol» fallan (sin seed en `globalSetup`, sin `clients.ts`). GREEN: `globalSetup` llama a `runSeed` (DD-4, DA-2) y `clients.ts` da `clientFor(email)`, `anonClient()` y `secretClient()`. REFACTOR: caché de sesiones por usuario dentro de la ejecución.

### P4 · Factoría de tickets en cualquier estado (T2-08)

- **Depende de:** P3
- **Ficheros:** `tests/db/harness/factory.ts`, `tests/db/harness/factory.test.ts`
- **Pruebas:** TP-20
- **Comando:** `npm run test:db -- tests/db/harness/factory.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** RED: «TP-20 la factoría crea un ticket en cada estado con sus eventos» y «TP-20 dos ejecuciones seguidas no colisionan» y «TP-20 el arnés no usa TRUNCATE ni DELETE sobre ticket_events» (lee `tests/db/harness/*.ts`) fallan porque `factory.ts` no existe. GREEN: `createTicket(kind, overrides)` para pendiente, fallido, LLM con confianza, manual, Resuelto y reasignado, con eventos y `external_id` único (DD-5). REFACTOR: las filas base se comparten entre estados. Con esta tarea queda completo C-02.

### P5 · Pruebas AT-41 y TP-04 de tests/db/schema pasan a Vitest (T2-10)

- **Depende de:** P4
- **Ficheros:** `tests/db/schema/at-41-*.test.ts`, `tests/db/schema/at-41-*.sql`, `tests/db/schema/tp-04-*.test.ts`, `tests/db/schema/tp-04-*.sql`, `vitest.config.ts`, `tests/unit/vitest-config.test.ts`
- **Pruebas:** AT-41, TP-04
- **Comando:** `npx vitest run --project db --project unit tests/db/schema/at-41-*.test.ts tests/db/schema/tp-04-*.test.ts tests/unit/vitest-config.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** RED: «AT-41 el proyecto db recoge las pruebas migradas de tests/db/schema» (en `tests/unit/vitest-config.test.ts`) falla porque la exclusión cubre todo el directorio. GREEN: `vitest.config.ts` excluye solo los ficheros que aún no se han migrado, los ficheros `at-41-*` y `tp-04-*` usan `describe`/`it` y `sql.ts` (DD-6, DA-3), y `npm run test:db` ejecuta sus pruebas con los mismos títulos. REFACTOR: los títulos y los bloques SQL no cambian (HC-13).

### P6 · AT-31, AT-32, AT-34 y REV-04 de tests/db/schema pasan a Vitest (T2-10)

- **Depende de:** P5
- **Ficheros:** `tests/db/schema/at-31-*`, `tests/db/schema/at-32-*`, `tests/db/schema/at-34-local-auth.test.ts`, `tests/db/schema/stack.ts`, `vitest.config.ts`, `tests/unit/vitest-config.test.ts`, `tests/db/harness/sql.ts`
- **Pruebas:** AT-31, AT-32, AT-34, REV-04, AT-41
- **Comando:** `npx vitest run --project db --project unit tests/unit/vitest-config.test.ts tests/db/schema/at-31-*.test.ts tests/db/schema/at-32-*.test.ts tests/db/schema/at-34-*.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** RED: «AT-41 ninguna prueba de tests/db importa node:test ni stack.ts» y «REV-04 las claves y los ficheros .env* no están versionados» (ampliada a todos los ficheros) fallan: quedan ficheros sin migrar, sigue la exclusión y la prueba de claves aún recorre una lista fija. GREEN: se migran esos ficheros, `REV-04` recorre todos los ficheros de `git ls-files`, descarta con `git check-ignore` los `.env*` ignorados y resuelve sus rutas desde el fichero de prueba (la ampliación que pide la ficha de T2-10), se quita la exclusión de `vitest.config.ts`, se borra `stack.ts` y `npm run test:db` ejecuta las 32 pruebas de partida con sus títulos. REFACTOR: sin cambios de comportamiento.

### P7 · Aislamiento de lectura y escritura directa con clientes reales (T2-10)

- **Depende de:** P6
- **Ficheros:** `tests/db/security/at-31-read-isolation.test.ts`, `tests/db/security/at-32-direct-writes.test.ts`
- **Pruebas:** AT-31, AT-32
- **Comando:** `npm run test:db -- tests/db/security/at-31-read-isolation.test.ts tests/db/security/at-32-direct-writes.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** RED: «AT-31 cliente real: cada responsable ve solo sus tickets y eventos» y «AT-32 cliente real: INSERT, UPDATE y DELETE directos reciben 42501» se escriben con la factoría y los clientes y fallan por una expectativa invertida a propósito (DA-7). GREEN: pasan sin tocar el esquema. REFACTOR: casos en una tabla de datos.

### P8 · Historial inmutable, inmutabilidad y CHECK de tickets (T2-10)

- **Depende de:** P7
- **Ficheros:** `tests/db/security/at-35-events-append-only.test.ts`, `tests/db/security/at-13-tickets-immutable.test.ts`, `tests/db/security/at-41-tickets-checks.test.ts`
- **Pruebas:** AT-35, AT-13, AT-41
- **Comando:** `npm run test:db -- tests/db/security`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** RED: «AT-35 cliente real: el historial rechaza UPDATE, DELETE y TRUNCATE con la clave secreta», «AT-13 cliente real: la clave secreta no cambia una columna inmutable» y «AT-41 cada CHECK de tickets tiene su fila válida e inválida» fallan por una expectativa invertida a propósito, como en P7 (DA-7). GREEN: pasan sin tocar el esquema. REFACTOR: la lista de 15 `CHECK` sale de `pg_constraint`, no de una copia a mano.

### P9 · Auditoría de catálogo (T2-10)

- **Depende de:** P8
- **Ficheros:** `tests/db/harness/catalog.ts`, `tests/db/security/tp-04-catalog.test.ts`
- **Pruebas:** TP-04
- **Comando:** `npm run test:db -- tests/db/security/tp-04-catalog.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** RED: «TP-04 auditoría: detecta una función sin search_path, sin SECURITY DEFINER o con EXECUTE para PUBLIC» y «TP-04 auditoría: detecta una tabla con RLS desactivado, una política de escritura o un privilegio de más» fallan porque `catalog.ts` (`auditFunctions` y `auditTables`, funciones puras sobre filas del catálogo) no existe; las dos pruebas les pasan filas defectuosas escritas a mano. GREEN: `catalog.ts` y las pruebas «TP-04 auditoría: el catálogo real de public y private cumple CA-16 y CA-17», que leen el catálogo con `sql.ts` y pasan en vacío para funciones aún no creadas. P9 aporta sobre lo migrado en P5 la auditoría genérica de todas las tablas y funciones (las pruebas de P5 miran cada objeto por su nombre). REFACTOR: lo común con `tp-04-*.test.ts` sube a `catalog.ts`.

### P10 · Cierre de la revisión (T2-07)

- **Depende de:** P9
- **Ficheros:** `tests/db/schema/stack.ts`, `tests/db/harness/factory.ts`, `tests/db/security/at-41-tickets-checks.test.ts`
- **Pruebas:** AT-41
- **Comando:** `npm run test:db -- tests/db/security/at-41-tickets-checks.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** RED: «AT-41 cada CHECK de tickets tiene su fila válida e inválida» exige además el SQLSTATE 23514 en el rechazo y falla porque la factoría pierde el código; GREEN: la factoría conserva `code` del error de Supabase y la prueba pasa; `tests/db/schema/stack.ts` se borra (B1 de la revisión) y nada lo importa.

## 3. Orden y paralelismo

P1 → P2 → P3 → P4 → P5 → P6 → P7 → P8 → P9 → P10, en serie: el arnés lo usan todas las siguientes, el seed lo necesita P3 y las pruebas de seguridad necesitan la factoría. Ninguna conviene paralelizarla: comparten la pila local y el proyecto `db` corre sus ficheros en serie.

## 4. Riesgos del plan

| Riesgo | Qué se hará |
| --- | --- |
| `supabase status -o env` cambia de nombres de variable o no imprime todas las claves. | Se comprueba en el primer RED de P1 y se ajusta `env.ts`; si no sirve, `reopen T2-07 --to planning` y se propone la alternativa de DA-1. |
| `supabase db reset` tarda y la ejecución completa de `test:db` se vuelve lenta. | Se resetea una vez por ejecución (`globalSetup`), no por fichero (CA-6). |
| El cliente `anon` o los de usuario no devuelven `42501` sino un error de PostgREST con otro código. | Se comprueba en P3 y P6 con el código real de `supabase-js` y se fija en `clients.ts`. |
| Dos carriles usan la misma pila local a la vez y se pisan el reset. | La pila es única por máquina (README): el arnés avisa en el README y las pruebas DB las lanza un solo cambio a la vez; si hay choque, `block` y avisar a Dani. |
| Migrar las pruebas pierde o relaja una aserción. | P5 y P6 comparan el recuento de 32 títulos con id antes y después y conserva títulos y SQL (HC-13). |
| La factoría no cumple un `CHECK` o un trigger al crear un estado. | El RED de P4 lo detecta; el estado se ajusta, no el `CHECK`. |
| Un hallazgo real del esquema aparece al escribir P7 a P9. | Se anota con `note` y se trata como cambio nuevo; no se corrige aquí. |
| Las claves locales aparecen en un log. | `env.ts` no imprime; los errores nombran la variable, no su valor. |

## 5. Definition of Done aplicable

- §2 (lista común) en las nueve tareas. §2.1 «no incluye trabajo de otra tarea»: excepción de DM-10 para el cambio agrupado `T2-07`.
- §3.5 (scripts) en P2: el seed funciona desde cero y es idempotente. El arnés y las pruebas (P1, P3 a P9) no encajan en ningún tipo de §3 y llevan solo la lista común de §2. No hay migraciones, así que §3.1 no aplica.
- §4.1 no se usa: las tareas tienen pruebas propias.
- Revisión de seguridad obligatoria (`security_review: required`): la clave secreta del seed y del arnés, y las pruebas de SEC críticos.

## 6. Revisión previa

Primera pasada de `spec-reviewer`: cambios necesarios, 5 bloqueantes y 7 observaciones.

- **R1** (README sin tarea): decisión abierta DA-6; el README se edita en completion y figura en `Ficheros` de P2 para HC-17.
- **R2** (guarda de URL local): se retira del impacto; el seed corre contra producción en T8-03.
- **R3** (AT-34): se migra tal cual (DA-4, DD-6, CA-19); el recuento es 32 títulos con id.
- **R4** (RED artificial de P7 a P9): decisión abierta DA-7, con títulos distintos de los de P5 y P6.
- **R5** (CA-6 y CA-9 no verificables): reformulados con observables; el orden inverso se comprueba con `--sequence.shuffle` en verificación.
- **O1, O2, O3**: CA-3, CA-4 y CA-1 reformulados. **O4**: P5 partida en P5 y P6. **O5**: TP-20 ampliado en TEST_PLAN. **O6**: DA-8. **O7**: `Comando` de P2 es un único `vitest run` con los dos proyectos.

Segunda pasada: 2 bloqueantes nuevos y 6 observaciones, resueltos así:

- **R1** (`DoD` §3.3 erróneo): P2 lleva `§2, §3.5` y el resto `§2`, con el motivo en §5.
- **R2** (CA-9 sin prueba): P4 añade «TP-20 el arnés no usa TRUNCATE ni DELETE sobre ticket_events»; el orden inverso queda como paso de verificación declarado.
- **O1, O2** (REV-04): la ampliación pasa al RED y GREEN de P6; CA-18 y DD-6 lo nombran como la excepción que prevé la ficha de T2-10, y es la prueba automática que cubre REV-04.
- **O3**: `Comando` de P5 y P6 con globs de los ficheros migrados. **O4**: CA-1 se reformula. **O5**: P9 tiene RED real con funciones puras sobre filas defectuosas. **O6**: este apartado.

Las preguntas del revisor sobre DA-6 y DA-7 las decide Dani en la puerta.
