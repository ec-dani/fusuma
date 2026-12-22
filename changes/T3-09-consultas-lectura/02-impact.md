# Impact analysis · T3-09 · Consultas de lectura

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

- **Cumple:** RF-16 (tablero solo con los tickets del responsable), RF-17 (cuatro columnas en orden; dentro de cada una, `received_at` descendente), RF-20 (lista con asunto, remitente, fecha, categoría, estado, responsable y marcas), RF-21 (filtros combinables por estado, categoría, responsable, «Sin clasificar» y «Baja confianza»), RF-22 (resumen estado × responsable con totales y fila «Sin clasificar», armados por la consulta sobre `ticket_summary`), RF-31 (señal de baja confianza calculada con el umbral) y RF-40 (historial cronológico en el detalle). RF-19 (la tarjeta y el detalle muestran lo que la lectura entrega).
- **Reglas e invariantes:** INV-10 (misma fórmula que `isLowConfidence` de `src/domain/low-confidence.ts` y que DATA_MODEL §4: `classification_source = 'llm' AND model_confidence < umbral AND reviewed_at IS NULL`); RN-06 («Sin clasificar» no es una columna del tablero); INV-01 (un ticket sin clasificar no tiene responsable, así que ningún responsable lo ve).
- **En riesgo:** que una consulta repita en código la regla de visibilidad (rompería AD-03) o que el filtro «Baja confianza» no coincida con la fórmula del dominio.

## Arquitectura

- **Aplica:** AD-03 (lecturas con el cliente de usuario, autorización solo por RLS) y AD-02 (el cliente de usuario ya lo da T2-11).
- **Carpetas:** una carpeta nueva de consultas dentro de `src/server/tickets/` (que por ARCHITECTURE §4 no importa nada de Next); sin cambios en `src/app/` ni `src/components/`. Las funciones reciben el cliente de Supabase y el umbral como parámetros, de modo que las pruebas DB inyectan el cliente de la factoría (C-02) y las pantallas, `createUserClient()`.
- **Reglas de importación:** no importar `next/*` ni `server-only` (los gates y los scripts reutilizan el módulo); tipos de dominio de `src/domain/` (C-04).
- **Decisión abierta:** ubicación exacta (DA-1 de la especificación).

## Modelo de datos

- **Solo lectura.** Tablas `tickets` y `ticket_events` (y `profiles`, `categories` para nombres), vista `ticket_summary` (T3-08, `security_invoker = true`). Columnas leídas: las de DATA_MODEL §3.3 y §3.4 que usan el tablero, la lista y el detalle.
- **Migraciones: ninguna.** Si una consulta pidiera un índice o una vista nuevos, sería otra tarea; con 50 tickets, DATA_MODEL §3.3 ya dice que los índices actuales bastan.
- **RLS:** `tickets` visible para admin o `assignee_id = auth.uid()`; `ticket_events` hereda; `profiles` y `categories` legibles por todos los autenticados (DATA_MODEL §6). Las pruebas DB lo comprueban con sesiones reales.

## Seguridad

- **Controles:** SEC-01/SEC-02 (RLS como única autorización; ninguna consulta filtra por usuario en código), SEC-13 (sin logs con contenido de correos: las consultas no registran asunto, cuerpo ni respuesta), SEC-08 (el módulo no importa la clave secreta ni `system-client`).
- **Superficie nueva:** ninguna entrada externa nueva; los filtros llegan de las pantallas y se validan con Zod en el borde (listas cerradas de estados y categorías, ids con formato de `uuid`).
- **Revisión de seguridad:** obligatoria (`supabase-security`): el cambio toca `src/server/**` con lecturas bajo RLS y es el sitio donde un olvido expone tickets ajenos (AT-31 a AT-33 deben seguir en verde).

## Clasificador IA

No aplica: no cambia el contrato C-06, ni el prompt, ni el esquema, ni el modelo. Solo lee `model_confidence`, `model_category_code` y `reviewed_at` ya guardados, y aplica el umbral de configuración.

## Funcionalidades afectadas

- **Pantallas futuras (F6):** tablero (T6-xx), lista y resumen de administración, detalle. Ninguna cambia hoy.
- **AT que no deben romperse:** AT-31 a AT-33 (aislamiento por RLS), AT-40 (humo) y las pruebas de `tests/db/views/` de `ticket_summary`.
- **AT que cubre esta tarea (parte DB):** AT-19, AT-24, AT-28 (umbral, umbral configurable y corregir). Las partes E2E las cubren las pantallas.

## Dependencias y contratos

- **Dependencias fusionadas:** T2-11 (`3f271f3`, #29), T3-01 (tipos de dominio), T3-08 (vista, dentro de #27), T2-08 (factoría y clientes DB), T2-10 (semilla).
- **Contratos:** usa C-01 (tablas), C-02 (factoría y clientes de pruebas), C-03 (umbral de configuración) y C-04 (tipos). **Congela C-08** (forma de los datos de lectura): desde su fusión, las pantallas de F6 la consumen y no cambia sin actualizar antes la especificación.
- **Choques posibles (§6.4):** L1/L3 no tocan `src/server/tickets/queries`; T3-10 a T3-12 (acciones) la usarán después. L4 trabaja en migraciones y funciones de usuario: sin ficheros comunes.

## Riesgos

- **R-xx de la clave y la sesión:** una consulta que se ejecute con el cliente de sistema saltaría RLS. Mitigación: el módulo solo recibe un cliente y una prueba DB comprueba que un responsable no ve tickets ajenos, ni el historial ajeno, con el cliente de usuario.
- **Deriva de la fórmula de baja confianza:** mitigación con una prueba que compara el filtro SQL con `isLowConfidence` sobre las mismas filas.
- **Prueba DB frágil con la base compartida:** las pruebas usan la factoría y sus propios ids; una tarea a la vez bajo el candado de la base (`.worktrees/.db-lock`).
- **Cambio de forma de C-08 tras fusionar:** mitigación con un tipo exportado y una prueba de forma por consulta.

## Skills aplicadas

`dev-flow` (fases y nivel completo por tocar `src/server/**`), `sdd-workflow` (ids y contratos), `supabase-security` (RLS como única autoridad y revisión obligatoria). `ai-classification` se consultó y no aplica.
