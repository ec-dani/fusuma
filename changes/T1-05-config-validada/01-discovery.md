# Discovery · T1-05 · Configuración validada y `.env.example`

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que la aplicación se niegue a arrancar con una configuración incorrecta, con un mensaje que nombre la variable que falla, en lugar de fallar en la primera petición. Y que el código del servidor y los scripts lean la configuración ya validada y tipada desde un único sitio, sin que un secreto pueda acabar en el navegador.

## Por qué

- ARCHITECTURE §7: las variables se validan al arrancar con un esquema Zod, y si falta una obligatoria la aplicación falla con un mensaje claro.
- AT-43 (RNF-03): en modo `live`, sin `CLASSIFIER_MODEL` o con un formato distinto de `creador/modelo`, la aplicación no arranca y el mensaje nombra la variable. `CLASSIFIER_MODE=fake` no arranca en producción.
- SEC-18 y DP-04: el clasificador falso no puede arrancar en producción, y «producción» es `VERCEL_ENV === 'production'`, no `NODE_ENV`, porque las E2E corren sobre `next start` (IC-02, IR-06).
- RNF-05, SEC-08 y SECURITY_SPEC §4, regla 2: los módulos que leen secretos importan `server-only`. Regla 3: `.env.example` con nombres y sin valores.
- AI_SPECIFICATION §2.1 y TP-15: en Vercel el Gateway se autentica con OIDC, sin clave guardada. El build no necesita variables (DEPLOYMENT_PLAN §2).
- IMPLEMENTATION_PLAN §5: T1-05 congela el contrato C-03, el esquema de configuración. De él dependen los clientes de Supabase, el clasificador y los scripts.

## Problema que resuelve

Hoy no hay validación de la configuración. `.env.example` existe desde T1-02 con los diez nombres y sin valores, pero su cabecera remite a T1-05 y nada comprueba que siga completo. Si falta una variable, el error aparece en la primera petición que la usa, lejos de su causa y quizá con el valor en un log. Un despliegue con `CLASSIFIER_MODE=fake` clasificaría con respuestas inventadas sin que nada lo impidiera.

Sin C-03 congelado no pueden empezar a implementarse:

- los clientes de Supabase (T2-07, T2-11), que leen URL y claves;
- el clasificador del carril L2 (T4-02 en adelante), que lee modo, modelo, razonamiento y concurrencia;
- los scripts (`seed`, `import-emails`, `eval-classifier`).

## Origen

Ficha `T1-05 · Configuración validada y .env.example` de [TASK_BREAKDOWN](../../docs/TASK_BREAKDOWN.md), en F1. Depende de T1-04 (PR #5) y de T1-11, las dos fusionadas. Es la segunda tarea del carril L3 (MVP_SCOPE §6.3) y Dani la confirmó el 20/12/2026.

## Fuera de alcance

| Qué | Por qué o quién lo hace |
| --- | --- |
| Clientes de Supabase que consumen la configuración | T2-07 y T2-11 (`src/server/supabase/`). |
| La parte de AT-43 que dice que el clasificador pasa el id a AI SDK y guarda `model_id` | El clasificador lo hace en T4-02 y siguientes (L2); aquí solo la parte de configuración (ficha: «AT-43 (parte: config)»). |
| Variables de las pruebas (`E2E_BASE_URL`, `SMOKE_BASE_URL`) | Son de Playwright, documentadas en TEST_PLAN §2.1 (T1-04). No son configuración de la aplicación. |
| Configurar las variables en Vercel o en CI | T8-04 (Dani, DP-16) y T1-06. |
| Elegir el modelo | T4-12. |

## Preguntas abiertas

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | En local, ¿basta el token OIDC que descarga `vercel env pull` (`VERCEL_OIDC_TOKEN`) en lugar de `AI_GATEWAY_API_KEY`? AI_SPECIFICATION §2.1 lo admite, pero la ficha dice que la clave es obligatoria en local en modo `live`. | AI_SPECIFICATION §2.1, DEPLOYMENT_PLAN §2, ficha | Decisión abierta en la especificación. |
| 2 | ¿Qué rangos se admiten en `CLASSIFIER_CONCURRENCY` y `LOW_CONFIDENCE_THRESHOLD`, y qué valores en `CLASSIFIER_REASONING`? | ARCHITECTURE §7, AI_SPECIFICATION §3 y §7, documentación de AI SDK 7 | Decisión abierta con propuesta. |
| 3 | ¿Dónde y cómo se valida «al arrancar»? Next 16 llama a `register` de `instrumentation.ts` al iniciar el servidor. | Documentación de Next 16 (`instrumentation.md`) | Decisión de diseño en la especificación. |
| 4 | Con la validación al arrancar, la prueba E2E de T1-04 arranca `next start` sin variables y dejaría de pasar. ¿De dónde saca la app las variables en E2E antes de T2-07? | TEST_PLAN §2 y §2.1, DEPLOYMENT_PLAN §2 | Decisión abierta con propuesta. |
| 5 | ¿Se validan los prefijos de las claves nuevas de Supabase (`sb_publishable_`, `sb_secret_`)? | SECURITY_SPEC §4 | Decisión abierta con propuesta. |
