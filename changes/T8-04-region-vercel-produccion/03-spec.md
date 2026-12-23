# Especificación · T8-04 · Configuración de Vercel para producción

> Nivel ligero (docs/HARNESS_SPEC.md §3.6): un solo fichero con lo que debe cumplir el cambio y las tareas para hacerlo. Lo que aprueba Dani son los criterios de la sección 2; las tareas se pueden ajustar después sin reaprobar. Cita las especificaciones de `docs/` por id; no las copies.

## 1. Objetivo

Fijar en el repositorio la parte de T8-04 que es código: la región de las funciones de Vercel (`fra1`, la más cercana a Supabase `eu-central-1`, Frankfurt; DP-11) en `vercel.json`, y anotar en el README la región de Supabase y de Vercel, el modelo elegido (`openai/gpt-5-mini`) y el límite de gasto de 5 USD. Las variables de entorno, el AI Gateway por OIDC y el límite de gasto los configura Dani en los paneles (ya hechos).

## 2. Criterios de aceptación

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado el repositorio, cuando se lee `vercel.json`, entonces es JSON válido y `regions` es exactamente `["fra1"]` (Hobby admite una sola región, DEPLOYMENT_PLAN §3). | VER-05 | U |
| CA-2 | Dado el README, cuando se lee, entonces anota la región de Supabase (`eu-central-1`, Frankfurt), la de Vercel (`fra1`), el modelo `openai/gpt-5-mini` con su motivo y el límite de gasto de 5 USD en AI Gateway; la sección «Modelo elegido y motivo» ya no dice «Pendiente». | VER-05, VER-03 | REV |

## 3. Tareas

### P1 · Región de las funciones en `vercel.json`

- **Depende de:** —
- **Ficheros:** `vercel.json`, `tests/unit/config/vercel-config.test.ts`
- **Pruebas:** VER-05
- **Comando:** `npm run test:unit -- tests/unit/config/vercel-config.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.1
- **Hecho cuando:** la prueba «VER-05 vercel.json fija la región fra1» falla sin el fichero y pasa con él; `npm run build` sigue en verde.

### P2 · Comprobar la configuración; el README se anota en `completion`

- **Depende de:** P1
- **Ficheros:** `vercel.json`
- **Pruebas:** VER-05, VER-03
- **Comando:** `npm run format:check`
- **TDD:** no aplica: es una comprobación de formato y de build sin código nuevo.
- **DoD:** §2
- **Hecho cuando:** `format:check` y el build pasan con `vercel.json`. El README (CA-2, VER-03) no se edita aquí: HR-22 solo permite editarlo en `specification`, `planning` o `completion`; se actualiza en `completion` con la región de Supabase y de Vercel y el límite de 5 USD (el modelo y su motivo ya los recogió T4-12, #42).

## 4. Fuera de alcance

- Crear o cambiar variables de entorno en Vercel y fijar el límite de gasto: ya hechos por Dani en los paneles.
- Migraciones y seed de producción (T8-02, T8-03).
- Validar el modelo con el pool y el conjunto sintético (T4-13, T7-04): el README anota la elección, no el resultado.
- Cerrar T4-12 y D-07: este cambio solo anota los valores; el cierre es de ese cambio.

## 5. Documentos de especificación afectados

Ninguno.

## 6. Decisiones abiertas

> **DA-1.** ¿Se fija `fra1` aunque el modelo se sirva desde AI Gateway, no desde la región de las funciones? **Propuesta:** sí, porque VER-05 y DP-11 piden la región de Vercel más cercana a Supabase; la latencia relevante es la de la base de datos en cada consulta (IR-09). Alternativa: dejar la región por defecto (`iad1`), que añade una travesía transatlántica por consulta.
