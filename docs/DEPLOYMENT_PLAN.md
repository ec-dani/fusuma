# DEPLOYMENT_PLAN: entornos, migraciones y estrategia de despliegue

| | |
| --- | --- |
| Estado | Borrador v1.5, 23/12/2026 (T8-05: la duración de la importación de producción se anota y no bloquea por el ritmo del plan gratuito, DA-4 de CHG-013). v1.4, 22/12/2026 (CHG-013: DM-11: el pool se importa por terminal). v1.3, 19/12/2026 (CHG-001, alcance del MVP: los pasos 1 a 4 de §7 empiezan en paralelo al cierre de la suite, DM-04; T7-02 y T7-03 no bloquean el despliegue, DM-03; despliegue de lo posterior al MVP, MR-03). v1.2: DP-13 decidida, sin mecanismo para mantener activo el proyecto, solo nota |
| Fuentes | [ARCHITECTURE](ARCHITECTURE.md) §7, §8, §9 · [DATA_MODEL](DATA_MODEL.md) §7, §8 · [SECURITY_SPEC](SECURITY_SPEC.md) §4 · [ACCEPTANCE_TESTS](ACCEPTANCE_TESTS.md) AT-40 y §10 · `analisis/05-riesgos.md` (R-01, R-02, R-09) · documentación de Vercel y Supabase citada al final |
| Documentos relacionados | [IMPLEMENTATION_PLAN](IMPLEMENTATION_PLAN.md) · [MVP_SCOPE](MVP_SCOPE.md) · [TASK_BREAKDOWN](TASK_BREAKDOWN.md) (T1-08, F8) · [TEST_PLAN](TEST_PLAN.md) §3.2 (VER-xx) |

Tres entornos con datos (local, CI y producción) y vistas previas de Vercel solo para comprobar que el build pasa. El esquema solo cambia con migraciones de Supabase CLI, hacia delante y probadas desde cero en cada push. La puesta en producción es una secuencia única de nueve pasos (T8-01 a T8-09) con una verificación al final de cada uno. Como Supabase Free no hace copias de seguridad, los datos de producción se vuelcan después de importar.

## 1. Entornos

| Entorno | Aplicación | Base de datos | Clasificador | Secretos | Para qué |
| --- | --- | --- | --- | --- | --- |
| Local | `next dev` o `next start` | Supabase local (`supabase start`) | `fake` o `live` | `.env.local` (ignorado por git) | Desarrollo, pruebas, evaluación y ensayo general |
| CI | `next build && next start` en el runner | Supabase local en el runner | `fake` | Solo las claves locales que genera Supabase CLI | Puertas de [TEST_PLAN](TEST_PLAN.md) §6 |
| Vista previa | Vercel Preview, una por PR | Ninguna (DP-07) | Ninguno | Ninguno | Comprobar que el build pasa en la plataforma |
| Producción | Vercel Production (Hobby), rama `main` | Proyecto Supabase Free | `live` con `CLASSIFIER_MODEL` | Variables de entorno de Production en Vercel | URL de evaluación |

No hay entorno de staging (DP-07). El ensayo general local con el modelo real (T7-05) cumple su función para un despliegue único.

## 2. Configuración por entorno

Las variables y su significado están en [ARCHITECTURE](ARCHITECTURE.md) §7; aquí solo dónde se definen.

| Variable | Local | CI | Vista previa | Producción (Vercel) | Scripts contra producción |
| --- | --- | --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL local | URL local | — | Sí | Temporal (§5) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Clave local | Clave local | — | Sí | Temporal |
| `SUPABASE_SECRET_KEY` | Clave local | Clave local | **Nunca** | Sí, solo en Production (VER-01) | Temporal |
| `AI_GATEWAY_API_KEY` | Sí, para `live` y evaluación | **Nunca** | **Nunca** | **No**: OIDC (AI_SPECIFICATION §2.1) | Temporal, para importar (T8-06) |
| `CLASSIFIER_MODE` | `fake` o `live` | `fake` | — | `live` | `live` |
| `CLASSIFIER_MODEL` | Sí, en `live` | — | — | Sí: `openai/gpt-5.4-nano` (CHG-014) | El mismo |
| `CLASSIFIER_REASONING`, `CLASSIFIER_CONCURRENCY`, `LOW_CONFIDENCE_THRESHOLD` | Por defecto | Por defecto | — | Por defecto salvo que la validación diga otra cosa | — |
| `DEMO_PASSWORD` | Sí | Cualquier valor | — | **Nunca** | Temporal, solo para el seed |

Reglas:

- `VERCEL_ENV` la pone Vercel y es la que distingue producción para rechazar el clasificador falso (DP-04).
- El build no necesita ninguna variable (T1-02, TP-15); la validación de la configuración ocurre al arrancar el servidor. Por eso las vistas previas construyen sin secretos y fallan con un mensaje claro si alguien las abre, lo que es aceptable porque solo sirven para comprobar el build.
- Ningún secreto se copia en el chat, en un PR ni en un fichero versionado. `.env*` está ignorado desde el primer commit (T1-01).

## 3. Despliegue de la aplicación

| Aspecto | Estrategia |
| --- | --- |
| Ramas | Desarrollo basado en `main`. Una rama y un PR por tarea; `main` protegida con los checks de CI obligatorios; fusión squash (DP-08). |
| Integración con Vercel | Git integration desde T1-08 (DP-01): cada PR genera una vista previa y cada fusión en `main` un despliegue de producción. |
| Antes de F8 | Los despliegues de producción existen pero la URL no se comparte: sin variables, el servidor arranca con error de configuración. Es intencionado: nada puede llegar a producción sin la configuración validada. |
| Región | Parámetro del despliegue (DP-11): se elige en T8-01 según disponibilidad, con Frankfurt como preferencia. En T8-04 se fija `regions` en `vercel.json` con la región de Vercel más cercana a la de Supabase, porque Hobby admite una sola y por defecto usa `iad1`. Ambas regiones se anotan en el README. Hasta T8-04, `vercel.json` no fija región. |
| Duración de funciones | `maxDuration = 300` en las rutas que alojan las acciones de importar, reintentar y dar de alta (T5-04, T5-05; ARCHITECTURE §9). |
| Protección | Las vistas previas mantienen la protección de despliegue por defecto de Vercel; producción es pública para Fusuma. |
| Node.js | 24 LTS, fijado en `engines` y en la configuración del proyecto Vercel. |

## 4. Migraciones

### 4.1 Reglas

1. El esquema solo cambia con ficheros de `supabase/migrations/`, creados con `supabase migration new`. Nada se crea desde el panel de Supabase (DATA_MODEL §8).
2. Un fichero por tarea, respetando el orden lógico tipos → tablas → RLS y auxiliares → funciones → vistas (DP-02, DP-03).
3. Una migración fusionada en `main` no se edita nunca. Un error se corrige con una migración nueva.
4. Solo hacia delante: no hay migraciones de bajada. La marcha atrás está en §9.
5. Las funciones y políticas cumplen [DEFINITION_OF_DONE](DEFINITION_OF_DONE.md) §3.1.

### 4.2 Validación antes de producción

| Dónde | Qué | Prueba |
| --- | --- | --- |
| Local, antes de abrir el PR | `supabase db reset` y seed desde cero | AT-41 |
| CI, en cada push | Job DB: `supabase start`, `db reset`, seed, `test:db` (T2-09) | AT-41, TP-04 y todas las AT de nivel DB |
| Antes de fusionar | Rebase sobre `main` y `db reset` otra vez, por si otra tarea fusionó una migración antes | AT-41 |

### 4.3 Aplicación en producción

```bash
supabase link --project-ref <ref>
supabase db push --dry-run   # lista lo que se va a aplicar
supabase db push
supabase migration list      # local y remoto deben coincidir (VER-04)
```

Después se ejecutan contra producción las consultas de catálogo de TP-04, que solo leen, y se comprueba que `signUp` se rechaza (VER-08). Lo ejecuta Dani desde su máquina (DP-16, decidida).

### 4.4 Copia de seguridad

Supabase Free no incluye copias automáticas ni recuperación a un punto en el tiempo; su documentación recomienda exportar con `supabase db dump`. El esquema no necesita copia, porque se recrea con las migraciones. Los datos sí:

- Tras la importación de producción: `supabase db dump --data-only` (VER-06, DP-12).
- Antes de cualquier migración posterior a la primera puesta en producción: otro volcado.
- El volcado se guarda fuera del repositorio.

### 4.5 Cambios después de la primera puesta en producción

El despliegue de Vercel y `supabase db push` no son atómicos. Para que la versión desplegada nunca encuentre un esquema que no entiende:

1. **Ampliar primero:** la migración añade sin romper (columnas nulables, funciones nuevas, nunca renombrar ni borrar). Se aplica antes de desplegar el código.
2. **Desplegar el código** que usa lo nuevo.
3. **Recoger después:** lo que sobra se elimina en una migración posterior, cuando ningún despliegue activo lo usa.

## 5. Proyecto de producción y credenciales

| Paso | Quién | Detalle |
| --- | --- | --- |
| Crear el proyecto Supabase | Dani (T8-01) | Plan Free, región según disponibilidad con Frankfurt como preferencia (DP-11) y anotada en el README, contraseña de base de datos fuerte guardada en un gestor de contraseñas. Lo más tarde posible por R-01. |
| Desactivar el registro público | Dani (T8-01) | En la configuración de Auth (SECURITY_SPEC §2). Se verifica con VER-08. |
| Obtener claves | Dani (T8-01) | `sb_publishable_…` y `sb_secret_…`. Nunca las claves heredadas `anon` y `service_role` (SECURITY_SPEC §4). |
| Operaciones con la clave secreta | Dani (T8-02, T8-03) | Desde su máquina, con las variables de producción en `.env.production.local` (ignorado por git), que se borra al terminar (DP-16). |
| Variables en Vercel | Dani (T8-04) | Según §2. Las secretas solo en el entorno Production. |
| Control de gasto | Dani (T4-12, T8-04) | Límite o alerta en AI Gateway si la cuenta lo permite (VER-03). |

## 6. Datos de producción

| Dato | Cómo | Cuándo | Verificación |
| --- | --- | --- | --- |
| Usuarios demo y categorías | `npm run seed` contra producción (T8-03) | Tras las migraciones | Los 5 usuarios inician sesión; las categorías tienen su responsable |
| Pool de 50 correos | `npm run import:emails` contra producción (T8-06) | Tras el primer despliegue con configuración | Informe: 50 creados, 50 clasificados, 0 fallidos y la duración anotada (DP-10). Con `CLASSIFIER_RATE_PER_MINUTE=4`, el ritmo del plan gratuito del Gateway, tarda unos 12,5 minutos: no cumple los 120 s de RNF-10 y no bloquea (DA-4 de CHG-013) |
| Fallidos, si los hay | «Reintentar» desde el detalle | Inmediatamente | 0 «Sin clasificar» (RF-06) |
| Copia | `supabase db dump --data-only` | Tras la importación | VER-06 |

La importación se hace por terminal (DM-11), con la clave secreta y `AI_GATEWAY_API_KEY` en un fichero local no versionado que se borra al terminar y `CLASSIFIER_MODE=live`. Antes hace falta T5-06, que impide guardar clasificaciones falsas en una base que no sea local. Así no se ejercita en producción el OIDC de AI Gateway con 50 llamadas: lo comprueban el alta manual o «Reintentar» tras el despliegue.

## 7. Puesta en producción paso a paso

**Condiciones de partida:** los pasos 1 a 4 (T8-01 a T8-04) van en paralelo al resto de tareas (DM-04, DM-11); el paso 5 (T8-05) espera al hito H7, es decir, a sus dependencias fusionadas, a una ejecución de CI en verde sobre `main` y al ensayo general T7-05. Si después del paso 2 se fusiona en `main` una migración nueva (por ejemplo, una corrección que salga de T7-05), antes del paso 5 se repite el paso 2 con su verificación (VER-04, TP-04). Además: DP-04 decidida (DP-16 ya lo está; la región, DP-11, se elige en el paso 1); modelo elegido (T4-12) y AT-39 en verde (T7-04). La auditoría de seguridad (T7-02) y la accesibilidad con axe (T7-03) no bloquean el despliegue: van después del MVP (DM-03).

| # | Tarea | Acción | Verificación | Si falla |
| --- | --- | --- | --- | --- |
| 1 | T8-01 | Elegir la región y crear el proyecto Supabase (§5). | Registro desactivado; claves nuevas; región anotada en el README. | Repetir; aún no hay nada que deshacer. |
| 2 | T8-02 | Aplicar migraciones (§4.3). | VER-04, TP-04 en producción, VER-08. | Corregir con migración nueva en `main` y repetir; si el esquema queda inconsistente con la base aún vacía, `supabase db reset --linked` y repetir. |
| 3 | T8-03 | Seed de producción (§6). | Los 5 usuarios inician sesión. | El seed es idempotente: corregir y repetir. |
| 4 | T8-04 | Variables, región y control de gasto en Vercel (§2, §5). | VER-01, VER-03, VER-05. | Corregir las variables. |
| 5 | T8-05 | Redesplegar `main` para que tome las variables. | Arranque sin error de configuración; TP-03 contra la URL; login de los 5 usuarios. | Instant Rollback o corregir variables y redesplegar (§9). |
| 6 | T8-06 | Importar el pool y volcar los datos (§6). | Informe correcto; 0 sin clasificar; VER-06; REV-02 en los logs. | Reintentar los fallidos con «Reintentar»; si el script se corta, repetirlo clasifica los pendientes. |
| 7 | T8-07 | Pruebas de humo contra la URL pública. | AT-40 en verde. | Según el fallo, §9. |
| 8 | T8-08 | README final, lista de ACCEPTANCE_TESTS §10 y nota sobre la pausa de Supabase para el correo de entrega. | REV-01. | |
| 9 | T8-09 | Comprobación del día de entrega (§10). | VER-07. | Restaurar el proyecto Supabase desde el panel y repetir los pasos 5 y 7. |

**Decisión de salida:** se entrega si los pasos 1 a 8 tienen su verificación en verde y AT-38 y AT-39 cumplen sus criterios. Si AT-39 no llega a 45 de 50 tras los ciclos previstos, Dani decide si se entrega anotando el resultado en el README o si se sigue iterando.

**Después del MVP:** lo de [MVP_SCOPE](MVP_SCOPE.md) §3.1 se despliega como cualquier cambio fusionado en `main`. Una tarea que trae una migración nueva (T3-04, T9-01, T9-02) sigue §4.4 y §4.5: volcado, migración aplicada por Dani en producción antes de fusionar el código, VER-04 y TP-04 contra producción (MR-03).

## 8. Verificación tras desplegar

| Comprobación | Prueba |
| --- | --- |
| La URL pública carga, los 5 usuarios entran, cada responsable ve solo lo suyo, un movimiento persiste y se deshace, 0 «Sin clasificar», cabeceras presentes | AT-40 |
| Cabeceras de seguridad | TP-03 contra producción |
| Esquema, RLS y privilegios iguales que en local | TP-04 contra producción, VER-04 |
| Registro público rechazado | VER-08 |
| Secretos solo en Production; región; gasto | VER-01, VER-05, VER-03 |
| Logs sin contenido de correos | REV-02 |

## 9. Marcha atrás

| Problema | Respuesta |
| --- | --- |
| El nuevo despliegue rompe la aplicación | Instant Rollback de Vercel. En Hobby solo se puede volver al despliegue de producción inmediatamente anterior. Tras un rollback Vercel deja de asignar automáticamente los nuevos despliegues a producción; se reactiva promoviendo el despliegue corregido. |
| Una variable de entorno está mal | Corregirla y redesplegar. Un rollback no cambia las variables: reutiliza las del build anterior. |
| Una migración falla o deja el esquema mal | Corregir hacia delante con una migración nueva (§4.1). Si hay que volver a empezar: `supabase db reset --linked`, `db push`, seed y restaurar el volcado de datos de §4.4. |
| Clasificaciones erróneas en producción | No se reclasifica en bloque (A-15). El administrador corrige desde la interfaz; si los datos se dañaron, se restaura el volcado. |
| Se filtra una clave | Procedimiento de SECURITY_SPEC §4, regla 7: rotar, actualizar en Vercel, redesplegar y anotar. |
| El proyecto Supabase está pausado | Restaurarlo desde el panel de Supabase y repetir AT-40. |

## 10. Operación durante la evaluación

- **Día de la entrega (T8-09):** comprobar que el proyecto Supabase está activo, que la URL responde y que se puede iniciar sesión (VER-07, D-06).
- **Pausa por inactividad (R-01):** Fusuma revisará antes de 7 días, así que no se añade ningún mecanismo para mantener el proyecto activo (DP-13). El riesgo queda anotado en el README y en el correo de entrega, con la indicación de avisar a Dani si la URL no responde para que restaure el proyecto.
- **Congelación:** mientras Fusuma evalúa, no se despliega en producción salvo para corregir un fallo que impida la evaluación, y siempre con §7 pasos 5 y 7 y §8.
- **Vigilancia:** consumo de AI Gateway en el panel de Vercel y logs de funciones ante cualquier aviso.

## Fuentes

Consultadas el 19/12/2026.

- [Supabase: Database Backups](https://supabase.com/docs/guides/platform/backups): copias diarias solo en Pro, Team y Enterprise; los proyectos Free deben exportar con `supabase db dump`.
- [Vercel: Configuring regions for Vercel Functions](https://vercel.com/docs/functions/configuring-functions/region): región por defecto `iad1`; Hobby, una sola región; configurable con `regions` en `vercel.json`.
- [Vercel: Instant Rollback](https://vercel.com/docs/instant-rollback): en Hobby solo al despliegue inmediatamente anterior; el rollback desactiva la asignación automática de dominios de producción y no cambia las variables.
- [Supabase: Project Pausing](https://supabase.com/docs/guides/platform/free-project-pausing) (citada en R-01).
