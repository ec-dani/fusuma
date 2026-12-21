# Discovery · T2-01 · Supabase local, tipos enumerados, profiles y categories

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que cualquier persona o sesión pueda levantar en local una base de datos Supabase reproducible, sin registro público, que ya contenga la primera capa del esquema: los siete tipos enumerados y las tablas de perfiles y categorías, recreables desde cero con `supabase db reset`.

Es el primer cambio agrupado de la cadena de base de datos (DM-10, opción B): absorbe T2-01 (Supabase local), T2-02 (tipos enumerados) y T2-03 (`profiles` y `categories`).

## Por qué

- RNF-02: el esquema vive como migraciones SQL en el repositorio y se recrea desde cero (AT-41).
- RF-27 y SEC-05 (crítico): solo existen los usuarios del seed; el registro público está desactivado también en local (SECURITY_SPEC §2).
- RN-02: cada categoría tiene un único responsable (`categories.owner_id NOT NULL`).
- RF-13: las categorías y su responsable son la base del enrutado de tickets.
- DATA_MODEL §2, §3.1, §3.2 y §8 definen tipos, tablas y orden de migraciones; DP-02 fija una migración por tarea.

## Problema que resuelve

Hoy `supabase/` solo tiene `migrations/.gitkeep`: no hay configuración del CLI ni esquema. Sin este cambio no puede empezar nada de la ruta crítica (IMPLEMENTATION_PLAN §6.3): T2-04 (tickets) necesita los tipos y `profiles`; T2-07 (seed) necesita `profiles` y `categories`; T2-08 (arnés C-02) necesita el esquema; y detrás van todas las funciones de F3, la ingesta de F5 y las pruebas DB y E2E. Ninguna sesión puede trabajar con una base de datos local reproducible.

## Origen

Fichas de [TASK_BREAKDOWN](../../docs/TASK_BREAKDOWN.md) F2:

- **T2-01 · Supabase local** (S): inicializar Supabase CLI con registro público desactivado y entorno local reproducible. Criterios: `supabase/config.toml` versionado con `enable_signup = false`; `supabase start` y `supabase db reset` funcionan sin migraciones; README con el arranque local.
- **T2-02 · Migración: tipos enumerados** (S): los siete tipos con los valores exactos de DATA_MODEL §2, en inglés; `supabase db reset` en verde. Pruebas: AT-41.
- **T2-03 · Migración: `profiles` y `categories`** (S): columnas, FK, `UNIQUE` y `CHECK` de DATA_MODEL §3.1 y §3.2; `owner_id NOT NULL`; `supabase db reset` en verde. Pruebas: AT-41.

Agrupación decidida por Dani en DM-10 (MVP_SCOPE §8, opción B, 19/12/2026). Carril L1 de MVP_SCOPE §6.3, primera etapa.

## Fuera de alcance

- Tabla `tickets`, `ticket_events`, índices y triggers: T2-04 y T2-05 (cambio agrupado `T2-04`).
- Esquema `private`, funciones auxiliares, políticas RLS y privilegios de tablas: T2-06 (cambio `T2-04`). Ver pregunta 2.
- Seed de usuarios y categorías (`npm run seed`) y credenciales demo del README: T2-07 (carril L3).
- Arnés de pruebas DB (C-02), `npm run test:db` y pruebas de comportamiento: T2-08 y T2-10.
- Job de CI con base de datos: T2-09.
- Proyecto Supabase de producción y `supabase db push`: los hace Dani (DP-16, T8).
- Clientes de Supabase en la aplicación, variables de entorno y `proxy.ts`: T1-05 y F2 posteriores (carril L3).
- Cualquier cambio en `package.json`: este cambio no añade scripts ni dependencias.

## Preguntas abiertas

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | ¿Cómo se aplica TDD a T2-02 y T2-03? Sus fichas citan AT-41 como prueba, pero AT-41 necesita el seed (T2-07) y el arnés DB (T2-08), que aún no existen. DEFINITION_OF_DONE §4.1 exime solo a T2-04 a T2-06 y dice «ninguna otra tarea», mientras DM-10 justifica el grupo diciendo que estas migraciones «no tienen pruebas propias hasta T2-10». | DEFINITION_OF_DONE §4.1; MVP_SCOPE DM-10; TEST_PLAN (AT-41 → T2-02, T2-03, T2-07, T2-09); skill `tdd-workflow` | Pasa a decisión abierta de la especificación con propuesta. |
| 2 | ¿Se activa RLS en `profiles` y `categories` al crearlas o se espera a la migración de RLS de T2-06? Entre la fusión de este cambio y la de `T2-04`, las dos tablas quedarían en `public` sin RLS y con los privilegios por defecto de Supabase para `anon` (solo en local; producción no existe hasta T8). | DATA_MODEL §6 y §8; skill `supabase-security` («en la misma migración que la crea o en la de RLS del orden lógico») | Pasa a decisión abierta de la especificación con propuesta. |
| 3 | Supabase CLI 3.x crea `supabase/config.jsonc` por defecto desde 3.4.0, pero la ficha y SECURITY_SPEC §2 nombran `supabase/config.toml`. El CLI sigue admitiendo TOML (`supabase config convert --to toml`). | `supabase init --help` (CLI 3.7.0 instalado); changelog de Supabase CLI 3.4 y guía de migración a v3 | Se resuelve en la especificación como decisión de diseño: mantener `config.toml`, que es lo que citan los documentos. |
| 4 | ¿Qué versión mayor de Postgres fija `config.toml` (`db.major_version`)? Debe coincidir con la del proyecto de producción, que aún no existe. | ARCHITECTURE §8; DEPLOYMENT_PLAN | Se resuelve en la especificación: la que genera el CLI instalado, anotada para que T8-01 cree el proyecto con la misma. |
