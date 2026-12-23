# Discovery · CHG-015 · Permisos mínimos de service_role sobre las tablas

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que la clave secreta (`service_role`) pueda leer y escribir en las tablas las operaciones que la aplicación y el seed necesitan, y solo esas, también en el Supabase de producción.

## Por qué

El código del servidor asume los privilegios que Supabase da por defecto a `service_role` (`arwdDxtm`): `src/server/tickets/system-tickets.ts` lee `tickets` y `scripts/seed/seed.ts` hace `upsert` de `profiles` y `categories`. Ninguna migración concede esos privilegios, porque la especificación los daba por supuestos (la migración de `ticket_summary` lo dice: «service_role conserva los privilegios que Supabase le da por defecto»). En el proyecto de producción, creado el 21/12/2026, los privilegios por defecto son otros. DATA_MODEL §6 no dice nada de `service_role` sobre tablas. Refs: SEC-02, SEC-03, DP-02, DP-16, T8-02, T8-03.

## Problema que resuelve

La consulta Q10 de TP-04 ejecutada por Dani en producción dio que `service_role` solo tiene `TRUNCATE` sobre `categories`, `profiles`, `tickets` y `ticket_summary` y nada sobre `ticket_events`. Sin este cambio: el seed de producción (T8-03) falla al primer `upsert` de `profiles`; la importación y el reintento fallan al leer `tickets`; T8-02 no puede cerrarse porque TP-04 no coincide con local. En local no se nota, porque allí los privilegios por defecto son más amplios.

## Origen

Hallazgo de la ejecución de TP-04 en producción (23/12/2026, mensaje de Dani con las salidas de Q1 a Q9 y después Q10 y Q11), dentro del cierre de T8-02. Documentado en `changes/T8-01-supabase-produccion-y-migraciones/tp-04-produccion.md`.

## Fuera de alcance

- `public.rls_auto_enable`: función con event trigger `ensure_rls` creada por la plataforma (Q11: devuelve `event_trigger`, propietario `postgres`, no la crea ninguna migración). Se registra como diferencia conocida en el cierre de T8-02, no se toca.
- Igualar por completo los privilegios por defecto de local y producción: exigiría reescribir las pruebas que usan la clave secreta directamente sobre tablas (33 ficheros).
- Aplicar la migración en producción: la aplica Dani (DP-16).
- El resto de T8-01 y T8-02 (cambio `T8-01`).

## Preguntas abiertas

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | ¿Revocar también el `TRUNCATE` que `service_role` tiene hoy en producción y en local? | Migración de `ticket_events` (ya lo revoca allí), pruebas AT-35 y AT-41 | DA en la especificación, con propuesta |
| 2 | ¿Revocar antes de conceder para dejar local igual que producción? | Pruebas que usan `secretClient` sobre tablas | DA en la especificación, con propuesta |
