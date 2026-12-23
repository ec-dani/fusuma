# ARCHITECTURE: estructura técnica del sistema

| | |
| --- | --- |
| Estado | Borrador v1.6, 22/12/2026 (CHG-013: DM-11: sin @dnd-kit; guarda del script de importación). v1.5, 20/12/2026 (T1-05: contrato C-03 en §7.1, rangos y reglas de validación; `src/server/config/` e `instrumentation.ts` en §4). v1.4, 20/12/2026 (T1-04: `tests/smoke/` y configuración de Vitest y Playwright en §4). v1.3, 19/12/2026 (producción se detecta con `VERCEL_ENV`, DP-04; el proxy no redirige por rol, DP-05) |
| Fuentes | Enunciado §5; [FUNCTIONAL_REQUIREMENTS](FUNCTIONAL_REQUIREMENTS.md); [DOMAIN_MODEL](DOMAIN_MODEL.md); documentación oficial citada al final |
| Documentos relacionados | [DATA_MODEL](DATA_MODEL.md) · [AI_SPECIFICATION](AI_SPECIFICATION.md) · [SECURITY_SPEC](SECURITY_SPEC.md) |

Un monolito Next.js desplegado en Vercel. Supabase aporta Postgres y autenticación, y el modelo de lenguaje se usa con Vercel AI SDK a través de Vercel AI Gateway, con el modelo elegido por configuración (D-07). Las lecturas pasan por RLS con la sesión del usuario; las escrituras de negocio son funciones de Postgres transaccionales que cambian el ticket y registran el evento a la vez.

## 1. Vista general

```mermaid
flowchart LR
    subgraph Navegador
        UI[UI React<br/>Server y Client Components]
    end
    subgraph Vercel["Vercel (Next.js 16)"]
        PX[proxy.ts<br/>refresco de sesión]
        SA[Server Actions<br/>validación y sesión]
        SVC[Servicios de dominio<br/>tickets y clasificador]
        UC[Cliente Supabase<br/>de usuario]
        SC[Cliente Supabase<br/>de sistema, server-only]
    end
    subgraph Supabase
        AUTH[Supabase Auth]
        API[API de datos<br/>PostgREST]
        DB[(Postgres<br/>tablas, RLS y funciones)]
    end
    LLM[Modelo LLM<br/>vía AI SDK y AI Gateway]
    CLI[scripts/<br/>seed, importación, evaluación]

    UI --> PX --> SA
    SA --> SVC
    SVC --> UC --> API
    SVC --> SC --> API
    SVC --> LLM
    API --> DB
    UI -. inicio de sesión .-> AUTH
    CLI --> SVC
```

| Pieza | Responsabilidad | Credencial |
| --- | --- | --- |
| UI | Páginas, kanban, formularios y modal. Lee con Server Components; interactúa con Client Components. | Cookie de sesión |
| `proxy.ts` | Refresca la sesión de Supabase en cada petición y redirige a `/login` si no hay sesión. | Clave publicable |
| Server Actions | Punto de entrada de cada comando: validan la entrada con Zod, comprueban la sesión y el rol, y llaman al servicio. | Sesión del usuario |
| Servicios de dominio | Importación, creación manual y orquestación de la clasificación. Sin dependencias de Next, para poder usarlos desde los scripts. | Según operación |
| Cliente de usuario | Lecturas y comandos del usuario. RLS y las comprobaciones de rol de las funciones aplican con su identidad. | Clave publicable + JWT del usuario |
| Cliente de sistema | Importar, aplicar el resultado del LLM y registrar fallos. | Clave secreta (`sb_secret_…`), solo servidor |
| Scripts | Seed de usuarios y categorías, importación por línea de comandos y validación del clasificador. | Clave secreta de Supabase y `AI_GATEWAY_API_KEY` en `.env.local` |

## 2. Stack

Versiones mayores vigentes a 19/12/2026 según el registro de npm. Se fijan versiones exactas en `package.json` y `package-lock.json`.

| Capa | Tecnología | Versión |
| --- | --- | --- |
| Runtime | Node.js | 24 LTS |
| Framework | Next.js (App Router) con TypeScript `strict` | 16.x |
| LLM | Vercel AI SDK (`ai`) con Vercel AI Gateway como proveedor; modelo por configuración (D-07) | 7.x |
| Validación | Zod | 4.x |
| Base de datos y Auth | `@supabase/supabase-js` y `@supabase/ssr`; Supabase CLI para migraciones y entorno local | 2.x, 0.12.x y 3.x |
| UI | Tailwind CSS y componentes propios; arrastrar y soltar con `@dnd-kit/core`, ya instalado, desde CHG-016 (DM-11 lo dejó fuera de la entrega) | 4.x y 6.x |
| Pruebas | Vitest (unitarias y de base de datos) y Playwright (extremo a extremo) | 5.x y 1.x |

## 3. Decisiones de arquitectura

| ID | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| AD-01 | Monolito Next.js en Vercel, sin backend separado. | El alcance es pequeño y el stack lo impone. | API independiente: más despliegues sin beneficio. |
| AD-02 | Acceso a datos con `supabase-js` a través de la API de datos, sin ORM. | RLS se aplica con el JWT del usuario en cada consulta. | ORM con conexión directa a Postgres: saltaría RLS o obligaría a replicar la autorización. |
| AD-03 | Las lecturas usan el cliente de usuario y dependen de RLS. | La autorización vive en un solo sitio, la base de datos. | Filtrar en código: un olvido expone datos. |
| AD-04 | Toda escritura de negocio es una función de Postgres (RPC) transaccional que valida rol y precondiciones, aplica el cambio e inserta el evento. Las tablas no aceptan `INSERT`, `UPDATE` ni `DELETE` directos de usuarios. | Atomicidad entre cambio y auditoría (INV-08); reglas en un único sitio; inmune a carreras. | Varias llamadas desde el servidor: la auditoría podría desincronizarse. |
| AD-05 | La clave secreta de Supabase solo existe en módulos de servidor marcados con `server-only` y en los scripts. Se usa para importar y aplicar clasificaciones. | Mínimo privilegio: el resto del sistema trabaja con la identidad del usuario. | Usar la clave secreta para todo: anularía RLS. |
| AD-06 | Persistir primero, clasificar después. El resultado del LLM se aplica con una comprobación de estado («solo si sigue sin clasificar»). | Un fallo del LLM nunca pierde el ticket (RF-10); dos clasificaciones simultáneas no se pisan. | Clasificar antes de insertar: un fallo perdería el correo. |
| AD-07 | Clasificación síncrona dentro de la Server Action, con concurrencia limitada en proceso (5) y sin colas. | 50 correos caben de sobra en el límite de 300 s de Vercel Hobby. | Cola o workflow durable: sobredimensionado para este volumen. |
| AD-08 | El clasificador está detrás de una interfaz propia, con una implementación sobre AI SDK y otra falsa para pruebas. Modelo (id de Vercel AI Gateway) y nivel de razonamiento por variable de entorno; las opciones propias del modelo, si hacen falta, en un único módulo. | Pruebas deterministas sin red; cambiar de modelo sin tocar código. | Llamar al SDK desde las acciones: imposible de probar sin coste. |
| AD-09 | Sin tiempo real. Tras cada comando se revalida la ruta, y el kanban aplica el cambio de forma optimista y lo revierte si el servidor lo rechaza. | Cumple el requisito con menos piezas. El tiempo real es opcional (RF-44). | Supabase Realtime: más complejidad con RLS. |
| AD-10 | Validación en tres capas: Zod en la entrada de las acciones, Zod en la salida del LLM y `CHECK`/FK en la base de datos. | Ningún dato inválido llega a la base de datos por ningún camino. | Validar solo en un punto. |
| AD-11 | El LLM se usa a través de Vercel AI Gateway; el modelo es `openai/gpt-5.4-nano`, elegido el 23/12/2026 (D-07, sustituye a gpt-5-mini). | Cambiar de modelo, incluso de proveedor, es cambiar una variable. En Vercel se autentica con OIDC, sin clave guardada. | Paquete directo de un proveedor: obliga a elegir proveedor ya y a guardar su clave. |

## 4. Estructura del repositorio

```text
.
├── src/
│   ├── app/
│   │   ├── login/                  Inicio de sesión
│   │   ├── board/                  Kanban del responsable
│   │   ├── tickets/[id]/           Detalle (responsable y administrador)
│   │   └── admin/                  Lista, resumen, importación, alta y aciertos
│   ├── proxy.ts                    Refresco de sesión y redirecciones
│   ├── instrumentation.ts          Valida la configuración al arrancar (§7.1)
│   ├── domain/                     Tipos, enumerados y reglas puras
│   ├── server/
│   │   ├── actions/                Server Actions: validan y delegan
│   │   ├── tickets/                Importar, crear, clasificar pendientes y lecturas (read/, C-08)
│   │   ├── classifier/             Prompt, esquema, llamada al modelo, reintentos
│   │   ├── config/                 Esquema de configuración (C-03) y envoltorio server-only
│   │   └── supabase/               Cliente de usuario y cliente de sistema
│   └── components/                 Cabecera, aviso y formulario de login; detalle del ticket, historial y corrección de categoría con su modal; kanban (`board/`), tablas, filtros y resumen (`admin/`), modal
├── supabase/
│   ├── migrations/                 Esquema, funciones y políticas
│   └── config.toml                 Entorno local
├── scripts/
│   ├── seed.ts                     Usuarios demo y categorías
│   ├── import-emails.ts            Importación por línea de comandos
│   └── eval-classifier.ts          Evaluación del clasificador
├── data/emails.json                Pool de 50 correos
├── tests/
│   ├── unit/                       Clasificador con modelo falso, reglas de dominio
│   ├── db/                         RLS y funciones contra Supabase local
│   ├── e2e/                        Flujos en navegador
│   ├── smoke/                      Humo contra la URL pública (AT-40)
│   └── fixtures/                   Casos sintéticos del clasificador
├── vitest.config.ts              Proyectos unit y db
├── playwright.config.ts          Proyecto e2e (app local)
├── playwright.smoke.config.ts    Proyecto smoke (SMOKE_BASE_URL)
├── .env.example
└── README.md
```

`data/emails.json` se importa de forma estática en el servicio de importación para que forme parte del bundle desplegado; no se lee con una ruta del sistema de ficheros.

Los módulos de `domain/`, `server/tickets/` y `server/classifier/` no importan nada de Next. La marca `server-only` va en los clientes de Supabase que usa Next; los scripts construyen su propio cliente de sistema. Así la importación funciona igual desde la aplicación y desde la línea de comandos.

## 5. Flujos

### 5.1 Importación del pool

```mermaid
sequenceDiagram
    actor Admin as Administrador
    participant SA as Server Action
    participant T as Servicio de tickets
    participant DB as Postgres
    participant C as Clasificador
    participant LLM as Modelo (AI Gateway)

    Admin->>SA: Importar correos
    SA->>SA: Sesión válida y rol admin
    SA->>T: importar(emails.json)
    T->>T: Validar el fichero con Zod
    T->>DB: import_email_tickets(lote) [cliente de sistema]
    DB-->>T: creados y omitidos
    T->>DB: Leer tickets pendientes del pool
    loop Cada pendiente, 5 en paralelo
        T->>C: clasificar(asunto, cuerpo)
        C->>LLM: generateText con salida estructurada
        LLM-->>C: categoría, confianza, motivo
        alt salida válida
            T->>DB: apply_ticket_classification [solo si sigue pendiente]
        else 3 intentos fallidos
            T->>DB: record_classification_failure
        end
    end
    T-->>SA: Informe (leídos, creados, omitidos, clasificados, fallidos)
    SA-->>Admin: Informe y lista actualizada
```

**Informe de importación (C-10).** `importEmails` devuelve `{ read, created, skipped, classified, failed, alreadyClassified, notSaved, notAttempted, stoppedBy, durationMs }`: correos leídos del fichero, tickets creados y omitidos por existir, los recuentos del servicio de clasificación (`ClassifyReport`) y la duración total en milisegundos (RF-37, DP-10). Un fichero no válido o un error de la base se devuelven sin informe (`invalid_input`, `database_error`). Las Server Actions de importar y reintentar (`src/server/actions/ingest.ts`) devuelven `{ ok: true, report }` o `{ ok: false, error }` con el mensaje genérico de C-04, y llaman a `requireAdmin()` antes de crear el cliente de sistema o el clasificador. La constante `INGEST_MAX_DURATION_SECONDS = 300` es la `maxDuration` de la ruta que las aloja (§9).

**Resultado de las acciones de ingesta.** `importEmails` y `retryClassification` (`src/server/actions/ingest.ts`) devuelven `{ ok: true, report }` o `{ ok: false, error, message }`. `error` es un código de C-04 (`forbidden`, `invalid_input`, `ticket_not_found`, `ticket_already_classified`) o `internal_error`, un código interno que cubre los errores de la base y las excepciones; `message` es el texto de `domainErrorMessage` o el genérico (`GENERIC_ERROR_MESSAGE`), nunca el detalle del error. La guarda `requireAdmin` va antes de crear el cliente de sistema y el clasificador.

El script `npm run import:emails` ejecuta exactamente el mismo servicio. Los tickets que hayan quedado pendientes por un corte anterior se clasifican en la siguiente importación; los fallidos se recuperan con «Reintentar» (RF-25). El script no admite `CLASSIFIER_MODE=fake` si la base no es local (T5-06, DM-11).

### 5.2 Clasificación de un ticket

1. Se construye la petición solo con asunto y cuerpo, delimitados (ver [AI_SPECIFICATION](AI_SPECIFICATION.md)).
2. Se llama al modelo con salida estructurada y un tiempo máximo de 30 s.
3. Si la salida no valida o hay un error transitorio (429, 5xx, red, tiempo agotado), se reintenta con espera creciente (1 s y 3 s, con variación aleatoria) hasta 3 intentos en total. Un rechazo del modelo (`refused`) o un error de configuración (`config_error`) no se reintentan; el segundo detiene el lote (ver [AI_SPECIFICATION](AI_SPECIFICATION.md)).
4. Éxito: `apply_ticket_classification` guarda el resultado, asigna al responsable vigente de la categoría y pone el estado Nuevo, todo en una transacción.
5. Fallo definitivo: `record_classification_failure` guarda el tipo de error y el número de intentos. Nunca la respuesta inválida.

### 5.3 Mover un ticket en el kanban

```mermaid
sequenceDiagram
    actor R as Responsable
    participant UI as Kanban
    participant SA as Server Action
    participant DB as Postgres

    R->>UI: Elige «Mover a… En curso»
    UI->>UI: Cambio optimista
    UI->>SA: moveTicket({ ticketId, status: in_progress })
    SA->>DB: move_ticket(id, in_progress) [cliente de usuario]
    DB->>DB: Comprobar rol, propiedad y estado
    DB->>DB: Actualizar estado e insertar evento
    alt aceptado
        DB-->>SA: ok
        SA-->>UI: Revalidar
    else rechazado
        DB-->>SA: error
        SA-->>UI: Revertir y avisar
    end
```

### 5.4 Corregir la categoría

El administrador elige la nueva categoría en el detalle. Si el ticket está Resuelto, la interfaz abre el modal de RF-34 antes de enviar. La acción llama a `correct_ticket_category` con el cliente de usuario, que en una transacción cambia la categoría vigente, reasigna, aplica la opción del modal, marca la revisión y la marca Reasignado, e inserta el evento.

### 5.5 Contrato de las Server Actions de usuario (C-09)

Las acciones de comando de usuario (`moveTicket`, `markTicketSeen`, `correctTicketCategory` y `createManualTicket`, una por fichero de `src/server/actions/`) siguen el mismo orden: guarda de sesión (`requireUser`, o `requireAdmin` en las de administrador) → Zod con `safeParse` → cliente de usuario → llamada a la función de Postgres (DATA_MODEL §5.1) → traducción del error → `revalidatePath("/", "layout")` solo si hay éxito. Sin sesión o sin rol devuelven `forbidden` antes de validar y sin tocar la base de datos ni el modelo.

| Acción | Entrada | Función | Rol | Devuelve |
| --- | --- | --- | --- | --- |
| `moveTicket` | `{ ticketId, status }` | `move_ticket` | Usuario | `ActionResult<boolean>` |
| `markTicketSeen` | `{ ticketId }` | `mark_ticket_seen` | Usuario | `ActionResult<boolean>` |
| `correctTicketCategory` | `{ ticketId, category, resolvedAction? }` | `correct_ticket_category` | Administrador | `ActionResult<boolean>` |
| `createManualTicket` | `(previous, formData)` con nombre, email, asunto y cuerpo, sin categoría | `create_manual_ticket` y después el servicio de clasificación | Administrador | `ActionResult<{ ticketId, classification }>` con `classification` `classified` o `unclassified` |

`ActionResult<T>` (`src/domain/action-result.ts`) es `{ ok: true, data: T }` o `{ ok: false, error, message, fieldErrors? }`, con la misma forma de fallo que las acciones de ingesta de §5.1: `error` es un código del catálogo de errores de dominio o `internal_error`, y `message` es genérico (SEC-14); `fieldErrors` solo lo rellena el alta. En el alta, el cliente de sistema se crea después de que la función devuelva el id y solo clasifica ese ticket; si la clasificación falla, el ticket se conserva «Sin clasificar» y la acción lo informa como éxito parcial (`unclassified`).

## 6. Autenticación y sesión

- `proxy.ts` usa `@supabase/ssr` para refrescar la sesión en cada petición y redirige a `/login` las rutas protegidas sin sesión. En Next.js 16 `middleware.ts` pasó a llamarse `proxy.ts`.
- El proxy no consulta la base de datos. Llevar a cada usuario a la pantalla de su rol lo hacen la acción de inicio de sesión y la página `/`, que ya tienen que leer `profiles` (DP-05).
- Todo código de servidor que decide permisos usa `supabase.auth.getClaims()`, que verifica la firma del token. Nunca `getSession()`, que lee la cookie sin validarla.
- El rol se lee de la tabla `profiles`, no de los metadatos del usuario.
- Pantallas autenticadas (T6-01, T6-02): `/` lee el rol con `getCurrentUser()` y lleva al administrador a `/admin` y al responsable a `/board`; `/login` hace lo mismo si ya hay sesión válida. Una sesión sin perfil válido va a `/login`, que muestra el formulario sin redirigir (en un render no se escriben cookies, así que no se cierra ahí). `board/`, `admin/` y `tickets/` tienen un `layout.tsx` fino que exige sesión y envuelve la página en `AuthenticatedShell` (cabecera con nombre, rol y «Cerrar sesión», enlace «Saltar al contenido»). La comprobación de rol de cada pantalla sigue siendo de la propia página, no del layout.
- Cada Server Action vuelve a comprobar sesión y rol aunque la ruta ya esté protegida, porque las Server Actions se invocan como POST y el proxy no es una barrera fiable para ellas. La base de datos vuelve a comprobarlo (RLS y funciones).

Detalle en [SECURITY_SPEC](SECURITY_SPEC.md).

## 7. Configuración

| Variable | Expuesta al navegador | Uso | Valor por defecto |
| --- | --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Sí | URL del proyecto Supabase | |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Sí | Clave publicable (`sb_publishable_…`) | |
| `SUPABASE_SECRET_KEY` | **No** | Clave secreta (`sb_secret_…`) para el cliente de sistema y los scripts | |
| `AI_GATEWAY_API_KEY` | **No** | Acceso a Vercel AI Gateway en local y en los scripts. En Vercel no hace falta: se usa OIDC | |
| `CLASSIFIER_MODE` | No | `live` (AI SDK) o `fake` (solo pruebas). La aplicación no arranca con `fake` cuando `VERCEL_ENV` es `production`. Se usa `VERCEL_ENV` y no `NODE_ENV` porque las pruebas E2E corren sobre `next start`, que fija `NODE_ENV=production` (DP-04) | `live` |
| `CLASSIFIER_MODEL` | No | Id del modelo en Vercel AI Gateway, con la forma `creador/modelo` ([AI_SPECIFICATION](AI_SPECIFICATION.md) §2.1). Obligatoria en modo `live` | Ninguno; en despliegue, `openai/gpt-5.4-nano` (D-07) |
| `CLASSIFIER_REASONING` | No | Nivel de razonamiento portable de AI SDK: `provider-default`, `none`, `minimal`, `low`, `medium`, `high`, `xhigh` o `max` | `low` |
| `CLASSIFIER_CONCURRENCY` | No | Clasificaciones en paralelo; entero de 1 a 20 | `5` |
| `LOW_CONFIDENCE_THRESHOLD` | No | Umbral de baja confianza; número mayor que 0 y menor que 1 | `0.70` |
| `DEMO_PASSWORD` | No, solo seed local | Contraseña de los usuarios demo | |

Las variables se validan al arrancar con un esquema Zod; si falta una obligatoria, la aplicación falla con un mensaje claro en lugar de fallar en la primera petición.

### 7.1 Contrato de configuración (C-03)

**Módulos.**

| Módulo | `server-only` | Lo usan |
| --- | --- | --- |
| `src/server/config/schema.ts` | No: puro, solo Zod, sin `next/*` | `scripts/` y el resto de los módulos de esta tabla |
| `src/server/config/index.ts` | Sí | Código de servidor de la aplicación |
| `src/instrumentation.ts` | — | Next, al arrancar el servidor |
| `src/proxy.ts` | — (regla 9) | Next, en cada petición no estática |

**Exportaciones de `schema.ts`.** Cada función recibe un objeto de entorno (`process.env` u otro, en las pruebas), devuelve la configuración tipada y lanza `ConfigError` si algo no es válido:

- `parseAppConfig(env)` → `AppConfig`, con `supabase: SupabaseConfig` y `classifier: ClassifierConfig`. Es la configuración de la aplicación.
- `parseSupabaseConfig(env)` → `SupabaseConfig`, con `url`, `publishableKey` y `secretKey`.
- `parseClassifierConfig(env)` → `ClassifierConfig`. Es una unión discriminada por `mode`:
  - `{ mode: "live", model }`, con `model` obligatorio;
  - `{ mode: "fake", model: string | null }`.
  
  Las dos variantes llevan además `reasoning`, `concurrency` y `lowConfidenceThreshold`.
- `parseSeedConfig(env)` → `SeedConfig`, con `demoPassword`.
- `ConfigError extends Error`, con `variables: readonly string[]`: los nombres de todas las variables que fallan, no solo de la primera.

**Exportaciones de `index.ts`.** `getConfig(): AppConfig` valida `process.env` la primera vez que se llama y reutiliza el resultado. Importar el módulo no valida nada. Así el build no necesita variables (TP-15).

**Reglas.**

1. Una variable vacía cuenta como ausente.
2. Validan forma: `NEXT_PUBLIC_SUPABASE_URL` es una URL `http` o `https`. `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` empieza por `sb_publishable_` y `SUPABASE_SECRET_KEY` por `sb_secret_`.
3. Los valores por defecto son los de la tabla.
4. `CLASSIFIER_MODEL` tiene la forma `creador/modelo`: el creador en minúsculas, con dígitos y guiones; el modelo, con letras, dígitos, `.`, `_`, `:` y `-`. Es obligatorio en `live`. En `fake` es opcional, pero si se da, se valida igual.
5. `CLASSIFIER_MODE=fake` con `VERCEL_ENV=production` es un error (DP-04, SEC-18). `NODE_ENV` no interviene.
6. En `live`, `AI_GATEWAY_API_KEY` es obligatoria salvo en un despliegue de Vercel (`VERCEL_ENV` igual a `production` o `preview`, que usa OIDC) o con el token de `vercel env pull` (`VERCEL_OIDC_TOKEN`) (AI_SPECIFICATION §2.1). La clave no forma parte de `AppConfig`: AI SDK la lee del entorno.
7. El mensaje de `ConfigError` nombra cada variable y su motivo, y nunca incluye un valor.
8. `register()` de `instrumentation.ts` llama a `parseAppConfig(process.env)` en el runtime `nodejs`, salvo durante `next build` (`NEXT_PHASE=phase-production-build`). Si falla en un despliegue de Vercel (`VERCEL_ENV` igual a `production` o `preview`), lanza el error: la función no se inicializa y cada petición responde 500. En cualquier otro caso (`next start`, `next dev`, CI) escribe el mensaje en stderr y termina el proceso con código 1, porque Next 16 sigue escuchando aunque `register` lance.
9. Solo `index.ts`, `instrumentation.ts` y `proxy.ts` leen `process.env`. `proxy.ts` se lo pasa a `parseSupabaseConfig` en cada petición, porque el proxy no importa `index.ts` (`server-only`) y solo usa la URL y la clave publicable. `schema.ts` recibe el entorno por parámetro y nunca lo lee. Excepción a SECURITY_SPEC §4, regla 2: `instrumentation.ts` no importa `server-only` porque Next no lo compila con la condición `react-server`, en la que `server-only` está vacío, y no se puede importar desde el cliente. Solo valida y no devuelve ni guarda nada.

## 8. Entornos y despliegue

| Entorno | Base de datos | Uso |
| --- | --- | --- |
| Local | Supabase local (`supabase start`) | Desarrollo y pruebas de base de datos |
| CI | Supabase local en el runner | Pruebas automáticas en cada push |
| Producción | Proyecto Supabase Free | URL de evaluación en Vercel Hobby |

Puesta en producción:

1. Crear el proyecto en Supabase y desactivar el registro público en Auth.
2. Aplicar las migraciones con `supabase db push`.
3. Ejecutar `npm run seed` contra producción para crear los cinco usuarios y las categorías.
4. Configurar en Vercel las variables de la sección 7 (las secretas solo en el entorno de servidor) y desplegar desde GitHub.
5. Importar el pool con `npm run import:emails` contra producción en `live` (DM-11; la guarda contra `fake` es T5-06).
6. Comprobar que no queda ningún ticket sin clasificar y ejecutar las pruebas de humo de AT-40.

**CI (recomendado):** GitHub Actions con comprobación de tipos, lint, pruebas unitarias y pruebas de base de datos en cada push. Las pruebas que llaman al modelo real no se ejecutan en CI.

## 9. Rendimiento y límites

| Aspecto | Valor | Margen |
| --- | --- | --- |
| Duración máxima de una función en Vercel Hobby | 300 s por defecto y máximo | Importar 50 correos con 5 en paralelo: unas 10 tandas; objetivo < 2 min |
| Tiempo máximo por llamada al modelo | 30 s, hasta 3 intentos | El peor caso de un ticket (≈ 94 s) cabe en el límite |
| Volumen de datos | 50 tickets y unos cientos de eventos | Índices mínimos; sin paginación obligatoria, aunque la lista la admite |

Si el límite de 300 s se quedara corto, el servicio ya es reanudable: los pendientes se completan en la siguiente ejecución.

## 10. Observabilidad

- Log estructurado por clasificación: id del ticket, modelo, versión del prompt, intentos, latencia, resultado y tipo de error. Nunca el cuerpo del correo ni la respuesta del modelo.
- Errores de Server Actions registrados en servidor; al usuario se le muestra un mensaje genérico.
- Los logs de Vercel bastan para la prueba.

## Fuentes

Consultadas el 19/12/2026.

- [Next.js: proxy.js](https://nextjs.org/docs/app/api-reference/file-conventions/proxy)
- [Supabase: Server-Side Auth para Next.js](https://supabase.com/docs/guides/auth/server-side/nextjs?router=app)
- [Supabase: API keys](https://supabase.com/docs/guides/api/api-keys)
- [Vercel: duración máxima de funciones](https://vercel.com/docs/functions/configuring-functions/duration)
- [AI SDK: Vercel AI Gateway](https://ai-sdk.dev/providers/ai-sdk-providers/ai-gateway)
