# Verificación y revisión · T2-04 · Tablas tickets y ticket_events, esquema private y RLS

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T2-04`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 10.3 |
| lint | `npm run lint` | ok | 7.7 |
| format | `npm run format:check` | no disponible | 0 |
| unit | `npm run test:unit` | ok | 6.1 |
| db | `npm run test:db` | ok | 2.2 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 15.3 |
| audit | `npm audit --audit-level=high` | ok | 4.5 |
| harness | `node scripts/harness/cli.ts check --change T2-04` | ok | 1.5 |

Commit verificado: `18bf06f13fd8` · Árbol limpio: sí · Fecha (UTC): 2026-12-21T12:21:01Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

Las pruebas de CA-1 a CA-18 son `node --test` de `tests/db/schema/`. El gate `db` (`npm run test:db`, Vitest) no las ejecuta, porque ese directorio sale de sus `include` hasta que T2-08 o T2-10 las migren (petición de Dani). Su evidencia es esta ejecución, tras `supabase db reset`, sobre el commit `e434f38fcfed` (el verificado, `18bf06f13fd8`, más solo ficheros de `changes/`):

```text
node --test --test-concurrency=1 tests/db/schema/*.test.ts
ℹ tests 32
ℹ pass 32
ℹ fail 0
```

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | AT-41 «tickets tiene las 27 columnas…» | ok | ejecución anterior |
| CA-2 | AT-41 «tickets tiene la PK, la restricción única, las cinco FK y los 15 CHECK con nombre» | ok | ejecución anterior |
| CA-3 | AT-41 «tickets tiene exactamente la PK y los tres índices…» | ok | ejecución anterior |
| CA-4 | AT-41 «cada restricción de tickets acepta y rechaza…» (`at-41-tickets.sql`) | ok | ejecución anterior |
| CA-5 | AT-13 «los triggers de tickets rechazan cambiar lo inmutable y mantienen updated_at» | ok | ejecución anterior; incluye el rol `service_role` y un trigger disparado por `authenticated` sin EXECUTE |
| CA-6 | AT-41 «ticket_events tiene las columnas…» y «…la PK, las FK…» | ok | ejecución anterior |
| CA-7 | AT-41 «cada restricción de ticket_events acepta y rechaza…» | ok | ejecución anterior |
| CA-8 | AT-35 «UPDATE y DELETE de un evento los rechaza el trigger, también con la clave secreta» | ok | ejecución anterior; roles `postgres`, `service_role` y `authenticated` |
| CA-9 | AT-35 «anon, authenticated y service_role no tienen TRUNCATE sobre ticket_events» | ok | ejecución anterior |
| CA-10 | TP-04 «private.is_admin() es SECURITY DEFINER…» y «…es true solo para el administrador» | ok | ejecución anterior |
| CA-11 | TP-04 «private no figura entre los esquemas expuestos de la API de datos» | ok | ejecución anterior |
| CA-12 | TP-04 «las cuatro tablas tienen RLS activado» y «hay exactamente cuatro políticas…» | ok | ejecución anterior |
| CA-13 | TP-04 «anon no tiene ningún privilegio de tabla y authenticated solo SELECT…» | ok | ejecución anterior; los ocho privilegios, por tabla y por columna |
| CA-14 | TP-04 «lo que se crea después nace sin privilegios…» | ok | ejecución anterior; tabla, secuencia y función en `public` y función en `private` |
| CA-15 | AT-31 «el administrador lee todo, cada responsable solo sus tickets y eventos» | ok | ejecución anterior |
| CA-16 | AT-32 «anon y authenticated reciben 42501…» y AT-35 «authenticated no puede insertar, actualizar ni borrar eventos» | ok | ejecución anterior; el mensaje es de privilegios, no de RLS |
| CA-17 | AT-41 «db reset aplica exactamente las migraciones esperadas, en orden…» | ok | ejecución anterior; cinco migraciones |
| CA-18 | TP-04 «las funciones de trigger de public tienen search_path vacío y EXECUTE cerrado» | ok | ejecución anterior; las tres funciones |

Cada prueba se vio fallar antes de su migración (RED en `06-tdd-log.md`, por una razón legítima: la tabla, el esquema, las políticas o los privilegios no existían). El harness no reconoce `node:test` y registra solo el código de salida.

## 3. Definition of Done

**§2 (lista común):**

- Criterios de aceptación con prueba en verde: cumple (§2 de este fichero).
- Pruebas del camino de error, no solo del correcto: cumple; casi todos los casos de AT-41, AT-13, AT-35 y AT-32 son rechazos con su SQLSTATE.
- Ninguna prueba desactivada o relajada: cumple. Las dos pruebas de T2-01 que este cambio rompía por diseño (CA-10 de T2-01 y «TP-04 … ninguna política») se sustituyen por CA-17 y CA-12, más estrictas (DD-8).
- Sin secretos ni contenido de correos en logs: cumple; las pruebas no usan claves y los datos son sintéticos.
- Especificación al día: cumple; `docs/TEST_PLAN.md` en la §7 con «pendiente» (cambio `feature`); TRACEABILITY_MATRIX y TASK_BREAKDOWN se actualizan en completion.
- README: no aplica; el arranque local no cambia.
- Revisión por un subagente distinto del que implementa: cumple (§4 y §5).

**§3.1 (migraciones):**

- Migración nueva con `supabase migration new`, sin editar ninguna de `main`: cumple (`tickets`, `ticket_events`, `private_rls`).
- `supabase db reset` desde cero en verde: cumple (cada fichero de prueba lo ejecuta al empezar).
- «El seed funciona desde cero»: no aplica; el seed es T2-07.
- RLS activado al crear cada tabla y solo políticas `SELECT`: cumple (CA-12).
- Funciones con `SET search_path = ''`, nombres cualificados y `EXECUTE` mínimo: cumple para `private.is_admin()` y las tres funciones de trigger (CA-10, CA-18). `SECURITY DEFINER` solo en `is_admin()`; las de trigger sin él, por DD-9 (DA-7 abierta).
- Bloqueo de fila, `ticket_not_found` y un evento por cambio: no aplica; no hay funciones de comando hasta T3.

## 4. Revisión de código

Veredicto: aprobado

Subagente `code-reviewer`, sin bloqueantes.

- **Importante, I1 (07 sin rellenar):** resuelto con este fichero.
- **Importante, I2 (el gate `db` no ejecuta las pruebas de esquema):** resuelto; ejecución literal en §2 sobre el commit final, con todas las pruebas, `tp-04-privileges` y `at-32-direct-writes` incluidas.
- **Importante, I3 (`tsconfig.json` y otros ficheros fuera del plan):** justificado en §6.
- **Menor, M1:** `revoke all on all functions in schema public from anon, authenticated` también quita `EXECUTE` a funciones de extensiones en `public`; la migración se aplica sin error y es el alcance de DA-3. Anotado para T8-01.
- **Menor, M2:** el `ALTER DEFAULT PRIVILEGES … revoke execute … from public` es global; es DA-3, ya aprobada por Dani.

## 5. Revisión de seguridad

Veredicto: aprobado

Subagente `security-reviewer`, sin bloqueantes. El hallazgo S1 de T2-01 queda cerrado en local: los privilegios por defecto y los de las tablas existentes se revocan y TP-04 audita los ocho privilegios de tabla, por columna y para objetos futuros.

- **Importante, S1 (el gate `db` no ejecuta las pruebas de seguridad):** resuelto con la ejecución literal de §2.
- **Importante, S2 (no comprobable leyendo):** que el proyecto remoto aplique lo mismo, que una migración de otro rol (`supabase_admin`) también nazca sin privilegios y que la revocación global no afecte a funciones de extensiones. Es una verificación manual de Dani tras el `db push`: en producción, con `has_table_privilege`, `has_function_privilege` y `pg_default_acl`, comprobar que `anon` y `authenticated` solo tienen `SELECT` en las cuatro tablas y que `private.is_admin` solo lo ejecuta `authenticated`. Se anota para T8-01 y en `08-completion.md`.
- **Menores:** las políticas llaman a `private.is_admin()` sin `(select …)` (solo rendimiento); `service_role` conserva `TRUNCATE` en `tickets`, `profiles` y `categories` y `TRIGGER` y `REFERENCES` en `ticket_events`, sin vía de escalada (para T2-10); tres migraciones en un solo cambio, justificado por el cambio agrupado de DM-10.

## 6. Ficheros fuera del alcance del plan

- `tests/db/schema/tp-04-is-admin.sql`: ayuda de TP-04 (CA-10, el comportamiento de `is_admin()`); la ejecuta `tp-04-privileges.test.ts`, de P4. No estaba en la lista de ficheros del plan; es auxiliar y del mismo alcance.
- `tests/db/schema/tp-04-privileges.test.ts` y `tests/db/schema/at-32-direct-writes.test.ts` no están en el `Comando` de P5 (sí en el de P4): la regresión de §2 los ejecuta en el commit final.
- `tsconfig.json`: P6 (`allowImportingTsExtensions`, una línea). Las pruebas `node --test` importan `./stack.ts` con su extensión, como exige Node, y el gate `typecheck` la rechazaba (TS5097). La opción es válida con `noEmit`. La heredan T2-08 y T2-10 al migrar las pruebas.
- `docs/TEST_PLAN.md`: documento afectado de la §7 de la especificación.
- `changes/INDEX.md` y `changes/T2-04-supabase-tablas-tickets-rls/**`: los escribe el harness o son los artefactos del cambio.
