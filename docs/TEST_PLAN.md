# TEST_PLAN: pruebas por funcionalidad y niveles de validación

| | |
| --- | --- |
| Estado | Borrador v1.12, 22/12/2026 (CHG-013: DM-11: TP-24 y REV-10; AT-01, AT-04 y AT-39 reasignadas; puerta de despliegue sin T7-01). v1.11, 22/12/2026 (CHG-010: REV-03 cita también HV-10). v1.10, 22/12/2026 (T6-03: arnés de E2E en §2.1). v1.9, 21/12/2026 (CHG-009: TP-19, la suite entera es de la CI y en local se ejecuta lo afectado). v1.8, 20/12/2026 (T1-05: TP-21 para la validación de la configuración y `.env.example`). v1.7, 20/12/2026 (T1-04: §2.1 convenciones de los runners y de los títulos; TP-20 para la infraestructura de pruebas y REV-08 para la convención documentada). v1.6, 20/12/2026 (CHG-002: REV-07, instrucciones de las sesiones alineadas con DM-08 y ruta única de worktrees). v1.5, 19/12/2026 (CHG-001, alcance del MVP: AT-27 y la parte de confirmar de AT-28 pasan a T3-04 y T6-13, fuera del MVP; la parte de umbral de AT-28 en E2E pasa a T6-09; TP-08 y TP-09 fuera del MVP; T3-12 en TP-10, SEC-06 y SEC-15; excepción de DM-10 en REV-01; REV-05 y REV-06; §6 y §10 del MVP). v1.4, T1-01: VER-09 para la protección de `main` y REV-04 para la plantilla de PR, `docs/` y el README. v1.3, T1-09: TP-19 para la suite del harness y REV-03 para su validación manual. v1.2: §4 cita el índice de SECURITY_SPEC §10, DP-09) |
| Fuentes | [ACCEPTANCE_TESTS](ACCEPTANCE_TESTS.md) · [FUNCTIONAL_REQUIREMENTS](FUNCTIONAL_REQUIREMENTS.md) · [SECURITY_SPEC](SECURITY_SPEC.md) · [AI_SPECIFICATION](AI_SPECIFICATION.md) §9 |
| Documentos relacionados | [MVP_SCOPE](MVP_SCOPE.md) · [TASK_BREAKDOWN](TASK_BREAKDOWN.md) · [DEFINITION_OF_DONE](DEFINITION_OF_DONE.md) · [DEPLOYMENT_PLAN](DEPLOYMENT_PLAN.md) · [TRACEABILITY_MATRIX](TRACEABILITY_MATRIX.md) |

[ACCEPTANCE_TESTS](ACCEPTANCE_TESTS.md) define **qué** se prueba: 43 escenarios AT-01 a AT-43. Este plan define **dónde, cuándo y quién**: en qué tarea se escribe cada prueba, en qué nivel corre, qué la bloquea y qué pruebas complementarias hacen falta para lo que las AT no cubren (reglas de arquitectura, auditoría de catálogo, accesibilidad, navegadores, verificaciones de despliegue). Los escenarios no se repiten aquí.

## 1. Estrategia

1. **La base de datos es la barrera de seguridad, así que es lo más probado.** RLS, funciones y restricciones se prueban contra Supabase local con un cliente por usuario demo (nivel DB), no con dobles.
2. **El modelo real nunca entra en CI.** Todo lo automático usa el clasificador falso (T4-04) o el modelo simulado de AI SDK. El modelo real solo corre en la evaluación (EVAL), en el ensayo general y en producción.
3. **Cada tarea entrega sus pruebas** ([DEFINITION_OF_DONE](DEFINITION_OF_DONE.md) §2.3). F7 solo comprueba que no falta ninguna y que son estables.
4. **Una prueba por escenario, con su id en el título**, para que T7-01 pueda comprobar automáticamente que existen todas.
5. **La pirámide se respeta:** las reglas se prueban en U y DB; E2E solo comprueba que la pantalla usa bien esas reglas, no vuelve a probar cada combinación.
6. **Sin objetivo de cobertura de líneas.** El criterio es que cada requisito y cada control de seguridad tenga su prueba ([TRACEABILITY_MATRIX](TRACEABILITY_MATRIX.md)). La cobertura de líneas se publica en CI como información, no como puerta.

## 2. Niveles y entornos

Los niveles U, DB, E2E, EVAL y SMOKE son los de [ACCEPTANCE_TESTS](ACCEPTANCE_TESTS.md) §1. Este plan añade dónde corre cada uno y con qué datos.

| Nivel | Herramienta | Entorno | Datos | Clasificador | Corre en |
| --- | --- | --- | --- | --- | --- |
| **U** | Vitest (`test:unit`) | Proceso Node | Dobles y fixtures | Falso o modelo simulado de AI SDK | Cada push (CI) |
| **DB** | Vitest (`test:db`) | Supabase local | `db reset` + seed + factoría de T2-08 | Falso | Cada push (CI) |
| **E2E** | Playwright (`test:e2e`) | `next build && next start` + Supabase local | Seed + factoría por suite | Falso (DP-04) | Cada push (CI) |
| **EVAL** | `npm run eval:classifier` | Local | `classifier-cases.json` y pool | Real (`CLASSIFIER_MODEL`) | Al cambiar prompt, esquema, modelo u opciones; antes de entregar |
| **SMOKE** | Playwright (`test:smoke`) y verificaciones manuales | URL pública | Producción | Real | Tras desplegar y antes de entregar |
| **REV** | Revisión humana | Repositorio y logs | | | Antes de entregar |

### 2.1 Convenciones de los runners

| Nivel | Comando | Configuración | Carpeta y ficheros | Ejecutar una sola prueba |
| --- | --- | --- | --- | --- |
| **U** | `npm run test:unit` | `vitest.config.ts`, proyecto `unit` | `tests/unit/**/*.test.ts` | `npm run test:unit -- tests/unit/<fichero>.test.ts -t "TP-11"` |
| **DB** | `npm run test:db` | `vitest.config.ts`, proyecto `db`, ficheros en serie | `tests/db/**/*.test.ts` | `npm run test:db -- tests/db/<fichero>.test.ts -t "AT-15"` |
| **E2E** | `npm run test:e2e` | `playwright.config.ts`, proyecto `e2e`, solo Chromium | `tests/e2e/**/*.spec.ts` | `npm run test:e2e -- tests/e2e/<fichero>.spec.ts -g "AT-21"` |
| **SMOKE** | `npm run test:smoke` | `playwright.smoke.config.ts`, proyecto `smoke` | `tests/smoke/**/*.spec.ts` | `npm run test:smoke -- -g "AT-40"` |

- **Título.** Toda prueba (`test`, `it`) empieza por el id que verifica, un espacio y la descripción: `AT-15 un responsable no mueve un ticket ajeno`, `TP-04 toda tabla de public tiene RLS`. Varias pruebas pueden compartir id cuando verifican partes del mismo escenario. Un `describe` puede agrupar, pero no sustituye al id en cada prueba. Los ids son los de este plan y de [ACCEPTANCE_TESTS](ACCEPTANCE_TESTS.md); el harness usa los suyos (HT-xx, [HARNESS_SPEC](HARNESS_SPEC.md) §12).
- **Extensión.** `*.test.ts` es de Vitest y `*.spec.ts` de Playwright (`testMatch` en las dos configuraciones de Playwright); así ningún runner recoge las pruebas del otro.
- **URL base.** E2E usa `E2E_BASE_URL` si está definida (la app ya está arrancada) y, si no, compila y arranca la app local en `http://localhost:3000` con `next build && next start`. SMOKE exige `SMOKE_BASE_URL` y falla con un mensaje claro si no está; nunca arranca la app.
- **Arnés de E2E (T6-03).** `tests/e2e-db/` y `playwright.db.config.ts` (`npm run test:e2e:db`, proyecto `e2e-db`, aparte de `test:e2e` como SMOKE): al cargarse la configuración (el `webServer` arranca antes que el `globalSetup`), si `NEXT_PUBLIC_SUPABASE_URL` no está definida, leen `API_URL`, `PUBLISHABLE_KEY` y `SECRET_KEY` de `supabase status -o env` (con respaldo a `ANON_KEY` y `SERVICE_ROLE_KEY`), definen `DEMO_PASSWORD` con el valor local de las pruebas DB y los pasan al servidor de la app, y el `globalSetup` solo siembra los usuarios demo con el mismo código que `npm run seed`; `playwright.config.ts` solo pone valores de relleno de Supabase si faltan, así `test:e2e` y el gate `e2e` de `verify` no necesitan pila; nunca escriben ni imprimen una clave. Las sesiones de los usuarios demo se crean por API (`signInWithPassword` con el cliente de `@supabase/ssr` y sus cookies, sin pasar por la pantalla de login) y los datos se reinician por suite con `TRUNCATE` de tickets y eventos y la factoría de T2-08. Necesita la pila local arrancada y, entre carriles, el candado `.worktrees/.db-lock`. En CI lo ejecuta el job `e2e` y, con un fallo, sube `test-results/` (trazas y vídeo solo en fallo). AT-36 (U, CI) lo ejecuta el job `bundle` con `scripts/check-bundle-secrets.ts`, y su lógica pura se prueba en `quality`.
- **SMOKE fuera de la ejecución por defecto.** Tiene su propio fichero de configuración, así que `npx playwright test` y `npm run test:e2e` nunca la ejecutan, tampoco en CI.
- **Worktrees.** Vitest solo recoge `tests/unit/` y `tests/db/` y excluye `**/.worktrees/**` ([MVP_SCOPE](MVP_SCOPE.md) §6.1).
- **Pruebas `node --test` de T2-01.** `tests/db/schema/` queda fuera del proyecto `db` hasta que T2-08 o T2-10 migren esas pruebas a Vitest y quiten la exclusión.
- **Imports.** Las pruebas importan el código de `src/` con el alias `@/` del `tsconfig.json`; Vitest lo resuelve con `resolve.tsconfigPaths`.
- **Sin `.only` ni reintentos ocultos.** Vitest se configura con `allowOnly: false` y Playwright con `forbidOnly: true`. Reintentos según §9: ninguno en U y DB; en E2E, uno solo en CI.

## 3. Catálogo de pruebas

### 3.1 Pruebas de aceptación: dónde se escribe cada una

Cuando una AT tiene varios niveles, cada tarea escribe la parte de su nivel. Entre paréntesis, el nivel o la parte.

| Prueba | Tareas que la escriben o ejecutan |
| --- | --- |
| AT-01 | T5-02 (DB) |
| AT-02 | T3-06 (DB), T5-02 |
| AT-03 | T3-06, T5-02 (servicio) |
| AT-04 | T5-03 (CLI), T5-04 (U), CHG-014 (ritmo del CLI) |
| AT-05 | T5-01 (servicio), T5-02 |
| AT-06 | T4-03 (construcción), T4-05, T4-12 y CHG-014 (`providerOptions`, ritmo) |
| AT-07 | T3-07 (DB), T4-02 (U) |
| AT-08 | T4-02 (esquema), T4-06, T4-07 (logs) |
| AT-09 | T4-05 (traducción), T4-06, CHG-014 (filtro de contenido) |
| AT-10 | T3-07 (DB), T5-01 (servicio), T5-04 (acción), T6-07 (E2E) |
| AT-11 | T4-03 (U), T4-13 (EVAL), T7-04 (EVAL) |
| AT-12 | T3-05 (DB), T5-05 (acción), T6-12 (E2E) |
| AT-13 | T2-04, T2-10 (trigger), T3-07 |
| AT-14 | T3-07 |
| AT-15 | T3-03 (DB), T6-08 (E2E) |
| AT-16 | T3-03 (DB), T6-08 (E2E) |
| AT-17 | T3-03 |
| AT-18 | T3-02 (DB), T3-03 (DB), T6-04 (U: marca de la tarjeta; E2E: marca), T6-06 (E2E) |
| AT-19 | T3-09 (DB; U: forma de la tarjeta), T6-04 (U: guarda de rol y vista; E2E) |
| AT-20 | T3-02 (DB), T6-05 (E2E) |
| AT-21 | T6-05 |
| AT-22 | T3-09 (DB: detalle e historial), T6-04 (tarjeta: U y E2E), T6-06 |
| AT-23 | T6-09 (U: guarda de rol, tabla y huecos; E2E) |
| AT-24 | T3-09 (DB; U: validación de filtros y errores de lectura), T6-09 (U: formulario, `parseAdminFilters` y aviso de la combinación vacía; E2E) |
| AT-25 | T3-08 (DB), T3-09 (DB: lectura del resumen), T6-10 (U: tabla; E2E) |
| AT-26 | T5-05 (U), T6-12 (E2E) |
| AT-27 | T3-04 (DB), T6-13 (E2E); fuera del MVP (DM-02) |
| AT-28 | T3-09 (DB: umbral, umbral configurable y corregir), T6-09 (E2E: umbral), T3-04 (DB: confirmar), T6-13 (E2E: confirmar). El umbral configurable y corregir solo se prueban en DB (§1, regla 5). La parte de confirmar, fuera del MVP (DM-02) |
| AT-29 | T3-02 |
| AT-30 | T2-07 (datos), T6-02 |
| AT-31 | T2-04, T2-10, T3-08 (resumen), T3-09 (DB: lecturas y cliente `anon`; U: pureza del módulo) |
| AT-32 | T2-04, T2-10 (DML), T3-02 (funciones), T3-05 (funciones), T3-06 (sistema), T3-07 (sistema) |
| AT-33 | T3-10 (acción), T6-03 (E2E) |
| AT-34 | T2-01, T2-10 |
| AT-35 | T2-04, T2-10 |
| AT-36 | T1-01 (gitignore), T2-14 |
| AT-37 | T6-06 |
| AT-38 | T4-10 (script), T4-13, CHG-014 (ritmo del CLI) |
| AT-39 | T4-10 (script), T7-04 con T7-05 (una ejecución, DM-11) |
| AT-40 | T8-07 |
| AT-41 | T2-01, T2-02, T2-03, T2-04, T2-07, T2-09 |
| AT-42 | T4-11 |
| AT-43 | T1-05 (config), T4-05 (modelo), T4-08 (modo) |

40 de las 43 AT son automáticas y corren en CI. AT-38 y AT-39 son EVAL y AT-40 es SMOKE. En el MVP corren todas las automáticas salvo AT-27 y la parte de confirmar de AT-28, que llegan con T3-04 y T6-13 ([MVP_SCOPE](MVP_SCOPE.md) §3).

### 3.2 Pruebas complementarias

Cubren lo que las AT no cubren o lo cubren solo de forma indirecta. Los ids `TP` son automáticos; `VER` son verificaciones de despliegue con evidencia; `REV` son revisiones humanas.

| Id | Nivel | Qué comprueba | Fuente | Tareas |
| --- | --- | --- | --- | --- |
| TP-01 | U (lint) | Fallan el lint: `dangerouslySetInnerHTML`, `auth.getSession` en `src/`, imports de AI SDK fuera del clasificador y de Next en dominio y servicios. | ARCHITECTURE §4, §6 · SECURITY_SPEC §6 | T1-03 |
| TP-02 | CI | `tsc --noEmit` con `strict: true`. | RNF-01 | T1-02, T1-06 |
| TP-03 | E2E | Las cuatro cabeceras de seguridad en todas las rutas. | SECURITY_SPEC §7 | T1-07, T8-05 |
| TP-04 | DB | Auditoría de catálogo: RLS activado en toda tabla de `public`; sin políticas de escritura; toda función de `public` con `SECURITY DEFINER` y `search_path` vacío; `EXECUTE` solo para el rol previsto; esquema `private` no expuesto. | SECURITY_SPEC §3.4 · DATA_MODEL §5, §6 | T2-01, T2-04, T2-10, T7-02, T8-02 |
| TP-05 | U | Con asunto, cuerpo y respuesta inválida centinela, nada de eso aparece en los logs. | RNF-13 · SECURITY_SPEC §5 | T4-07 |
| TP-06 | U | El servicio nunca supera `CLASSIFIER_CONCURRENCY` llamadas simultáneas. | AD-07 | T5-01 |
| TP-07 | U | `data/emails.json` es idéntico al original y valida; un fichero malformado falla antes de tocar la base de datos. | RF-01 · RF-04 | T1-10 |
| TP-08 | E2E | axe sin infracciones serias ni críticas en login, tablero, detalle, administración y alta. | RNF-11 | T7-03 (fuera del MVP, DM-03) |
| TP-09 | E2E | Flujos de humo en Chromium, Firefox y WebKit. | RNF-14 | T7-03 (fuera del MVP, DM-03) |
| TP-10 | U | Toda Server Action rechaza sin sesión, y las de administrador rechazan a un responsable, antes de tocar la base de datos o el modelo. | SECURITY_SPEC §3.3 | T2-11, T3-10, T3-11, T3-12, T5-04, T5-05, T7-02 |
| TP-11 | U | Reglas puras: baja confianza en los límites, orden de columnas, etiquetas y fechas en Europe/Madrid con cambio de hora. | INV-10 · RF-17 · RNF-12 | T3-01, T6-01 |
| TP-12 | DB | Un usuario con `user_metadata.role = 'admin'` sigue sin permisos de administrador. | SECURITY_SPEC §3.1 | T2-11 |
| TP-13 | U | Ningún asunto ni fragmento de cuerpo del pool aparece en el prompt ni en los casos sintéticos. | AI_SPECIFICATION §5.3 · R-06 | T4-03, T4-09 |
| TP-14 | CI | `npm audit --audit-level=high` sin hallazgos; Dependabot activo. | SECURITY_SPEC §7 | T1-06, T7-02 |
| TP-15 | U | La configuración no exige `AI_GATEWAY_API_KEY` en Vercel y el build no necesita ninguna variable. | ARCHITECTURE §7 · AI_SPECIFICATION §2.1 | T1-05 |
| TP-16 | E2E | La precarga de un enlace al detalle no quita la marca «Reasignado». | RF-36 · IR-07 | T6-06 |
| TP-17 | U | El proxy envía a `/login` las rutas protegidas sin sesión y no intercepta los estáticos. | RF-39 · ARCHITECTURE §6 | T2-12 |
| TP-18 | U | El login responde igual ante usuario inexistente y contraseña incorrecta, y redirige por rol. | SECURITY_SPEC §2 · RF-39 | T2-13 |
| TP-19 | U | La suite del harness (`node --test "scripts/harness/test/*.test.ts"`, HT-01 a HT-35 de HARNESS_SPEC §12) pasa entera, sin pruebas omitidas, en la CI (Linux, `harness-consistency`); en local, `verify` ejecuta las afectadas (HARNESS_SPEC §6.3) y la suite entera es opcional (`npm run test:harness`); en Windows, HT-17 solo informa del tiempo. Una prueba «TP-19 …» en `scripts/harness/test/` comprueba que ninguna prueba del harness usa `.only`, `.skip` ni `.todo`. | HARNESS_SPEC §12 · RNF-07 | T1-09 y cada cambio de tipo `harness` |
| VER-01 | Despliegue | En Vercel, las variables secretas solo existen en Production; Preview no tiene secretos. | SECURITY_SPEC §4 (regla 4) | T8-04 |
| VER-02 | Despliegue | Secret scanning, push protection y Dependabot activos en GitHub. | SECURITY_SPEC §4 (regla 5), §7 | T1-01 |
| VER-03 | Despliegue | Límite de gasto o alerta en AI Gateway configurado, o anotado que la cuenta no lo permite. | SECURITY_SPEC §4 (regla 6) | T4-12, T8-04 |
| VER-04 | Despliegue | `supabase migration list` igual en local y en producción. | RNF-02 | T8-02 |
| VER-05 | Despliegue | Funciones de Vercel en la región disponible más cercana a la de Supabase; ambas regiones anotadas en el README. | DP-11 | T8-04 |
| VER-06 | Despliegue | Volcado de datos tras importar, guardado fuera del repositorio. | DP-12 | T8-06 |
| VER-07 | Despliegue | El proyecto Supabase está activo y la URL responde el día de la entrega. | D-06 · R-01 | T8-09 |
| VER-08 | Despliegue | `signUp` con la clave publicable se rechaza en producción. | SECURITY_SPEC §2 | T8-02 |
| VER-09 | Despliegue | La rama `main` de GitHub tiene un ruleset activo que exige PR para fusionar y prohíbe el borrado y el force-push. | RNF-07 | T1-01 |
| REV-01 | Revisión | El historial de commits es legible: un commit por tarea con su id, salvo los dos cambios agrupados de DM-10 (`T2-01` y `T2-04`), con un commit cada uno que cita sus tareas en el cuerpo. | RNF-07 | T8-08 |
| REV-02 | Revisión | Los logs del ensayo general y de producción no contienen asuntos, cuerpos ni respuestas. | RNF-13 | T7-05, T8-06 |
| REV-03 | Revisión | Validación manual del harness y de la guía para agentes (HV-01, HV-02, HV-03 y HV-10 de HARNESS_SPEC §12), con evidencia en el PR. | HARNESS_SPEC §12 · RNF-07 | T1-09 |
| REV-04 | Revisión | La plantilla de PR tiene «Tarea: T?-??» y una casilla por apartado de DEFINITION_OF_DONE §2; `docs/` contiene las 8 especificaciones y los 6 documentos de planificación, y el README una sección por cada punto del entregable 3 de PRODUCT_SPEC §10. | RNF-07 · PRODUCT_SPEC §10 | T1-01, T2-10 |
| REV-05 | Revisión | Los ajustes de [MVP_SCOPE](MVP_SCOPE.md) §4 están aplicados en TASK_BREAKDOWN, IMPLEMENTATION_PLAN, DEFINITION_OF_DONE, TEST_PLAN, DEPLOYMENT_PLAN y TRACEABILITY_MATRIX sin contradicciones entre ellos; DEV_FLOW §8, HARNESS_SPEC §3.5 y MVP_SCOPE §6.1 admiten los worktrees en `.worktrees/<id>`; MVP_SCOPE §6.2 y §9 exigen el cambio `harness` previo a los carriles; las cifras (tareas, dependencias, oleadas, ruta crítica y criterios) coinciden con las que un script calcula desde TASK_BREAKDOWN; y las huellas de los documentos que el hash de la aprobación no cubre coinciden con las del plan del cambio. | MVP_SCOPE §4, §5, §6 | CHG-001 |
| REV-06 | Revisión | Un worktree en `.worktrees/` no ensucia el repositorio principal: `git status` no lo lista, y `npm run typecheck` y `npm run lint` no recorren sus ficheros. | MVP_SCOPE §6.1 | CHG-001 |
| REV-07 | Revisión | Las instrucciones de las sesiones coinciden con la documentación: `CLAUDE.md` y las skills `dev-flow` y `sdd-workflow` exigen dependencias y contratos fusionados antes de implementar, no antes de preparar (DM-08); C-09 coincide con IMPLEMENTATION_PLAN §5; `next` solo propone tareas del MVP; y ningún fichero del repositorio, salvo el historial de `changes/`, propone otra ruta de worktree que `.worktrees/<id>`. | MVP_SCOPE DM-08 y §6.1 | CHG-002 |
| TP-20 | U, DB, E2E, SMOKE | Cada nivel tiene su comando y una prueba trivial en verde (`npm run test:unit`, `test:db`, `test:e2e` y `test:smoke` con `SMOKE_BASE_URL`), y la configuración cumple §2.1: Vitest no recoge `.worktrees/` ni pruebas de Playwright, rechaza `.only` y no reintenta; la configuración por defecto de Playwright solo tiene el proyecto `e2e`, lee `E2E_BASE_URL` y reintenta como máximo una vez en CI; la de humo falla sin `SMOKE_BASE_URL`. En el nivel DB, el arnés (C-02, T2-08) recrea la base, ejecuta el seed, ofrece un cliente por usuario demo, `anon` y clave secreta, y una factoría de tickets en cada estado. | §2.1 · ACCEPTANCE_TESTS §1 · MVP_SCOPE §6.1 | T1-04, T2-08 |
| TP-21 | U | La configuración valida todas las variables de ARCHITECTURE §7 según §7.1: obligatorias, forma, rangos y valores por defecto; un solo error nombra todas las variables que fallan y nunca incluye un valor; el esquema no importa `server-only` y el envoltorio sí; `register()` no arranca con configuración inválida y no valida durante el build; `.env.example` tiene todos los nombres de §7 y ningún valor. | ARCHITECTURE §7, §7.1 · SECURITY_SPEC §4 | T1-05 |
| TP-22 | U | Contrato del clasificador (C-06): la entrada copia solo asunto y cuerpo; los seis códigos de error de AI_SPECIFICATION §7 con su política de reintento, `config_error` como único que detiene el lote y su mensaje breve fijo; la forma de los resultados correcto y de error; el contrato no importa AI SDK, Next ni `server-only`. | AI_SPECIFICATION §1, §7 · RF-07 · RN-09 | T4-01 |
| TP-23 | U | Clasificador falso (C-07): programable por id de ticket, por asunto, por marcador del asunto y por escenario; con prioridad id de ticket, asunto, marcador, defecto; el defecto es una clasificación válida con confianza 0,95 y categoría determinista; un marcador o una regla inválidos dan `config_error`; cuenta las llamadas y guarda sus argumentos; simula latencia; el contrato no importa AI SDK, Next ni `server-only`. | ACCEPTANCE_TESTS §1 · AD-08 | T4-04 |
| TP-24 | U | El script de importación termina con código 2, sin leer el pool ni escribir, si `CLASSIFIER_MODE=fake` y la base no es local; con base local o en `live` no cambia. | DM-11 · RF-06 | T5-06 |
| TP-25 | U | Arrastre del tablero: soltar una tarjeta en otra columna pide el mismo movimiento que el menú «Mover a…» (`runMove`, con reversión y aviso si el servidor lo rechaza); soltarla en su columna, fuera de una columna o con un movimiento en curso no llama a la acción; la tarjeta sin estado no se arrastra; el asa de arrastre lleva nombre accesible y es la única parte con `touch-none`. | RF-18 · RNF-10 · RNF-11 | CHG-016 |
| TP-26 | U | Contratos de la interfaz rediseñada: las marcas «Reasignado», «Sin clasificar» y «Baja confianza» y el estado se leen como texto; el enlace «Saltar al contenido», los textos de navegación, `data-move-toggle`, `data-status`, `role="alert"`/`role="status"` con su prefijo y las tablas con `<caption>` y `scope` se conservan; ningún componente usa `dangerouslySetInnerHTML` y asuntos y cuerpos conservan `whitespace-pre-wrap` y `break-words`; `layout.tsx` no carga fuentes remotas. | RNF-11 · RNF-12 · SEC-11 · SEC-19 · TP-15 | CHG-016 |
| REV-08 | Revisión | La convención de §2.1 (id al principio del título, extensiones, URL base y cómo ejecutar una sola prueba) está documentada aquí y resumida en el README con los cuatro comandos. | §1 (punto 4) · §2.1 | T1-04 |
| REV-09 | Revisión | Dani ha revisado las etiquetas de los 32 casos sintéticos de `tests/fixtures/classifier-cases.json` (categoría, banda de confianza y regla de cada caso) y las da por buenas antes de T4-13; la evidencia es su confirmación copiada en `07-verification.md`. | AI_SPECIFICATION §9 · DP-14 · R-06 | T4-09 |
| REV-10 | Revisión | El reparto de DM-11 está aplicado en MVP_SCOPE, TASK_BREAKDOWN, FUNCTIONAL_REQUIREMENTS, ACCEPTANCE_TESTS, TEST_PLAN, TRACEABILITY_MATRIX, IMPLEMENTATION_PLAN, DEPLOYMENT_PLAN, ARCHITECTURE y PRODUCT_SPEC sin contradicciones entre ellos. | MVP_SCOPE DM-11 | CHG-013 |
| REV-11 | Revisión | Revisión manual del rediseño con datos del seed local, claro y oscuro: ninguna pantalla (login, tablero, detalle, administración, alta, error y 404) tiene desplazamiento horizontal fuera de los contenedores previstos (carril del tablero móvil y tablas) a 360, 390, 768, 1024, 1280 y 1440 px, y los controles miden al menos 40 px de alto en móvil. Evidencia: salida literal de la medición (`scrollWidth` frente a `clientWidth` por pantalla y ancho) en `07-verification.md`. Además, los gates de `verify` (tipos, lint, formato, unitarias y build) pasan sin dependencias nuevas ni cambios en `src/server/**`, `src/domain/**` ni `supabase/**`. | RNF-11 · DP-15 | CHG-016 |

### 3.3 Pruebas propuestas para los opcionales

Solo se escriben si se implementa el opcional. Propongo los ids para no reutilizar los existentes.

| Id | Nivel | Escenario | Requisito | Tarea |
| --- | --- | --- | --- | --- |
| AT-44 | DB, E2E | **Dado** tickets del LLM corregidos y sin corregir y uno con asignación manual, **entonces** la pantalla de aciertos muestra por categoría el número y porcentaje de corregidos, sin contar la asignación manual; un responsable no puede abrirla. | RF-41 | T9-01 |
| AT-45 | DB | **Cuando** el administrador cambia el responsable de una categoría, **entonces** los tickets nuevos van al nuevo responsable y los existentes no se mueven; un perfil `admin` no puede ser responsable; un responsable no puede ejecutar la función. | RF-42 | T9-02 |
| AT-46 | U, EVAL | **Dado** `clasificador-v2`, **entonces** la salida incluye un resumen válido y AT-38 y AT-39 no empeoran respecto a `clasificador-v1`. | RF-43 | T9-03 |

## 4. Controles de seguridad

El índice de controles, con su origen en la especificación y el criterio de criticidad, está en [SECURITY_SPEC](SECURITY_SPEC.md) §10 (DP-09). Aquí se añaden sus pruebas y las tareas que los implementan. Todo control crítico tiene al menos una tarea y una prueba automática o una verificación con evidencia.

| Id | Control | Criticidad | Pruebas | Tareas |
| --- | --- | --- | --- | --- |
| SEC-01 | Aislamiento de lectura entre responsables con RLS | **Crítico** | AT-31, TP-04 | T2-06, T2-10, T3-08, T7-02, T8-02, T8-07 |
| SEC-02 | Escritura solo mediante funciones con rol y precondiciones; sin escritura directa | **Crítico** | AT-32, TP-04 | T2-06, T2-10, T3-02, T3-03, T3-04, T3-05, T7-02, T8-02 |
| SEC-03 | Funciones endurecidas: `SECURITY DEFINER`, `search_path` vacío, actor `auth.uid()`, error uniforme, `EXECUTE` mínimo, esquema `private` | **Crítico** | TP-04, AT-32 | T2-06, T2-10, T3-02, T3-06, T3-07, T7-02, T8-02 |
| SEC-04 | Historial de auditoría inmutable | **Crítico** | AT-35 | T2-05, T2-10 |
| SEC-05 | Registro público desactivado | **Crítico** | AT-34, VER-08 | T2-01, T2-10, T8-01, T8-02 |
| SEC-06 | Identidad verificada en servidor con `getClaims` y rol leído de `profiles` | **Crítico** | AT-33, TP-01, TP-10, TP-12 | T1-03, T2-11, T2-12, T3-10, T3-11, T3-12, T7-02 |
| SEC-07 | Operaciones con la clave secreta o el modelo solo después de comprobar que es administrador | **Crítico** | AT-04, TP-10 | T2-11, T5-04, T5-05, T7-02 |
| SEC-08 | Secretos fuera del bundle del cliente y del repositorio | **Crítico** | AT-36, TP-15 | T1-01, T1-05, T2-14 |
| SEC-09 | Secretos solo en el entorno Production; escaneo de secretos y push protection | **Crítico** | VER-01, VER-02 | T1-01, T8-04 |
| SEC-10 | Defensa frente a inyección de prompt | **Crítico** | AT-06, AT-11, AT-38, AT-39, TP-13 | T4-03, T4-05, T4-09, T4-13, T7-04 |
| SEC-11 | Sin XSS: el cuerpo del correo se muestra como texto | **Crítico** | AT-37, TP-01 | T1-03, T6-06 |
| SEC-12 | Cabeceras de seguridad | Alto | TP-03, AT-40 | T1-07, T8-05, T8-07 |
| SEC-13 | Logs sin contenido de correos ni respuestas del modelo | Alto | AT-08, TP-05 | T4-07 |
| SEC-14 | Errores genéricos; el login no revela si el usuario existe | Alto | AT-30, TP-18 | T2-13, T3-10, T6-02 |
| SEC-15 | Validación de entrada en la acción y en la base de datos | Alto | AT-26, AT-13 | T3-05, T3-10, T3-11, T3-12, T5-05 |
| SEC-16 | Dependencias vigiladas: lockfile, `npm audit`, Dependabot | Medio | TP-14 | T1-01, T1-06, T7-02 |
| SEC-17 | Control del gasto en el modelo | Medio | AT-04, VER-03 | T4-12, T5-04, T8-04 |
| SEC-18 | El clasificador falso no puede arrancar en producción | Alto | AT-43 | T1-05 |
| SEC-19 | Cierre de sesión efectivo | Medio | AT-30 | T2-13, T6-01, T6-02 |

SEC-09 es el único control crítico que se comprueba solo de forma manual (VER-01, VER-02), porque vive en la configuración de Vercel y GitHub y no en el código. Se acepta porque se configura una vez; la evidencia queda en T1-01 y T8-04.

## 5. Pruebas por funcionalidad

| Funcionalidad | Requisitos | U | DB | E2E | EVAL y SMOKE | Complementarias |
| --- | --- | --- | --- | --- | --- | --- |
| Entrada de tickets | RF-01 a RF-06, RF-37 | AT-04, AT-05 | AT-01, AT-02, AT-03, AT-05 | AT-01, AT-04, AT-12 | AT-40 | TP-07, TP-06 |
| Clasificación | RF-07 a RF-12, RF-30, RF-38 | AT-06, AT-07, AT-08, AT-09, AT-11, AT-43 | AT-07, AT-10, AT-13, AT-42 | AT-10, AT-12 | AT-11, AT-38, AT-39 | TP-05, TP-13, TP-15 |
| Asignación y corrección | RF-13 a RF-15, RF-24, RF-32 a RF-34, RF-36 | | AT-14, AT-15, AT-16, AT-17, AT-18, AT-27 | AT-15, AT-16, AT-18, AT-27 | | TP-16 |
| Kanban | RF-16 a RF-19 | | AT-19 (consulta), AT-20 | AT-19, AT-20, AT-21, AT-22 | AT-40 | TP-11 |
| Administración | RF-20 a RF-25, RF-31, RF-35 | AT-26 | AT-24 (consulta), AT-25, AT-27, AT-28, AT-29 | AT-23 a AT-28 | | TP-11 |
| Acceso y sesión | RF-26 a RF-28, RF-39 | | AT-31, AT-32, AT-34 | AT-30, AT-33 | AT-40 | TP-10, TP-12, TP-17, TP-18, VER-08 |
| Auditoría | RF-29, RF-40 | | AT-20, AT-35 y los eventos de AT-01, AT-15, AT-27, AT-28 | AT-22 | | TP-04 |
| Plataforma y no funcionales | RNF-01 a RNF-14 | AT-36 | AT-41 | AT-21, AT-22 | AT-40 | TP-01, TP-02, TP-03, TP-08, TP-09, TP-14, VER-01 a VER-07, REV-01, REV-02 |

## 6. Cuándo se ejecuta cada prueba

| Momento | Qué se ejecuta | Qué bloquea |
| --- | --- | --- |
| Cada push | Typecheck, lint, U, build, audit, AT-36, DB y E2E | Nada; informa |
| PR hacia `main` | Lo mismo, como checks obligatorios | La fusión |
| PR que cambia prompt, esquema del LLM, modelo u opciones | AT-38 en local con el modelo real; desde T7-04, también AT-39 | La fusión de ese PR |
| Antes de desplegar (H7) | Una ejecución de CI en verde sobre `main` y el ensayo general T7-05. T7-01, TP-08, TP-09 y la auditoría T7-02 van después de la entrega (DM-03, DM-11) | El despliegue de producción, T8-05 |
| Tras cada despliegue a producción | TP-03 y TP-04 contra producción, VER-01 a VER-06 y VER-08, AT-40 | La entrega |
| Día de entrega | VER-07 | La entrega |

Presupuesto de tiempo: el pipeline completo de CI debe quedar por debajo de 10 minutos. Si lo supera, los jobs DB y E2E corren en paralelo con el rápido y se cachean las imágenes de Supabase.

## 7. Datos de prueba

| Dato | Origen | Uso |
| --- | --- | --- |
| Usuarios y categorías | Seed (DATA_MODEL §7) | DB, E2E y SMOKE |
| Tickets en cualquier estado | Factoría de T2-08 | DB y E2E |
| Pool de 50 correos | `data/emails.json` (T1-10) | AT-01 a AT-05, AT-39, ensayo general |
| Respuestas del modelo | Clasificador falso (T4-04) | U, DB y E2E |
| Casos sintéticos | `tests/fixtures/classifier-cases.json` (T4-09) | AT-38 |
| Referencia del pool | `tests/fixtures/pool-expected.json` (T4-10, DP-06), generado desde `analisis/06-revision-emails.md`; solo para la medición final | AT-39 |
| Contenido hostil | Fixtures con `</cuerpo>`, HTML, `<script>` e instrucciones incrustadas | AT-06, AT-11, AT-37 |

**Programación del clasificador falso (contrato C-07, T4-04).** Cuatro mecanismos, por orden de prioridad: un mapa por id de ticket (`byTicketId`) para las pruebas que conocen el uuid; un mapa por asunto exacto (`bySubject`), que sirve a las pruebas de importación (por ejemplo, el asunto de `MAIL-007` → `timeout`) porque el falso, como el modelo, no ve el id externo; un marcador en el asunto para las altas manuales en E2E (`[fake:category=acceso;confidence=0.62]` o `[fake:error=invalid_output]`); y, sin nada de lo anterior, clasificación válida con confianza 0,95 y categoría determinista según el asunto. Un fichero de escenario (`{ default, bySubject, byTicketId, latencyMs }`) lleva lo mismo a E2E: `parseFakeScenario` valida su texto y lo lee la tarea de E2E que lo necesite (T4-05 DA-4). Una regla o un marcador inválidos dan `config_error`, no se ignoran. Los marcadores solo se interpretan en modo `fake`. El falso cuenta las llamadas (`callCount`, `calls`, `reset()`) y puede simular latencia.

Las pruebas nunca usan datos de producción. La prueba de humo de producción deshace el movimiento que hace (AT-40).

## 8. Evaluación del clasificador

El método y los criterios están en [AI_SPECIFICATION](AI_SPECIFICATION.md) §9. Este plan fija cómo se ejecuta:

1. **Requisitos previos:** modelo elegido (T4-12), clave de AI Gateway en local, conjunto sintético revisado por Dani (DP-14).
2. **Orden:** primero el sintético (AT-38, en T4-13). Solo con el sintético en verde, el pool (AT-39, en T7-04).
3. **Una ejecución por medición.** No se repite una ejecución para quedarse con la mejor. Las salidas inválidas y los fallos cuentan como errores.
4. **Iteración:** solo se corrigen reglas generales, se añaden casos sintéticos del tipo de error y se sube la versión del prompt. Como máximo 3 iteraciones en T4-13 y 2 ciclos en T7-04; después se escala a Dani.
5. **Cuándo se repite:** cualquier cambio en el prompt, el esquema de salida, `CLASSIFIER_MODEL`, `CLASSIFIER_REASONING` o las opciones del modelo ([DEFINITION_OF_DONE](DEFINITION_OF_DONE.md) §3.6).
6. **Dónde queda:** el informe resumido (acierto, matriz de confusión, señalados, coste y versión) en el README; el informe completo, fuera del repositorio.

## 9. Fallos intermitentes y regresiones

- **Sin reintentos automáticos en CI** para U y DB; en E2E, como máximo uno, y toda prueba que pase al reintentar se trata como fallo pendiente.
- **Una prueba intermitente es un defecto.** Se arregla antes de seguir con tareas nuevas del mismo carril. No se desactiva ni se salta ([DEFINITION_OF_DONE](DEFINITION_OF_DONE.md) §2.3).
- **Cada defecto encontrado** se reproduce primero con una prueba que falla, y esa prueba se queda en la suite.
- **La suite de regresión es la suite completa** en cada push. Con 43 escenarios no compensa seleccionar.

## 10. Criterios de salida

La aplicación, es decir, el MVP de [MVP_SCOPE](MVP_SCOPE.md), está lista para entregar cuando:

- [ ] Las AT automáticas del MVP, las 40 salvo AT-27, la parte de confirmar de AT-28 y las partes E2E de AT-01 y AT-04 (T6-11), pasan en una ejecución de CI en verde sobre `main` (DM-11).
- [ ] TP-01 a TP-18 y TP-20 a TP-24 en verde, salvo TP-08 y TP-09 (T7-03, fuera del MVP); VER-01 a VER-09 con evidencia; REV-01 a REV-10 hechas.
- [ ] AT-38 ≥ 90 % con 3 de 3 inyecciones, y AT-39 ≥ 45 de 50 con `MAIL-017` en `acceso`.
- [ ] AT-40 en verde sobre la URL pública.
- [ ] Los controles críticos SEC-01 a SEC-11 tienen su prueba en verde o su verificación con evidencia.
