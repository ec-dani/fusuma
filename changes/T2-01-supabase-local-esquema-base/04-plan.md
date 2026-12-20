# Plan · T2-01 · Supabase local, tipos enumerados, profiles y categories

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Este fichero no cambia tras la aprobación: el progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Tres tareas, una por tarea del backlog del grupo (DM-10), en el orden de la cadena: configuración del CLI (T2-01), migración de tipos (T2-02) y migración de tablas (T2-03), cada una con su propia migración (DP-02) creada con `supabase migration new`.

Las tres con TDD (DA-1, DD-7). En cada una se escribe primero la prueba en `tests/db/schema/`, titulada con su id y ejecutada con `node --test`; falla por la razón esperada (RED: no hay configuración o el registro está abierto, tipos inexistentes, tablas inexistentes); después la configuración o la migración mínima la pone en verde (GREEN). Cada prueba arranca la pila si no está en marcha y hace `supabase db reset` antes de comprobar, para partir siempre de una base recreada desde cero. El harness no reconoce `node:test` como ejecutor y decide por el código de salida (HARNESS_SPEC §6.1): la razón de cada RED se comprueba leyendo su salida y queda en la nota del paso. Sin lógica que refactorizar más allá de nombres y comentarios del SQL.

Niveles: solo DB (Supabase local con Docker). Sin pruebas U ni E2E: no hay código de aplicación.

El README («Arranque local», CA-11) se escribe en completion, porque el harness solo permite editarlo en specification, planning o completion (HARNESS_SPEC §11) y antes de la aprobación solo se confirman `changes/` y `docs/`. Lo escribe P1 con los comandos ya comprobados: P1 deja anotados con `note` los comandos exactos y la versión de Postgres, y la revisión REV-04 de esa sección se hace en completion.

## 2. Tareas

### P1 · Supabase local con registro público desactivado (T2-01)

- **Depende de:** —
- **Ficheros:** `supabase/config.toml`, `supabase/.gitignore`, `tests/db/schema/at-34-local-auth.test.ts`
- **Pruebas:** AT-34, AT-41, REV-04
- **Comando:** `node --test tests/db/schema/at-34-local-auth.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** primer ciclo, RED: la prueba falla en su primera aserción porque no existe `supabase/config.toml` (CA-1); GREEN: `supabase init` (y `supabase config convert --to toml` si crea `config.jsonc`, DD-1) deja solo el TOML. Segundo ciclo, RED: con la configuración por defecto, las aserciones de CA-2 y CA-3 fallan porque el registro está abierto; GREEN: `project_id = "fusuma"`, `[auth] enable_signup = false`, `enable_anonymous_sign_ins = false`, `[auth.email] enabled = true` y `[db.seed] enabled = false` (DD-2, DD-3, DD-8), y la prueba pasa entera: CA-1 a CA-4 (la propia prueba arranca la pila si no está en marcha y hace `supabase db reset`, ambos con código 0) y CA-12 (sin ficheros de entorno versionados ni claves en la configuración o la prueba). Quedan anotados con `note` los comandos de arranque y la versión de `db.major_version`, para el README y la ficha de T8-01 en completion (CA-11, DD-2).

### P2 · Migración de los siete tipos enumerados (T2-02)

- **Depende de:** P1
- **Ficheros:** `supabase/migrations/*_enum_types.sql`, `tests/db/schema/at-41-enum-types.test.ts`, `tests/db/schema/at-41-enum-types.sql`
- **Pruebas:** AT-41
- **Comando:** `node --test tests/db/schema/at-41-enum-types.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.1
- **Hecho cuando:** RED: sin la migración, la prueba «AT-41 …» falla porque el script SQL no encuentra los tipos. GREEN: la migración, creada con `supabase migration new enum_types`, define los siete tipos de DATA_MODEL §2 y la prueba pasa: exactamente esos siete tipos en `public`, con sus valores en el orden de DATA_MODEL §2 (CA-5).

### P3 · Migración de `profiles` y `categories` con RLS activado (T2-03)

- **Depende de:** P2
- **Ficheros:** `supabase/migrations/*_profiles_categories.sql`, `tests/db/schema/at-41-profiles-categories.test.ts`, `tests/db/schema/at-41-profiles-categories.sql`
- **Pruebas:** AT-41, TP-04
- **Comando:** `node --test tests/db/schema/at-41-profiles-categories.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.1
- **Hecho cuando:** RED: sin la migración, las pruebas «AT-41 …» y «TP-04 …» fallan porque las tablas no existen. GREEN: la migración, creada con `supabase migration new profiles_categories`, crea las dos tablas de DATA_MODEL §3.1 y §3.2 con las restricciones con nombre de DD-4 y DD-5 y activa RLS en ambas sin políticas (DA-2), y las pruebas pasan: catálogo de CA-6, CA-7 y CA-9; las 17 sentencias de CA-8 con su resultado, dentro de una transacción deshecha; y `supabase_migrations.schema_migrations` con exactamente las dos migraciones de CA-10, en orden.

## 3. Orden y paralelismo

P1 → P2 → P3, en serie: cada migración necesita la anterior (los tipos antes que las tablas) y todas la configuración del CLI. Ninguna se puede paralelizar; tampoco tiene sentido, porque cada una cabe en menos de una hora.

## 4. Riesgos del plan

| Riesgo | Qué se hará |
| --- | --- |
| `supabase init` con el CLI 3.7.0 crea `config.jsonc` en lugar de `config.toml`. | `supabase config convert --to toml` y borrar el `.bak` (DD-1); la prueba de P1 comprueba que solo queda el TOML (CA-1). |
| `supabase db query -f` no termina con código distinto de 0 cuando el script lanza `RAISE EXCEPTION`, o no admite `begin`/`rollback` en el fichero. | La prueba no depende solo del código de salida: también exige la marca de éxito en la salida del script. Si `begin`/`rollback` no funcionan, todo el script va dentro de un único bloque `DO` que termina en una excepción controlada para deshacer. Se comprueba en el primer RED de P2; si nada de eso basta, `reopen T2-01 --to planning`. |
| Otra pila Supabase local (otro worktree, otro proyecto) ocupa los puertos por defecto. | Si la arrancó esta sesión, `supabase stop`; si no, no tocarla, `block` y avisar a Dani. |
| Docker Desktop no está arrancado o no tiene memoria suficiente. | `block T2-01 --reason …` y avisar a Dani; ninguna tarea se marca como hecha sin su `Comando` en verde. |
| Otra clave de CA-2 cambia de nombre o desaparece en el CLI 3.x (ya pasó con `[auth.email] enable_signup`, DD-8). | Usar los nombres que genera `supabase init` de esa versión; si alguna de CA-2 no existe, parar y `reopen` a specification, porque cambia el criterio. |
| Node 24 no ejecuta los `.test.ts` sin compilar con `node --test`, o `npm run typecheck` o `npm run lint` (que `tdd refactor` ejecuta) los rechazan. | Solo sintaxis que el type stripping admite y tipos explícitos (DD-7); el harness ya ejecuta así sus pruebas (TP-19). Si aun así falla, `reopen` a planning. |
| `supabase start` devuelve un código distinto de 0 si la pila ya está en marcha. | La prueba consulta antes `supabase status` y solo arranca si hace falta. |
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

Segunda pasada (commit 9702612): HC-03, HC-04, HC-05 y HC-16 en verde. Dos bloqueantes nuevos, resueltos:

- **R1** (HC-08 no reconoce scripts `.sql` ni scripts sin `test(...)`; TP-04 sin fichero): las pruebas pasan a ser `*.test.ts` con `node:test`, tituladas `AT-34 …`, `AT-41 …` y `TP-04 …`, que ejecutan los SQL de aserción (DD-7); `Ficheros` y `Comando` de P1 a P3 actualizados. Se elige `node --test` y no Vitest para no depender de la configuración de Vitest que llega con T1-04 en el carril L3.
- **R2** (el RED de P1 obligaba a escribir `config.toml` antes del RED): P1 tiene dos ciclos; el primer RED es «no existe `config.toml`» y la prueba arranca la pila ella misma.
- Observaciones aplicadas: O1 (TEST_PLAN v1.7 atribuye AT-34, AT-41 y TP-04 también a T2-01, en §7 de la especificación), O2 (arranque condicionado a `supabase status`, en riesgos), O3 (la prueba comprueba la marca de éxito, no solo el código de salida), O4 (P3 alineada con CA-10), O5 (DD-7 exige `typecheck` y `lint`), O6 (esta sección).

Tras el `reopen` del 20/12/2026 (DD-8: `[auth.email] enable_signup` no existe en el CLI 3.7.0), solo cambian CA-2, DD-8 y el «Hecho cuando» de P1. La prueba de P1 ya estaba en RED (#1, «falta supabase/config.toml») y se ajusta a CA-2 en su GREEN. No se repite la revisión previa: el cambio es acotado y no toca la estructura del plan.

Segundo `reopen` del 20/12/2026, antes de la verificación: rebase sobre `main` con T1-04 (PR 5), que dejó TEST_PLAN en v1.7 y excluye `tests/db/schema/**` del proyecto `db` de Vitest. TEST_PLAN pasa a v1.8 con las filas de T2-01. DD-7 se alinea con lo implementado: `supabase db query` no admite varias sentencias por llamada (error «cannot insert multiple commands into a prepared statement»), así que el catálogo se compara en TypeScript y los casos de CA-8 van en un único bloque `DO`. P1 a P3 ya están hechas con TDD y en verde, y los criterios no cambian.
