# DATA_MODEL: tablas, relaciones, restricciones y RLS

| | |
| --- | --- |
| Estado | Borrador v1.3, 20/12/2026 (T2-01: RLS se activa en la migración que crea cada tabla; las políticas y privilegios siguen en el paso 3 de §8). v1.2, 19/12/2026 (migraciones: un fichero por tarea y auxiliares antes de RLS, DP-02 y DP-03; `mark_ticket_seen` llamada por el administrador, DP-17) |
| Fuentes | Modelo orientativo del enunciado (§7); [DOMAIN_MODEL](DOMAIN_MODEL.md); `analisis/04-decisiones.md` |
| Documentos relacionados | [ARCHITECTURE](ARCHITECTURE.md) · [SECURITY_SPEC](SECURITY_SPEC.md) · [ACCEPTANCE_TESTS](ACCEPTANCE_TESTS.md) |

Cuatro tablas en el esquema `public` (`profiles`, `categories`, `tickets`, `ticket_events`), como en el modelo orientativo del enunciado. Los usuarios solo pueden **leer**, filtrados por RLS; toda escritura pasa por funciones de Postgres que comprueban el rol, aplican el cambio e insertan el evento en la misma transacción.

**Cambios respecto al modelo orientativo (§7)**, que se justificarán en el README:

- `tickets` separa el estado de clasificación (pendiente, clasificado, fallido) del estado de trabajo, para representar «Sin clasificar» sin inventar una quinta columna del kanban.
- `tickets` guarda el origen de la clasificación (LLM o asignación manual), la revisión del administrador y la marca de reasignación, que salen de las decisiones D-02 a D-04.
- `ticket_events` registra también clasificaciones y confirmaciones, no solo cambios de estado y de categoría, y guarda valores anterior y nuevo.

## 1. Diagrama

```mermaid
erDiagram
    profiles ||--o{ categories : "es responsable de"
    profiles ||--o{ tickets : "tiene asignados"
    categories ||--o{ tickets : "categoría vigente"
    categories ||--o{ tickets : "categoría del modelo"
    tickets ||--|{ ticket_events : "historial"
    profiles ||--o{ ticket_events : "actor"

    profiles {
        uuid id PK
        text full_name
        user_role role
    }
    categories {
        text code PK
        text name
        uuid owner_id FK
        smallint sort_order
    }
    tickets {
        uuid id PK
        ticket_source source
        text external_id
        text from_name
        text from_email
        text subject
        text body
        timestamptz received_at
        classification_status classification_status
        classification_source classification_source
        text category_code FK
        uuid assignee_id FK
        ticket_status status
        text model_category_code FK
        numeric model_confidence
        text model_reason
        timestamptz reviewed_at
        boolean reassigned_unseen
    }
    ticket_events {
        bigint id PK
        uuid ticket_id FK
        ticket_event_type type
        uuid actor_id FK
        jsonb details
        timestamptz created_at
    }
```

El diagrama omite columnas secundarias; la definición completa está en la sección 3.

## 2. Tipos enumerados

| Tipo | Valores | Etiqueta en la interfaz |
| --- | --- | --- |
| `user_role` | `admin`, `owner` | Administrador, Responsable |
| `ticket_source` | `email`, `manual_entry` | Correo importado, Alta manual |
| `classification_status` | `pending`, `classified`, `failed` | Sin clasificar, (ninguna), Sin clasificar |
| `classification_source` | `llm`, `manual_assignment` | Modelo, Asignación manual |
| `ticket_status` | `new`, `in_progress`, `waiting_customer`, `resolved` | Nuevo, En curso, Esperando al cliente, Resuelto |
| `ticket_event_type` | `created`, `classified`, `classification_failed`, `category_assigned`, `category_corrected`, `classification_confirmed`, `status_changed` | Ver [DOMAIN_MODEL](DOMAIN_MODEL.md) §7 |
| `resolved_correction_action` | `keep_resolved`, `reopen_in_progress`, `reopen_new` | Mantener en Resuelto, Reabrir en En curso, Reabrir en Nuevo |

Los identificadores de base de datos van en inglés; las etiquetas, en español.

## 3. Tablas

### 3.1 `profiles`

Un perfil por usuario de Supabase Auth. Lo crea el seed.

| Columna | Tipo | Restricciones |
| --- | --- | --- |
| `id` | `uuid` | PK; FK a `auth.users(id)` `ON DELETE CASCADE` |
| `full_name` | `text` | `NOT NULL`; 1 a 120 caracteres |
| `role` | `user_role` | `NOT NULL` |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

El rol vive aquí y no en los metadatos de Auth: el usuario puede editar sus `user_metadata`, pero no esta tabla.

### 3.2 `categories`

| Columna | Tipo | Restricciones |
| --- | --- | --- |
| `code` | `text` | PK; solo `[a-z_]` |
| `name` | `text` | `NOT NULL UNIQUE` |
| `owner_id` | `uuid` | `NOT NULL`; FK a `profiles(id)` `ON DELETE RESTRICT` |
| `sort_order` | `smallint` | `NOT NULL UNIQUE` |

Que `owner_id` apunte a un perfil con rol `owner` lo garantizan el seed y la función opcional `set_category_owner`; un `CHECK` no puede consultar otra tabla.

### 3.3 `tickets`

| Columna | Tipo | Restricciones | Notas |
| --- | --- | --- | --- |
| `id` | `uuid` | PK `DEFAULT gen_random_uuid()` | |
| `source` | `ticket_source` | `NOT NULL` | Inmutable |
| `external_id` | `text` | `UNIQUE (source, external_id)` | `MAIL-001`…; obligatorio si `source = 'email'` |
| `from_name` | `text` | `NOT NULL`; 1 a 120 caracteres | Inmutable |
| `from_email` | `text` | `NOT NULL`; ≤ 254 caracteres; formato `x@y.z` | Inmutable |
| `subject` | `text` | `NOT NULL`; 1 a 200 caracteres | Inmutable |
| `body` | `text` | `NOT NULL`; 1 a 10.000 caracteres | Inmutable |
| `received_at` | `timestamptz` | `NOT NULL` | Del correo; en altas manuales, la hora del alta |
| `created_by` | `uuid` | FK a `profiles(id)` | Obligatorio si `source = 'manual_entry'` |
| `classification_status` | `classification_status` | `NOT NULL DEFAULT 'pending'` | |
| `classification_source` | `classification_source` | | `NULL` mientras no esté clasificado |
| `category_code` | `text` | FK a `categories(code)` | Categoría vigente |
| `assignee_id` | `uuid` | FK a `profiles(id)` | Responsable |
| `status` | `ticket_status` | | Estado de trabajo |
| `model_category_code` | `text` | FK a `categories(code)` | Propuesta del LLM; inmutable una vez fijada |
| `model_confidence` | `numeric(4,3)` | Entre 0 y 1 | |
| `model_reason` | `text` | 1 a 500 caracteres | |
| `model_id` | `text` | | Proveedor y modelo que respondieron realmente, según la respuesta |
| `prompt_version` | `text` | | Versión del prompt usada |
| `classified_at` | `timestamptz` | | |
| `classification_attempts` | `smallint` | `NOT NULL DEFAULT 0`; ≥ 0 | Llamadas al modelo acumuladas |
| `last_classification_error` | `text` | ≤ 500 caracteres | Código y mensaje breve; nunca la respuesta del modelo |
| `reviewed_by` | `uuid` | FK a `profiles(id)` | Quién confirmó o corrigió |
| `reviewed_at` | `timestamptz` | | |
| `reassigned_unseen` | `boolean` | `NOT NULL DEFAULT false` | Marca «Reasignado» |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` | |
| `updated_at` | `timestamptz` | `NOT NULL DEFAULT now()` | Mantenido por trigger |

**Restricciones de fila (`CHECK`)**, que traducen las invariantes del dominio:

| Restricción | Regla | Invariante |
| --- | --- | --- |
| `tickets_email_external_id` | `source <> 'email' OR external_id IS NOT NULL` | INV-06 |
| `tickets_manual_entry_created_by` | `source <> 'manual_entry' OR created_by IS NOT NULL` | |
| `tickets_classified_complete` | Si `classification_status = 'classified'`: `category_code`, `assignee_id`, `status` y `classification_source` no nulos | INV-01 |
| `tickets_unclassified_empty` | Si no está clasificado: `category_code`, `assignee_id`, `status`, `classification_source`, `model_category_code`, `model_confidence`, `model_reason`, `reviewed_at` y `reassigned_unseen = false` | INV-01, INV-11 |
| `tickets_llm_complete` | Si `classification_source = 'llm'`: `model_category_code`, `model_confidence`, `model_reason`, `model_id`, `prompt_version` y `classified_at` no nulos | INV-02 |
| `tickets_manual_assignment_no_model` | Si `classification_source = 'manual_assignment'`: `model_category_code`, `model_confidence` y `model_reason` nulos | INV-02 |
| `tickets_confidence_range` | `model_confidence BETWEEN 0 AND 1` | INV-04 |
| `tickets_review_pair` | `reviewed_by` y `reviewed_at` son ambos nulos o ambos no nulos | |

**Trigger `tickets_guard_immutable`** (`BEFORE UPDATE`): rechaza cualquier cambio en `source`, `external_id`, `from_name`, `from_email`, `subject`, `body`, `received_at` y `created_by`, y en `model_category_code` una vez que tiene valor (INV-03, INV-05). Es una defensa adicional: los usuarios ya no pueden hacer `UPDATE` directo.

**Índices:**

| Índice | Columnas | Para qué |
| --- | --- | --- |
| Único | `(source, external_id)` | Idempotencia de la importación |
| `tickets_board_idx` | `(assignee_id, status)` | Kanban del responsable |
| `tickets_received_idx` | `(received_at DESC)` | Orden de la lista y del kanban |

Con 50 tickets los índices no son críticos; se crean los que corresponden a las consultas reales y ninguno más.

### 3.4 `ticket_events`

| Columna | Tipo | Restricciones |
| --- | --- | --- |
| `id` | `bigint` | PK `GENERATED ALWAYS AS IDENTITY` |
| `ticket_id` | `uuid` | `NOT NULL`; FK a `tickets(id)` `ON DELETE RESTRICT` |
| `type` | `ticket_event_type` | `NOT NULL` |
| `actor_id` | `uuid` | FK a `profiles(id)`; `NULL` = sistema |
| `from_status`, `to_status` | `ticket_status` | |
| `from_category_code`, `to_category_code` | `text` | FK a `categories(code)` |
| `from_assignee_id`, `to_assignee_id` | `uuid` | FK a `profiles(id)` |
| `details` | `jsonb` | Datos propios del tipo: confianza, modelo, versión del prompt, código de error, intentos, opción del modal |
| `created_at` | `timestamptz` | `NOT NULL DEFAULT now()` |

Índice `(ticket_id, created_at)`. **Trigger `ticket_events_append_only`**: rechaza `UPDATE` y `DELETE` (INV-09), también para la clave secreta.

## 4. Vistas

Ambas con `security_invoker = true`, de modo que aplican el RLS de quien consulta.

| Vista | Contenido | Uso |
| --- | --- | --- |
| `ticket_summary` | Recuento de tickets por `status` (o «sin clasificar») y `assignee_id` | Resumen de la vista de administración (RF-22) |
| `model_accuracy` | Por categoría del modelo: clasificados por el LLM, corregidos (`category_code <> model_category_code`) y porcentaje | Pantalla opcional de aciertos (RF-41) |

**Forma de `ticket_summary`.** Columnas `status` (`ticket_status`; nulo = sin clasificar), `assignee_id` (`uuid`; nulo = sin clasificar) y `ticket_count` (`bigint`). Una fila por combinación existente de `(status, assignee_id)`: los tickets `pending` y `failed` van juntos en la fila de nulos, y no hay filas de cero ni totales (los arma la consulta de lectura). Con `security_invoker = true`, cada responsable cuenta solo sus tickets y no ve la fila sin clasificar. `SELECT` solo para `authenticated`.

La señal de baja confianza no se materializa: se calcula en la consulta como `classification_source = 'llm' AND model_confidence < umbral AND reviewed_at IS NULL`, con el umbral de la configuración del servidor.

**Forma de los datos de lectura (C-08).** Las lecturas de T3-09 viven en `src/server/tickets/read/`, reciben el cliente de Supabase de quien consulta y el umbral, y devuelven estos tipos (camelCase; las fechas son texto ISO 8601, su presentación en hora de Madrid es de la interfaz, RNF-12). La autorización es solo RLS: ninguna lectura recibe ni compara el usuario.

| Tipo | Campos |
| --- | --- |
| `TicketCard` | `id`, `subject`, `fromName`, `receivedAt`, `categoryCode`, `status`, `reassignedUnseen` |
| `BoardColumn` | `status` (uno de los cuatro de `BOARD_COLUMNS`, en ese orden, aunque esté vacía) y `tickets: TicketCard[]` por `received_at` descendente (empate por `id`) |
| `TicketListItem` | `id`, `subject`, `fromName`, `fromEmail`, `receivedAt`, `categoryCode`, `status`, `assignee` (`{ id, name }` o `null`), `classificationStatus`, `unclassified`, `lowConfidence`, `reassignedUnseen`; lista por `received_at` descendente (empate por `id`) |
| `TicketFilters` | `status?`, `categoryCode?`, `assigneeId?`, `unclassified?`, `lowConfidence?`; todos opcionales, combinados con AND; un valor fuera de las listas cerradas o un `assigneeId` que no es `uuid` es `invalid_input` |
| `TicketDetail` | `id`, `source`, `fromName`, `fromEmail`, `subject`, `body`, `receivedAt`, `classificationStatus`, `classificationSource`, `categoryCode`, `status`, `assignee`, `modelCategoryCode`, `modelConfidence`, `modelReason`, `modelId`, `promptVersion`, `classifiedAt`, `reviewedBy` (`{ id, name }` o `null`), `reviewedAt`, `reassignedUnseen`, `lowConfidence`, `unclassified` |
| `TicketEventView` | `id`, `type`, `actor` (`{ id, name }`; `null` = sistema), `fromStatus`, `toStatus`, `fromCategoryCode`, `toCategoryCode`, `fromAssignee`, `toAssignee` (`{ id, name }` o `null`), `details`, `createdAt`; por `created_at` y `id` ascendentes |
| `SummaryTable` | `rows` (una por responsable con rol `owner`, por nombre, y por cualquier responsable presente en los datos: `assignee`, `byStatus` con las cuatro claves, `total`), `unclassified` (número), `totalsByStatus` y `total` |
| `FilterOptions` | `categories` (`code`, `name`, por `sort_order`) y `assignees` (`id`, `name`, rol `owner`, por nombre) |

Los campos que en la tabla de origen pueden ser nulos (`categoryCode`, `status`, `assignee` y las columnas del modelo de un ticket sin clasificar) son `null` en C-08; `modelConfidence` es `number | null` (la lectura convierte el `numeric` de PostgREST, que puede llegar como texto) y `TicketListItem` no la incluye. Las cuatro lecturas son `getBoard`, `listTickets`, `getTicketDetail` (`null` si el ticket no existe o RLS no lo deja ver, sin distinguirlos) y `getSummary`, más `getFilterOptions`. `unclassified` es `classification_status` en `pending` o `failed`; `lowConfidence` es la fórmula de arriba. «Sin clasificar» con estado, categoría, responsable o baja confianza da una lista vacía. Un error de la base se traduce a un error de lectura con código genérico y sin contenido de correos (SEC-13, SEC-14).

## 5. Funciones

Todas son `SECURITY DEFINER` con `SET search_path = ''` y nombres totalmente cualificados. Tras las comprobaciones de usuario, rol y argumentos, bloquean la fila con `SELECT … FOR UPDATE` antes de comprobar el resto de precondiciones, así que dos llamadas simultáneas sobre el mismo ticket se serializan. Si el ticket no existe o el usuario no puede verlo, devuelven el mismo error (`ticket_not_found`) para no revelar su existencia.

**Errores.** Una función rechaza una llamada con `raise exception using errcode = 'P0001', message = '<código>'`, donde `<código>` es exactamente uno del catálogo de errores de dominio (`ticket_not_found`, `invalid_input`, `forbidden`…) y no lleva más texto. Las restricciones de las tablas (`CHECK`, FK, triggers) siguen siendo la segunda defensa y dan sus propios SQLSTATE.

Las funciones auxiliares (`is_admin()`, `current_actor()`) viven en un esquema `private` que la API de datos no expone.

### 5.1 Comandos de usuario

Ejecutables solo por el rol `authenticated`. El actor es siempre `auth.uid()`; nunca un parámetro.

| Función | Quién | Precondiciones | Efectos | Evento | Errores |
| --- | --- | --- | --- | --- | --- |
| `move_ticket(p_ticket_id, p_status)` | Responsable del ticket o administrador | Clasificado | Cambia `status`. Si actúa el responsable, `reassigned_unseen = false`. Mismo estado: no hace nada. | `status_changed` | `forbidden` (sin usuario), `invalid_input`, `ticket_not_found`, `ticket_not_classified` |
| `correct_ticket_category(p_ticket_id, p_category, p_resolved_action)` | Administrador | Clasificado; categoría existente | Categoría vigente nueva; responsable = `owner_id` de la nueva categoría; estado según `p_resolved_action` si estaba Resuelto; `reviewed_by/at`; `reassigned_unseen = true` si cambia el responsable. Misma categoría: no hace nada. | `category_corrected` | `forbidden`, `invalid_input`, `ticket_not_found`, `ticket_not_classified`, `resolved_action_required`, `resolved_action_not_allowed` |
| `assign_ticket_category(p_ticket_id, p_category)` | Administrador | Sin clasificar | Clasificado con origen de la clasificación `manual_assignment`, categoría, responsable y estado `new` | `category_assigned` | `forbidden`, `ticket_not_found`, `ticket_already_classified` |
| `confirm_ticket_classification(p_ticket_id)` | Administrador | Clasificado por el LLM | `reviewed_by/at`. Ya revisado: no hace nada. | `classification_confirmed` | `forbidden`, `ticket_not_found`, `not_llm_classified` |
| `mark_ticket_seen(p_ticket_id)` | Responsable del ticket | Ninguna | `reassigned_unseen = false`. Si la llama el administrador, no hace nada y no da error: la marca es un aviso para el responsable (DP-17). | Ninguno | `forbidden` (sin usuario), `invalid_input`, `ticket_not_found` |
| `create_manual_ticket(p_from_name, p_from_email, p_subject, p_body)` | Administrador | Campos válidos | Ticket `pending` con origen `manual_entry`, `created_by` y `received_at = now()`. Devuelve el id. | `created` | `forbidden`, `invalid_input` |

`p_resolved_action` debe venir si y solo si el ticket está Resuelto.

**Contrato C-05 de los comandos de usuario** (T3-02, T3-03 y T3-05; los dos de T3-04 lo completan al entrar en el MVP):

- **Valor devuelto.** `move_ticket`, `mark_ticket_seen` y `correct_ticket_category` devuelven `boolean`: `true` si cambiaron algo y `false` si no hacía falta (mismo estado, misma categoría, marca ya quitada o llamada del administrador a `mark_ticket_seen`), sin evento. `create_manual_ticket` devuelve el `uuid` del ticket.
- **Orden de comprobaciones.** Usuario presente (`auth.uid()` nulo, como con la clave secreta, da `forbidden`), rol (`forbidden`, solo en las de administrador), argumentos (`invalid_input`: nulos, categoría inexistente, campos fuera de límites), existencia y visibilidad (`ticket_not_found`: «no existe» y «no es tuyo» dan el mismo error), clasificado (`ticket_not_classified`), «nada que hacer» (`false`) y, al final, la opción de reapertura (`resolved_action_required` o `resolved_action_not_allowed`). Así, corregir a la misma categoría es idempotente aunque la opción sea incorrecta.
- **Visibilidad.** Las funciones son `SECURITY DEFINER` y no pasan por RLS: reproducen a mano que el responsable solo actúa sobre tickets cuyo `assignee_id` es `auth.uid()`. «Quien actúa es el responsable» significa `auth.uid() = assignee_id`; el administrador nunca quita la marca «Reasignado».
- **Eventos.** El actor es `auth.uid()`. `status_changed` lleva `from_status` y `to_status`. `category_corrected` lleva categorías y responsables anterior y nuevo, los estados solo si la corrección reabre un ticket Resuelto, y `details = {"resolved_action": "<opción>"}` cuando llegó una opción. `created` (alta manual) lleva `details` nulo. `reassigned_unseen` pasa a `true` solo si cambia el responsable.
- **`create_manual_ticket`.** Quita los espacios, tabuladores y saltos de línea de los extremos de los cuatro campos antes de validar y de guardar y rechaza el vacío resultante; sus límites son los de los `CHECK` de `tickets` (§3.3).

### 5.2 Operaciones de sistema

Ejecutables solo por `service_role`, es decir, con la clave secreta desde el servidor o los scripts.

| Función | Efectos | Evento |
| --- | --- | --- |
| `import_email_tickets(p_emails jsonb)` | Inserta los correos con `ON CONFLICT (source, external_id) DO NOTHING`. Devuelve por correo si se creó o ya existía. Forma abajo. | `created` por cada ticket nuevo |
| `apply_ticket_classification(p_ticket_id uuid, p_category text, p_confidence numeric, p_reason text, p_model_id text, p_prompt_version text, p_attempts integer) returns boolean` | **Solo si sigue sin clasificar** (`pending` o `failed`): clasificado por `llm`, guarda la propuesta (confianza redondeada a 3 decimales, motivo, modelo, versión del prompt, `classified_at`), categoría vigente = propuesta, responsable = `owner_id` de la categoría, estado `new`, suma `p_attempts` a los intentos y limpia el último error. Devuelve `true`, o `false` si ya estaba clasificado (sin cambios ni evento). Orden de errores: argumentos (`invalid_input`: categoría inexistente, confianza fuera de [0, 1], motivo vacío o de más de 500 caracteres, modelo o versión vacíos, `p_attempts` < 1), ticket (`ticket_not_found`), estado (`false`). | `classified`: actor nulo, `to_category_code`, `to_assignee_id`, `to_status = new` y detalles `{confidence, model_id, prompt_version, attempts}` |
| `record_classification_failure(p_ticket_id uuid, p_error_code text, p_attempts integer) returns boolean` | Solo si sigue sin clasificar: `failed`, suma `p_attempts`, guarda `p_error_code` como último error. `p_error_code` es uno de los seis códigos del clasificador (`invalid_output`, `timeout`, `rate_limited`, `provider_error`, `refused`, `config_error`) y `p_attempts` ≥ 1; en otro caso falla con `invalid_input`. `config_error` se acepta por completitud de la lista aunque el servicio no lo registre. Devuelve `true`, o `false` si ya estaba clasificado. Mismos errores y orden que la anterior. | `classification_failed`: actor nulo y detalles `{error_code, attempts}`, sin respuesta del modelo |
| `set_category_owner(p_category, p_owner_id)` | Opcional (RF-42); la ejecuta el administrador. Exige que el perfil tenga rol `owner`. No mueve tickets existentes. | Ninguno |

**Forma de `import_email_tickets`.** `p_emails` es un array JSON de objetos con las claves de texto `external_id`, `from_name`, `from_email`, `subject`, `body` y `received_at` (ISO 8601). Devuelve `table (external_id text, ticket_id uuid, created boolean)`: una fila por correo del lote, en su orden; `created = false` y el `ticket_id` existente si el correo ya estaba (o si se repite dentro del lote: solo cuenta la primera aparición). Los tickets nuevos son de origen `email`, `pending`, sin `created_by`, y su evento `created` lleva actor nulo y `details` nulo. El lote es atómico: un `p_emails` nulo, que no es un array, o con un elemento que no es un objeto con exactamente esas claves de texto y un `received_at` válido da el error `invalid_input` (`raise exception` con `errcode` `P0001` y mensaje `invalid_input`), y un correo que viola una restricción de `tickets` rechaza el lote entero sin dejar nada. Un array vacío no hace nada. Los límites de longitud y formato son los de la tabla (§3.3); la función no los duplica.

## 6. Row Level Security

RLS activado en las cuatro tablas. Sin políticas de `INSERT`, `UPDATE` ni `DELETE`: esas operaciones están denegadas para `anon` y `authenticated`, y además se revocan sus privilegios.

| Tabla | Operación | Rol | Condición |
| --- | --- | --- | --- |
| `profiles` | `SELECT` | `authenticated` | Todas las filas (nombre y rol no son sensibles y se muestran en historiales) |
| `categories` | `SELECT` | `authenticated` | Todas las filas |
| `tickets` | `SELECT` | `authenticated` | `private.is_admin()` o `assignee_id = (select auth.uid())` |
| `ticket_events` | `SELECT` | `authenticated` | Existe el ticket en `tickets` para quien consulta (hereda la política anterior) |
| Todas | Cualquiera | `anon` | Ninguna: sin acceso |

Consecuencias que comprueban las pruebas: un responsable no ve tickets sin clasificar (no tienen responsable); tras una corrección, el responsable anterior deja de ver el ticket y su historial, y el nuevo los ve completos.

**Privilegios:**

- Tablas: `SELECT` para `authenticated`; nada para `anon`; `INSERT`, `UPDATE` y `DELETE` revocados de ambos.
- Clave secreta (`service_role`): una migración le concede de forma explícita lo que usa el servidor, sin depender de los privilegios por defecto de la plataforma: `SELECT` en `tickets` (importar y reintentar leen los tickets pendientes) y `SELECT`, `INSERT` y `UPDATE` en `profiles` y `categories` (el `upsert` del seed). Se le retira `TRUNCATE` en las cuatro tablas. No usa `ticket_events` directamente: las filas las insertan las funciones `SECURITY DEFINER`. Los demás privilegios por defecto de la plataforma que la base local conserva no se prometen.
- Funciones de usuario: `EXECUTE` solo para `authenticated`.
- Funciones de sistema: `EXECUTE` solo para `service_role`; revocado de `public`, `anon` y `authenticated`.

## 7. Datos iniciales

El script `npm run seed` es idempotente y usa la API de administración de Auth con la clave secreta.

| Email | Nombre | Rol | Categoría |
| --- | --- | --- | --- |
| `admin@nomadia.example` | Administración Soporte | `admin` | |
| `lucia.ferrer@nomadia.example` | Lucía Ferrer | `owner` | `reservas` (Reservas y modificaciones) |
| `marc.oliver@nomadia.example` | Marc Oliver | `owner` | `facturacion` (Facturación y pagos) |
| `irene.salas@nomadia.example` | Irene Salas | `owner` | `incidencias` (Incidencias en destino) |
| `dani.pons@nomadia.example` | Dani Pons | `owner` | `acceso` (Acceso y soporte técnico) |

Pasos: crear o actualizar los cinco usuarios con el email confirmado y la contraseña de `DEMO_PASSWORD`; insertar o actualizar sus perfiles; insertar o actualizar las cuatro categorías con su responsable. Las credenciales se documentan en el README.

## 8. Migraciones

Ficheros en `supabase/migrations/`, con el prefijo de fecha que genera `supabase migration new`. Cada tarea de implementación crea su propio fichero y ningún fichero ya fusionado se edita: un error se corrige con una migración nueva (DP-02). El orden lógico es:

1. Tipos enumerados.
2. Tablas, restricciones, índices y triggers, con RLS activado en la misma migración que crea cada tabla.
3. Esquema `private` con sus funciones auxiliares (`is_admin()`, `current_actor()`), y después políticas y privilegios de tablas. RLS se activa antes, en la misma migración que crea cada tabla (paso 2), para que ninguna tabla de `public` exista sin RLS ni siquiera entre dos cambios; sin políticas, deniega todo a `anon` y `authenticated` hasta que se crean las de §6. Las auxiliares van aquí y no con las demás funciones porque las políticas las llaman, y Postgres no acepta una política que llame a una función que aún no existe (DP-03).
4. Comandos y operaciones de sistema, con sus privilegios.
5. Vistas: `ticket_summary`; `model_accuracy` solo si se implementa el opcional RF-41.

`supabase db reset` debe recrear todo desde cero en local (AT-41). Ninguna tabla, política o función se crea a mano en el panel de Supabase.
