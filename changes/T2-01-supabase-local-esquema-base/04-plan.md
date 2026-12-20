# Plan · T2-01 · Supabase local, tipos enumerados, profiles y categories

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Este fichero no cambia tras la aprobación: el progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Tres tareas, una por tarea del backlog del grupo (DM-10), en el orden de la cadena: configuración del CLI (T2-01), migración de tipos (T2-02) y migración de tablas (T2-03), cada una con su propia migración (DP-02) creada con `supabase migration new`.

Las tres con TDD (DA-1, DD-7). En cada una se escribe primero la prueba en `tests/db/schema/`, se ejecuta con su `Comando` y falla por la razón esperada (RED: registro abierto, tipos inexistentes, tablas inexistentes); después la configuración o la migración mínima la pone en verde (GREEN). Los `Comando` empiezan con `supabase db reset` para que cada ejecución parta de una base recreada desde cero. Sin lógica que refactorizar más allá de nombres y comentarios del SQL.

Niveles: solo DB (Supabase local con Docker). Sin pruebas U ni E2E: no hay código de aplicación.

El README («Arranque local», CA-11) se escribe en completion, porque el harness solo permite editarlo en specification, planning o completion (HARNESS_SPEC §11) y antes de la aprobación solo se confirman `changes/` y `docs/`. Lo escribe P1 con los comandos ya comprobados: P1 deja anotados con `note` los comandos exactos y la versión de Postgres, y la revisión REV-04 de esa sección se hace en completion.

## 2. Tareas

### P1 · Supabase local con registro público desactivado (T2-01)

- **Depende de:** —
- **Ficheros:** `supabase/config.toml`, `supabase/.gitignore`, `tests/db/schema/at-34-local-auth.ts`
- **Pruebas:** AT-34, REV-04
- **Comando:** `supabase start && supabase db reset && node tests/db/schema/at-34-local-auth.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** RED: con el `config.toml` que genera `supabase init` (registro abierto), `at-34-local-auth.ts` falla porque el `signUp` se acepta. GREEN: con `project_id = "fusuma"`, `enable_signup = false` en `[auth]` y `[auth.email]`, `enable_anonymous_sign_ins = false` y `[db.seed] enabled = false` (DD-1 a DD-3), la prueba pasa: CA-1, CA-2 y CA-3 se cumplen y `auth.users` no cambia; `supabase start` y `supabase db reset` terminan en 0 sin migraciones (CA-4); `git ls-files supabase tests/db` no muestra ficheros de entorno y ni la configuración ni la prueba contienen claves (CA-12). Quedan anotados con `note` los comandos de arranque y la versión de `db.major_version`, para el README y la ficha de T8-01 en completion (CA-11, DD-2).

### P2 · Migración de los siete tipos enumerados (T2-02)

- **Depende de:** P1
- **Ficheros:** `supabase/migrations/*_enum_types.sql`, `tests/db/schema/at-41-enum-types.sql`
- **Pruebas:** AT-41
- **Comando:** `supabase db reset && supabase db query -f tests/db/schema/at-41-enum-types.sql`
- **TDD:** obligatorio
- **DoD:** §2, §3.1
- **Hecho cuando:** RED: sin la migración, `at-41-enum-types.sql` falla porque los tipos no existen. GREEN: la migración, creada con `supabase migration new enum_types`, define los siete tipos de DATA_MODEL §2 y la prueba pasa: exactamente esos siete tipos en `public`, con sus valores en el orden de DATA_MODEL §2 (CA-5).

### P3 · Migración de `profiles` y `categories` con RLS activado (T2-03)

- **Depende de:** P2
- **Ficheros:** `supabase/migrations/*_profiles_categories.sql`, `tests/db/schema/at-41-profiles-categories.sql`
- **Pruebas:** AT-41, TP-04
- **Comando:** `supabase db reset && supabase db query -f tests/db/schema/at-41-profiles-categories.sql`
- **TDD:** obligatorio
- **DoD:** §2, §3.1
- **Hecho cuando:** RED: sin la migración, `at-41-profiles-categories.sql` falla porque las tablas no existen. GREEN: la migración, creada con `supabase migration new profiles_categories`, crea las dos tablas de DATA_MODEL §3.1 y §3.2 con las restricciones con nombre de DD-4 y DD-5 y activa RLS en ambas sin políticas (DA-2), y la prueba pasa: catálogo de CA-6, CA-7 y CA-9, las 17 sentencias de CA-8 con su resultado, todo dentro de una transacción deshecha; `supabase/migrations/` contiene exactamente los dos ficheros de CA-10, en orden.

## 3. Orden y paralelismo

P1 → P2 → P3, en serie: cada migración necesita la anterior (los tipos antes que las tablas) y todas la configuración del CLI. Ninguna se puede paralelizar; tampoco tiene sentido, porque cada una cabe en menos de una hora.

## 4. Riesgos del plan

| Riesgo | Qué se hará |
| --- | --- |
| `supabase init` con el CLI 3.7.0 crea `config.jsonc` en lugar de `config.toml`. | `supabase config convert --to toml` y borrar el `.bak` (DD-1); la prueba de P1 comprueba que solo queda el TOML (CA-1). |
| `supabase db query -f` no termina con código distinto de 0 cuando el script lanza `RAISE EXCEPTION`, o no admite `begin`/`rollback` en el fichero. | Comprobarlo en el primer RED de P2. Si no se cumple, parar y `reopen T2-01 --to planning` con otra forma de ejecutar el SQL (por ejemplo, `psql` dentro del contenedor de la base de datos), sin cambiar los criterios. |
| Otra pila Supabase local (otro worktree, otro proyecto) ocupa los puertos por defecto. | Si la arrancó esta sesión, `supabase stop`; si no, no tocarla, `block` y avisar a Dani. |
| Docker Desktop no está arrancado o no tiene memoria suficiente. | `block T2-01 --reason …` y avisar a Dani; ninguna tarea se marca como hecha sin su `Comando` en verde. |
| La clave `enable_signup` de `[auth.email]` u otra cambia de nombre en el CLI 3.x (como `[inbucket]` → `[local_smtp]`). | Usar los nombres que genera `supabase init` de esa versión; si alguna de CA-2 no existe, parar y `reopen` a specification, porque cambia el criterio. |
| Node 24 no ejecuta el `.ts` de P1 sin compilar (type stripping) o `npm run typecheck` lo rechaza. | Usar solo sintaxis que el type stripping admite (sin `enum` ni `namespace`) y tipos explícitos; si aun así falla, `reopen` a planning para pasarlo a `.mjs`. |
| Al rebasar sobre `main` antes de fusionar, otro carril ha añadido una migración con fecha anterior. | Rebase y `supabase db reset` antes de fusionar (MVP_SCOPE §6.1, regla 4); en L1 no hay otra migración prevista antes de `T2-04`. |

## 5. Definition of Done aplicable

- §2 (lista común) en las tres tareas. §2.1 «no incluye trabajo de otra tarea»: excepción de DM-10 para el cambio agrupado `T2-01`.
- §3 no tiene sección para la configuración del CLI: P1 cumple §2. Su prueba de Node no es un script de `scripts/` (§3.5): no escribe datos ni tiene comando `npm run`.
- §3.1 (migraciones) en P2 y P3: migración nueva con `supabase migration new`; `supabase db reset` desde cero. «El seed funciona desde cero» se comprueba en T2-07 (DA-3). Los puntos de funciones (`SECURITY DEFINER`, bloqueo de fila, eventos, errores) no aplican: no hay funciones.
- §4.1 no aplica: las tres tareas tienen pruebas propias (DA-1).
- Revisión de seguridad obligatoria (`security_review: required`) en verificación.

## 6. Revisión previa

Subagente `spec-reviewer`, primera pasada: «cambios necesarios», con 3 bloqueantes y 12 observaciones. Resolución:

- **R1** (CA-11 sin tarea; README sin asignar): REV-04 añadida a P1; el plan §1 explica que la sección se escribe en completion con lo anotado en P1.
- **R2** (los `Comando` no demostraban «Hecho cuando»; comprobaciones fuera del repositorio): pruebas versionadas en `tests/db/schema/` con RED → GREEN real (DA-1 reformulada, DD-7); los `Comando` las ejecutan; CA-8 pasa a una tabla con el `SQLSTATE` de cada sentencia, capturado con `EXCEPTION WHEN`.
- **R3** (P1 listaba pruebas que no escribía): P1 escribe `at-34-local-auth.ts`; ya no se amplía DEFINITION_OF_DONE §4.1, que vuelve a su v1.2.
- Observaciones aplicadas: O1 (paso 2 de DATA_MODEL §8), O2 (consecuencias de DA-2 en TASK_BREAKDOWN, spec §6), O3 (qué pasa si se rechaza DA-2), O4 (casos de CA-8 ampliados con límites, tildes, nulos, enum inválido y `ON DELETE CASCADE`), O5 (CA-3 con estado HTTP, `auth.users` sin cambios y registro anónimo), O7 (versión de Postgres a la ficha de T8-01), O8 (motivo de DD-4), O9 (CA-12 de secretos), O10 (DA-3 sobre el seed; ya no se toca §4.1), O11 (DM-10 citada en DA-1, con la opción intermedia como propuesta), O12 (CA-11 explica el uso de REV-04).
- Observación aceptada en parte: O6 (CA-1, CA-2 y CA-10 eran estáticos con nivel DB). CA-1 y CA-2 los comprueba ahora la prueba de AT-34 y CA-10 la de AT-41; se mantiene el nivel DB porque se ejecutan dentro de esas pruebas.

Segunda pasada: ver abajo.
