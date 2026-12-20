# Cierre · T2-01 · Supabase local, tipos enumerados, profiles y categories

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

Supabase local queda reproducible con `supabase/config.toml`: registro público y acceso anónimo desactivados (SEC-05; Auth responde 422 `signup_disabled` y 422 `anonymous_provider_disabled`). El esquema tiene sus dos primeras migraciones: los siete tipos enumerados de DATA_MODEL §2 (T2-02) y las tablas `profiles` y `categories` con sus restricciones y RLS activado sin políticas (T2-03, DA-2). Doce pruebas `node --test` en `tests/db/schema/` lo comprueban contra la pila local.

## 2. Documentación actualizada

- `docs/DATA_MODEL.md` v1.3: §8, RLS al crear cada tabla (DA-2).
- `docs/TEST_PLAN.md`, versión pendiente de consolidación: T2-01 en AT-34, AT-41 y TP-04. La v1.8 que preparaba este cambio la ocupó T1-05; al integrar main (CHG-005) se conserva su línea `Estado` y, con la regla de CHG-003, la versión la sube la consolidación.
- `docs/TASK_BREAKDOWN.md`, versión pendiente de consolidación por el mismo motivo (T1-05 ocupó la v1.7): T2-01, T2-02 y T2-03 «hecha en el cambio T2-01»; consecuencias en T2-04, T2-05, T2-06, T2-10 y T8-01 (§6).
- `docs/TRACEABILITY_MATRIX.md` v1.6: T2-01 sale de las tareas sin prueba propia; recuento de casillas (309, 286 en el MVP).
- `README.md`: sección «Supabase local» dentro de «Arranque local», con requisitos, comandos, la pila compartida entre worktrees, Postgres 17 y cómo ejecutar las pruebas en serie (CA-11).

Revisión REV-04 de la sección del README (CA-11): describe Docker, `supabase start`, `db reset`, `status` y `stop`, la pila única por máquina y las pruebas de `tests/db/schema/` con `--test-concurrency=1`; los comandos son los mismos que se ejecutaron en P1 a P3 y en la verificación. Cumple.

## 3. Trazabilidad

| Requisito | Tarea | Prueba |
| --- | --- | --- |
| RF-27, SEC-05 | T2-01 | AT-34 (`at-34-local-auth.test.ts`); producción en VER-08 (T8-02) |
| RNF-02 | T2-01, T2-02, T2-03 | AT-41 (`at-34-local-auth.test.ts`, `at-41-enum-types.test.ts`, `at-41-profiles-categories.test.ts`) |
| RN-02, RF-13 | T2-03 | AT-41 (CA-7, CA-8) |
| SEC-01, SEC-02 (parte: RLS activado) | T2-03 | TP-04 (parte) |

TRACEABILITY_MATRIX ya listaba T2-01 en RF-27 y SEC-05, y T2-02 y T2-03 en RNF-02 y RF-13; solo cambia la tabla de tareas sin prueba propia.

## 4. Estado del proyecto

- TASK_BREAKDOWN: T2-01, T2-02 y T2-03 con «**Estado:** hecha en el cambio T2-01» y sus casillas marcadas (DM-10).
- Hito H2 de IMPLEMENTATION_PLAN (`db reset` y seed reproducibles): avanza; se cumple con el cambio `T2-04`, T2-07 y T2-09.
- `changes/INDEX.md` regenerado con `node scripts/harness/cli.ts index`.
- Siguiente cambio del carril L1: `T2-04` (T2-04, T2-05 y T2-06).

## 5. Desviaciones

- **`[auth.email] enable_signup` no existe en Supabase CLI 3.7.0.** Se detectó al implementar P1; `reopen` y nueva aprobación de Dani el 20/12/2026 con CA-2 y DD-8 corregidos.
- **`supabase db query` admite una sola sentencia por llamada.** El catálogo se compara en TypeScript y los casos de CA-8 van en un único bloque `DO`. DD-7 se alineó en el segundo `reopen` (rebase sobre T1-04), aprobado de nuevo por Dani.
- **P1 en un solo ciclo RED → GREEN** en lugar de los dos que describía el plan: el RED #1 («falta `supabase/config.toml`») y la configuración completa en el GREEN #2.
- **Las pruebas se ejecutan en serie** (`--test-concurrency=1`): en paralelo, los `supabase db reset` de cada fichero se pisan. Documentado en el README.
- `supabase init` generó `supabase/README.md` y `config.jsonc.bak`, que se borraron sin confirmarlos (fuera del plan).

## 6. Trabajo nuevo propuesto

Todo queda escrito también en las fichas de TASK_BREAKDOWN citadas:

- **Migrar `tests/db/schema/` al proyecto `db` de Vitest** (T2-08 o T2-10; petición de Dani del 20/12/2026), quitando la exclusión que puso T1-04. Al migrarlas: la comprobación de claves sobre todos los ficheros versionados y `git check-ignore` para `.env*` (I1), rutas resueltas desde el fichero de prueba, `--agent no` en todas las consultas, y el código de arranque compartido (M3 a M6).
- **Cambio `T2-04`:** RLS al crear `tickets` y `ticket_events` (DA-2); un CA para actualizar o retirar las aserciones de `at-41-profiles-categories.test.ts` que su migración y sus políticas rompen por diseño («exactamente dos migraciones», «ninguna política») (I2); y T2-06 empieza con `revoke all on all tables in schema public from anon, authenticated` y revisa los `default privileges` (S1).
- **T2-10:** TP-04 comprueba los privilegios de tabla por rol, no solo RLS y políticas (S1).
- **T8-01:** Postgres 17, acceso anónimo desactivado, política de contraseñas decidida para producción (S3) y ningún `supabase db push` antes de fusionar T2-06 (S1). VER-08 en T8-02 comprueba el registro desactivado en producción (S2).
- **Aislar la pila local por worktree** (puertos o `project_id` distintos) si la ráfaga de MVP_SCOPE §6.3 lo necesita: hoy hay una sola pila por máquina.

## 7. Pull request

Pendiente de la confirmación de Dani para `git push` y `gh pr create`. Título previsto (DP-08, DM-10): `feat(db): Supabase local, tipos enumerados, profiles y categories [T2-01]`; el cuerpo cita T2-02 y T2-03.
