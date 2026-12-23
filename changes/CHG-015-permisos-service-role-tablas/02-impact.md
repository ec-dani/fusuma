# Impact analysis · CHG-015 · Permisos mínimos de service_role sobre las tablas

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

Cumple SEC-02 y SEC-03 en su parte de mínimo privilegio y hace posibles RF-03 y RF-25 (importar y reintentar leen `tickets`) y el seed de T8-03 (DATA_MODEL §7). No cambia ningún requisito: la especificación suponía que `service_role` ya tenía esos privilegios.

## Arquitectura

AD-05: la clave secreta solo existe en módulos de servidor y en los scripts. El cambio no toca capas ni reglas de importación: solo concede en la base lo que el código ya usa (`src/server/tickets/system-tickets.ts`, `scripts/seed/seed.ts`).

## Modelo de datos

Una migración nueva con `grant` y `revoke` de privilegios de tabla de `service_role` sobre `public.tickets`, `public.profiles`, `public.categories` y `public.ticket_events`; ninguna tabla, columna, función, vista ni política cambia. DATA_MODEL §6 «Privilegios» se amplía con una línea sobre `service_role` (documento afectado, versión nueva «pendiente»). Resultado propuesto: `tickets` `SELECT`; `profiles` y `categories` `SELECT`, `INSERT`, `UPDATE`; `ticket_events` nada; `TRUNCATE` retirado (DA-1). Sin secuencias: `ticket_events` recibe sus filas desde funciones `SECURITY DEFINER` de `postgres`.

## Seguridad

Preguntas de la skill `supabase-security`: (1) sí, cambia privilegios, en una migración nueva; (2) la lectura de los responsables no cambia; (3) ninguna escritura nueva sin función: `service_role` pasa a poder escribir solo en `profiles` y `categories`, desde el seed; (5) la clave secreta no entra en caminos nuevos; (4), (6), (7) y (8) no aplican. Criticidad alta: SEC-02 y SEC-03 son críticos (SECURITY_SPEC §10) y el cambio toca privilegios, así que la revisión de seguridad es obligatoria (`security_review: required`). Quita `TRUNCATE` a la clave secreta, que hoy podría vaciar `tickets`, `profiles` y `categories` (ya lo tiene revocado `ticket_events`).

## Clasificador IA

No aplica: no toca el clasificador.

## Funcionalidades afectadas

En producción: importación, reintento y seed pasan de fallar a funcionar. En local nada cambia salvo `TRUNCATE`, que ninguna prueba usa con la clave secreta (el reinicio de datos usa el superusuario). AT que deben seguir en verde: AT-03, AT-10, AT-32, AT-35, AT-41 y TP-04.

## Dependencias y contratos

Sin tareas previas pendientes: partimos de `main` con las migraciones de T2-01 a T3-02 y T3-09. Contrato C-01 (tablas, tipos, `CHECK` y RLS, T2-02 a T2-06): no cambia la estructura ni el RLS; sí amplía los privilegios documentados en DATA_MODEL §6, por eso se actualiza antes esa especificación en este mismo cambio. Puede chocar con CHG-014 (proveedor del clasificador, L2) en `changes/INDEX.md` solamente. Bloquea T8-02 y T8-03.

## Riesgos

- Los privilegios por defecto de producción y de local seguirán siendo distintos: local conserva más. Mitigación: la prueba nueva quita los privilegios dentro de una transacción, aplica el SQL de la migración y comprueba el resultado, así que falla si la migración no concede lo necesario (DA-2).
- Una conformidad falsa en local: sin esa prueba, todo pasaría aunque faltara la migración.
- Una prueba existente que dependa de un privilegio que se revoca: se detecta con `test:db` completo antes de la verificación.

## Skills aplicadas

`supabase-security` (§1 preguntas obligatorias, §3 privilegios, §4 migraciones): obligó a marcar la revisión de seguridad como obligatoria y a tratar la migración como cambio nuevo, nunca editando una anterior (DP-02).
