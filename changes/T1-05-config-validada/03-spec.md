# Especificación · T1-05 · Configuración validada y `.env.example`

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Que la aplicación valide toda su configuración al arrancar y no arranque si algo falla, con un mensaje que nombre cada variable sin revelar su valor. Que el servidor y los scripts lean la configuración tipada desde el contrato C-03, que este cambio define en ARCHITECTURE §7.1 y congela. Que el repositorio tenga `.env.example` con todos los nombres y sin valores. Contexto: [01-discovery.md](01-discovery.md); impacto: [02-impact.md](02-impact.md).

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RNF-03 | Modelo configurable por variable (parte de configuración) | Existente | FUNCTIONAL_REQUIREMENTS |
| RNF-05 | Secretos solo en servidor; `.env.example` | Existente | FUNCTIONAL_REQUIREMENTS |
| SEC-08 | Secretos fuera del bundle y del repositorio (§4, reglas 1 a 3) | Existente | SECURITY_SPEC §10 |
| SEC-18 | El clasificador falso no arranca en producción | Existente | SECURITY_SPEC §10 · ARCHITECTURE §7 |
| DP-04 | Producción es `VERCEL_ENV === 'production'` | Existente (decidida) | IMPLEMENTATION_PLAN |
| C-03 | Contrato de configuración: módulos, exportaciones y reglas | Nuevo (lo congela T1-05) | ARCHITECTURE §7.1 |
| — | Rangos de `CLASSIFIER_REASONING`, `CLASSIFIER_CONCURRENCY` y `LOW_CONFIDENCE_THRESHOLD` | Modificado (se concretan, DA-3) | ARCHITECTURE §7 |
| TP-21 | Prueba de la validación completa y de `.env.example` | Nueva | TEST_PLAN §3.2 |

## 3. Criterios de aceptación

Incorporan los cinco criterios de la ficha de T1-05:

- Criterio 1: CA-1 y CA-2.
- Criterio 2: CA-3 y CA-4.
- Criterio 3: CA-5.
- Criterio 4: CA-7, CA-8 y CA-9.
- Criterio 5: CA-14.

Nivel REV: verificación manual con la salida literal en `07-verification.md` (gate `build` sin `.env.local`, `next start` con `fake` en producción y `npm run test:e2e`). En todas las pruebas los valores son inventados, con la forma correcta (`sb_secret_test…`), y se pasa un objeto de entorno explícito, no `process.env`.

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado `src/server/config/schema.ts`, cuando se importa desde Vitest sin sustituir `server-only`, entonces se carga sin error (no importa `server-only` ni `next/*`), su código no contiene `process.env` (regla 9 de §7.1) y exporta `parseAppConfig`, `parseSupabaseConfig`, `parseClassifierConfig`, `parseSeedConfig` y `ConfigError`. | TP-21 | U |
| CA-2 | Dado `src/server/config/index.ts`, cuando se importa desde Vitest sin sustituir `server-only`, entonces falla al cargar. Con `server-only` sustituido, importarlo no valida nada, y `getConfig()` devuelve el mismo objeto `AppConfig` en dos llamadas. | TP-21 | U |
| CA-3 | Dado un entorno válido en modo `live` sin `CLASSIFIER_MODEL`, cuando se llama a `parseClassifierConfig` (y, desde P3, a `parseAppConfig`), entonces lanza `ConfigError` con `CLASSIFIER_MODEL` en `variables` y en el mensaje. | AT-43 | U |
| CA-4 | Dado el modo `live` con `CLASSIFIER_MODEL` igual a `gpt-5`, `anthropic/`, `/modelo` o `Anthropic/claude`, cuando se valida, entonces lanza `ConfigError` que nombra `CLASSIFIER_MODEL`. Con `anthropic/claude-x.1` o `openai/gpt-5-mini`, lo acepta y lo devuelve en `classifier.model`. | AT-43 | U |
| CA-5 | Dado `CLASSIFIER_MODE=fake` con `VERCEL_ENV=production`, cuando se valida, entonces lanza `ConfigError` que nombra `CLASSIFIER_MODE`. Con `fake` y `NODE_ENV=production` sin `VERCEL_ENV`, o con `VERCEL_ENV=preview`, lo acepta (DP-04). | AT-43 | U |
| CA-6 | Dado `register()` de `src/instrumentation.ts` con `NEXT_RUNTIME=nodejs` y un entorno no válido, cuando se llama, entonces: con `VERCEL_ENV` igual a `production` o `preview` lanza `ConfigError`; en cualquier otro caso escribe en stderr el mensaje de `ConfigError` (que nombra la variable y no contiene valores), llama a `process.exit(1)` y no lanza (DA-6). Con un entorno válido termina sin error y sin llamar a `process.exit`; con `NEXT_PHASE=phase-production-build` o `NEXT_RUNTIME=edge` no valida ni termina el proceso aunque el entorno esté vacío. Además (REV), `next start` con `CLASSIFIER_MODE=fake`, `VERCEL_ENV=production` y `VERCEL` sin fijar, sin enviarle ninguna petición, termina en menos de 30 s con código 1 y su salida nombra `CLASSIFIER_MODE`; y `next dev` con un entorno inválido también termina. La salida literal queda en `07-verification.md`. | AT-43, TP-21 | U, REV |
| CA-7 | Dado el modo `live` sin `AI_GATEWAY_API_KEY` y con `VERCEL_ENV` igual a `production` o `preview`, cuando se valida, entonces lo acepta (OIDC). | TP-15 | U |
| CA-8 | Dado el modo `live` sin `AI_GATEWAY_API_KEY`, con `VERCEL_ENV` ausente o igual a `development` y sin `VERCEL_OIDC_TOKEN`, cuando se valida, entonces lanza `ConfigError` que nombra `AI_GATEWAY_API_KEY`. Con `VERCEL_OIDC_TOKEN`, lo acepta (DA-1). En modo `fake` la clave nunca es obligatoria. | TP-15 | U |
| CA-9 | Dado el worktree sin `.env.local` ni otro `.env*` que cargue Next (solo `.env.example`, que Next no carga) y sin variables de la aplicación en el proceso, cuando se ejecuta `npm run build`, entonces termina con 0. | TP-15 | REV |
| CA-10 | Dado un entorno con solo las variables obligatorias, cuando se valida, entonces `classifier` vale `mode: "live"`, `reasoning: "low"`, `concurrency: 5` y `lowConfidenceThreshold: 0.7`. Se rechazan, nombrando su variable: `CLASSIFIER_MODE=mock`; `CLASSIFIER_REASONING=extreme`; `CLASSIFIER_CONCURRENCY` igual a `0`, `21`, `2.5` o `cinco`; y `LOW_CONFIDENCE_THRESHOLD` igual a `0`, `1` o `alto`. Se aceptan `1`, `20` y `0.5`, y todos los valores de razonamiento de ARCHITECTURE §7. Con las cinco variables del clasificador presentes pero vacías (`""`, como al copiar `.env.example`), se aplican los valores por defecto, y en `live` falta `CLASSIFIER_MODEL`. | TP-21 | U |
| CA-11 | Dada una de las tres variables de Supabase ausente, vacía o con forma inválida (URL que no es `http(s)`, prefijo distinto de `sb_publishable_` o `sb_secret_`), cuando se llama a `parseAppConfig` o a `parseSupabaseConfig`, entonces lanza `ConfigError` que nombra esa variable. | TP-21 | U |
| CA-12 | Dado un entorno con varias variables inválidas a la vez (por ejemplo, URL de Supabase ausente, `SUPABASE_SECRET_KEY` con un valor centinela sin prefijo y `CLASSIFIER_MODEL` ausente en `live`), cuando se valida, entonces un único `ConfigError` las nombra todas, y su mensaje no contiene el valor centinela ni ningún otro valor del entorno. | TP-21 | U |
| CA-13 | Dado `parseSeedConfig` sin `DEMO_PASSWORD`, cuando se llama, entonces lanza `ConfigError` que la nombra; con ella, devuelve `demoPassword`. `parseAppConfig` no exige `DEMO_PASSWORD`. | TP-21 | U |
| CA-14 | Dado `.env.example`, cuando se lee, entonces declara exactamente las diez variables de ARCHITECTURE §7, una por línea, con la forma `NOMBRE=` y sin valor, y ninguna variable con prefijo `NEXT_PUBLIC_` salvo las dos públicas de Supabase. | TP-21 | U |
| CA-15 | Dado `playwright.config.ts`, cuando se carga, entonces el `webServer` arranca la app con `CLASSIFIER_MODE=fake` y conserva el resto del entorno del proceso (DA-2). Además, en verificación, `npm run test:e2e` con las variables de Supabase inventadas (con forma válida) en el entorno del proceso pasa; la salida literal queda en `07-verification.md`. | TP-21 | U, REV |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Contrato en ARCHITECTURE §7.1: `schema.ts` es puro y no lee `process.env`, `index.ts` lleva `server-only` y `instrumentation.ts` valida al arrancar (excepción documentada a SECURITY_SPEC §4, regla 2: DA-5). | Lo pide la ficha y lo exige IR-05. Congela C-03 donde IMPLEMENTATION_PLAN §5 dice que se define. | Un solo módulo con `server-only`, que los scripts no podrían importar. |
| DD-2 | Validación al arrancar en `register()` de `instrumentation.ts` (Next 16), con `parseAppConfig` del esquema puro, solo en `nodejs` y no durante el build. Fuera de Vercel, un error termina el proceso (DA-6). | `register` corre una vez y debe terminar antes de servir peticiones. Importar `server-only` desde ahí puede lanzar fuera de la capa de Server Components. La guarda de build protege TP-15. | Validar en la primera llamada a `getConfig()`: fallaría en la primera petición, que es lo que ARCHITECTURE §7 quiere evitar. |
| DD-3 | Funciones por sección (`parseSupabaseConfig`, `parseClassifierConfig`, `parseSeedConfig`) además de `parseAppConfig`. | Cada script pide solo lo que usa: el seed no necesita el modelo, y la evaluación no necesita Supabase. | Un único esquema que exige todo, también `DEMO_PASSWORD` en producción, donde DEPLOYMENT_PLAN §2 lo prohíbe. |
| DD-4 | `ClassifierConfig` es una unión discriminada por `mode`. | coding-standards §3: en `live` el tipo garantiza que `model` es `string`. | `model?: string` con comprobaciones en el clasificador. |
| DD-5 | `AI_GATEWAY_API_KEY` solo se valida y no entra en `AppConfig`. | AI SDK la lee del entorno; no hace falta propagar un secreto por el código. | Pasarla al clasificador desde la configuración. |
| DD-6 | Todos los errores en un solo `ConfigError`, con nombres y motivos, sin valores. | Se corrige todo de una vez y no se filtra ningún secreto (SECURITY_SPEC §5 y §6). | Parar en el primer error. |
| DD-7 | Revisión de seguridad con `security-reviewer` en la fase 7 (`state.md`: `security_review: required`). | Toca SEC-08 (crítico) y la clave secreta (skill dev-flow, fase 2). | Solo `code-reviewer`. |

## 5. Contratos

- **Crea C-03** en ARCHITECTURE §7.1. Queda congelado al fusionar este cambio. Lo usarán los clientes de Supabase (T2-07, T2-11), el clasificador (L2) y los scripts.
- No usa ningún otro contrato.

## 6. Fuera de alcance

Lo de [01-discovery.md](01-discovery.md) § «Fuera de alcance»: clientes de Supabase, uso del modelo en AI SDK y `model_id` (resto de AT-43, L2), variables de Playwright, configuración en Vercel y CI, y elección del modelo.

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/ARCHITECTURE.md` | Borrador v1.4 | Borrador v1.5 | §7: valores admitidos de razonamiento, concurrencia y umbral. §7.1 nueva con el contrato C-03; su regla 8 incluye el cierre del proceso fuera de un despliegue (DA-6). §4: `src/server/config/` e `instrumentation.ts`. |
| `docs/TEST_PLAN.md` | Borrador v1.7 | Borrador v1.8 | §3.2: TP-21. §10: TP-21 en la lista de salida. |
| `docs/TASK_BREAKDOWN.md` (registro) | Borrador v1.6 | Borrador v1.7 | Ficha de T1-05: TP-21 en «Pruebas». |

## 8. Decisiones abiertas

> **DA-1.** La ficha dice que `AI_GATEWAY_API_KEY` es obligatoria en local en modo `live`. Pero AI_SPECIFICATION §2.1 admite, en local, el token OIDC que descarga `vercel env pull` (`VERCEL_OIDC_TOKEN`, caduca a las 12 horas). **Propuesta:** en `live`, la clave es obligatoria salvo en un despliegue (`VERCEL_ENV` igual a `production` o `preview`) o con `VERCEL_OIDC_TOKEN` presente. Se usa `VERCEL_ENV` y no `VERCEL=1` porque `vercel env pull` puede escribir `VERCEL="1"` en `.env.local`, y entonces la exención valdría también en local. Así se respetan los dos documentos. Alternativa: exigir siempre la clave fuera de Vercel, más estricto, pero con eso el token de `vercel env pull` no sirve.

> **DA-2.** Con la validación al arrancar, la prueba E2E de T1-04 (TP-20) deja de pasar si `next start` arranca sin variables. **Propuesta:** el `webServer` de `playwright.config.ts` añade `CLASSIFIER_MODE=fake` (TEST_PLAN §2: E2E siempre con el clasificador falso) y hereda el resto del entorno. En local, las variables de Supabase vienen de `.env.local`, que `next start` carga, con los valores de `supabase status`. En CI las pone T1-06, en el job que ejecute E2E (se avisará en `08-completion.md` §6). El README explica cómo crear `.env.local` desde `.env.example`. Hasta que Dani tenga `.env.local`, el gate `e2e` falla en local con un mensaje que nombra las variables. Este cambio no activa ese gate porque no toca `src/app/` ni `tests/e2e/`. Alternativa: valores de relleno con forma válida en la configuración de Playwright. Mantienen el E2E en verde ahora, pero ocultan una configuración que no apunta a ningún Supabase.

> **DA-5.** SECURITY_SPEC §4, regla 2 (SEC-08, crítico) dice que los módulos que leen secretos importan `server-only`. `schema.ts` e `instrumentation.ts` no lo importan: el primero porque lo usan los scripts (IR-05), y el segundo porque Next no lo compila con la condición `react-server` y `server-only` lanzaría. **Propuesta:** mantener la regla y documentar la excepción en ARCHITECTURE §7.1 (regla 9): `schema.ts` nunca lee `process.env` (recibe el entorno por parámetro, CA-1), y `instrumentation.ts` solo valida, sin devolver ni guardar la configuración. Alternativa: cambiar el texto de la regla 2 de SECURITY_SPEC en este cambio para que diga «los módulos que leen `process.env` con secretos, salvo `instrumentation.ts`».

> **DA-3.** ARCHITECTURE §7 no fija rangos. **Propuesta:** `CLASSIFIER_REASONING` con los ocho valores portables de AI SDK 7 (`provider-default`, `none`, `minimal`, `low`, `medium`, `high`, `xhigh`, `max`); `CLASSIFIER_CONCURRENCY` entero de 1 a 20, porque más de 20 llamadas simultáneas no aporta nada con 50 correos y arriesga los límites del Gateway; `LOW_CONFIDENCE_THRESHOLD` mayor que 0 y menor que 1, porque 0 o 1 anularían la marca de baja confianza. Alternativa: aceptar cualquier entero positivo y cualquier valor entre 0 y 1, ambos incluidos.

> **DA-4.** ¿Se validan los prefijos `sb_publishable_` y `sb_secret_`? **Propuesta:** sí. SECURITY_SPEC §4 exige las claves nuevas, y así una clave heredada (`anon` o `service_role`, que son JWT) se detecta al arrancar. Alternativa: solo exigir que no estén vacías.

> **DA-6.** Comprobado en verificación (riesgo 2 del plan): en Next 16.5.3, si `register()` lanza, `next start` escribe el error con la variable al precargar el servidor, antes de recibir peticiones («Failed to preload entries»), pero el proceso sigue vivo y responde 500 a todo (se mató a los 60 s con `timeout`, código 124). La app no sirve nada, pero no «deja de arrancar» como piden AT-43 y la ficha. **Propuesta:** con `VERCEL_ENV` igual a `production` o `preview` (despliegue, el mismo criterio que la regla 6 y DA-1, no `VERCEL=1`, que `vercel env pull` puede escribir en `.env.local`), `register()` sigue lanzando: la función no se inicializa y cada petición responde 500 con el mensaje en los logs, lo que DEPLOYMENT_PLAN §2 ya acepta. En cualquier otro caso escribe el mensaje en stderr y, cuando la escritura termina, llama a `process.exit(1)`. Eso también corta `next dev` con un `.env.local` inválido, que se acepta: es el mismo error de arranque. Los casos U de P5 que esperan el lanzamiento pasan a fijar `VERCEL_ENV=production` y su título dice «en Vercel lanza»; no se quita ninguna aserción. Una tarea nueva, P8, añade los casos del cierre con `process.exit` sustituido. Alternativas: (b) `process.exit(1)` también en Vercel, sin comprobar cómo lo trata la plataforma; (c) aceptar el comportamiento actual y reescribir CA-6 como «no sirve la aplicación».
