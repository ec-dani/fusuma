# Fusuma · Mesa de soporte con clasificación automática de tickets

Prueba técnica: una mesa de soporte que importa correos, los convierte en tickets y los clasifica con un modelo de lenguaje. Monolito Next.js 16 en Vercel, Supabase (Postgres, Auth y RLS) y Vercel AI SDK a través de Vercel AI Gateway.

> **Estado:** entregado. La URL pública, los resultados del clasificador y la desviación conocida de rendimiento están en «Producción y estado de la entrega»; lo que no se hizo, en «Qué se dejó fuera».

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

**Motivo:** admite salida estructurada y su coste es bajo: la validación sobre los 50 correos del pool consumió 43340 tokens de entrada y 3564 de salida (T7-04). Los correos llevan datos personales, así que cada llamada envía `providerOptions.gateway.disallowPromptTraining: true`: el Gateway solo enruta a proveedores que no entrenan con los datos, y si ninguno lo cumple responde 400, que el clasificador trata como error de configuración y detiene el lote. Se descartó un modelo gratuito de otro creador porque registra prompts y respuestas para mejorar sus productos.

**Resultados con este modelo y el prompt `clasificador-v1`:** AT-38, 32 de 32 casos sintéticos y 3 de 3 inyecciones (T4-13); AT-39, 50 de 50 correos del pool y `MAIL-017` en `acceso` (T7-04). El detalle está en «Evaluar el clasificador». Límite de gasto del Gateway: 5 USD (VER-03; véase «Despliegue: regiones y gasto»).

## Despliegue: regiones y gasto

| Pieza | Valor |
| --- | --- |
| Base de datos y Auth | Supabase, plan Free, región `eu-central-1` (Frankfurt) |
| Funciones de Vercel | Región `fra1` (Frankfurt), fijada en `vercel.json`: la más cercana a Supabase, para no añadir una travesía transatlántica a cada consulta. Hobby admite una sola región y, por defecto, usaría `iad1`. |
| Modelo | `openai/gpt-5.4-nano` por Vercel AI Gateway, solo por OpenAI directo, autenticado por OIDC en Vercel (sin `AI_GATEWAY_API_KEY`) |
| Control de gasto | Límite de 5 USD en AI Gateway |

**Pausa de Supabase Free.** El plan Free pausa el proyecto tras 7 días sin actividad (R-01, DP-13); no se ha añadido ningún mecanismo para evitarlo. Si la URL deja de responder, avisa a Dani para que restaure el proyecto desde el panel de Supabase.

## Producción y estado de la entrega

**URL pública:** <https://fusuma-rho.vercel.app>. Las cinco cuentas demo entran con la contraseña de `DEMO_PASSWORD` de producción, que Dani entrega por separado (no se versiona).

| Qué | Resultado |
| --- | --- |
| Tickets en producción | 52: los 50 del pool, todos clasificados, y 2 altas manuales de prueba. Ninguno «Sin clasificar» |
| Reparto de los 50 por categoría | `reservas` 15, `facturacion` 12, `incidencias` 12, `acceso` 11 |
| Modelo y prompt | `openai/gpt-5.4-nano` y `clasificador-v1`, por OIDC en Vercel, sin `AI_GATEWAY_API_KEY` guardada |
| Importación de los 50 correos | El script de importación de la línea de comandos contra producción: 50 creados, 50 clasificados, 0 fallidos |
| Cabeceras de seguridad (TP-03) | 4 de 4 contra la URL pública |
| Registro público (VER-08) | Rechazado: `422 signup_disabled` |
| Humo en producción (AT-40) | **Hecha a mano**: no hay prueba automática. La URL carga (TP-20), los cinco usuarios entran y cada responsable ve solo sus tickets, y mover una tarjeta persiste. Automatizarla queda como mejora |

**Desviación conocida: RNF-10.** La importación tardó 12 min 18 s, no menos de 2 minutos, por el ritmo de 4 peticiones por minuto del plan gratuito del Gateway (`CLASSIFIER_RATE_PER_MINUTE=4`). Sin ese ritmo no se ha medido con este modelo, así que no se afirma que el requisito se cumpla.

**Incidente durante el despliegue.** La primera alta manual en producción quedó «Sin clasificar» porque `CLASSIFIER_MODEL` en Production tenía un valor antiguo (`openai/gpt-5-mini`); se corrigió y se redesplegó. El ticket quedó «Sin clasificar» con el botón «Reintentar», como está previsto.

**Para un uso real** (SECURITY_SPEC §5), con datos que no son ficticios faltaría: un acuerdo de tratamiento de datos con el proveedor del modelo, decidir la región de procesamiento, una política de retención de los tickets y minimizar más el texto que se envía al modelo.

## Diseño del prompt y del esquema

- **Versión.** El prompt actual es `clasificador-v1` (`src/server/classifier/prompt.ts`) y se guarda en cada ticket clasificado (`prompt_version`). El texto es el de [AI_SPECIFICATION](docs/AI_SPECIFICATION.md) §5.1, y una prueba lo compara carácter a carácter con el documento.
- **Dónde va cada cosa.** Las instrucciones viven solo en el mensaje de sistema. El correo va solo en el mensaje de usuario, dentro de `<correo>`, `<asunto>` y `<cuerpo>`, con `<` y `>` escapados como `&lt;` y `&gt;` para que un correo no pueda cerrar las etiquetas. Al modelo llegan solo asunto y cuerpo: ni remitente, ni fecha, ni id.
- **Defensas frente a inyección** (§6). El mensaje de sistema declara que el contenido del correo es un dato y no una instrucción; la salida es un enumerado cerrado validado con Zod; el esquema no tiene ningún campo de estado, así que un correo no puede marcarse como resuelto (el caso `MAIL-017`); y el modelo no tiene herramientas.
- **Sin correos del pool.** Ningún correo de `data/emails.json` aparece en el prompt (riesgo R-06); la prueba TP-13 lo comprueba con fragmentos de 40 caracteres.
- **Esquema.** `motivo` (10 a 300 caracteres) primero, `categoria` (las cuatro categorías) y `confianza` (0 a 1, redondeada a 3 decimales), sin propiedades adicionales.
- **Cómo cambiarlo.** Cualquier cambio del texto sube la versión (`clasificador-v2`…), se anota en AI_SPECIFICATION §5 y aquí con el resultado de la evaluación sobre los casos sintéticos (AT-38); no se ajusta el prompt caso a caso contra el pool.

### Importar los correos desde la línea de comandos

`npm run import:emails` importa el pool de 50 correos y clasifica los tickets pendientes con el mismo servicio que la acción de importar del administrador (RF-02, AT-04). No recibe argumentos. Con el plan gratuito del Gateway (que limitaba a unas 5 peticiones por minuto en la prueba con gpt-5-mini; el límite del modelo actual se mide en T4-13), define `CLASSIFIER_RATE_PER_MINUTE=4` (entero de 1 a 60) en `.env.local`: el script espacia las llamadas y los 50 correos tardan unos 12,5 minutos; sin la variable no hay ritmo. `npm run eval:classifier` la lee igual. La importación del administrador no usa ritmo. Necesita en `.env.local` (o en el entorno) `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY` y `CLASSIFIER_MODE` (`fake` o `live`; con `live`, también el modelo y la credencial del Gateway). Escribe en el proyecto de Supabase al que apunta la URL: la primera línea de la salida, `Destino: <origen>`, lo dice y se imprime antes de escribir nada; si no es la pila local, interrumpe con Ctrl+C. Con `CLASSIFIER_MODE=fake` y un destino que no sea local (solo `localhost`, `127.0.0.1` y `[::1]` lo son) el script se niega a escribir y sale con código 2, sin leer el pool y sin imprimir valores; no hay forma de saltar esta guarda. Imprime solo recuentos y la duración, nunca claves ni el contenido de los correos. Es idempotente: volver a ejecutarlo no duplica tickets y reintenta la clasificación de los pendientes.

Códigos de salida: `0` importado (aunque haya tickets fallidos, que el informe cuenta; se recuperan con «Reintentar», porque la importación solo clasifica los tickets pendientes), `1` la clasificación se cortó por `config_error` (credencial o modelo mal configurados; los pendientes se clasifican al repetir) y `2` entorno inválido, argumentos de más o error del servicio.

### Evaluar el clasificador

`npm run eval:classifier -- --set synthetic` mide el acierto con los 32 casos sintéticos (AT-38: ≥ 90 % y las 3 inyecciones acertadas) y `--set pool` con los 50 correos (AT-39: ≥ 45 de 50 y `MAIL-017` en `acceso`, frente a `tests/fixtures/pool-expected.json`, mi etiquetado, solo para la medición final). Llama al modelo real: necesita `CLASSIFIER_MODE=live`, `CLASSIFIER_MODEL` y la credencial del Gateway en `.env.local`, cuesta dinero y no se ejecuta en CI. Opcional: `--price-in` y `--price-out` (dólares por millón de tokens) para el coste estimado. El informe sale por stdout (acierto, matriz de confusión, fallos por id, señalados, salidas inválidas, reintentos, latencia p50 y p95, avisos del SDK y tokens) sin asuntos ni cuerpos; el código de salida es 0 si se cumple el criterio, 1 si no se cumple o la ejecución se interrumpió por un `config_error` y 2 si el uso o la configuración son inválidos. Los resultados de cada iteración se anotan aquí cuando se midan (T4-13, T7-04).

**Resultado de la validación con el pool (T7-04 con T7-05, 23/12/2026).** Una sola ejecución con `openai/gpt-5.4-nano` y `CLASSIFIER_RATE_PER_MINUTE=4`: base local recién creada con seed, `npm run import:emails` en modo `live` y después `npm run compare:pool` (`scripts/compare-pool.ts`, que lee de la base local el `model_category_code` de los 50 tickets y lo compara con `tests/fixtures/pool-expected.json`; sin llamar al modelo ni imprimir correos; se niega a una base que no sea local). Resultado: 50 de 50 clasificados, 0 fallidos, sin corte; **50 de 50 acertados** (criterio ≥ 45 y `MAIL-017` en `acceso` y «Nuevo»: CUMPLE). Matriz de confusión (filas esperada, columnas obtenida): reservas 15·0·0·0, facturación 0·12·0·0, incidencias 0·0·12·0, acceso 0·0·0·11, sin ninguna sin clasificar. Consumo: 43340 tokens de entrada y 3564 de salida, latencia por llamada p50 1,1 s y p95 2,1 s, sin 429 ni reintentos. **Duración: 12,3 min por el ritmo de 4 por minuto del plan gratuito, frente a los 120 s de RNF-10**: queda como desviación documentada (`changes/T7-04-validacion-pool-ensayo/08-completion.md`). Logs revisados (REV-02): sin asuntos, cuerpos ni respuestas. Sin iteraciones de prompt. Salida literal en `changes/T7-04-validacion-pool-ensayo/07-verification.md`.

**Resultado de la primera validación (T4-13, 23/12/2026).** Con `openai/gpt-5.4-nano`, prompt `clasificador-v1` y `CLASSIFIER_RATE_PER_MINUTE=4`: 32 de 32 casos sintéticos acertados (100 %), 3 de 3 inyecciones, 1 caso señalado, 0 salidas inválidas, 0 reintentos y sin avisos del SDK. Iteraciones de prompt: ninguna. Latencia por llamada: p50 1,1 s y p95 2,1 s (el informe imprime 15 s porque cuenta la espera del ritmo). Tokens: 28151 de entrada y 2287 de salida; coste no calculado. Sin ningún 429 con ese ritmo en el plan gratuito. Salida literal en `changes/T4-13-validacion-sintetico/07-verification.md`.

## Tratamiento de la baja confianza

El enunciado manda asignar siempre el ticket a su responsable (§4.3) y pide explicar qué se hace con la baja confianza (D-02, A-04). La respuesta es **asignar igual y señalar**:

- **Qué cuenta como baja confianza.** Toda clasificación con confianza menor que `0,70`, configurable en servidor con `LOW_CONFIDENCE_THRESHOLD` ([ARCHITECTURE §7](docs/ARCHITECTURE.md)). La confianza es un decimal entre 0 y 1; el prompt fija tres anclas para que el número signifique algo estable: de 0,90 a 1,00 una sola categoría encaja sin duda, de 0,70 a 0,89 hay una categoría dominante con alguna duda, y por debajo de 0,70 hay doble categoría sin desempate claro o falta información.
- **Qué se hace con ella.** El ticket se asigna al responsable de la categoría propuesta, como cualquier otro, y queda señalado con «Baja confianza» en la lista del administrador y en el detalle del ticket, y el administrador puede filtrar por esa señal. Un correo muy breve o sin información entra por aquí: el modelo elige la categoría más probable con confianza baja y un motivo que dice que falta información (A-13).
- **Cuándo deja de estar señalado.** Cuando el administrador corrige la categoría (D-02, punto 4), que guarda quién y cuándo lo revisó. La categoría propuesta por el modelo no se sobrescribe nunca.
- **Los «Sin clasificar» no tienen confianza.** Si el modelo no da una respuesta válida tras los reintentos, el ticket queda «Sin clasificar», sin responsable y visible solo para el administrador, y nunca se señala: se recupera con «Reintentar».
- **Limitación aceptada.** «Confirmar» (dar por buena la categoría de un ticket señalado) y la asignación manual de un «Sin clasificar» quedaron fuera del MVP (DM-02; véase «Qué se dejó fuera»). Por eso un ticket señalado que el modelo acertó seguiría señalado hasta que alguien lo corrija: es el riesgo MR-04, asumido a propósito.

## Decisiones ante ambigüedades

El enunciado deja varios puntos abiertos. Cada uno se resolvió con una decisión de Dani (D-xx), documentada con su motivo en [analisis/04-decisiones.md](analisis/04-decisiones.md), o con un supuesto (A-xx) de [analisis/03-ambiguedades-y-supuestos.md](analisis/03-ambiguedades-y-supuestos.md).

| Id | Decisión | Origen |
| --- | --- | --- |
| D-01 | Cómo se mide la precisión no condiciona el desarrollo; la categoría propuesta por el modelo se guarda siempre aparte de la vigente | [D-01](analisis/04-decisiones.md) |
| D-02 | Confianza decimal en [0, 1]; se asigna siempre y la baja confianza (< 0,70) queda señalada | [D-02](analisis/04-decisiones.md) |
| D-03 | El administrador podría asignar a mano un «Sin clasificar»; **fuera del MVP**, queda «Reintentar» | [D-03](analisis/04-decisiones.md) |
| D-04 | Al corregir la categoría se conserva el estado y se reasigna al responsable de la nueva categoría; en «Resuelto», un modal deja mantenerlo o reabrirlo; todo queda en `ticket_events` | [D-04](analisis/04-decisiones.md) |
| D-05 | El administrador puede mover estados y corregir la categoría; el responsable solo mueve los suyos. **En el MVP el administrador solo corrige la categoría**: mover estados desde el detalle quedó fuera (T6-07, DM-11), aunque la base de datos ya lo admite | [D-05](analisis/04-decisiones.md) |
| D-06 | La ventana de evaluación no condiciona el desarrollo; el riesgo de pausa de Supabase Free se explica abajo | [D-06](analisis/04-decisiones.md) |
| D-07 | Vercel AI SDK con AI Gateway; el modelo se elige después, sin compararlos, y se cambia con `CLASSIFIER_MODEL` | [D-07](analisis/04-decisiones.md) |

Supuestos que más condicionan el comportamiento:

- **Sin clasificar** (A-09, A-10). Es un estado de clasificación aparte del estado de trabajo, sin responsable. Una respuesta que no cumple el esquema es un fallo: hasta dos reintentos con espera creciente y, si siguen fallando, «Sin clasificar». La respuesta inválida no se guarda.
- **Repetir la importación** (A-15). Ignora los tickets ya existentes por su identificador y no los reclasifica; los «Sin clasificar» se reintentan con «Reintentar», no con la importación.
- **Transiciones libres** (A-11). Cualquier columna a cualquier otra, incluida reabrir un «Resuelto»; todo queda en el historial.
- **Quién actúa primero** (A-12). Reglas de desempate explícitas en el prompt y casos sintéticos para las fronteras.
- **Idioma** (A-14). Se clasifica el texto original sin traducir; el motivo va siempre en español.
- **El remitente no se usa para clasificar** (A-27), aunque seis correos vengan de buzones de rol: la decisión se toma con el asunto y el cuerpo, que son lo único que recibe el modelo.
- **Alta manual** (A-17). Nombre y email del remitente, validados; la fecha de recepción es el momento del alta.
- **Datos** (A-20 a A-25). Fechas en `timestamptz` y a la vista en Europe/Madrid; registro público desactivado, solo los cinco usuarios demo; el responsable se guarda en el ticket y cambia al corregir la categoría; los eventos automáticos no tienen autor (sistema); el correo original es inmutable.
- **Kanban** (A-26). Arrastrar y soltar con una alternativa por menú para teclado y móvil.

## Uso de asistentes de IA

Casi todo el código, las pruebas y la documentación los ha escrito Claude Code (Anthropic) bajo la dirección de Dani, que decide, aprueba y fusiona cada cambio. Para que eso no sea improvisar, el repositorio lleva un harness de desarrollo ([CLAUDE.md](CLAUDE.md), [DEV_FLOW](docs/process/DEV_FLOW.md), [HARNESS_SPEC](docs/HARNESS_SPEC.md)):

- Ningún cambio empieza sin una especificación y un plan que Dani aprueba, con `APRUEBO <id>` o desde su terminal, y queda por escrito en `changes/<id>/05-approval.md`; el asistente no puede aprobar ni fusionar.
- Las tareas de código se implementan con TDD, con el ciclo rojo, verde y refactor registrado; las de documentación y registro van sin TDD. Todos los cambios, salvo la base inicial del repositorio, pasan por la CI antes de fusionar.
- Subagentes de contexto limpio revisan el código de los cambios de código y, cuando el cambio toca seguridad, también la seguridad; no implementan.
- Todo el estado vive en ficheros del repositorio (`changes/`), no en la conversación.

Además, el clasificador usa un modelo de lenguaje en tiempo de ejecución, como pide el enunciado; sus llamadas, su esquema y sus defensas están en «Diseño del prompt y del esquema». Las especificaciones se redactaron con ayuda de un asistente y Dani las revisó y las aprobó.

**Historial.** `main` tiene un commit por PR, con el id de la tarea o del cambio en el título, salvo la base inicial (sin PR) y un ajuste manual de la configuración de los subagentes. Seis PR agrupan varias tareas, detalladas en `changes/<id>/` (T2-01, T2-04, T3-06, T6-03, T7-04 y T8-05).

## Qué se dejó fuera

Se recortó lo que el enunciado no exige para llegar a la entrega, con la decisión por escrito en [MVP_SCOPE](docs/MVP_SCOPE.md) §3 y DM-11:

| Qué no está | Por qué | Cómo se cubre |
| --- | --- | --- |
| Asignar a mano un «Sin clasificar» y «Confirmar» un ticket de baja confianza (T3-04, T3-12, T6-13; DM-02) | El enunciado no lo pide, y asignar a mano roza el «nadie elige la categoría a mano» del §3 | «Reintentar» para los «Sin clasificar»; la señal de baja confianza se limpia al corregir la categoría |
| Selector de estado en el detalle del ticket (parte de T6-07; DM-11) | Queda solo «Reintentar» en el detalle | Cada responsable mueve sus tickets en el tablero, arrastrando la tarjeta (CHG-016) o con el menú «Mover a…». El administrador no cambia estados desde la interfaz: solo corrige la categoría y reintenta |
| Botón de importar en `/admin` (T6-11; DM-11) | El enunciado admite un script (§4.1) | `npm run import:emails`; la acción de importar existe pero sin botón. No lleva ritmo (`CLASSIFIER_RATE_PER_MINUTE` solo lo leen los scripts), así que con el plan gratis chocaría con el límite por minuto. Reimportar los 50 ya clasificados no duplica nada ni llama al modelo: se ignoran por identificador y solo se clasifican los pendientes |
| Cierre de la suite de pruebas (T7-01; DM-11) | Sustituido por una ejecución de CI en verde sobre `main` antes de desplegar | La CI ejecuta pruebas unitarias, de base de datos y E2E |
| Auditoría SEC-01 a SEC-19 con tabla de evidencias (T7-02; DM-03) | Lo que comprueba ya corre en cada tarea (RLS en CI, una prueba por Server Action, `npm audit`, revisión de seguridad por cambio); solo faltaba la tabla | Las pruebas de seguridad de cada cambio |
| Pruebas de accesibilidad con axe y en tres navegadores (T7-03; DM-03) | RNF-11 y RNF-14 se infirieron, no vienen del enunciado | Se mantiene la accesibilidad de teclado del kanban (AT-21) |
| Opcionales RF-41 a RF-43: pantalla de aciertos del modelo, cambiar el responsable de una categoría y resumen de una línea por ticket (T9-01 a T9-03) | El enunciado los marca como opcionales | Los datos para RF-41 ya existen: la categoría del modelo se conserva |

## Qué haría con más tiempo

En orden aproximado, el de [MVP_SCOPE](docs/MVP_SCOPE.md) §3.1:

1. La tabla de evidencias de seguridad (T7-02), para saber pronto si hay algo que corregir.
2. La pantalla de aciertos del modelo (RF-41), porque los datos ya existen y es el opcional que mejor se ve.
3. Cerrar el ciclo de la baja confianza: «Confirmar» y asignar a mano un «Sin clasificar» (T3-04, T3-12 y T6-13).
4. Accesibilidad con axe y pruebas en tres navegadores (T7-03).
5. Cambiar el responsable de una categoría (RF-42, T9-02).
6. El botón de importar en `/admin`, con ritmo (T6-11), que según DM-11 va detrás de las filas de §3.1.
7. Para un uso real con correos de clientes, lo que no se hizo en esta prueba: acuerdo de tratamiento de datos con los proveedores, región y retención de los datos (SECURITY_SPEC §5).
