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

| Criterio de la ficha | CA |
| --- | --- |
| 1 | CA-1 y CA-2 |
| 2 | CA-3 y CA-4 |
| 3 | CA-5 |
| 4 | CA-7, CA-8 y CA-9 |
| 5 | CA-14 |

En todas las pruebas los valores son inventados, con la forma correcta (`sb_secret_test…`), y se pasa un objeto de entorno explícito, no `process.env`.

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado `src/server/config/schema.ts`, cuando se importa desde Vitest sin sustituir `server-only`, entonces se carga sin error (no importa `server-only` ni `next/*`) y exporta `parseAppConfig`, `parseSupabaseConfig`, `parseClassifierConfig`, `parseSeedConfig` y `ConfigError`. | TP-21 | U |
| CA-2 | Dado `src/server/config/index.ts`, cuando se importa desde Vitest sin sustituir `server-only`, entonces falla al cargar. Con `server-only` sustituido, importarlo no valida nada, y `getConfig()` devuelve el mismo objeto `AppConfig` en dos llamadas. | TP-21 | U |
| CA-3 | Dado un entorno válido en modo `live` sin `CLASSIFIER_MODEL`, cuando se llama a `parseAppConfig`, entonces lanza `ConfigError` con `CLASSIFIER_MODEL` en `variables` y en el mensaje. | AT-43 | U |
| CA-4 | Dado el modo `live` con `CLASSIFIER_MODEL` igual a `gpt-5`, `anthropic/`, `/modelo` o `Anthropic/claude`, cuando se valida, entonces lanza `ConfigError` que nombra `CLASSIFIER_MODEL`. Con `anthropic/claude-x.1` o `openai/gpt-5-mini`, lo acepta y lo devuelve en `classifier.model`. | AT-43 | U |
| CA-5 | Dado `CLASSIFIER_MODE=fake` con `VERCEL_ENV=production`, cuando se valida, entonces lanza `ConfigError` que nombra `CLASSIFIER_MODE`. Con `fake` y `NODE_ENV=production` sin `VERCEL_ENV`, o con `VERCEL_ENV=preview`, lo acepta (DP-04). | AT-43 | U |
| CA-6 | Dado `register()` de `src/instrumentation.ts` con `NEXT_RUNTIME=nodejs`, cuando el entorno no es válido, entonces lanza `ConfigError`; con un entorno válido, termina sin error; con `NEXT_PHASE=phase-production-build` o `NEXT_RUNTIME=edge`, no valida aunque el entorno esté vacío. Además, `next start` con `CLASSIFIER_MODE=fake` y `VERCEL_ENV=production` no llega a servir peticiones y su salida nombra `CLASSIFIER_MODE`; la salida literal queda en `07-verification.md`. | AT-43, TP-21 | U, REV |
| CA-7 | Dado el modo `live` sin `AI_GATEWAY_API_KEY` y con `VERCEL=1`, cuando se valida, entonces lo acepta (OIDC). | TP-15 | U |
| CA-8 | Dado el modo `live` sin `AI_GATEWAY_API_KEY`, sin `VERCEL` y sin `VERCEL_OIDC_TOKEN`, cuando se valida, entonces lanza `ConfigError` que nombra `AI_GATEWAY_API_KEY`. Con `VERCEL_OIDC_TOKEN`, lo acepta (DA-1). En modo `fake` la clave nunca es obligatoria. | TP-15 | U |
| CA-9 | Dado el repositorio sin ningún fichero `.env*` ni variables de la aplicación en el proceso, cuando se ejecuta `npm run build`, entonces termina con 0. | TP-15 | U (gate `build` de `verify`, con evidencia del entorno vacío) |
| CA-10 | Dado un entorno con solo las variables obligatorias, cuando se valida, entonces `classifier` vale `mode: "live"`, `reasoning: "low"`, `concurrency: 5` y `lowConfidenceThreshold: 0.7`. Se rechazan, nombrando su variable: `CLASSIFIER_MODE=mock`; `CLASSIFIER_REASONING=extreme`; `CLASSIFIER_CONCURRENCY` igual a `0`, `21`, `2.5` o `cinco`; y `LOW_CONFIDENCE_THRESHOLD` igual a `0`, `1` o `alto`. Se aceptan `1`, `20` y `0.5`, y todos los valores de razonamiento de ARCHITECTURE §7. | TP-21 | U |
| CA-11 | Dada una de las tres variables de Supabase ausente, vacía o con forma inválida (URL que no es `http(s)`, prefijo distinto de `sb_publishable_` o `sb_secret_`), cuando se llama a `parseAppConfig` o a `parseSupabaseConfig`, entonces lanza `ConfigError` que nombra esa variable. | TP-21 | U |
| CA-12 | Dado un entorno con varias variables inválidas a la vez (por ejemplo, URL de Supabase ausente, `SUPABASE_SECRET_KEY` con un valor centinela sin prefijo y `CLASSIFIER_MODEL` ausente en `live`), cuando se valida, entonces un único `ConfigError` las nombra todas, y su mensaje no contiene el valor centinela ni ningún otro valor del entorno. | TP-21 | U |
| CA-13 | Dado `parseSeedConfig` sin `DEMO_PASSWORD`, cuando se llama, entonces lanza `ConfigError` que la nombra; con ella, devuelve `demoPassword`. `parseAppConfig` no exige `DEMO_PASSWORD`. | TP-21 | U |
| CA-14 | Dado `.env.example`, cuando se lee, entonces declara exactamente las diez variables de ARCHITECTURE §7, una por línea, con la forma `NOMBRE=` y sin valor, y ninguna variable con prefijo `NEXT_PUBLIC_` salvo las dos públicas de Supabase. | TP-21 | U |
| CA-15 | Dado `playwright.config.ts`, cuando se carga, entonces el `webServer` arranca la app con `CLASSIFIER_MODE=fake` y conserva el resto del entorno del proceso (DA-2). | TP-21 | U |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Contrato en ARCHITECTURE §7.1: `schema.ts` es puro, `index.ts` lleva `server-only` y `instrumentation.ts` valida al arrancar. | Lo pide la ficha y lo exigen SECURITY_SPEC §4 (regla 2) e IR-05. Congela C-03 donde IMPLEMENTATION_PLAN §5 dice que se define. | Un solo módulo con `server-only`, que los scripts no podrían importar. |
| DD-2 | Validación al arrancar en `register()` de `instrumentation.ts` (Next 16), con `parseAppConfig` del esquema puro, solo en `nodejs` y no durante el build. | `register` corre una vez y debe terminar antes de servir peticiones. Importar `server-only` desde ahí puede lanzar fuera de la capa de Server Components. La guarda de build protege TP-15. | Validar en la primera llamada a `getConfig()`: fallaría en la primera petición, que es lo que ARCHITECTURE §7 quiere evitar. |
| DD-3 | Funciones por sección (`parseSupabaseConfig`, `parseClassifierConfig`, `parseSeedConfig`) además de `parseAppConfig`. | Cada script pide solo lo que usa: el seed no necesita el modelo, y la evaluación no necesita Supabase. | Un único esquema que exige todo, también `DEMO_PASSWORD` en producción, donde DEPLOYMENT_PLAN §2 lo prohíbe. |
| DD-4 | `ClassifierConfig` es una unión discriminada por `mode`. | coding-standards §3: en `live` el tipo garantiza que `model` es `string`. | `model?: string` con comprobaciones en el clasificador. |
| DD-5 | `AI_GATEWAY_API_KEY` solo se valida y no entra en `AppConfig`. | AI SDK la lee del entorno; no hace falta propagar un secreto por el código. | Pasarla al clasificador desde la configuración. |
| DD-6 | Todos los errores en un solo `ConfigError`, con nombres y motivos, sin valores. | Se corrige todo de una vez y no se filtra ningún secreto (SECURITY_SPEC §5 y §6). | Parar en el primer error. |
| DD-7 | Revisión de seguridad con `security-reviewer` en la fase 7, aunque `state.md` diga `not-required`. | Toca SEC-08 (crítico) y la clave secreta (skill dev-flow, fase 2). | Solo `code-reviewer`. |

## 5. Contratos

- **Crea C-03** en ARCHITECTURE §7.1. Queda congelado al fusionar este cambio. Lo usarán los clientes de Supabase (T2-07, T2-11), el clasificador (L2) y los scripts.
- No usa ningún otro contrato.

## 6. Fuera de alcance

Lo de [01-discovery.md](01-discovery.md) § «Fuera de alcance»: clientes de Supabase, uso del modelo en AI SDK y `model_id` (resto de AT-43, L2), variables de Playwright, configuración en Vercel y CI, y elección del modelo.

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/ARCHITECTURE.md` | Borrador v1.4 | Borrador v1.5 | §7: valores admitidos de razonamiento, concurrencia y umbral. §7.1 nueva con el contrato C-03. §4: `src/server/config/` e `instrumentation.ts`. |
| `docs/TEST_PLAN.md` | Borrador v1.7 | Borrador v1.8 | §3.2: TP-21. §10: TP-21 en la lista de salida. |
| `docs/TASK_BREAKDOWN.md` (registro) | Borrador v1.6 | Borrador v1.7 | Ficha de T1-05: TP-21 en «Pruebas». |

## 8. Decisiones abiertas

> **DA-1.** La ficha dice que `AI_GATEWAY_API_KEY` es obligatoria en local en modo `live`. Pero AI_SPECIFICATION §2.1 admite, en local, el token OIDC que descarga `vercel env pull` (`VERCEL_OIDC_TOKEN`, caduca a las 12 horas). **Propuesta:** en `live`, la clave es obligatoria salvo con `VERCEL=1` (desplegado) o con `VERCEL_OIDC_TOKEN` presente. Así se respetan los dos documentos. Alternativa: exigir siempre la clave fuera de Vercel, más estricto, pero con eso el token de `vercel env pull` no sirve.

> **DA-2.** Con la validación al arrancar, la prueba E2E de T1-04 (TP-20) deja de pasar si `next start` arranca sin variables. **Propuesta:** el `webServer` de `playwright.config.ts` añade `CLASSIFIER_MODE=fake` (TEST_PLAN §2: E2E siempre con el clasificador falso) y hereda el resto del entorno. En local, las variables de Supabase vienen de `.env.local`, que `next start` carga, con los valores de `supabase status`. En CI las pone T1-06 o T2-07. El README explica cómo crear `.env.local` desde `.env.example`. Hasta que Dani tenga `.env.local`, el gate `e2e` falla en local con un mensaje que nombra las variables. Este cambio no activa ese gate porque no toca `src/app/` ni `tests/e2e/`. Alternativa: valores de relleno con forma válida en la configuración de Playwright. Mantienen el E2E en verde ahora, pero ocultan una configuración que no apunta a ningún Supabase.

> **DA-3.** ARCHITECTURE §7 no fija rangos. **Propuesta:** `CLASSIFIER_REASONING` con los ocho valores portables de AI SDK 7 (`provider-default`, `none`, `minimal`, `low`, `medium`, `high`, `xhigh`, `max`); `CLASSIFIER_CONCURRENCY` entero de 1 a 20, porque más de 20 llamadas simultáneas no aporta nada con 50 correos y arriesga los límites del Gateway; `LOW_CONFIDENCE_THRESHOLD` mayor que 0 y menor que 1, porque 0 o 1 anularían la marca de baja confianza. Alternativa: aceptar cualquier entero positivo y cualquier valor entre 0 y 1, ambos incluidos.

> **DA-4.** ¿Se validan los prefijos `sb_publishable_` y `sb_secret_`? **Propuesta:** sí. SECURITY_SPEC §4 exige las claves nuevas, y así una clave heredada (`anon` o `service_role`, que son JWT) se detecta al arrancar. Alternativa: solo exigir que no estén vacías.
