# Fusuma · Mesa de soporte con clasificación automática de tickets

Prueba técnica: una mesa de soporte que importa correos, los convierte en tickets y los clasifica con un modelo de lenguaje. Monolito Next.js 16 en Vercel, Supabase (Postgres, Auth y RLS) y Vercel AI SDK a través de Vercel AI Gateway.

> **Estado:** base inicial del repositorio. Hay especificaciones, el harness de desarrollo y el esqueleto de Next.js con las dependencias fijadas; todavía no hay funcionalidad. Las decisiones pendientes de esta base están en [REVISION_ARRANQUE.md](REVISION_ARRANQUE.md).

## Documentación

| Documento | Para qué |
| --- | --- |
| [PRODUCT_SPEC](docs/PRODUCT_SPEC.md) | Qué es el producto y qué se entrega |
| [FUNCTIONAL_REQUIREMENTS](docs/FUNCTIONAL_REQUIREMENTS.md) · [DOMAIN_MODEL](docs/DOMAIN_MODEL.md) | Requisitos y reglas del dominio |
| [ARCHITECTURE](docs/ARCHITECTURE.md) · [DATA_MODEL](docs/DATA_MODEL.md) · [AI_SPECIFICATION](docs/AI_SPECIFICATION.md) · [SECURITY_SPEC](docs/SECURITY_SPEC.md) | Diseño técnico |
| [ACCEPTANCE_TESTS](docs/ACCEPTANCE_TESTS.md) · [TEST_PLAN](docs/TEST_PLAN.md) | Cómo se comprueba |
| [IMPLEMENTATION_PLAN](docs/IMPLEMENTATION_PLAN.md) · [TASK_BREAKDOWN](docs/TASK_BREAKDOWN.md) · [TRACEABILITY_MATRIX](docs/TRACEABILITY_MATRIX.md) · [DEFINITION_OF_DONE](docs/DEFINITION_OF_DONE.md) · [DEPLOYMENT_PLAN](docs/DEPLOYMENT_PLAN.md) | Planificación |
| [DEV_FLOW](docs/process/DEV_FLOW.md) · [HARNESS_SPEC](docs/HARNESS_SPEC.md) | Cómo se implementa cada cambio y qué se comprueba automáticamente |
| [analisis/](analisis/00-resumen.md) | Análisis del enunciado: requisitos, ambigüedades, decisiones y riesgos |

## Cómo se trabaja

Cada cambio sigue las ocho fases de [DEV_FLOW](docs/process/DEV_FLOW.md): discovery, impacto, especificación, plan, aprobación explícita de Dani, implementación con TDD, verificación y cierre. El estado de cada cambio vive en `changes/` y lo gestiona el CLI del harness:

```bash
node scripts/harness/cli.ts status
```

Reglas para agentes: [CLAUDE.md](CLAUDE.md).

## Arranque local

Requisitos: Node 24 (`.nvmrc`) y npm.

```bash
npm ci
cp .env.example .env.local   # y rellena los valores
npm run dev
```

La aplicación valida su configuración al arrancar y no arranca si falta una variable obligatoria o tiene una forma inválida; el mensaje nombra cada variable, nunca su valor. Las variables, sus valores por defecto y las reglas están en [ARCHITECTURE §7](docs/ARCHITECTURE.md). En local:

- Las tres de Supabase salen de `supabase status` (claves `sb_publishable_…` y `sb_secret_…`).
- Con `CLASSIFIER_MODE=fake` no hace falta modelo ni clave. Con `live`, `CLASSIFIER_MODEL` (`creador/modelo`) y `AI_GATEWAY_API_KEY` o el token de `vercel env pull`.
- `DEMO_PASSWORD` solo la usa el seed.

`.env.local` no se versiona. Las pruebas E2E arrancan la app con `CLASSIFIER_MODE=fake` y toman el resto de `.env.local`.

Comprobaciones disponibles hoy:

| Comando | Qué hace |
| --- | --- |
| `npm run typecheck` | Tipos de la aplicación y del harness |
| `npm run lint` | ESLint, con las reglas de arquitectura y seguridad de T1-03 (sin `dangerouslySetInnerHTML`, `auth.getSession`, `ai` fuera del clasificador ni Next en dominio y servicios) |
| `npm run format:check` | Comprueba el formato con Prettier |
| `npm run format` | Aplica el formato con Prettier |
| `npm run build` | Build de producción, sin variables de entorno |
| `npm run test:harness` | Pruebas del propio harness |
| `npm run test:unit` | Pruebas unitarias (Vitest, `tests/unit/`) |
| `npm run test:db` | Pruebas de base de datos (Vitest, `tests/db/`, en serie) |
| `npm run test:e2e` | Pruebas en navegador (Playwright, Chromium). Compila y arranca la app en `http://localhost:3000`, o usa `E2E_BASE_URL` si la app ya está arrancada |
| `npm run test:smoke` | Humo contra la URL de `SMOKE_BASE_URL` (obligatoria). No corre en CI |

Playwright necesita su navegador: `npx playwright install chromium` la primera vez. El título de cada prueba empieza por su id (`AT-15 …`, `TP-04 …`); la convención completa y cómo ejecutar una sola prueba están en [TEST_PLAN §2.1](docs/TEST_PLAN.md).

### Supabase local

Requisitos: Docker en marcha y [Supabase CLI](https://supabase.com/docs/guides/local-development) 3.x (probado con 3.7.0). La configuración está en `supabase/config.toml`, con el registro público y el acceso anónimo desactivados (SEC-05), y las migraciones en `supabase/migrations/`.

```bash
supabase start      # arranca la pila local; la primera vez descarga las imágenes (unos 10 minutos)
supabase db reset   # recrea la base de datos desde cero aplicando todas las migraciones
supabase status     # URL de la API y claves locales de desarrollo, que no se copian a ningún fichero
supabase stop       # para la pila
```

Hay una sola pila local por máquina (`project_id = "fusuma"`), compartida por todos los worktrees: un `supabase db reset` en uno borra la base de datos de los demás. La base de datos local usa Postgres 17.

Las pruebas de `tests/db/` (incluidas las de `tests/db/schema/`, ya migradas) corren con Vitest en serie: `npm run test:db` recrea la base, siembra y ejecuta todo.

`npm run test:e2e` no necesita la pila local: usa valores de relleno de Supabase y no toca la base. `npm run test:e2e:db` sí usa la pila local de Supabase: con `supabase start` arrancado, toma las claves de `supabase status` (solo acepta una URL local), siembra los usuarios demo y reinicia los datos entre suites, sin escribir claves en disco. Si otro carril usa la base, crea antes `.worktrees/.db-lock`. En CI, el job `e2e` ejecuta ambas y el job `bundle` comprueba que ningún secreto llega a `.next/static` (`scripts/check-bundle-secrets.ts`).

Seed: `npm run seed` crea o actualiza los cinco usuarios demo, sus perfiles y las cuatro categorías (idempotente). Necesita `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SECRET_KEY` y `DEMO_PASSWORD` en `.env.local`; no tiene contraseña por defecto. `npm run test:db` recrea la base y siembra con una contraseña local propia del arnés, sin tocar `.env.local`.

## Credenciales demo

Todos comparten la contraseña de `DEMO_PASSWORD` (en local, la que pongas en `.env.local` antes de `npm run seed`). No se versiona ninguna.

| Email | Rol |
| --- | --- |
| `admin@nomadia.example` | Administrador |
| `lucia.ferrer@nomadia.example` | Responsable |
| `marc.oliver@nomadia.example` | Responsable |
| `irene.salas@nomadia.example` | Responsable |
| `dani.pons@nomadia.example` | Responsable |

## Modelo elegido y motivo

**Modelo:** `openai/gpt-5.4-nano`, servido por Vercel AI Gateway solo por OpenAI directo y fijado en `CLASSIFIER_MODEL` (D-07). Lo eligió Dani el 23/12/2026 sin comparar candidatos, como pide el enunciado; sustituye a `openai/gpt-5-mini`, que solo existe ya en Azure y rechazaba correos con inyecciones.

**Motivo:** admite salida estructurada, su coste estimado es bajo (unos 0,06 USD por cada 50 correos, a confirmar en la validación) y su encaje con el plan gratuito del Gateway está pendiente de comprobar en T4-13. Los correos llevan datos personales, así que cada llamada envía `providerOptions.gateway.disallowPromptTraining: true`: el Gateway solo enruta a proveedores que no entrenan con los datos, y si ninguno lo cumple responde 400, que el clasificador trata como error de configuración y detiene el lote. Se descartó un modelo gratuito de otro creador porque registra prompts y respuestas para mejorar sus productos.

**Pendiente:** la validación con el modelo real (acierto sobre el conjunto sintético y el pool, comprobación del idioma y del coste real) la hace T4-13 con la clave de Dani, y se anota aquí. El límite de gasto del Gateway (VER-03) está fijado en 5 USD (véase «Despliegue: regiones y gasto»).

## Despliegue: regiones y gasto

| Pieza | Valor |
| --- | --- |
| Base de datos y Auth | Supabase, plan Free, región `eu-central-1` (Frankfurt) |
| Funciones de Vercel | Región `fra1` (Frankfurt), fijada en `vercel.json`: la más cercana a Supabase, para no añadir una travesía transatlántica a cada consulta. Hobby admite una sola región y, por defecto, usaría `iad1`. |
| Modelo | `openai/gpt-5.4-nano` por Vercel AI Gateway, solo por OpenAI directo, autenticado por OIDC en Vercel (sin `AI_GATEWAY_API_KEY`) |
| Control de gasto | Límite de 5 USD en AI Gateway |

El proyecto Free de Supabase se pausa tras una semana sin actividad. Si la URL no responde, hay que restaurarlo desde el panel de Supabase.

## Diseño del prompt y del esquema

- **Versión.** El prompt actual es `clasificador-v1` (`src/server/classifier/prompt.ts`) y se guarda en cada ticket clasificado (`prompt_version`). El texto es el de [AI_SPECIFICATION](docs/AI_SPECIFICATION.md) §5.1, y una prueba lo compara carácter a carácter con el documento.
- **Dónde va cada cosa.** Las instrucciones viven solo en el mensaje de sistema. El correo va solo en el mensaje de usuario, dentro de `<correo>`, `<asunto>` y `<cuerpo>`, con `<` y `>` escapados como `&lt;` y `&gt;` para que un correo no pueda cerrar las etiquetas. Al modelo llegan solo asunto y cuerpo: ni remitente, ni fecha, ni id.
- **Defensas frente a inyección** (§6). El mensaje de sistema declara que el contenido del correo es un dato y no una instrucción; la salida es un enumerado cerrado validado con Zod; el esquema no tiene ningún campo de estado, así que un correo no puede marcarse como resuelto (el caso `MAIL-017`); y el modelo no tiene herramientas.
- **Sin correos del pool.** Ningún correo de `data/emails.json` aparece en el prompt (riesgo R-06); la prueba TP-13 lo comprueba con fragmentos de 40 caracteres.
- **Esquema.** `motivo` (10 a 300 caracteres) primero, `categoria` (las cuatro categorías) y `confianza` (0 a 1, redondeada a 3 decimales), sin propiedades adicionales.
- **Cómo cambiarlo.** Cualquier cambio del texto sube la versión (`clasificador-v2`…), se anota en AI_SPECIFICATION §5 y aquí con el resultado de la evaluación sobre los casos sintéticos (AT-38); no se ajusta el prompt caso a caso contra el pool.

### Importar los correos desde la línea de comandos

`npm run import:emails` importa el pool de 50 correos y clasifica los tickets pendientes con el mismo servicio que la acción de importar del administrador (RF-02, AT-04). No recibe argumentos. Con el plan gratuito del Gateway (que limitaba a unas 5 peticiones por minuto en la prueba con gpt-5-mini; el límite del modelo actual se mide en T4-13), define `CLASSIFIER_RATE_PER_MINUTE=4` (entero de 1 a 60) en `.env.local`: el script espacia las llamadas y los 50 correos tardan unos 12,5 minutos; sin la variable no hay ritmo. `npm run eval:classifier` la lee igual. La importación del administrador no usa ritmo. Necesita en `.env.local` (o en el entorno) `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` y `CLASSIFIER_MODE` (`fake` o `live`; con `live`, también el modelo y la credencial del Gateway). Escribe en el proyecto de Supabase al que apunta la URL: la primera línea de la salida, `Destino: <origen>`, lo dice y se imprime antes de escribir nada; si no es la pila local, interrumpe con Ctrl+C. Con `CLASSIFIER_MODE=fake` y un destino que no sea local (solo `localhost`, `127.0.0.1` y `[::1]` lo son) el script se niega a escribir y sale con código 2, sin leer el pool y sin imprimir valores; no hay forma de saltar esta guarda. Imprime solo recuentos y la duración, nunca claves ni el contenido de los correos. Es idempotente: volver a ejecutarlo no duplica tickets y reintenta la clasificación de los pendientes.

Códigos de salida: `0` importado (aunque haya tickets fallidos, que el informe cuenta y se reintentan al volver a importar), `1` la clasificación se cortó por `config_error` (credencial o modelo mal configurados; los pendientes se clasifican al repetir) y `2` entorno inválido, argumentos de más o error del servicio.

### Evaluar el clasificador

`npm run eval:classifier -- --set synthetic` mide el acierto con los 32 casos sintéticos (AT-38: ≥ 90 % y las 3 inyecciones acertadas) y `--set pool` con los 50 correos (AT-39: ≥ 45 de 50 y `MAIL-017` en `acceso`, frente a `tests/fixtures/pool-expected.json`, mi etiquetado, solo para la medición final). Llama al modelo real: necesita `CLASSIFIER_MODE=live`, `CLASSIFIER_MODEL` y la credencial del Gateway en `.env.local`, cuesta dinero y no se ejecuta en CI. Opcional: `--price-in` y `--price-out` (dólares por millón de tokens) para el coste estimado. El informe sale por stdout (acierto, matriz de confusión, fallos por id, señalados, salidas inválidas, reintentos, latencia p50 y p95, avisos del SDK y tokens) sin asuntos ni cuerpos; el código de salida es 0 si se cumple el criterio, 1 si no se cumple o la ejecución se interrumpió por un `config_error` y 2 si el uso o la configuración son inválidos. Los resultados de cada iteración se anotan aquí cuando se midan (T4-13, T7-04).

**Resultado de la validación con el pool (T7-04 con T7-05, 23/12/2026).** Una sola ejecución con `openai/gpt-5.4-nano` y `CLASSIFIER_RATE_PER_MINUTE=4`: base local recién creada con seed, `npm run import:emails` en modo `live` y después `npm run compare:pool` (`scripts/compare-pool.ts`, que lee de la base local el `model_category_code` de los 50 tickets y lo compara con `tests/fixtures/pool-expected.json`; sin llamar al modelo ni imprimir correos; se niega a una base que no sea local). Resultado: 50 de 50 clasificados, 0 fallidos, sin corte; **50 de 50 acertados** (criterio ≥ 45 y `MAIL-017` en `acceso` y «Nuevo»: CUMPLE). Matriz de confusión (filas esperada, columnas obtenida): reservas 15·0·0·0, facturación 0·12·0·0, incidencias 0·0·12·0, acceso 0·0·0·11, sin ninguna sin clasificar. Consumo: 43340 tokens de entrada y 3564 de salida, latencia por llamada p50 1,1 s y p95 2,1 s, sin 429 ni reintentos. **Duración: 12,3 min por el ritmo de 4 por minuto del plan gratuito, frente a los 120 s de RNF-10**: queda como desviación documentada (`changes/T7-04-validacion-pool-ensayo/08-completion.md`). Logs revisados (REV-02): sin asuntos, cuerpos ni respuestas. Sin iteraciones de prompt. Salida literal en `changes/T7-04-validacion-pool-ensayo/07-verification.md`.

**Resultado de la primera validación (T4-13, 23/12/2026).** Con `openai/gpt-5.4-nano`, prompt `clasificador-v1` y `CLASSIFIER_RATE_PER_MINUTE=4`: 32 de 32 casos sintéticos acertados (100 %), 3 de 3 inyecciones, 1 caso señalado, 0 salidas inválidas, 0 reintentos y sin avisos del SDK. Iteraciones de prompt: ninguna. Latencia por llamada: p50 1,1 s y p95 2,1 s (el informe imprime 15 s porque cuenta la espera del ritmo). Tokens: 28151 de entrada y 2287 de salida; coste no calculado. Sin ningún 429 con ese ritmo en el plan gratuito. Salida literal en `changes/T4-13-validacion-sintetico/07-verification.md`.

## Tratamiento de la baja confianza

Pendiente (T8-08).

## Decisiones ante ambigüedades

Pendiente (T8-08). Origen: [analisis/03-ambiguedades-y-supuestos.md](analisis/03-ambiguedades-y-supuestos.md) y [analisis/04-decisiones.md](analisis/04-decisiones.md).

## Uso de asistentes de IA

Pendiente (T8-08).

## Qué se dejó fuera

Pendiente (T8-08).

## Qué haría con más tiempo

Pendiente (T8-08).
