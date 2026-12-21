# Verificación y revisión · T2-01 · Supabase local, tipos enumerados, profiles y categories

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T2-01`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 8.7 |
| lint | `npm run lint` | ok | 9.5 |
| format | `npm run format:check` | no disponible | 0 |
| unit | `npm run test:unit` | ok | 4.9 |
| db | `npm run test:db` | ok | 2.4 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 10 |
| audit | `npm audit --audit-level=high` | ok | 4.3 |
| harness | `node scripts/harness/cli.ts check --change T2-01` | ok | 1.3 |

Commit verificado: `3acf727353b0` · Árbol limpio: sí · Fecha (UTC): 2026-12-21T00:57:09Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

Ejecución de referencia (20/12/2026, rama rebasada sobre `main` con T1-04, commit `7e8f255`, pila local en marcha), salida literal filtrada a los resultados:

```text
$ node --test --test-concurrency=1 tests/db/schema/at-34-local-auth.test.ts tests/db/schema/at-41-enum-types.test.ts tests/db/schema/at-41-profiles-categories.test.ts
✔ AT-34 la configuración local es supabase/config.toml, sin config.json ni config.jsonc (1.4105ms)
✔ AT-34 config.toml desactiva el registro y el acceso anónimo, y mantiene el email para iniciar sesión (2.9693ms)
✔ REV-04 sin ficheros de entorno versionados ni claves en la configuración o en las pruebas (59.4586ms)
  ✔ AT-41 supabase start y supabase db reset terminan con código 0 (0.7051ms)
  ✔ AT-34 el registro con email y contraseña se rechaza y auth.users no cambia (3834.3416ms)
  ℹ signup con email: HTTP 422, error_code signup_disabled
  ✔ AT-34 el registro anónimo se rechaza y auth.users no cambia (3425.9977ms)
  ℹ signup anónimo: HTTP 422, error_code anonymous_provider_disabled
✔ pila local (48384.0418ms)
✔ AT-41 los siete tipos enumerados de DATA_MODEL §2 existen con sus valores en orden (2598.5855ms)
✔ AT-41 profiles tiene las columnas y restricciones de DATA_MODEL §3.1 (5305.4071ms)
✔ AT-41 categories tiene las columnas y restricciones de DATA_MODEL §3.2 y RN-02 (5522.2343ms)
✔ AT-41 cada restricción de profiles y categories acepta y rechaza lo que dice DATA_MODEL (1594.1327ms)
✔ TP-04 profiles y categories tienen RLS activado y ninguna política (3087.3051ms)
✔ AT-41 db reset aplica exactamente las migraciones de tipos y de profiles y categories, en ese orden (1061.7363ms)
ℹ tests 12
ℹ pass 12
ℹ fail 0
```

La prueba de CA-8 decide por el código de salida de `supabase db query -f`, sin marca de éxito (el riesgo 2 del plan §4 la mencionaba): el RED #9 demuestra que un `RAISE EXCEPTION` sale con código distinto de 0, y DD-7, tras el segundo `reopen`, ya lo describe así.

Tras integrar main con CHG-004 y CHG-005 (commit `89ad5f2`), la misma orden da `ℹ tests 12`, `ℹ pass 12`, `ℹ fail 0` (21/12/2026). El código del cambio no varió en la integración; las revisiones de §4 y §5 siguen valiendo.

Tras integrar T3-01 (PR 10) y CHG-006 con el PR 11 abierto (commit `3acf727`), la misma orden da otra vez `ℹ tests 12`, `ℹ pass 12`, `ℹ fail 0` (21/12/2026). El código del cambio no varió; las revisiones de §4 y §5 siguen valiendo.

Las pruebas se ejecutan en serie (`--test-concurrency=1`): cada fichero hace `supabase db reset` y, en paralelo, los reinicios de la base se pisan (lo comprobé: con la concurrencia por defecto fallan las pruebas de pila de dos ficheros). Se documenta así en el README. Estas pruebas no corren en el gate `db` de §1: T1-04 excluye `tests/db/schema/**` del proyecto `db` de Vitest (TEST_PLAN §2.1) hasta que T2-08 o T2-10 las migren.

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | AT-34 (`at-34-local-auth.test.ts`, «configuración local es supabase/config.toml…») | ok | Salida de arriba |
| CA-2 | AT-34 («config.toml desactiva el registro y el acceso anónimo…») | ok | Salida de arriba; `[auth] enable_signup = false`, `enable_anonymous_sign_ins = false`, `[auth.email] enabled = true` (DD-8) |
| CA-3 | AT-34 («el registro con email…», «el registro anónimo…») | ok | HTTP 422 `signup_disabled` y 422 `anonymous_provider_disabled`; `auth.users` sin cambios |
| CA-4 | AT-41 («supabase start y supabase db reset terminan con código 0») | ok | Salida de arriba. Sin migraciones: RED/GREEN de P1 en `06-tdd-log.md` (#1, #2), anterior a P2 |
| CA-5 | AT-41 (`at-41-enum-types.test.ts`) | ok | Salida de arriba; RED #5 con `{}`, GREEN #6 |
| CA-6 | AT-41 («profiles tiene las columnas y restricciones…») | ok | Salida de arriba |
| CA-7 | AT-41 («categories tiene las columnas y restricciones…») | ok | Salida de arriba |
| CA-8 | AT-41 («cada restricción… acepta y rechaza…», `at-41-profiles-categories.sql`) | ok | Salida de arriba; el RED #9 listaba los 22 casos con `42P01` antes de la migración |
| CA-9 | TP-04 («RLS activado y ninguna política») | ok | Salida de arriba |
| CA-10 | AT-41 («db reset aplica exactamente las migraciones…») | ok | `enum_types` y `profiles_categories` en `supabase_migrations.schema_migrations` |
| CA-11 | REV-04 | pendiente de completion | La sección «Arranque local» del README solo se puede escribir en completion (HARNESS_SPEC §11); se revisa allí y se registra en `08-completion.md` |
| CA-12 | REV-04 («sin ficheros de entorno versionados ni claves…») | ok | Salida de arriba. La prueba solo busca claves en `config.toml` y en su propio fichero (hallazgo I1 de §4), así que se completa a mano sobre todos los ficheros: `git ls-files supabase tests/db \| xargs grep -lE "sb_(secret\|publishable)_[A-Za-z0-9_-]{8,}\|eyJ[A-Za-z0-9_-]{20,}"` no devuelve ningún fichero (salida vacía, código 123 de `xargs`). `git check-ignore -v`: `supabase/.gitignore:6:.env.keys`, `:7:.env.local` y `:8:.env.*.local` ignoran `supabase/.env.keys`, `supabase/.env.local` y `supabase/.env.test.local` |

## 3. Definition of Done

**§2.1 Alcance**
- Criterios de T2-01, T2-02 y T2-03 de TASK_BREAKDOWN: cumplen (CA-1 a CA-12 arriba). El del README («arranque local con los comandos») se cierra en completion (CA-11).
- Trabajo de otra tarea: excepción de DM-10 para el cambio agrupado; nada más. Fuera de alcance anotado con `note`: migrar estas pruebas a Vitest en T2-08 o T2-10 (petición de Dani); aislar la pila local por worktree.
- Contrato: crea la primera parte de C-01 según DATA_MODEL; DATA_MODEL sube a v1.3 y TEST_PLAN a v1.8 (§7 de la especificación, HC-16 en verde).

**§2.2 Calidad del código**
- TypeScript estricto sin `any` ni `@ts-ignore`: cumple (gate typecheck).
- Lint: cumple (gate lint). Formato: gate «no disponible» (`format:check` aún no existe).
- Sin código muerto, `console.log` ni `TODO`: cumple (las pruebas usan `t.diagnostic` para registrar el `error_code`).
- Sin dependencias nuevas: cumple (`package.json` y `package-lock.json` sin cambios en la rama).
- Identificadores en inglés: cumple (tipos, tablas, columnas y restricciones).

**§2.3 Pruebas**
- Pruebas listadas escritas, en verde y con su id al principio del título: cumple (salida de §2).
- Camino de error: cumple (registro rechazado; 17 casos de CA-8 con violaciones, límites y borrados).
- Ninguna prueba desactivada ni relajada: cumple (no hay `.only`, `.skip` ni `.todo`).
- Sin modelo real ni secretos reales: cumple (la clave publicable local se lee de `supabase status` en tiempo de ejecución).

**§2.4 Seguridad**
- Ningún secreto en código, pruebas o historial: cumple (CA-12; `config.toml` sin claves literales).
- Validación Zod de entradas externas: no aplica, no hay entradas nuevas; la base de datos restringe con `CHECK`, FK y `NOT NULL`.
- Logs sin contenido de correos: no aplica, no hay logs.
- Errores genéricos al usuario: no aplica, no hay interfaz.

**§2.5 Integración**
- PR con plantilla, CI, fusión squash: en completion; el PR cita T2-01 en el título y T2-02 y T2-03 en el cuerpo (DM-10).
- Revisión por un segundo agente: §4 y §5.
- README: se actualiza en completion (arranque de Supabase local y cómo ejecutar estas pruebas en serie).

**§3.1 Migraciones (P2 y P3)**
- Migraciones nuevas creadas con `supabase migration new`; ninguna migración de `main` editada: cumple (no había ninguna).
- `supabase db reset` desde cero: cumple. Seed: no aplica hasta T2-07 (DA-3).
- Puntos de funciones, bloqueo de fila, eventos y códigos de error: no aplican, no hay funciones.

## 4. Revisión de código

Veredicto: aprobado

Subagente `code-reviewer` sobre el commit `792c2c6`. Volvió a ejecutar las tres pruebas en serie: 12 de 12 en verde.

- Bloqueantes: ninguno.
- **I1 (importante).** La prueba REV-04 de CA-12 solo busca claves en `config.toml` y en su propio fichero, y comprueba el `.gitignore` con una expresión débil. No incumple CA-12 hoy: la comprobación manual sobre todos los ficheros está en §2. No se corrige en este cambio porque endurecer una aserción no admite un RED legítimo y estas pruebas se reescriben en Vitest en T2-08 o T2-10; se anota como trabajo nuevo para esa migración (recorrer `git ls-files` y usar `git check-ignore`).
- **I2 (importante).** Las pruebas de CA-10 («exactamente dos migraciones») y de TP-04 («ninguna política») dejarán de cumplirse por diseño con el cambio `T2-04` y con T2-06, y no corren en ningún gate. Se anota como consecuencia en `08-completion.md`: la especificación de `T2-04` debe incluir un CA para actualizarlas o retirarlas, salvo que T2-08 las absorba antes.
- **M1 (menor).** Sin marca de éxito en la prueba de CA-8: aclarado en §2.
- **M2 (menor).** El caso #10 solo comprueba `created_at is not null`; el valor por defecto `now()` lo cubre la prueba de catálogo de CA-6. Sin cambio.
- **M3, M4, M5, M6 (menores).** Rutas relativas al directorio de trabajo en `at-34-local-auth.test.ts`, `countAuthUsers` sin `--agent no`, una prueba cuyo cuerpo delega en `before`, y el código de arranque copiado en los tres ficheros. Sin cambio: son pruebas provisionales que la migración a Vitest sustituye; se anotan para ella.

## 5. Revisión de seguridad

Veredicto: aprobado

Subagente `security-reviewer` sobre el commit `792c2c6`, con consultas de solo lectura a la base local.

- Bloqueantes: ninguno.
- **S1 (importante).** RLS sin políticas bloquea filas por la API de datos, pero `anon` y `authenticated` conservan los privilegios por defecto de Supabase sobre `profiles` y `categories` (también `TRUNCATE`, `REFERENCES` y `TRIGGER`), y `anon` puede ver nombres de tablas y columnas por la introspección de GraphQL. No es explotable hoy (no hay producción hasta T8-01, y PostgREST y GraphQL no ejecutan `TRUNCATE`), pero la justificación de DA-2 («deniega todo») es inexacta. Se anota para el cambio `T2-04`: T2-06 empieza con `revoke all on all tables in schema public from anon, authenticated`, revisa los `default privileges` y concede solo `SELECT` a `authenticated`; TP-04 en T2-10 comprueba privilegios por rol; y ningún `supabase db push` a un entorno remoto antes de fusionar T2-06.
- **S2 (importante).** SEC-05 está comprobado en local; en producción queda para VER-08 (T8-02), que ya lo cubre.
- **S3 (importante).** `minimum_password_length = 6` y `password_requirements = ""` son los valores por defecto del CLI; se anota para la configuración de Auth de producción en T8-01.

## 6. Ficheros fuera del alcance del plan

- `docs/DATA_MODEL.md`: documento de la §7 de la especificación (DA-2), aprobado.
- `docs/TEST_PLAN.md`: documento de la §7 de la especificación (v1.8 sobre la v1.7 de T1-04), aprobado.

El resto de ficheros encaja en los `Ficheros` de P1 a P3. `supabase init` generó además `supabase/README.md` (texto genérico del CLI) y `config.jsonc.bak`; se borraron sin confirmarlos, porque no están en el plan.
