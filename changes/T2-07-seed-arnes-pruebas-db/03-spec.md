# Especificación · T2-07 · Script de seed

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Tres tareas del backlog en un cambio agrupado (DM-10, opción B; el id es el de la primera): **T2-07**, el script `npm run seed`; **T2-08**, el arnés de pruebas de base de datos (contrato C-02); y **T2-10**, las pruebas de seguridad del esquema sobre ese arnés, con las pruebas `node --test` de T2-01 y T2-04 pasadas al proyecto `db` de Vitest. Contexto en [01-discovery.md](01-discovery.md). T2-09 (job de CI) queda fuera: es un cambio `harness` aparte.

## 2. Requisitos

Este cambio no define requisitos nuevos; implementa y verifica los existentes.

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RF-26, RF-13, RN-02 | Cinco usuarios demo y cuatro categorías con su responsable | Existente | DATA_MODEL §7 |
| RNF-02 | Migraciones y seed reproducibles | Existente | FUNCTIONAL_REQUIREMENTS |
| RF-04, RF-27, RF-28, RF-29, RF-30, RNF-08 | Correo inmutable, registro cerrado, lectura aislada, historial, confianza, escritura solo por funciones | Existente | FUNCTIONAL_REQUIREMENTS |
| SEC-01 a SEC-05 | Aislamiento, sin escritura directa, esquema `private`, historial inmutable, registro desactivado | Existente | SECURITY_SPEC §1, §3 |

## 3. Criterios de aceptación

Las pruebas de la sección DB son ficheros de `tests/db/` del proyecto `db` de Vitest, en serie, contra la pila local. Cada título empieza por su id (HC-08). Los casos de catálogo y los bloques `DO` de `tests/db/schema/` se conservan como están, ejecutados con la ayuda SQL del arnés (DD-3).

### T2-07 · Script de seed

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dada la base recreada y el seed ejecutado con `runSeed` y `DEMO_PASSWORD` (desde P3 lo hace el arranque del arnés), cuando se consulta Auth y las tablas, entonces hay 5 usuarios en Auth con el email confirmado, 5 perfiles con el nombre y el rol de DATA_MODEL §7 y 4 categorías con su `owner_id` y `sort_order` 1 a 4 en el orden de la tabla. | AT-41 | DB |
| CA-2 | Dado el seed ya ejecutado, cuando se ejecuta una segunda vez (también tras cambiar `DEMO_PASSWORD`), entonces termina sin error, los ids de usuario no cambian, no hay filas duplicadas y la contraseña vigente es la nueva. | AT-41 | DB |
| CA-3 | Dado el seed ejecutado, cuando cada uno de los cinco usuarios inicia sesión con `DEMO_PASSWORD`, entonces obtiene sesión con su email; con una contraseña incorrecta, entonces el inicio falla. Es solo la parte de datos de AT-30; su E2E con el navegador es de T6. | AT-30 (parte: datos) | DB |
| CA-4 | Dado el código de `scripts/seed.ts` y sus módulos, cuando la prueba carga `scripts/seed.ts` con `server-only` y `next/*` simulados para que fallen al importarse, entonces la carga termina sin error y el cliente de sistema lo construye el propio script; si falta `DEMO_PASSWORD` o la clave secreta, entonces termina con un mensaje que nombra la variable y no toca la base. | AT-41 | U |
| CA-5 | Dado el repositorio, cuando se lee `package.json` y el README, entonces `npm run seed` existe y el README lista los cinco usuarios demo con su email y rol y dice de dónde sale la contraseña (SEC §8). | REV-04 | REV |

### T2-08 · Arnés de pruebas de base de datos (C-02)

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-6 | Dada una ejecución de `npm run test:db`, cuando arranca, entonces antes de cualquier prueba hay una base recreada con los cinco usuarios sembrados en Auth, y `getEnv()` devuelve la URL y las tres claves locales obtenidas de `supabase status`, con el proceso sin ninguna variable de Supabase previa. | TP-20 | DB |
| CA-7 | Dado el arnés, cuando se pide un cliente, entonces hay uno autenticado por cada usuario demo, uno `anon` y uno con la clave secreta; cada uno actúa con su rol (el usuario lee su perfil, `anon` recibe `42501` sobre `profiles`, la clave secreta lee todo). | TP-20 | DB |
| CA-8 | Dada la factoría, cuando se crea un ticket en cada estado (pendiente, fallido, clasificado por LLM con confianza X, asignación manual, Resuelto, reasignado), entonces la fila cumple los `CHECK` y los triggers de la base y tiene sus eventos de `ticket_events`. | TP-20 | DB |
| CA-9 | Dada la factoría, cuando se crea dos veces seguidas el mismo estado, entonces no hay colisión (`external_id` distinto) y ninguna función del arnés ejecuta `TRUNCATE` ni `DELETE` sobre `ticket_events` (DA-4 de T2-04, comprobado leyendo el código del arnés). La ejecución en orden inverso se comprueba en verificación con `npx vitest run --project db --sequence.shuffle`. | TP-20 | DB |

### T2-10 · Pruebas de seguridad del esquema

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-10 | Dado el proyecto `db` de Vitest, cuando se ejecuta `npm run test:db`, entonces corren también las pruebas de `tests/db/schema/`, sin la exclusión de `vitest.config.ts`, con las 32 pruebas de partida (los 32 títulos con id de `tests/db/schema/*.test.ts`) conservando su título y sus aserciones, y sin importar `node:test`. | AT-41 | DB |
| CA-11 | Dados tickets de varios responsables creados con la factoría, cuando cada usuario consulta `tickets` y `ticket_events` con su cliente, entonces el administrador ve todos, cada responsable solo los suyos y los eventos de los suyos, y `anon` recibe `42501` (DA-5 de T2-04). | AT-31 | DB |
| CA-12 | Dados los clientes `anon` y de cada usuario, cuando intentan `INSERT`, `UPDATE` y `DELETE` directos sobre las cuatro tablas, entonces reciben `42501`; con la clave secreta, `INSERT` en `tickets` y `ticket_events` funciona. | AT-32 | DB |
| CA-13 | Dado un evento existente, cuando se intenta `UPDATE`, `DELETE` o `TRUNCATE` con la clave secreta y con SQL, entonces se rechaza (trigger o falta de privilegio) y el evento no cambia. | AT-35 | DB |
| CA-14 | Dado un ticket, cuando se actualiza con la clave secreta una columna inmutable (o `model_category_code` ya fijado), entonces falla con el código `23000` y el mensaje `tickets_immutable_column`; y una actualización permitida mueve `updated_at`. | AT-13 | DB |
| CA-15 | Dados los `CHECK` nombrados de `tickets`, cuando se inserta con la clave secreta una fila válida y otra que viola solo ese `CHECK`, entonces la primera se acepta y la segunda falla con `23514` y el nombre de la restricción; hay una pareja por cada uno de los 15. | AT-41 | DB |
| CA-16 | Dada la base recreada, cuando se recorre el catálogo, entonces toda tabla de `public` tiene RLS activado y solo políticas `SELECT`; `anon` no tiene ningún privilegio de tabla y `authenticated` solo `SELECT` (`has_table_privilege`, los ocho privilegios); y los `default privileges` no abren tablas ni funciones nuevas. | TP-04 | DB |
| CA-17 | Dada la base recreada, cuando se recorren las funciones de `public` y de `private`, entonces todas llevan `search_path` vacío, las que no devuelven `trigger` son `SECURITY DEFINER`, `EXECUTE` no lo tiene `PUBLIC` ni `anon`, y `authenticated` solo lo tiene en `private.is_admin` y en las de una lista permitida que hoy está vacía; la prueba pasa en vacío para funciones aún no creadas. | TP-04 | DB |
| CA-18 | Dados los ficheros versionados (`git ls-files`, todos), cuando se buscan claves o ficheros `.env*` (descartando con `git check-ignore` los ignorados y resolviendo las rutas desde el fichero de prueba), entonces no hay ninguno salvo `.env.example`. Es la prueba automática que cubre REV-04, en Vitest y ampliada como pide la ficha de T2-10. | REV-04 | DB (automática) |
| CA-19 | Dada la configuración local de Auth, cuando se ejecuta AT-34 de T2-01 en Vitest, entonces sus mismas pruebas (configuración y peticiones HTTP a Auth) pasan sin cambiar aserciones; solo cambia el ejecutor (DA-4). | AT-34 | DB |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | El seed es `scripts/seed.ts` (entrada, `npm run seed` con `tsx` y `--env-file-if-exists=.env.local`) más `scripts/seed/seed.ts` con `runSeed(config, client)`, que no lee el entorno ni el disco. Usa `parseSupabaseConfig` y `parseSeedConfig` del módulo puro de `src/server/config/schema.ts` y un `createClient` propio con la clave secreta. | Lo mismo corre en desarrollo, en el arnés y en producción (T8-03); `runSeed` se prueba sin proceso aparte. | Reimplementar la validación en el script; importar `src/server/config/index.ts` (trae `server-only`). |
| DD-2 | Idempotencia: usuarios por email con la API de administración (crear, o `updateUserById` con contraseña y `email_confirm`); `upsert` de perfiles por `id` y de categorías por `code`. Los ids de usuario no cambian entre ejecuciones. | Ejecutable contra producción sin duplicar ni borrar (DEPLOYMENT_PLAN §6). | Borrar y recrear los usuarios; `INSERT … ON CONFLICT` por SQL en `auth.users`. |
| DD-3 | El arnés vive en `tests/db/harness/` (`globalSetup.ts`, `env.ts`, `clients.ts`, `factory.ts`, `sql.ts`). `sql.ts` conserva `supabase db query` (una sentencia por llamada) para catálogo y bloques `DO` y sustituye a `tests/db/schema/stack.ts`. No se añade `pg` (DP-15). | Las pruebas de catálogo necesitan SQL de superusuario y la CLI ya es la vía; el resto va por `supabase-js` como cada rol. | Añadir una dependencia `pg`; reescribir los bloques `DO` como llamadas a la API. |
| DD-4 | `globalSetup` ejecuta `supabase start` si hace falta, `supabase db reset` y `runSeed` una vez por ejecución, lee las claves de `supabase status -o env` y las pone en `process.env` solo para esa ejecución, con un `DEMO_PASSWORD` local de pruebas si no está definida. Nunca imprime las claves. | CA-6 sin `.env*` (CLAUDE.md) y arranque reproducible en CI (T2-09). | Exigir un `.env.test` versionado; leer `.env.local`. |
| DD-5 | La factoría `createTicket(kind, overrides)` inserta con el cliente de clave secreta (DA-6 de T2-04) y crea los eventos del estado; los identificadores externos son únicos por llamada (`source = 'test'`, `external_id` aleatorio). No hay limpieza: la base se recrea al empezar. | Sin `TRUNCATE` ni `DELETE` sobre `ticket_events` (DA-4), pruebas independientes del orden (CA-9). | Borrar por prefijo al final de cada prueba. |
| DD-6 | Las pruebas migradas conservan su título, su SQL y sus aserciones (incluido AT-34, que sigue con sus peticiones HTTP); solo cambian el ejecutor (`it` de Vitest) y la ayuda (`sql.ts`). Se compara el recuento (32 títulos con id) antes y después. Excepción prevista por la ficha de T2-10: la prueba de claves REV-04 se amplía a todos los ficheros versionados (CA-18). | HC-13: no relajar pruebas al migrarlas. | Reescribirlas desde cero. |
| DD-7 | Una prueba por rol se escribe contra clientes reales cuando la API lo permite; las que necesitan SQL (privilegios, políticas, triggers con `set local role`) siguen en bloques `DO`. | Cubre ambas caras: lo que ve cada cliente y lo que dice el catálogo. | Solo SQL; solo clientes. |

## 5. Contratos

- **Usa, congelados en `main`:** C-01 (tablas, tipos, `CHECK` y RLS, T2-04) y C-03 (configuración, T1-05).
- **Crea y congela al fusionarse:** **C-02**, la factoría y los clientes de pruebas DB. Su forma es la de DD-3 a DD-5: `getEnv()`, `clientFor(email)`, `anonClient()`, `secretClient()`, `createTicket(kind, overrides)` con `kind` en `pending | failed | llm | manual | resolved | reassigned`, y `sql.query`, `sql.runFile`. IMPLEMENTATION_PLAN §5 ya lo asigna a T2-08; no hay que cambiarlo.
- **No cambia** ningún contrato de función de Postgres (C-05): este cambio no añade migraciones.

## 6. Fuera de alcance

- T2-09 (job de CI con base de datos): cambio `harness` aparte (DM-06).
- Migraciones o cambios de esquema.
- Pruebas de funciones de Postgres (T3-02 a T3-07), que usarán C-02.
- Alinear `docs/` y `.claude/rules/database.md` con DA-3 y DA-7: cambio `docs` derivado de T2-04.
- Verificación en producción tras `db push` (T8-01).

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/TEST_PLAN.md` | v1.8 | pendiente | §3.1: T2-08 en TP-20 y T2-10 en REV-04, porque las pruebas de arnés y de claves pasan a este proyecto. |

TASK_BREAKDOWN y TRACEABILITY_MATRIX son documentos de registro: se actualizan en completion (T2-07, T2-08 y T2-10 «hecha en el cambio T2-07», y se corrige la tabla de tareas sin prueba propia). `README.md` (credenciales demo, CA-5) se edita en completion, la única fase de ejecución en la que el hook de registro lo permite (DA-6).

## 8. Decisiones abiertas

> **DA-1.** ¿De dónde saca el seed la clave secreta y la URL? **Propuesta:** de `process.env`, que `npm run seed` rellena desde `.env.local` con `--env-file-if-exists`, y el arnés desde `supabase status -o env`; así nadie lee `.env*` desde el código del arnés ni se versiona ninguna clave. Alternativa: un fichero `.env.test` local no versionado.

> **DA-2.** ¿Qué `DEMO_PASSWORD` usa el arnés cuando no hay una definida? **Propuesta:** un valor local de pruebas fijado en `globalSetup` (es una contraseña de demostración, SECURITY_SPEC §8), que solo existe para esa ejecución y nunca se aplica a producción. Alternativa: exigir la variable y fallar sin ella.

> **DA-3.** ¿Dónde acaba `tests/db/schema/stack.ts`? **Propuesta:** se mueve a `tests/db/harness/sql.ts` y se borra, con las pruebas migradas apuntando al nuevo módulo, en el mismo cambio. Alternativa: dejarlo y que el arnés lo reutilice.

> **DA-4.** ¿AT-34 se migra tal cual o se reescribe con el cliente de Supabase? **Propuesta:** tal cual, con sus peticiones HTTP, para no cambiar aserciones al mover el ejecutor (DD-6). Alternativa: reescribirla con `signUp` y `signInAnonymously`.

> **DA-5.** ¿Se pide la revisión de seguridad aunque el cambio no crea superficie de producción? **Propuesta:** sí (`security_review: required`), por la clave secreta del seed y de la factoría y por ser un cambio con SEC críticos (HC-21).

> **DA-6.** ¿Cuándo se edita el README con las credenciales demo (CA-5)? **Propuesta:** en completion, porque el hook de registro solo permite editar el README en specification, planning y completion y antes de la aprobación solo se confirman `changes/` y `docs/`; REV-04 lo comprueba allí. Alternativa: una tarea de implementación, que exigiría permitir el README en esa fase (un cambio `harness`).

> **DA-7.** ¿Se acepta que las tareas P7 a P9 (pruebas con clientes reales y auditoría de catálogo) tengan un RED provocado a propósito, porque el esquema que prueban ya cumple lo pedido? **Propuesta:** sí, con títulos distintos de los de P5 y P6 (llevan «cliente real» o «auditoría» tras el id) para no duplicar pruebas; el RED es una expectativa invertida que el CLI registra como fallo y se corrige en GREEN. Alternativa: fundirlas con P5 y P6 y no registrar RED.

> **DA-8.** ¿Quién arranca la pila local? **Propuesta:** `globalSetup` ejecuta `supabase start` si `supabase status` falla y, si Docker no está disponible, aborta con un mensaje claro; en CI, T2-09 la arranca antes. Alternativa: exigir que la pila esté arrancada y fallar si no.
