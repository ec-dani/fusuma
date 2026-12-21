# Especificación · T2-01 · Supabase local, tipos enumerados, profiles y categories

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Que cualquier sesión levante con el Supabase CLI una base de datos local reproducible y sin registro público, con los siete tipos enumerados y las tablas `profiles` y `categories` de DATA_MODEL, recreables desde cero con `supabase db reset` ([01-discovery.md](01-discovery.md)). Cambio agrupado de DM-10: T2-01, T2-02 y T2-03, cada una con su tarea en el plan, su propia migración (DP-02) y, como pide DM-10, «su TDD», con pruebas de comprobación versionadas que fallan antes de la migración y pasan después (DA-1).

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RNF-02 | Esquema como migraciones SQL, recreable desde cero (aquí, la primera parte; el seed es T2-07). | Existente | FUNCTIONAL_REQUIREMENTS |
| RF-27 | Sin registro público. | Existente | FUNCTIONAL_REQUIREMENTS |
| SEC-05 | Registro público desactivado, también en local (`supabase/config.toml`). | Existente | SECURITY_SPEC §2, §10 |
| RN-02 | Cada categoría tiene un único responsable (`categories.owner_id NOT NULL`). | Existente | DOMAIN_MODEL |
| RF-13 | Categorías con responsable como base del enrutado (solo la tabla; el comportamiento es de F3). | Existente | FUNCTIONAL_REQUIREMENTS |
| DATA_MODEL §2, §3.1, §3.2 | Valores de los tipos y columnas, FK, `UNIQUE` y `CHECK` de las dos tablas. | Existente | DATA_MODEL |
| DATA_MODEL §8 | Orden de migraciones; RLS activado en la migración que crea cada tabla. | Modificado (DA-2) | DATA_MODEL §8 (§7) |

## 3. Criterios de aceptación

Las pruebas de este cambio son ficheros versionados en `tests/db/schema/` que se ejecutan con `node --test` contra la pila local (DA-1, DD-7). Cada prueba se titula con su id (`test('AT-41 …')`), que es lo que HC-08 busca. Las de las migraciones consultan el catálogo con `supabase db query` (una sentencia por llamada, salida JSON con `--agent no -o json`) y comparan el resultado con DATA_MODEL en TypeScript; los casos de CA-8 van en un único bloque `DO` de SQL que falla con la lista de discrepancias. No sustituyen al arnés C-02 (T2-08): T2-10 automatiza AT-34, AT-41 y TP-04 sobre él y puede absorberlas.

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado el repositorio, cuando se lista `supabase/`, entonces existe `supabase/config.toml` y no existe `config.json` ni `config.jsonc`, que tendrían precedencia sobre el TOML. | AT-34 | DB |
| CA-2 | Dado `supabase/config.toml`, cuando se lee, entonces tiene `enable_signup = false` y `enable_anonymous_sign_ins = false` en `[auth]`, y `enabled = true` en `[auth.email]`, para que el inicio de sesión con email siga disponible (RF-27). En el CLI 3.7.0, `[auth] enable_signup` bloquea todo registro nuevo, también por email; `[auth.email]` ya no tiene clave `enable_signup` (DD-8). | AT-34 | DB |
| CA-3 | Dada la pila local arrancada, cuando se llama a `POST /auth/v1/signup` con la clave publicable local, con email y contraseña y también sin ellos (registro anónimo), entonces ambas respuestas tienen estado HTTP 4xx y el número de filas de `auth.users` no cambia. El `error_code` devuelto se registra como evidencia. | AT-34 | DB |
| CA-4 | Dado un clon sin base de datos, cuando se ejecutan `supabase start` y `supabase db reset`, entonces ambos terminan con código 0, también con `migrations/` vacía (antes de P2). | AT-41 | DB |
| CA-5 | Dada la base recreada, cuando se consultan `pg_type` y `pg_enum` del esquema `public`, entonces existen exactamente los siete tipos de DATA_MODEL §2, con sus valores en inglés y en el mismo orden. | AT-41 | DB |
| CA-6 | Dada la base recreada, cuando se consultan `information_schema.columns` y `pg_constraint`, entonces `profiles` tiene las columnas, tipos, nulabilidad, valor por defecto, PK, FK a `auth.users(id)` `ON DELETE CASCADE` y `CHECK` `profiles_full_name_length` de DATA_MODEL §3.1. | AT-41 | DB |
| CA-7 | Dada la base recreada, cuando se consultan las mismas vistas de catálogo, entonces `categories` tiene `code` PK con `CHECK` `categories_code_format`, `name` `NOT NULL UNIQUE`, `owner_id` `NOT NULL` con FK a `profiles(id)` `ON DELETE RESTRICT` y `sort_order smallint NOT NULL UNIQUE` (DATA_MODEL §3.2, RN-02). | AT-41 | DB |
| CA-8 | Dada la base recreada, con un usuario de prueba en `auth.users` creado dentro de una transacción que se deshace al final, cuando se ejecuta cada sentencia de la tabla de abajo, entonces obtiene el resultado indicado. | AT-41 | DB |
| CA-9 | Dada la base recreada, cuando se consulta `pg_class.relrowsecurity` y `pg_policies`, entonces `profiles` y `categories` tienen RLS activado y ninguna política (DA-2). | TP-04 | DB |
| CA-10 | Dada la base recreada, cuando se consulta `supabase_migrations.schema_migrations` (lo que `db reset` aplicó desde `supabase/migrations/`), entonces hay exactamente dos migraciones con el prefijo de fecha de `supabase migration new`: `*_enum_types.sql` (T2-02) y, después, `*_profiles_categories.sql` (T2-03). | AT-41 | DB |
| CA-11 | Dado el README, cuando se lee la sección «Arranque local», entonces explica el requisito de Docker, cómo arrancar, recrear y parar Supabase local (`supabase start`, `supabase db reset`, `supabase stop`), cómo ejecutar las pruebas de `tests/db/schema/` y que hay una sola pila local por máquina, compartida entre worktrees. Se revisa como parte de REV-04, que cubre las secciones del README. | REV-04 | REV |
| CA-12 | Dado el repositorio, cuando se ejecuta `git ls-files supabase tests/db`, entonces no aparece ningún fichero de entorno; `supabase/.gitignore` ignora los `.env*` locales del CLI; y ni `config.toml` ni las pruebas contienen claves, que las pruebas leen en tiempo de ejecución de `supabase status` (skill `supabase-security` §6). | REV-04 | REV |

Sentencias de CA-8 (código SQLSTATE esperado, o «pasa»):

| # | Sentencia | Resultado |
| --- | --- | --- |
| 1 | Perfil con `full_name` de 1 carácter | pasa |
| 2 | Perfil con `full_name` de 120 caracteres con tildes («Lucía…») | pasa |
| 3 | Perfil con `full_name` vacío | `23514` |
| 4 | Perfil con `full_name` de 121 caracteres | `23514` |
| 5 | Perfil con `full_name` nulo | `23502` |
| 6 | Perfil con `role` nulo | `23502` |
| 7 | Perfil con `role = 'superuser'` | `22P02` |
| 8 | Perfil con `id` que no existe en `auth.users` | `23503` |
| 9 | Perfil duplicado (mismo `id`) | `23505` |
| 10 | Perfil sin `created_at` explícito | pasa y toma `now()` |
| 11 | Categoría válida (`code = 'reservas'`) | pasa |
| 12 | Categoría con `code` vacío, con mayúscula (`Reservas`) o con guion (`re-servas`) | `23514` cada una |
| 13 | Categoría con `name` o `sort_order` repetidos | `23505` cada una |
| 14 | Categoría con `name`, `owner_id` o `sort_order` nulos | `23502` cada una |
| 15 | Categoría con `owner_id` que no existe en `profiles` | `23503` |
| 16 | Borrar un perfil que es responsable de una categoría | `23503` (`ON DELETE RESTRICT`) |
| 17 | Borrar de `auth.users` un usuario con perfil y sin categorías | pasa y su perfil desaparece (`ON DELETE CASCADE`) |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Configuración en `supabase/config.toml`, generada con `supabase init` y convertida con `supabase config convert --to toml` si el CLI crea `config.jsonc` (borrando el `.bak` que deja). | La ficha de T2-01, SECURITY_SPEC §2 y ARCHITECTURE nombran `config.toml`; el CLI 3.x lo sigue admitiendo. Evita cambiar tres documentos por un formato. | `config.jsonc` (formato por defecto desde CLI 3.4): obligaría a actualizar SECURITY_SPEC, TASK_BREAKDOWN y la skill `supabase-security` sin beneficio funcional. |
| DD-2 | `project_id = "fusuma"`; `db.major_version` el que genere `supabase init` con el CLI 3.7.0. En completion se anota en la ficha de T8-01 de TASK_BREAKDOWN, para que el proyecto de producción use la misma versión mayor. | Paridad local y producción; la ficha de T8-01 es lo que leerá la sesión que la haga, no la bitácora de este cambio. | Elegir ahora una versión distinta de la del CLI: sin motivo. Escribirlo en DEPLOYMENT_PLAN: documento normativo que aún no tiene sección para ello. |
| DD-3 | `[db.seed] enabled = false`. | El seed es `npm run seed` con la API de administración de Auth (DATA_MODEL §7, T2-07), no un `seed.sql`; así `db reset` no busca un fichero que no existe ni hay dos caminos de seed. | Dejar `seed.sql` vacío: dos mecanismos de seed y confusión en T2-07. |
| DD-4 | `CHECK` con nombre explícito: `profiles_full_name_length` y `categories_code_format`. `UNIQUE` y FK con los nombres por defecto de Postgres (`<tabla>_<columna>_key`, `<tabla>_<columna>_fkey`). | Un nombre estable y legible en el mensaje de error y en las pruebas, que no cambia si se reescribe la expresión. | Nombres automáticos en los `CHECK` (`profiles_full_name_check`): dependen de cómo los genere Postgres. |
| DD-5 | Longitud con `char_length(full_name) between 1 and 120`; formato con `code ~ '^[a-z_]+$'`. | Traducción literal de DATA_MODEL §3.1 («1 a 120 caracteres») y §3.2 («solo `[a-z_]`», que con `+` excluye la cadena vacía). `char_length` cuenta caracteres y no bytes (nombres con tildes, CA-8 #2). | `octet_length`: «Lucía» contaría de más. Recortar espacios: DATA_MODEL no lo pide; sería ampliar el alcance. |
| DD-6 | Migraciones sin `IF NOT EXISTS`. | Se aplican una vez y en orden (DP-02); `IF NOT EXISTS` ocultaría un esquema inesperado. | Migraciones idempotentes: esconden errores de orden. |
| DD-8 | El registro se desactiva solo con `[auth] enable_signup = false`. | En el `config.toml` que genera el CLI 3.7.0, `[auth.email]` no tiene `enable_signup` y su comentario remite a `[auth]`; CA-3 comprueba el comportamiento contra Auth. Se descubrió al implementar P1 y motivó el `reopen` del 20/12/2026. | Añadir a mano `[auth.email] enable_signup = false`: clave que esta versión ya no documenta, con riesgo de que se ignore o de que `supabase start` la rechace. Desactivar `[auth.email] enabled`: impediría también el inicio de sesión. |
| DD-7 | Pruebas en `tests/db/schema/` con el ejecutor `node:test` (`node --test <fichero>`), en TypeScript que Node 24 ejecuta sin compilar, solo con módulos de Node (`node:test`, `node:assert`, `node:child_process`, `node:fs`, `fetch`): `at-34-local-auth.test.ts` (configuración, Auth y secretos: CA-1 a CA-4, CA-12), `at-41-enum-types.test.ts` con `at-41-enum-types.sql` (CA-5) y `at-41-profiles-categories.test.ts` con `at-41-profiles-categories.sql` (CA-6 a CA-10, con pruebas tituladas AT-41 y TP-04). `supabase db query` admite una sola sentencia por llamada, así que: `at-41-enum-types.sql` es una sola `select` que devuelve el catálogo en JSON y la prueba lo compara con DATA_MODEL; el catálogo de CA-6, CA-7, CA-9 y CA-10 se consulta con sentencias sueltas desde la prueba; y `at-41-profiles-categories.sql` es un único bloque `DO` que ejecuta cada caso de CA-8 en un subbloque, captura su `SQLSTATE` con `EXCEPTION WHEN`, deshace todos los datos con una excepción controlada al final y lanza `RAISE EXCEPTION` con la lista de discrepancias si alguna hay (código de salida distinto de 0). Cada prueba arranca la pila si `supabase status` dice que no está en marcha y hace `supabase db reset` antes de comprobar. La clave publicable local se lee de `supabase status -o json` en tiempo de ejecución. Deben pasar `npm run typecheck` (target ES2017, `module: esnext`, `@types/node`) y `npm run lint`, sin sintaxis que el type stripping no admita (`enum`, `namespace`). | Pruebas reproducibles por cualquier sesión y por el revisor, con RED → GREEN real, sin dependencias ni configuración nuevas (DP-15) y sin chocar con la configuración de Vitest que añade T1-04 en el carril L3; es el mismo ejecutor que usa el harness (TP-19). `tests/db/` es la carpeta de las pruebas DB (ARCHITECTURE §4) y es del carril L1. | Vitest (ya instalado y reconocido por el harness): su configuración llega con T1-04 en otro carril y podría excluir estos ficheros. Scripts sin `test(...)`: HC-08 no los reconoce como pruebas. |

## 5. Contratos

- **Usa:** ninguno.
- **Crea:** la primera parte de **C-01** (tipos de DATA_MODEL §2 y tablas `profiles` y `categories` de §3.1 y §3.2 con sus `CHECK` y RLS activado). C-01 se congela al fusionarse T2-06 (IMPLEMENTATION_PLAN §5); hasta entonces solo puede cambiar en un cambio aprobado que actualice antes DATA_MODEL.
- **No cambia** ningún contrato existente. No crea ni anticipa C-02: las pruebas de `tests/db/schema/` no ofrecen clientes ni factoría.

## 6. Fuera de alcance

- `tickets`, `ticket_events`, índices, triggers, esquema `private`, funciones auxiliares, políticas RLS y privilegios de tablas: cambio agrupado `T2-04`.
- Seed (`npm run seed`), credenciales demo y su sección del README: T2-07.
- Arnés DB (C-02), `npm run test:db` y la automatización de AT-34, AT-41 y TP-04 en Vitest: T2-08, T2-09 y T2-10.
- Proyecto de producción, `supabase link` y `supabase db push`: Dani (DP-16, T8-01).
- Clientes de Supabase en la aplicación, variables de entorno y `.env.example`: T1-05 y F2 posteriores.
- `package.json`: sin cambios (ni scripts ni dependencias).
- Aislar la pila local por worktree (puertos o `project_id` distintos): se anota como trabajo nuevo si la ráfaga lo necesita.

**Consecuencias en el registro del proyecto, que se escriben en completion:** con DA-2, las fichas de T2-04 y T2-05 de TASK_BREAKDOWN pasan a activar RLS al crear su tabla, y la de T2-06 queda con políticas, privilegios y la comprobación de RLS en las cuatro tablas; la ficha de T8-01 recoge la versión mayor de Postgres (DD-2); T2-01, T2-02 y T2-03 quedan «**Estado:** hecha en el cambio T2-01» (DM-10).

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/DATA_MODEL.md` | v1.2 | v1.3 | §8, pasos 2 y 3: RLS se activa en la migración que crea cada tabla; políticas y privilegios siguen en el paso 3 (DA-2). |
| `docs/TEST_PLAN.md` | v1.7 | v1.8 | §3.1: T2-01 en las filas de AT-34, AT-41 y TP-04, porque este cambio escribe una primera versión de esas pruebas (DA-1, DD-7); T2-10 sigue automatizándolas sobre C-02. |

El README (sección «Arranque local», CA-11) y TASK_BREAKDOWN no son documentos normativos: se escriben en completion, que es cuando el harness permite editarlos.

## 8. Decisiones abiertas

> **DA-1.** ¿Cómo tiene T2-02 y T2-03 «su TDD» (DM-10: «su plan tiene una tarea P por cada tarea del backlog, con su TDD») si sus fichas citan AT-41, que necesita el seed (T2-07) y el arnés DB (T2-08), aún inexistentes? DEFINITION_OF_DONE §4.1 solo exime a T2-04 a T2-06 y dice «ninguna otra tarea». **Propuesta:** TDD real con pruebas versionadas en `tests/db/schema/` con `node --test` (DD-7): scripts SQL de aserción ejecutados con `supabase db query -f` desde pruebas tituladas con su id, y una prueba de Node para la configuración y Auth. Fallan antes de cada migración o de la configuración (RED) y pasan después (GREEN); no añaden dependencias ni tocan DEFINITION_OF_DONE; T2-10 puede absorberlas en Vitest. **Alternativas:** (a) extender la excepción de §4.1 a T2-02 y T2-03 con `db reset` y consultas de catálogo como evidencia no versionada: menos trabajo, pero contradice DM-10 y el «ninguna otra tarea» de §4.1; (b) pgTAP con `supabase test db`: herramienta estándar, pero una segunda tecnología de pruebas DB que TEST_PLAN, T2-09 y la skill `tdd-workflow` tendrían que recoger.

> **DA-2.** ¿Se activa RLS en `profiles` y `categories` al crearlas o en la migración de RLS de T2-06, como decía DATA_MODEL §8 v1.2? Si se espera, entre la fusión de este cambio y la de `T2-04` las dos tablas existen en `public` sin RLS y con los privilegios por defecto que Supabase da a `anon`. **Propuesta:** activarlo en la misma migración que crea cada tabla (sin políticas: deniega todo por la API de datos) y dejar políticas y privilegios en T2-06; lo mismo para `tickets` y `ticket_events` en el cambio `T2-04`. Coste nulo, ninguna tabla de `public` queda abierta en ningún momento y TP-04 lo exigirá de todos modos; la skill `supabase-security` §3 admite las dos opciones. `docs/DATA_MODEL.md` v1.3 ya refleja la propuesta: si eliges la alternativa, `reopen` y se revierte ese cambio. **Alternativa:** seguir el orden literal de v1.2 y aceptar la ventana sin RLS, que hoy solo existe en local porque no hay producción hasta T8-01.

> **DA-3.** DEFINITION_OF_DONE §3.1 pide que «`supabase db reset` y el seed funcionan desde cero (AT-41)», pero el seed es T2-07 (carril L3) y no existe todavía. **Propuesta:** en este cambio se comprueba solo `db reset`; el punto del seed se cumple en T2-07, que lo tiene en su propia ficha, sin tocar DEFINITION_OF_DONE. **Alternativa:** que T2-01 espere a T2-07, lo que retrasa la ruta crítica sin ganar nada.
