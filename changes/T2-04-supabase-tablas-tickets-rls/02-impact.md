# Impact analysis · T2-04 · Tablas tickets y ticket_events, esquema private y RLS

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

| Id | Cómo lo toca |
| --- | --- |
| RF-04, RF-30 | Cumple: `tickets` guarda el correo de origen y su identificador externo, con `UNIQUE (source, external_id)` para la idempotencia de la importación. |
| RF-28 | Cumple: las políticas `SELECT` dan a cada responsable solo sus tickets y los privilegios de tabla cierran la escritura directa. |
| RF-29 | Cumple: `ticket_events` es la tabla de auditoría, solo de inserción. |
| RNF-02 | Cumple: tres migraciones nuevas que `supabase db reset` aplica desde cero (AT-41). |
| RNF-08 | Cumple: la escritura solo llega por funciones; este cambio retira el acceso directo a las tablas. |
| INV-01, INV-02, INV-04, INV-06, INV-11 | Se traducen a los 8 `CHECK` de `tickets` y a la restricción única. |
| INV-03, INV-05 | Se traducen al trigger `tickets_guard_immutable`. |
| INV-09 | Se traduce al trigger `ticket_events_append_only`, también para la clave secreta. |
| INV-08 | No lo cubre este cambio: exige un evento por cambio en la misma transacción y lo harán las funciones de T3-02 a T3-07. |
| INV-07, INV-10 | No aplican: son reglas de las funciones y de la lectura, no de la forma de las tablas. |

## Arquitectura

- **AD-03 y AD-04** (la base de datos como barrera principal; escritura solo mediante funciones): este cambio las aplica a nivel de tablas y privilegios.
- **Carpetas de ARCHITECTURE §4:** solo `supabase/migrations/` y `tests/db/schema/`. No toca `src/`, así que ninguna regla de importación se ve afectada.
- Es el último cambio del esquema base: con él queda completo el contrato C-01 (tablas, tipos, `CHECK` y RLS).

## Modelo de datos

Tres migraciones nuevas, una por tarea (DP-02), creadas con `supabase migration new` y en el orden de DATA_MODEL §8 v1.3. Ninguna migración fusionada se edita.

1. **T2-04, `tickets`:**
   - Columnas, 8 `CHECK` con los nombres de DATA_MODEL §3.3, restricción única `(source, external_id)`, FK a `profiles` y `categories`.
   - Índices `tickets_board_idx` y `tickets_received_idx`.
   - Triggers `tickets_guard_immutable` y de `updated_at`.
   - `ALTER TABLE … ENABLE ROW LEVEL SECURITY` en la misma migración (DA-2 de T2-01).
2. **T2-05, `ticket_events`:**
   - Columnas y FK de §3.4, con `ticket_id … ON DELETE RESTRICT`.
   - Índice `(ticket_id, created_at)`.
   - Trigger `ticket_events_append_only`.
   - RLS activado en la misma migración.
3. **T2-06, esquema `private`, políticas y privilegios:**
   - Esquema `private` con `is_admin()` (y `current_actor()`, ver pregunta abierta en 01-discovery) creado antes de las políticas (DP-03).
   - Políticas `SELECT` de DATA_MODEL §6 para `profiles`, `categories`, `tickets` y `ticket_events`, con `(select auth.uid())`.
   - Revocación de todos los privilegios de tabla a `anon` y `authenticated` y concesión de `SELECT` solo a `authenticated` (hallazgo S1 de T2-01), y revisión de los `default privileges` del esquema `public`.

**Puntos finos que la especificación debe fijar:**

- Una política se evalúa con los privilegios de quien consulta, así que `authenticated` necesita `USAGE` sobre el esquema `private` y `EXECUTE` sobre `is_admin()`, aunque `private` no esté expuesto en la API (`[api] schemas` de `supabase/config.toml`).
- `TRUNCATE` no dispara los triggers de fila: sin un trigger `BEFORE TRUNCATE` (o sin retirar el privilegio), `ticket_events` no sería realmente inmutable para `service_role` (SEC-04). Se propone como decisión abierta.
- Las dos pruebas de T2-01 que se rompen por diseño (CA-10, «exactamente dos migraciones», y TP-04, «ninguna política») se actualizan en este cambio, con su propio criterio de aceptación.

## Seguridad

- **Controles que toca:** SEC-01 (aislamiento de lectura), SEC-02 (sin escritura directa), SEC-03 (esquema `private`; las funciones llegan en T3-xx) y SEC-04 (historial inmutable). Todos son **críticos** (SECURITY_SPEC §10).
- **Clave secreta:** no entra en ningún camino nuevo. La inmutabilidad de `ticket_events` debe resistirla igualmente (SEC-04).
- **Entrada externa nueva:** ninguna. Los `CHECK` son la segunda barrera de SEC-15, que valida Zod en las acciones.
- **Superficie nueva:** las dos tablas con datos de correos. Sin las políticas de T2-06 serían ilegibles; con ellas, solo el responsable y el administrador leen.
- **Revisión de seguridad obligatoria** (`security_review: required`): crea tablas, políticas y privilegios (preguntas 1 y 2 de la skill `supabase-security`) y es un cambio de SEC crítico (HC-21).
- **Heredado de T2-01:** el hallazgo S1 queda cerrado por la migración de T2-06; hay que dejarlo probado.

## Clasificador IA

No aplica: este cambio no toca el contrato C-06, el prompt, el esquema de salida ni los reintentos. Solo crea las columnas `model_*` y `classification_*` donde el clasificador guardará su resultado.

## Funcionalidades afectadas

- **Pantallas, comandos y flujos del usuario:** ninguno cambia. Todavía no hay funciones ni interfaz.
- **Pruebas existentes que deben seguir en verde:** las doce pruebas de `tests/db/schema/` de T2-01 (AT-34, AT-41, TP-04, REV-04), salvo las dos aserciones que este cambio actualiza con criterio propio. El proyecto `db` de Vitest sigue excluyendo esos ficheros hasta T2-08 o T2-10.
- **Pruebas que llegan después:** AT-31, AT-32, AT-35 y AT-13 (trigger) y el TP-04 por catálogo, en T2-10.

## Dependencias y contratos

- **Dependencias fusionadas en `main`:** T2-03 (en el cambio T2-01, PR 11) y T1-11 (hecha durante la planificación). Cumple la condición de inicio de DEFINITION_OF_DONE §1.
- **Contratos:** completa C-01 (lo congela T2-02 a T2-06). Ningún otro contrato cambia. Quien use `tickets` y `ticket_events` depende de este cambio: T2-07, T2-08, T2-09, T2-10 y todo F3.
- **Choques con tareas en curso (IMPLEMENTATION_PLAN §6.4):** `supabase/migrations/` es el punto de choque previsible. Los otros dos carriles de esta oleada (L2: T4-02; L3: T1-10) no crean migraciones. Antes de fusionar, se integra `main` y se ejecuta `supabase db reset`.
- **Excepción de DEFINITION_OF_DONE §4.1:** este cambio puede cerrarse sin pruebas de comportamiento propias. Es la pregunta abierta 1 de 01-discovery.

## Riesgos

| Id | Riesgo | Mitigación |
| --- | --- | --- |
| IR-04 | Conflicto de migraciones al integrar `main`. | Un fichero nuevo por tarea; rebase o merge y `supabase db reset` antes de fusionar. |
| IR-15 | Las migraciones de F2 no tienen pruebas de comportamiento hasta T2-10. | Pruebas de catálogo y de restricciones propias con `node --test` (pregunta abierta 1), como en T2-01, sin duplicar T2-10. |
| Nuevo | Una política que llama a `private.is_admin()` falla en tiempo de consulta si `authenticated` no tiene `USAGE` sobre `private` o `EXECUTE` sobre la función. | Concesión explícita en la migración de T2-06 y una prueba que lea como `authenticated`. |
| Nuevo | `TRUNCATE` salta los triggers de fila y podría vaciar `ticket_events` con la clave secreta (SEC-04). | Pregunta abierta de la especificación: trigger `BEFORE TRUNCATE` o retirar el privilegio; con prueba. |
| Nuevo | Un `ALTER DEFAULT PRIVILEGES` mal puesto afecta a tablas de otros esquemas o no cubre las futuras. | Limitar la revisión al esquema `public` y a los roles de la API; probar con una tabla creada y borrada en una transacción. |
| Nuevo | Las pruebas de T2-01 que este cambio actualiza podrían relajarse para pasar (HC-13). | La actualización las endurece en lugar de borrarlas: el criterio de aceptación lo dice, y el revisor de código lo comprueba. |

## Skills aplicadas

- **`supabase-security`:** §1 (las ocho preguntas, que fijan `security_review: required` y la revisión de la fase 7), §3 (RLS al crear cada tabla, solo `SELECT`, `(select auth.uid())`, `ticket_events` inmutable también para `service_role`) y §4 (una migración por tarea, orden lógico). De ahí salen los tres puntos finos de «Modelo de datos».
- **`sdd-workflow`:** impacto por ids y secciones; las preguntas abiertas pasan a decisiones `DA-n` con propuesta en la especificación.
