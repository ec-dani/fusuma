# Evidencia de producción · T8-01 y T8-02

> Registro de lo que Dani hizo a mano en el proyecto Supabase de producción. Sin claves, sin el ref del proyecto, sin correos ni contraseñas. El agente no se conecta a producción: cada salida la ejecutó y la pegó Dani (DP-16). Fechas en UTC.

## 1. T8-01 · Proyecto Supabase de producción

| Criterio de la ficha | Dato aportado por Dani | Estado |
| --- | --- | --- |
| Región `eu-central-1` (Frankfurt) | Dani indicó que está en Frankfurt, `eu-central-1` | Cumplido |
| Postgres 17 | Q9 en producción: Postgres 17.12, igual que local | Cumplido |
| Fecha de creación (R-01) | Proyecto creado el 21/12/2026 | Cumplido |
| Registro público desactivado | Dani indicó que está desactivado en Auth; la prueba literal de `signUp` (VER-08, §4) está pendiente | Cumplido según Dani; VER-08 literal pendiente |
| Acceso anónimo desactivado | Dani lo comprobó en los ajustes de inicio de sesión de Auth y respondió «desactivado» (23/12/2026) | Cumplido |
| Política de contraseñas | Dani vio una longitud mínima de 6 en el panel; no mencionó requisitos de caracteres y no cambió la política. Dejar el valor por defecto fue la propuesta del coordinador (23/12/2026): decisión pendiente de que Dani la confirme expresamente | Cumplido (decisión: dejar el valor por defecto) |
| Claves publicable y secreta generadas y probadas | Dani indicó que las claves están generadas y probadas | Cumplido |
| Contraseña de la base en un gestor | Dani indicó que la contraseña está guardada en un gestor | Cumplido |
| Esquema `private` no expuesto en la API de datos | Esquemas expuestos: `public` y `graphql_public`; sin `private` (DA-3, 23/12/2026) | Cumplido |

## 2. T8-02 · Migraciones en producción (VER-04)

`supabase migration list --remote` antes de aplicar la migración de CHG-015 (23/12/2026). Nueve versiones iguales en Local y Remote; la décima, `20261223022943`, solo en Local:

```text
   Local            | Remote           | Time (UTC)
  ------------------|------------------|-----------------------
   `20261220120943` | `20261220120943` | `2026-12-20 12:09:43`
   `20261220121544` | `20261220121544` | `2026-12-20 12:15:44`
   `20261221092143` | `20261221092143` | `2026-12-21 09:21:43`
   `20261221100024` | `20261221100024` | `2026-12-21 10:00:24`
   `20261221102501` | `20261221102501` | `2026-12-21 10:25:01`
   `20261221220048` | `20261221220048` | `2026-12-21 22:00:48`
   `20261221220234` | `20261221220234` | `2026-12-21 22:02:34`
   `20261221231034` | `20261221231034` | `2026-12-21 23:10:34`
   `20261222025146` | `20261222025146` | `2026-12-22 02:51:46`
   `20261223022943` | ` `              | `2026-12-23 02:29:43`
```

Aplicación de la décima migración (CHG-015, PR 51), salidas de Dani con el ref del proyecto omitido:

```text
supabase db push --remote --dry-run
DRY RUN: migrations will *not* be pushed to the database.
Would push these migrations:
 • 20261223022943_service_role_table_privileges.sql
Finished supabase db push.

supabase db push --remote
Apply these migrations:
 • 20261223022943_service_role_table_privileges.sql
Applying migration 20261223022943_service_role_table_privileges.sql...
Finished supabase db push.
```

Las tres salidas anteriores que Dani pegó primero (`migration list`, `db push --dry-run` y `db push` sin `--remote`) apuntaban a la base local, no a producción, y no se usan como evidencia.

## 3. TP-04 en producción (consultas Q1 a Q11 de `tp-04-produccion.md`)

| Consulta | Resultado en producción | Frente a lo esperado |
| --- | --- | --- |
| Q1 tablas, RLS y vista | Coincide con local | Igual |
| Q2 políticas | Cuatro políticas `SELECT` para `authenticated` | Igual |
| Q3 privilegios de `anon` y `authenticated` | `anon` ninguno; `authenticated` solo `SELECT` | Igual |
| Q4 funciones | Las 11 propias, endurecidas; más `public.rls_auto_enable` | Diferencia conocida (abajo) |
| Q5 privilegios de esquema | Coincide con local | Igual |
| Q6 privilegios por defecto | `service_role` solo con `TRUNCATE`, `REFERENCES`, `TRIGGER` y `MAINTAIN` sobre tablas nuevas | Diferencia; motivó CHG-015 |
| Q7 | Coincide con local | Igual |
| Q8 versiones de migración | Nueve versiones, iguales a local | Igual |
| Q9 | Postgres 17.12; 4 tablas; 12 funciones (11 propias y `rls_auto_enable`) | Igual salvo la función extra |
| Q10 privilegios de `service_role` | Antes: solo `TRUNCATE` en `categories`, `profiles`, `tickets` y `ticket_summary`, nada en `ticket_events`. Después de CHG-015: `categories` y `profiles` con `SELECT`, `INSERT` y `UPDATE`; `tickets` con `SELECT`; `ticket_events` vacío; `ticket_summary` con `TRUNCATE` | Corregido (ver nota) |
| Q11 `rls_auto_enable` | Devuelve `event_trigger`, propietario `postgres`, `SECURITY DEFINER`, event trigger `ensure_rls` en `ddl_command_end`, habilitado, no pertenece a una extensión | Creada por la plataforma |

Diferencias conocidas:

- `public.rls_auto_enable`: función de la plataforma con el event trigger `ensure_rls` (activa RLS en tablas nuevas). Ninguna migración del repositorio la crea. Decisión: dejarla y registrarla como diferencia conocida.
- Privilegios por defecto de `service_role` (Q6, Q10): producción no los tenía; local sí. CHG-015 concede de forma explícita los mínimos y retira `TRUNCATE`; local conserva privilegios por defecto más amplios (DA-2 de CHG-015).
- `ticket_summary` conserva el bit `TRUNCATE` para `service_role`: es una vista, no se puede vaciar, y no tiene efecto.

Nota sobre Q1, Q2, Q3, Q5, Q7 y Q8: la tabla resume lo que Dani comprobó contra los valores de `tp-04-produccion.md`. Valores observados (de su resumen): Q1 cuatro tablas con RLS activado y la vista `ticket_summary` con `security_invoker`; Q2 cuatro políticas `SELECT` para `authenticated`; Q3 `anon` sin privilegios y `authenticated` solo `SELECT`; Q8 las nueve versiones de `migration list`. Las salidas completas de esas consultas no se conservan en el repositorio y no se reconstruyen. Además, `tp-04-produccion.md` describe la referencia local previa a CHG-015 (nueve migraciones); local tiene ahora diez.

## 4. VER-08 · Registro público rechazado

Dani indicó que el registro público está desactivado en Auth. La respuesta literal de `signUp` con la clave publicable rechazada no consta; **pendiente de pegar aquí** (sin la clave, sin el ref y sin el correo de prueba).

## 5. Pendientes y datos que no se conservan

- Salida literal de `signUp` rechazado (VER-08, §4): pendiente de que Dani la pegue; si no se conserva, se deja constancia de ello aquí.
- Las salidas literales de la primera aplicación de las nueve migraciones (21 y 22 de diciembre, `dry-run` y `push`) no se conservan y no se reconstruyen. Lo que consta es el `migration list --remote` del 23/12/2026 (§2), donde las nueve primeras figuran en remoto, iguales a local, y la consulta Q8 de TP-04.
- T8-03 (seed de producción): ejecutado por Dani el 23/12/2026; se registra con el despliegue (T8-05), cuando se compruebe que los cinco usuarios inician sesión. Fuera del alcance de este cambio.
