# Datos, SQL y scripts en Fusuma

Complementa a la skill `coding-standards`. Las reglas de seguridad de las funciones y de RLS están en la skill `supabase-security`; aquí, el estilo.

## SQL y migraciones

- `snake_case` para tablas, columnas, funciones y tipos; nombres en inglés como DATA_MODEL.
- Un fichero de migración por tarea con `supabase migration new` (DP-02). Cabecera con el id de la tarea y la sección de DATA_MODEL que implementa.
- Restricciones en la base de datos, no solo en el código: `NOT NULL`, `CHECK`, FK, `UNIQUE` (AD-10). Los `CHECK` con nombre explícito, para que el error se pueda traducir.
- Nombres totalmente cualificados (`public.tickets`) también fuera de las funciones.
- Columnas explícitas en `INSERT` y `SELECT`; nunca `SELECT *` en funciones ni vistas.
- Funciones de Postgres cortas y en `plpgsql` solo cuando hace falta control de flujo; si no, `sql`.
- Errores con `RAISE EXCEPTION USING ERRCODE = …, MESSAGE = '<código del catálogo>'` según lo que fije T3-01, para que la Server Action lo traduzca sin interpretar texto libre.
- Índices solo los que justifica una consulta real (ARCHITECTURE §9: volumen pequeño).

## Acceso a datos desde TypeScript

- Siempre con `supabase-js` a través de la API de datos (AD-02); sin conexión directa a Postgres ni ORM.
- Escrituras de negocio solo con `rpc()` a las funciones de DATA_MODEL §5 (AD-04).
- Tipos de las filas generados o declarados en un único sitio; el resto del código usa tipos de dominio.
- Comprueba siempre `error` en cada respuesta de `supabase-js` antes de usar `data`.

## Scripts (`scripts/`)

- Idempotentes cuando escriben datos; código de salida distinto de 0 si fallan (DEFINITION_OF_DONE §3.5).
- Configuración validada con el módulo puro de T1-05; sin `server-only`.
- Salida legible: qué hizo, cuántos registros, cuánto tardó. Nunca imprimen secretos ni contenido de correos.
- Documentados en el README con su comando `npm run`.

## Datos de prueba

- Factoría de T2-08 (C-02) para crear tickets y usuarios en pruebas DB y E2E; ningún `INSERT` a mano en las pruebas.
- Casos sintéticos del clasificador en `tests/fixtures/`; los correos del pool solo en `data/emails.json` y en la medición final (DP-06).
