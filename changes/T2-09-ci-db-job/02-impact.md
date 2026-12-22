# Impact analysis · T2-09 · Job de CI con base de datos

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

RNF-02 (el esquema se recrea y es reproducible) y AT-41, que el job ejecuta en CI. No cambia ningún requisito.

## Arquitectura

ARCHITECTURE §8 (CI con Supabase local en el runner). Añade `.github/workflows/db.yml` (un fichero por job, DM-06) y una prueba del harness en `scripts/harness/test/`. No toca `src/` ni `supabase/`. Sin reglas de importación afectadas.

## Modelo de datos

No aplica: no cambia tablas, funciones ni RLS. El job las **ejecuta** con `supabase db reset` y las pruebas de `tests/db/` de T2-07 (C-02 ya congelado).

## Seguridad

Un workflow de CI es superficie de seguridad: `permissions: contents: read`, sin `secrets.`, sin variables de entorno propias y solo las claves locales que genera `supabase status` en el runner (nunca las de producción). Acciones fijadas por versión mayor, `persist-credentials: false` en el checkout. No entra la clave secreta de producción. Revisión de seguridad: `not-required` según HARNESS_SPEC §3.3.1 (no cita un SEC crítico ni toca las rutas que la exigen); aun así, el `code-reviewer` revisará expresamente la seguridad del workflow y la DA-6 de la especificación pregunta a Dani si quiere elevarla. Riesgo residual: `supabase/setup-cli` es una acción de terceros fijada por etiqueta mayor (DA-3), acotado por los permisos mínimos y la ausencia de secretos.

## Clasificador IA

No aplica: no toca el clasificador.

## Funcionalidades afectadas

Ningún comando nuevo ni pantalla. En GitHub aparece un check nuevo (`db`) en cada PR. Las pruebas existentes de `tests/db/` (T2-07), `quality` y `harness-*` deben seguir como están. Cambia el tiempo de un PR: el job de base de datos tarda unos minutos por el arranque de Supabase.

## Dependencias y contratos

T1-06 (pipeline `quality`, fusionada) y T2-08 (arnés DB, fusionada con T2-07). Contrato C-02 (factoría y clientes DB) usado, no cambiado. Choques en curso: `harness.yml` y `quality.yml` no se tocan; HARNESS_SPEC §10 y §12 sí se editan (cambio `harness`, sube versión) y T2-14 y T6-03 los editarán después, en su turno. El candado `.worktrees/.db-lock` (acuerdo de los carriles) cubre el uso de la pila local durante las pruebas manuales del cambio.

## Riesgos

Riesgos nuevos: (1) el job es obligatorio y lento: un fallo del arranque de Supabase bloquearía fusiones; mitigación: `timeout-minutes` de 20 y diagnóstico con los logs de `supabase start` si falla; (2) diferencia entre el runner y el portátil de Dani (puertos, Docker): es la primera ejecución real fuera de su máquina, y una validación manual nueva (propuesta en la especificación) la comprueba en el PR; (3) un nombre de check duplicado: nombre único `db`; (4) `-x` con un nombre de contenedor inexistente rompería el arranque: se prueba con la versión fijada. Sin IR específico en IMPLEMENTATION_PLAN.

## Skills aplicadas

`sdd-workflow` (ids y trazabilidad: AT-41, HT nuevo, HV nuevo), `supabase-security` (el job usa solo claves locales y no toca RLS) y `tdd-workflow` (cómo probar un workflow como texto, igual que HT-29).
