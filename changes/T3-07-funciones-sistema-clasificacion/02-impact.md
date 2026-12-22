# Impact analysis · T3-07 · Funciones de sistema `apply_ticket_classification` y `record_classification_failure`

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

- RF-09 y RF-30: guardar propuesta, confianza ([0, 1], 3 decimales), motivo, modelo y versión del prompt (columnas existentes; `numeric(4,3)` redondea 0.8234 a 0.823).
- RF-10 y RF-14: un fallo del clasificador no pierde el ticket; queda `failed` con su código; solo se aplica si sigue sin clasificar (INV-01, AD-06).
- RF-13: la categoría vigente se asigna al responsable vigente de la categoría (INV-07); los tickets anteriores conservan el suyo (AT-14).
- RF-29: un evento por cambio, en la misma transacción.
- RF-38 y RNF-10: el servicio devuelve recuentos y duración.
- INV-02: `classification_source = 'llm'` exige los campos del modelo; ya lo vigila el `CHECK tickets_llm_complete`.

## Arquitectura

AD-06 (persistir primero, clasificar después, con comprobación de estado) y AD-07 (clasificación síncrona, concurrencia limitada en proceso, sin colas). Toca `supabase/migrations/` y `src/server/tickets/` (ARCHITECTURE §4); el servicio no importa Next ni `server-only` (como los scripts) y recibe el cliente de sistema y el clasificador por inyección, a través de un puerto mínimo (`rpc`) para poder probarlo con dobles.

## Modelo de datos

Una migración nueva (no se edita ninguna fusionada, DP-02) con las dos funciones de DATA_MODEL §5.2: `public.apply_ticket_classification(p_ticket_id, p_category, p_confidence, p_reason, p_model_id, p_prompt_version, p_attempts) returns boolean` y `public.record_classification_failure(p_ticket_id, p_error_code, p_attempts)`. `SECURITY DEFINER`, `search_path` vacío, `SELECT … FOR UPDATE` antes de las precondiciones, `EXECUTE` solo para `service_role` (revocado de `public`, `anon` y `authenticated`), un evento en la misma transacción. No cambian tablas, tipos, políticas ni `CHECK`. La categoría existe (FK) y define el responsable (`categories.owner_id`). Sin datos de seed nuevos.

## Seguridad

SEC-03 (crítico): funciones endurecidas y `EXECUTE` mínimo; TP-04 (T2-10) vigila el catálogo y debe seguir en verde con las dos funciones nuevas (la lista permitida para `authenticated` no cambia: son de `service_role`). SEC-13: el servicio no registra asunto, cuerpo ni respuesta del modelo; el evento `classification_failed` guarda solo el código. Entra la clave secreta (cliente de sistema) en el servicio, sin entrada externa ni superficie HTTP nueva. **Revisión de seguridad obligatoria** (`security_review: required`, HC-21: SEC crítico y `supabase/**`).

## Clasificador IA

Usa C-06 (ya fusionado, T4-01): `Classifier`, `ClassificationResult`, `ClassifierErrorCode`, `isRetryableError` y `stopsBatch`; no lo cambia. Usa el clasificador falso (C-07, T4-04, fusionado en T4-06) en las pruebas DB del servicio. Los reintentos y la política de errores viven en el clasificador (T4-06): el servicio pasa `attempts` tal cual. Los logs de cada llamada los escribe el clasificador (T4-05); el servicio no añade contenido.

## Funcionalidades afectadas

Ninguna pantalla ni Server Action cambia en este cambio. Habilita T5-02 (importación), T5-04 (importar y reintentar) y los E2E de T6-07 y T7-01. AT existentes que deben seguir en verde: todas las de `tests/db/` (en especial AT-13 y AT-32 de T2-10, y TP-04), y las unitarias del clasificador.

## Dependencias y contratos

T2-10 fusionada (PR 23). T4-04 y T4-06 fusionadas (PR 21), T4-05 fusionada (PR 24), T1-05 fusionada (`CLASSIFIER_CONCURRENCY`). Contratos usados congelados: C-01 (tablas, `CHECK`), C-02 (arnés y factoría de T2-08), C-03 (configuración), C-04 (errores de dominio), C-06 y C-07. **Se crea C-05** para estas dos funciones (firma y errores): queda congelado al fusionar. Choque posible: T3-02 a T3-06 (L2) definen otras funciones y la convención de errores; la DA-1 de la especificación propone una convención común y, si L2 decide otra, se alinea sin reabrir.

## Riesgos

- Dos clasificaciones simultáneas del mismo ticket: se serializan con `FOR UPDATE` y solo la primera aplica (AT-10).
- Función que se pueda llamar con un JWT de usuario: `EXECUTE` revocado y comprobado por AT-32 (sistema) y TP-04.
- Agotar el límite de tiempo de la acción con lotes grandes (R-08, AD-07): concurrencia limitada por `CLASSIFIER_CONCURRENCY` (TP-06).
- `config_error` en mitad del lote: el servicio detiene el lote y deja el resto pendiente (no `failed`), para que la siguiente importación los recoja.
- Convención de errores distinta en L2: ver DA-1.

## Skills aplicadas

`supabase-security` (funciones endurecidas, `EXECUTE` mínimo, comprobación de TP-04) y `ai-classification` (contrato C-06, `config_error` detiene el lote, sin contenido en logs). Cambió: se añade la comprobación explícita de `service_role` en las pruebas y se descarta guardar en el evento cualquier texto del modelo.
