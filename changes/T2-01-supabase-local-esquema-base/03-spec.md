# Especificación · T2-01 · Supabase local, tipos enumerados, profiles y categories

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Que cualquier sesión levante con el Supabase CLI una base de datos local reproducible y sin registro público, con los siete tipos enumerados y las tablas `profiles` y `categories` de DATA_MODEL, recreables desde cero con `supabase db reset` ([01-discovery.md](01-discovery.md)). Cambio agrupado de DM-10: T2-01, T2-02 y T2-03, cada una con su tarea en el plan y su propia migración (DP-02).

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RNF-02 | Esquema como migraciones SQL, recreable desde cero (aquí, la primera parte; el seed es T2-07). | Existente | FUNCTIONAL_REQUIREMENTS |
| RF-27 | Sin registro público. | Existente | FUNCTIONAL_REQUIREMENTS |
| SEC-05 | Registro público desactivado, también en local (`supabase/config.toml`). | Existente | SECURITY_SPEC §2, §10 |
| RN-02 | Cada categoría tiene un único responsable (`categories.owner_id NOT NULL`). | Existente | DOMAIN_MODEL |
| RF-13 | Categorías con responsable como base del enrutado (solo la tabla; el comportamiento es de F3). | Existente | FUNCTIONAL_REQUIREMENTS |
| DATA_MODEL §2, §3.1, §3.2 | Valores de los tipos y columnas, FK, `UNIQUE` y `CHECK` de las dos tablas. | Existente | DATA_MODEL |
| DATA_MODEL §8 | Orden de migraciones; RLS activado al crear cada tabla. | Modificado (DA-2) | DATA_MODEL §8 (§7) |
| DEFINITION_OF_DONE §4.1 | La excepción de las migraciones de F2 cubre también T2-02 y T2-03. | Modificado (DA-1) | DEFINITION_OF_DONE §4.1 (§7) |

## 3. Criterios de aceptación

Las comprobaciones de catálogo se hacen con `supabase db query` contra la base local tras `supabase db reset`; su salida literal queda en `07-verification.md` (DEFINITION_OF_DONE §4.1 v1.3).

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado el repositorio, cuando se lista `supabase/`, entonces existe `supabase/config.toml` versionado y no existe `config.json` ni `config.jsonc` (que tendrían precedencia sobre el TOML). | AT-41 | DB |
| CA-2 | Dado `supabase/config.toml`, cuando se lee, entonces `[auth] enable_signup = false`, `[auth.email] enable_signup = false` y `[auth] enable_anonymous_sign_ins = false`. | AT-34 | DB |
| CA-3 | Dada la pila local arrancada, cuando se llama a `POST /auth/v1/signup` con la clave publicable local, entonces el registro se rechaza y no se crea ningún usuario en `auth.users`. | AT-34 | DB |
| CA-4 | Dado un clon limpio sin migraciones aplicadas, cuando se ejecutan `supabase start` y `supabase db reset`, entonces ambos terminan con código 0. Con la carpeta `migrations/` vacía (antes de P2) también terminan con 0. | AT-41 | DB |
| CA-5 | Dada la base recreada, cuando se consultan `pg_type` y `pg_enum` del esquema `public`, entonces existen exactamente los siete tipos de DATA_MODEL §2 con sus valores, en inglés y en el mismo orden. | AT-41 | DB |
| CA-6 | Dada la base recreada, cuando se consultan `information_schema.columns` y `pg_constraint`, entonces `profiles` tiene las columnas, tipos, nulabilidad, valor por defecto, PK, FK a `auth.users(id)` `ON DELETE CASCADE` y `CHECK` de longitud 1 a 120 de DATA_MODEL §3.1. | AT-41 | DB |
| CA-7 | Dada la base recreada, cuando se consultan las mismas vistas de catálogo, entonces `categories` tiene `code` PK con `CHECK` `^[a-z_]+$`, `name` `NOT NULL UNIQUE`, `owner_id` `NOT NULL` con FK a `profiles(id)` `ON DELETE RESTRICT` y `sort_order smallint NOT NULL UNIQUE` (DATA_MODEL §3.2, RN-02). | AT-41 | DB |
| CA-8 | Dada la base recreada, cuando se ejecutan sentencias que violan cada restricción de CA-6 y CA-7 (nombre vacío y de 121 caracteres, código con mayúscula o guion, nombre o `sort_order` repetidos, `owner_id` nulo o inexistente, borrar un perfil con categorías), entonces cada una falla con el código de Postgres esperado (`23514`, `23505`, `23502`, `23503`), dentro de una transacción que se deshace. | AT-41 | DB |
| CA-9 | Dada la base recreada, cuando se consulta `pg_class.relrowsecurity`, entonces `profiles` y `categories` tienen RLS activado, sin políticas (DA-2). | TP-04 | DB |
| CA-10 | Dada la carpeta `supabase/migrations/`, cuando se lista, entonces hay exactamente dos ficheros nuevos con el prefijo de fecha de `supabase migration new`: uno de tipos (T2-02) y otro de `profiles` y `categories` (T2-03), en ese orden. | AT-41 | DB |
| CA-11 | Dado el README, cuando se lee la sección «Arranque local», entonces explica cómo arrancar, recrear y parar Supabase local (`supabase start`, `supabase db reset`, `supabase stop`), el requisito de Docker y que hay una sola pila local por máquina, compartida entre worktrees. | REV-04 | REV |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Configuración en `supabase/config.toml`, generada con `supabase init` y convertida con `supabase config convert --to toml` si el CLI crea `config.jsonc`. | La ficha de T2-01, SECURITY_SPEC §2 y ARCHITECTURE nombran `config.toml`; el CLI 3.x lo sigue admitiendo. Evita cambiar tres documentos por un formato. | `config.jsonc` (formato por defecto desde CLI 3.4): obligaría a actualizar SECURITY_SPEC, TASK_BREAKDOWN y la skill `supabase-security` sin beneficio funcional. |
| DD-2 | `project_id = "fusuma"`; `db.major_version` el que genere `supabase init` con el CLI 3.7.0, anotado con `note` para que T8-01 cree el proyecto de producción con la misma versión mayor. | Paridad local y producción (IR nuevo de 02-impact). | Elegir ahora una versión distinta de la del CLI: sin motivo. |
| DD-3 | `[db.seed] enabled = false`. | El seed es `npm run seed` con la API de administración de Auth (DATA_MODEL §7, T2-07), no un `seed.sql`; así `db reset` no busca un fichero que no existe ni hay dos caminos de seed. | Dejar `seed.sql` vacío: dos mecanismos de seed y confusión en T2-07. |
| DD-4 | Restricciones con nombre explícito: `profiles_full_name_length`, `categories_code_format`, y los `UNIQUE` y FK con los nombres por defecto de Postgres (`<tabla>_<columna>_key`, `<tabla>_<columna>_fkey`). | Las funciones de F3 y las pruebas de T2-10 citan restricciones por nombre; un nombre estable evita depender del que invente Postgres para los `CHECK`. | Nombres automáticos en los `CHECK` (`profiles_full_name_check`): frágiles si se reescribe la expresión. |
| DD-5 | Longitud con `char_length(full_name) between 1 and 120`; formato con `code ~ '^[a-z_]+$'`. | Traducción literal de DATA_MODEL §3.1 («1 a 120 caracteres») y §3.2 («solo `[a-z_]`», que con `+` excluye la cadena vacía). `char_length` cuenta caracteres y no bytes (nombres con tildes). | `length()` sobre bytes u `octet_length`: «Lucía» contaría de más. Recortar espacios: DATA_MODEL no lo pide; sería ampliar el alcance. |
| DD-6 | Cada migración en una transacción implícita del CLI, sin `IF NOT EXISTS`. | Las migraciones se aplican una vez y en orden (DP-02); `IF NOT EXISTS` ocultaría un esquema inesperado. | Migraciones idempotentes: esconden errores de orden. |

## 5. Contratos

- **Usa:** ninguno.
- **Crea:** la primera parte de **C-01** (tipos de DATA_MODEL §2 y tablas `profiles` y `categories` de §3.1 y §3.2 con sus `CHECK`). C-01 se congela al fusionarse T2-06 (IMPLEMENTATION_PLAN §5); hasta entonces solo puede cambiar en un cambio aprobado que actualice antes DATA_MODEL.
- **No cambia** ningún contrato existente.

## 6. Fuera de alcance

- `tickets`, `ticket_events`, índices, triggers, esquema `private`, funciones auxiliares, políticas RLS y privilegios de tablas: cambio agrupado `T2-04`.
- Seed (`npm run seed`), credenciales demo y su sección del README: T2-07.
- Arnés DB (C-02), `npm run test:db`, pruebas de comportamiento automatizadas de AT-34, AT-41 y TP-04: T2-08, T2-09 y T2-10.
- Proyecto de producción, `supabase link` y `supabase db push`: Dani (DP-16, T8-01).
- Clientes de Supabase en la aplicación, variables de entorno y `.env.example`: T1-05 y F2 posteriores.
- `package.json`: sin cambios (ni scripts ni dependencias).
- Aislar la pila local por worktree (puertos o `project_id` distintos): se anota como trabajo nuevo si la ráfaga lo necesita.

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/DEFINITION_OF_DONE.md` | v1.2 | v1.3 | §4.1: la excepción de las migraciones de F2 cubre T2-02 y T2-03 (cambio `T2-01`) además de T2-04 a T2-06, con consulta de catálogo como evidencia (DA-1). |
| `docs/DATA_MODEL.md` | v1.2 | v1.3 | §8, paso 3: RLS se activa en la migración que crea cada tabla; políticas y privilegios siguen en el paso 3 (DA-2). |

El README (sección «Arranque local», CA-11) no es un documento normativo: se escribe en completion, que es cuando el harness permite editarlo.

## 8. Decisiones abiertas

> **DA-1.** ¿Cómo se aplica TDD a T2-02 y T2-03? Sus fichas citan AT-41, que necesita el seed (T2-07) y el arnés DB (T2-08), aún inexistentes; DEFINITION_OF_DONE §4.1 exime solo a T2-04 a T2-06 y dice «ninguna otra tarea», mientras DM-10 e IR-15 razonan como si toda la cadena de migraciones de F2 estuviera exenta. **Propuesta:** extender la excepción de §4.1 a T2-02 y T2-03 (`TDD: no aplica`), con `supabase db reset` en verde y consultas de catálogo y de restricciones (CA-5 a CA-9) cuya salida literal se guarda en `07-verification.md`; las pruebas automatizadas llegan con T2-10, como para el resto de la cadena. Es lo que DM-10 ya daba por hecho, no añade tecnología y no deja nada sin comprobar. **Alternativa:** TDD real con pgTAP (`supabase test db`, pruebas en `supabase/tests/`), sin dependencias npm nuevas, pero introduce una segunda tecnología de pruebas DB junto a la de C-02 que TEST_PLAN, T2-09 (CI) y la skill `tdd-workflow` tendrían que recoger.

> **DA-2.** ¿Se activa RLS en `profiles` y `categories` al crearlas o en la migración de RLS de T2-06, como dice el paso 3 de DATA_MODEL §8? Si se espera, entre la fusión de este cambio y la de `T2-04` las dos tablas existen en `public` sin RLS y con los privilegios por defecto que Supabase da a `anon`. **Propuesta:** activarlo en la misma migración que crea cada tabla (sin políticas: deniega todo por la API de datos) y dejar políticas y privilegios en T2-06; aplicado también a `tickets` y `ticket_events` en el cambio `T2-04`. Coste nulo, ninguna tabla de `public` queda abierta en ningún momento y TP-04 lo exigirá de todos modos. La skill `supabase-security` §3 ya admite las dos opciones. **Alternativa:** seguir el orden literal de §8, aceptando la ventana sin RLS, que hoy solo existe en local porque no hay producción hasta T8-01.
