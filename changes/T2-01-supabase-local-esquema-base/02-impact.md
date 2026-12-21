# Impact analysis · T2-01 · Supabase local, tipos enumerados, profiles y categories

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

| Id | Efecto | Cómo |
| --- | --- | --- |
| RNF-02 | Cumple en parte | Primeras migraciones SQL versionadas y recreables con `supabase db reset`. El seed reproducible es de T2-07; AT-41 completo se cierra con T2-07 y T2-09 (TEST_PLAN, fila AT-41). |
| RF-27 | Cumple en parte | Registro público desactivado en el Auth local. El inicio de sesión es de T2-12 y siguientes. |
| RN-02 | Cumple | `categories.owner_id NOT NULL` con FK `ON DELETE RESTRICT` a `profiles`. |
| RF-13 | Habilita | La tabla `categories` con su responsable es la base del enrutado; el comportamiento llega con F3. |
| RNF-12 | Respeta | Identificadores de base de datos en inglés; etiquetas en español fuera de la base de datos (DATA_MODEL §2). |

No pone en riesgo ningún requisito existente: no hay código de aplicación que lea la base de datos.

## Arquitectura

- Capas (ARCHITECTURE §4): solo `supabase/` (configuración del CLI y migraciones) y la sección «Arranque local» del `README.md`. No toca `src/`, `scripts/`, `tests/` ni `package.json`.
- AD-02, AD-03 y AD-04: el esquema es la base sobre la que se aplicarán; este cambio no las implementa todavía (RLS y funciones van en T2-06 y F3).
- ARCHITECTURE §8: el entorno «Local» queda operativo (`supabase start`). Las herramientas de la tabla de ARCHITECTURE (Supabase CLI 3.x) coinciden con la instalada (3.7.0).
- Hallazgo: Supabase CLI ≥ 3.4 genera `supabase/config.jsonc` por defecto, mientras ARCHITECTURE, SECURITY_SPEC §2 y la ficha de T2-01 nombran `supabase/config.toml`. El CLI sigue admitiendo TOML. Se decide en la especificación (pregunta 3 de discovery).

## Modelo de datos

Dos migraciones nuevas en `supabase/migrations/`, creadas con `supabase migration new`, una por tarea (DP-02), en el orden lógico de DATA_MODEL §8 (pasos 1 y 2):

| Migración | Tarea | Contenido (DATA_MODEL) |
| --- | --- | --- |
| Tipos enumerados | T2-02 | Los siete tipos de §2 con sus valores exactos y en el mismo orden: `user_role`, `ticket_source`, `classification_status`, `classification_source`, `ticket_status`, `ticket_event_type`, `resolved_correction_action`. |
| `profiles` y `categories` | T2-03 | §3.1: `id uuid` PK y FK a `auth.users(id)` `ON DELETE CASCADE`; `full_name text NOT NULL` con `CHECK` de 1 a 120 caracteres; `role user_role NOT NULL`; `created_at timestamptz NOT NULL DEFAULT now()`. §3.2: `code text` PK con `CHECK` `^[a-z_]+$`; `name text NOT NULL UNIQUE`; `owner_id uuid NOT NULL` FK a `profiles(id)` `ON DELETE RESTRICT`; `sort_order smallint NOT NULL UNIQUE`. |

- Funciones, vistas, triggers, políticas y privilegios: ninguno en este cambio (T2-05, T2-06, F3).
- RLS: DATA_MODEL §6 lo activa en las cuatro tablas y §8 lo coloca en el paso 3 (T2-06). La skill `supabase-security` §3 admite activarlo en la misma migración que crea la tabla o en la de RLS. Pregunta 2 de discovery: se decide en la especificación.
- Contrato C-01 (tablas, tipos, `CHECK` y RLS): este cambio fija su primera parte (tipos, `profiles`, `categories`); queda congelado al fusionarse T2-06.

## Seguridad

- **SEC-05 (crítico, SECURITY_SPEC §10):** registro público desactivado en `supabase/config.toml` (`[auth] enable_signup = false`, que en el CLI 3.7.0 bloquea todo registro nuevo, también por email; `[auth.email]` ya no tiene clave propia de registro). Se comprueba en local; la prueba de comportamiento es AT-34 (T2-10) y VER-08 en producción (T8).
- **SEC-01 / SEC-02 (R-03):** entre la fusión de este cambio y la de `T2-04`, `profiles` y `categories` existirían en `public` sin RLS y con los privilegios por defecto que Supabase concede a `anon` y `authenticated`. Solo en local: no hay proyecto de producción hasta T8-01, y `supabase db push` lo ejecuta Dani (DP-16). Aun así, `supabase db advisors` las marcaría y cualquier migración aplicada a un entorno remoto antes de T2-06 quedaría abierta. Ver decisión abierta en la especificación.
- Clave secreta, entrada externa, sesión, Server Actions, funciones de Postgres: no aplica, este cambio no los toca.
- Secretos: `supabase start` imprime claves locales de desarrollo; no se copian a ningún fichero versionado (skill `supabase-security` §6). `config.toml` no contiene secretos (las variables sensibles, si las hubiera, van con `env(...)`).
- **Revisión de seguridad: obligatoria** (`security_review: required`). Motivos: toca `supabase/**`, crea tablas (pregunta 1 de la skill `supabase-security`) y afecta a SEC-05, que es crítico.

## Clasificador IA

No aplica: el cambio no toca el contrato C-06, el prompt, el esquema de salida, el modelo ni la evaluación. Los valores de `classification_status`, `classification_source` y `ticket_event_type` los usará el clasificador en F4 y F5, pero se copian tal cual de DATA_MODEL §2 sin cambiarlos.

## Funcionalidades afectadas

- Ninguna pantalla ni flujo de usuario cambia: la aplicación aún no lee la base de datos.
- Comandos nuevos para desarrolladores: `supabase start`, `supabase db reset`, `supabase stop` (documentados en el README, «Arranque local»).
- AT existentes que pueden romperse: ninguno implementado. AT-41 avanza (las migraciones existen y `db reset` las aplica); se cierra con T2-07 y T2-09. AT-34 (registro desactivado) se implementa en T2-10 sobre esta configuración.

## Dependencias y contratos

- **Dependencias:** T1-01 (fusionada, PR #2). No hay más; T2-02 y T2-03 están dentro de este cambio. Condición de inicio de la implementación (DEFINITION_OF_DONE §1) cumplida.
- **Contratos que usa:** ninguno congelado.
- **Contratos que crea:** primera parte de C-01 (tipos, `profiles`, `categories`). Se congela al fusionarse T2-06 (IMPLEMENTATION_PLAN §5).
- **Quién depende de él:** T2-04 (siguiente cambio de L1), T2-07 (seed, carril L3), T2-08 y todo lo posterior de la ruta crítica.
- **Choques con otros carriles (MVP_SCOPE §6.5):**
  - `README.md`: zona de registro compartida con T2-07, T4-03, T4-12… Este cambio edita solo la sección «Arranque local» (línea «Supabase local, seed y pruebas de la aplicación: pendiente») y en las fases que el harness permite. El conflicto, si lo hay, se resuelve al rebasar.
  - `supabase/migrations/`: solo ficheros nuevos.
  - L3 trabaja en paralelo en T1-04 (plataforma): no comparte ficheros con este cambio. No se toca `package.json`.
  - `changes/INDEX.md`: lo regenera el CLI.

## Riesgos

| Id | Riesgo | Mitigación |
| --- | --- | --- |
| IR-15 | Las migraciones de F2 no tienen pruebas de comportamiento hasta T2-10. | La especificación define una comprobación de catálogo reproducible (decisión abierta sobre TDD) y T2-10 es la siguiente tarea de L1 después de T2-08. |
| IR-04 | Conflictos en migraciones con otros carriles. | Ficheros nuevos con prefijo de fecha de `supabase migration new`; rebase y `supabase db reset` antes de fusionar (MVP_SCOPE §6.1 regla 4). |
| R-03 | Tablas sin RLS mientras no se fusiona T2-06. | Ver § Seguridad y la decisión abierta de la especificación. |
| Nuevo | Varios worktrees con el mismo `project_id` comparten contenedores y puertos de Supabase local: un `supabase start` o `db reset` en un worktree afecta a la base de datos de otro. Hasta T2-10 solo L1 usa la base de datos (MVP_SCOPE §6.3), pero en la ráfaga L2 y L4 también. | Anotarlo en el README («Arranque local»: una pila local por máquina; parar con `supabase stop` antes de cambiar de worktree). Si hace falta aislar, se propone como trabajo nuevo, fuera de este cambio. |
| Nuevo | El formato de configuración: Supabase CLI ≥ 3.4 genera `config.jsonc`; si convive con un `config.toml`, el JSON tiene precedencia y el TOML se ignoraría en silencio. | Un solo fichero, `config.toml`; la verificación comprueba que no existe `config.json` ni `config.jsonc`. |
| Nuevo | La versión mayor de Postgres local difiere de la de producción. | Fijar `db.major_version` en `config.toml` y anotarlo para T8-01. |

## Skills aplicadas

- `dev-flow`: fases, agrupación DM-10 y puerta.
- `sdd-workflow`: localización por id de las referencias de las tres fichas y de sus usuarios (TEST_PLAN, IMPLEMENTATION_PLAN, DEFINITION_OF_DONE).
- `supabase-security`: preguntas obligatorias de §1 (la 1 es «sí»: revisión de seguridad obligatoria); §3 sobre cuándo activar RLS, que abre la decisión sobre RLS temprano; §4 sobre migraciones (`supabase migration new`, una por tarea, `db reset` antes del commit). La regla de §4 «`npm run seed` en verde antes de cada commit de migración» no se puede cumplir aún porque el seed es T2-07; se anota en la especificación.
- `tdd-workflow`: su regla de «`TDD: no aplica` para las migraciones de F2 que DEFINITION_OF_DONE §4.1 exime» choca con el texto de §4.1, que solo exime a T2-04 a T2-06; abre la decisión sobre TDD.
- `ai-classification`: no aplica.
