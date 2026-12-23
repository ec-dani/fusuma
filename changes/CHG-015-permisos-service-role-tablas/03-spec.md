# Especificación · CHG-015 · Permisos mínimos de service_role sobre las tablas

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Que la clave secreta (`service_role`) tenga concedidos de forma explícita, en una migración nueva que no depende de los privilegios por defecto de la plataforma, los privilegios de tabla que la aplicación y el seed usan, y que se le retire `TRUNCATE`. Los demás privilegios por defecto que local conserva no se prometen ni se retiran (DA-2). Detalle y origen en `01-discovery.md`: la consulta Q10 de TP-04 en producción mostró que allí `service_role` solo tiene `TRUNCATE`.

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| SEC-02 | Escritura solo mediante funciones con rol y precondiciones; sin escritura directa | Existente | SECURITY_SPEC §3.3, TEST_PLAN |
| SEC-03 | Funciones endurecidas y `EXECUTE` mínimo; la clave secreta no hereda privilegios que no usa | Existente | SECURITY_SPEC §3.4 |
| RF-03 · RF-25 | La importación y el reintento leen `tickets` con la clave secreta | Existente | FUNCTIONAL_REQUIREMENTS |
| — | Privilegios de tabla de `service_role`: `SELECT` en `tickets`; `SELECT`, `INSERT` y `UPDATE` en `profiles` y `categories`; ninguno más | Modificado | DATA_MODEL §6 «Privilegios» (§7) |

## 3. Criterios de aceptación

La prueba parte de dos estados dentro de una transacción que se deshace. **Escenario A (producción):** `revoke all` sobre las cuatro tablas y después `grant truncate` a `service_role` en `tickets`, `profiles` y `categories`; `ticket_events` queda sin ningún privilegio, que es lo que mostró Q10 (lista vacía). **Escenario B (local):** `grant all` a `service_role` en `tickets`, `profiles` y `categories`; `ticket_events` conserva su estado local, que ya no tiene `TRUNCATE` desde T2-04. En ambos se aplica el SQL de la migración leído del fichero. Sobre `ticket_events`, CA-2 comprueba el estado heredado de T2-04, porque la migración no lo toca.

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado el escenario A, cuando se aplica la migración, entonces `service_role` tiene `SELECT` en `tickets` y `SELECT`, `INSERT` y `UPDATE` en `profiles` y `categories`. | TP-04 | DB |
| CA-2 | Dados los escenarios A y B, cuando se aplica la migración, entonces `service_role` no tiene `TRUNCATE` en ninguna de las cuatro tablas; y en el escenario A no tiene `INSERT`, `UPDATE` ni `DELETE` en `tickets` ni en `ticket_events`. | TP-04 | DB |
| CA-3 | Dado el escenario B, cuando se aplica la migración, entonces los privilegios de `anon` y `authenticated` sobre las cuatro tablas y la lista de privilegios (`relacl`) de `ticket_events` son los mismos que antes. | TP-04 | DB |
| CA-4 | Dada la base local recreada con `supabase db reset` y el seed, cuando se ejecutan todas las pruebas de base de datos, entonces pasan, incluidas AT-35 (la clave secreta no puede modificar ni vaciar el historial) y AT-41 (el seed). | AT-35, AT-41 | DB |
| CA-5 | Dado el escenario A tras aplicar la migración, cuando se actúa como `service_role`, entonces un `upsert` de `profiles` y de `categories` y un `select` de `tickets` funcionan (lo que hacen el seed, la importación y el reintento). | TP-04 | DB |
| CA-6 | Dado DATA_MODEL §6, cuando se lee «Privilegios», entonces dice qué privilegios concede de forma explícita a `service_role` sobre las tablas y por qué (lectura de `tickets` en importar y reintentar; `upsert` de `profiles` y `categories` en el seed). Se comprueba en la revisión de `08-completion.md`. | TP-04 | REV |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Una migración con `revoke truncate` sobre `tickets`, `profiles` y `categories` y `grant` explícitos de los privilegios mínimos; `ticket_events` no se toca. | `service_role` no necesita `TRUNCATE`; `ticket_events` ya lo tiene revocado y no se lee ni escribe directamente. | `grant all`: concede más de lo usado. |
| DD-2 | La prueba de CA-1 a CA-3 y CA-5 compone en TypeScript un único bloque `DO` con los dos escenarios, ejecuta cada sentencia de la migración con `execute` (la migración se localiza con un glob y se parte en sentencias), comprueba con `has_table_privilege` y con `relacl`, y se deshace con una excepción controlada. | En local los privilegios por defecto son más amplios y una prueba normal pasaría sin la migración. | Comprobar solo el estado final: pasa aunque falte la migración. |

## 5. Contratos

Usa C-01 (tablas, `CHECK` y RLS, congelado por T2-02 a T2-06): no cambia la estructura ni las políticas. Amplía los privilegios que documenta DATA_MODEL §6, que se actualiza en este cambio (§7). No cambia ningún otro contrato.

## 6. Fuera de alcance

- `public.rls_auto_enable` y su event trigger `ensure_rls` (plataforma).
- Igualar todos los privilegios de local y producción, o retirar los de local que las pruebas usan (`INSERT`, `UPDATE`, `DELETE` de la clave secreta sobre `tickets` y `ticket_events` en las pruebas).
- Aplicar la migración en producción (Dani, DP-16) y repetir Q10 (T8-02).

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/DATA_MODEL.md` | Borrador v1.3 | pendiente | §6 «Privilegios»: privilegios de tabla de `service_role` |

## 8. Decisiones abiertas

> **DA-1.** ¿Se retira también el `TRUNCATE` que `service_role` tiene hoy sobre `tickets`, `profiles` y `categories`? **Propuesta:** sí, en la misma migración: son tres `revoke` de una línea y la clave secreta no debería poder vaciar el historial de trabajo (`ticket_events` ya lo tiene revocado); las pruebas vacían con superusuario. Alternativa: dejarlo, sin ampliar el cambio.

> **DA-2.** ¿Se revoca todo antes de conceder para dejar local idéntico a producción, o al menos `DELETE`, `REFERENCES`, `TRIGGER` y `MAINTAIN` en `profiles` y `categories`? **Propuesta:** no: obligaría a revisar las pruebas que usan la clave secreta directamente sobre tablas (33 ficheros mencionan `secretClient`) y agranda el cambio. Local seguirá con más privilegios que producción en `tickets`, `profiles`, `categories` y `ticket_events`; la diferencia se registra en el cierre. Alternativa: revocar y reescribir, en un cambio aparte.

> **DA-3.** ¿Nivel y revisión? **Propuesta:** completo, con `security-reviewer`, porque toca `supabase/**` y privilegios de un control crítico (SEC-02, SEC-03).

> **DA-4.** ¿Hay que conceder algo sobre la vista `ticket_summary` o sobre secuencias? **Propuesta:** no: `service_role` no lee la vista (la leen usuarios con su sesión) y `ticket_events` recibe filas desde funciones `SECURITY DEFINER` de `postgres`, que no necesitan privilegios de secuencia de `service_role`.
