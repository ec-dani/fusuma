# TASK_BREAKDOWN: backlog de tareas técnicas

| | |
| --- | --- |
| Estado | Borrador v1.8, 22/12/2026 (CHG-013: DM-11: T5-06 nueva; T6-11 y T7-01 fuera del MVP; T6-05 y T6-07 recortadas; dependencias de T8-01, T8-05 y T8-06). v1.7, 20/12/2026 (T1-05: TP-21 en su ficha; T1-05 hecha). v1.6, 20/12/2026 (T1-04: TP-20 y REV-08 como pruebas propias; T1-04 hecha). v1.5, 19/12/2026 (CHG-001, alcance del MVP: ajustes de [MVP_SCOPE](MVP_SCOPE.md) §4 por DM-02 a DM-06, DM-08 y DM-10; T3-12 y T6-13 nuevas con lo recortado de T3-11 y T6-07; marca «Fuera del MVP»; oleadas recalculadas. v1.4: T1-01 hecha: casillas, VER-09 y REV-04. v1.3: T1-02 hecha en la base inicial; T1-09 valida el kit del harness. v1.2: decisiones de planificación cerradas; T1-11 hecha; nota de pausa de Supabase en T8-08) |
| Fuentes | Las 8 especificaciones de `docs/`; decisiones D-01 a D-07 y riesgos R-01 a R-16 de `analisis/` |
| Documentos relacionados | [IMPLEMENTATION_PLAN](IMPLEMENTATION_PLAN.md) · [DEFINITION_OF_DONE](DEFINITION_OF_DONE.md) · [TEST_PLAN](TEST_PLAN.md) · [DEPLOYMENT_PLAN](DEPLOYMENT_PLAN.md) · [TRACEABILITY_MATRIX](TRACEABILITY_MATRIX.md) |

86 tareas pequeñas: 83 del núcleo en ocho fases y 3 opcionales. El MVP son 76 de ellas ([MVP_SCOPE](MVP_SCOPE.md) §2); las 10 restantes llevan la marca **Fuera del MVP** en su ficha y en el índice, y se hacen después de la entrega en el orden de MVP_SCOPE §3.1. Cada tarea dice qué hacer, a qué especificación remite por identificador, de qué depende, cómo se acepta y qué pruebas deja escritas. No repite el contenido de las especificaciones: cuando una tarea dice «DATA_MODEL §3.3», el detalle está allí.

## 1. Cómo leer una tarea

| Campo | Significado |
| --- | --- |
| Id | `T<fase>-<nº>`. La fase coincide con el roadmap de [IMPLEMENTATION_PLAN](IMPLEMENTATION_PLAN.md) §3; F9 son los opcionales. |
| Tamaño | **S**: hasta media jornada. **M**: hasta una jornada. No hay tareas mayores: si una crece, se parte antes de empezarla. |
| Responsable | **Agente**: la puede hacer un agente de código. **Dani**: decisión o acción con cuentas y credenciales de Dani. **Dani + agente**: el agente prepara y Dani ejecuta lo que requiere sus cuentas. |
| Depende de | Tareas que deben estar fusionadas en `main` antes de empezar la implementación; las fases 1 a 4 del cambio se pueden preparar antes ([DEFINITION_OF_DONE](DEFINITION_OF_DONE.md) §1, DM-08). Solo se listan las directas; las transitivas se omiten. |
| Referencias | Identificadores y secciones de las especificaciones que la tarea debe leer antes de empezar. |
| Criterios de aceptación | Condiciones verificables propias de la tarea. Se suman a la [DEFINITION_OF_DONE](DEFINITION_OF_DONE.md), que aplica a todas. |
| Pruebas | Pruebas que la tarea deja escritas y en verde. `AT-xx` son de [ACCEPTANCE_TESTS](ACCEPTANCE_TESTS.md); `TP-xx`, `VER-xx` y `REV-xx` son las complementarias de [TEST_PLAN](TEST_PLAN.md) §3. Entre paréntesis, el nivel (U, DB, E2E) o la parte de la prueba que cubre cuando varias tareas comparten una. |
| Cubre | Requisitos (`RF`, `RNF`) y controles de seguridad (`SEC`, índice en [TEST_PLAN](TEST_PLAN.md) §4) a los que contribuye. La matriz completa está en [TRACEABILITY_MATRIX](TRACEABILITY_MATRIX.md). |
| Oleada | Primer momento en que la tarea puede empezar si todas sus dependencias se completan en cuanto pueden. Las tareas de una misma oleada se pueden ejecutar en paralelo ([IMPLEMENTATION_PLAN](IMPLEMENTATION_PLAN.md) §6). Las tareas fuera del MVP no tienen oleada (—). |

Las marcas `DP-xx` remiten a las decisiones de planificación de [IMPLEMENTATION_PLAN](IMPLEMENTATION_PLAN.md) §9, todas cerradas el 19/12/2026 salvo DP-11 (región), que se decide al desplegar. Las marcas `DM-xx` remiten a las decisiones del MVP de [MVP_SCOPE](MVP_SCOPE.md) §8, aceptadas el 19/12/2026.

Dos reglas de [MVP_SCOPE](MVP_SCOPE.md) cambian cómo se abren algunos cambios:

- **Cambios de tipo `harness` (DM-06).** T1-06, T2-09, T2-14 y T6-03 escriben en `.github/workflows/`, que es zona harness (HARNESS_SPEC §11), así que se crean con `--type harness`, con un fichero de workflow por job.
- **Cambios agrupados (DM-10).** T2-01, T2-02 y T2-03 se hacen en un solo cambio, `T2-01`; T2-04, T2-05 y T2-06, en otro, `T2-04`. El plan del cambio tiene una tarea P por cada tarea del backlog, con su TDD y su propia migración (DP-02). Los commits y el PR citan el id del cambio y nombran las demás en el cuerpo. Al cerrar, las fichas absorbidas quedan con «**Estado:** hecha en el cambio T2-01» (o T2-04).
- **Cambio agrupado del carril L2 (21/12/2026).** Por petición de Dani, T4-06, T4-04 y T4-03 se hacen en un solo cambio, `T4-06`, con las mismas reglas que DM-10: una tarea P por cada tarea del backlog, commits y PR que citan el id del cambio y nombran las demás, y fichas absorbidas con «**Estado:** hecha en el cambio T4-06».
- **Segundo cambio agrupado del carril L2 (21/12/2026).** T4-05, T4-07 y T4-08 se hacen en el cambio `T4-05`, con las mismas reglas y fichas absorbidas «hecha en el cambio T4-05».
- **Tercer cambio agrupado del carril L2 (21/12/2026).** T3-06, T3-08 y T4-11 se hacen en el cambio `T3-06`, con las mismas reglas y fichas absorbidas «hecha en el cambio T3-06».

## 2. Índice

| Tarea | Título | Fase | Tamaño | Responsable | Depende de | Oleada |
| --- | --- | --- | --- | --- | --- | --- |
| T1-01 | Repositorio, salvaguardas y documentación base | F1 | S | Dani + agente | — | 1 |
| T1-02 | Esqueleto Next.js 16 con TypeScript estricto y dependencias fijadas | F1 | S | Agente | T1-01 | 2 |
| T1-03 | Lint, formato y reglas de arquitectura | F1 | S | Agente | T1-02 | 3 |
| T1-04 | Infraestructura de pruebas | F1 | S | Agente | T1-02 | 3 |
| T1-05 | Configuración validada y `.env.example` | F1 | S | Agente | T1-04, T1-11 | 4 |
| T1-06 | Pipeline de CI | F1 | S | Agente | T1-03, T1-04 | 4 |
| T1-07 | Cabeceras de seguridad | F1 | S | Agente | T1-04 | 4 |
| T1-08 | Proyecto Vercel y despliegue del esqueleto | F1 | S | Dani + agente | T1-02 | 3 |
| T1-09 | Guía para agentes en el repositorio | F1 | S | Agente | T1-01 | 2 |
| T1-10 | Fichero del pool y su esquema | F1 | S | Agente | T1-04 | 4 |
| T1-11 | Especificaciones al día con las decisiones de planificación (hecha) | F1 | S | Agente | T1-01 | 2 |
| T2-01 | Supabase local | F2 | S | Agente | T1-01 | 2 |
| T2-02 | Migración: tipos enumerados | F2 | S | Agente | T2-01 | 3 |
| T2-03 | Migración: `profiles` y `categories` | F2 | S | Agente | T2-02 | 4 |
| T2-04 | Migración: `tickets` | F2 | M | Agente | T2-03 | 5 |
| T2-05 | Migración: `ticket_events` | F2 | S | Agente | T2-04 | 6 |
| T2-06 | Migración: esquema `private`, RLS y privilegios | F2 | M | Agente | T1-11, T2-05 | 7 |
| T2-07 | Script de seed | F2 | S | Agente | T1-05, T2-03 | 5 |
| T2-08 | Arnés de pruebas de base de datos | F2 | M | Agente | T2-06, T2-07 | 8 |
| T2-09 | Job de CI con base de datos | F2 | S | Agente | T1-06, T2-08 | 9 |
| T2-10 | Pruebas de seguridad del esquema | F2 | M | Agente | T2-08 | 9 |
| T2-11 | Clientes de Supabase y guardas de sesión | F2 | M | Agente | T2-08 | 9 |
| T2-12 | `proxy.ts`: refresco de sesión y redirección a login | F2 | S | Agente | T2-11 | 10 |
| T2-13 | Acciones de inicio y cierre de sesión | F2 | S | Agente | T2-11 | 10 |
| T2-14 | Prueba de no filtración de secretos en el bundle | F2 | S | Agente | T1-06, T2-11 | 10 |
| T3-01 | Tipos y reglas puras del dominio | F3 | S | Agente | T1-04 | 4 |
| T3-02 | Funciones `move_ticket` y `mark_ticket_seen` | F3 | M | Agente | T2-10 | 10 |
| T3-03 | Función `correct_ticket_category` | F3 | M | Agente | T2-10 | 10 |
| T3-04 | Funciones `assign_ticket_category` y `confirm_ticket_classification` (fuera del MVP) | F3 | S | Agente | T2-10 | — |
| T3-05 | Función `create_manual_ticket` | F3 | S | Agente | T2-10 | 10 |
| T3-06 | Función de sistema `import_email_tickets` | F3 | S | Agente | T2-10 | 10 |
| T3-07 | Funciones de sistema `apply_ticket_classification` y `record_classification_failure` | F3 | M | Agente | T2-10 | 10 |
| T3-08 | Vista `ticket_summary` | F3 | S | Agente | T2-10 | 10 |
| T3-09 | Consultas de lectura | F3 | M | Agente | T2-11, T3-01, T3-08 | 11 |
| T3-10 | Server Actions de mover y marcar como visto | F3 | S | Agente | T2-11, T3-01, T3-02 | 11 |
| T3-11 | Server Action de corregir la categoría | F3 | S | Agente | T2-11, T3-01, T3-03 | 11 |
| T3-12 | Server Actions de asignar y confirmar (fuera del MVP) | F3 | S | Agente | T2-11, T3-01, T3-04 | — |
| T4-01 | Contrato del clasificador | F4 | S | Agente | T3-01 | 5 |
| T4-02 | Esquema de salida y normalización | F4 | S | Agente | T4-01 | 6 |
| T4-03 | Prompt `clasificador-v1` y construcción del mensaje | F4 | S | Agente | T1-10, T4-01 | 6 |
| T4-04 | Clasificador falso | F4 | S | Agente | T4-02 | 7 |
| T4-05 | Clasificador real sobre AI SDK y traducción de errores | F4 | M | Agente | T1-05, T4-02, T4-03 | 7 |
| T4-06 | Política de reintentos | F4 | S | Agente | T4-01 | 6 |
| T4-07 | Logs estructurados del clasificador | F4 | S | Agente | T4-05, T4-06 | 8 |
| T4-08 | Factoría del clasificador | F4 | S | Agente | T4-04, T4-07 | 9 |
| T4-09 | Conjunto sintético de 32 casos | F4 | M | Agente + revisión de Dani | T4-03 | 7 |
| T4-10 | Script de evaluación `eval:classifier` | F4 | M | Agente | T4-08, T4-09 | 10 |
| T4-11 | Prueba de correspondencia de categorías | F4 | S | Agente | T2-08, T4-02 | 9 |
| T4-12 | Elección del modelo (D-07) | F4 | S | Dani | — | 1 |
| T4-13 | Primera validación con el conjunto sintético | F4 | S | Agente con la clave de Dani | T4-10, T4-12 | 11 |
| T5-01 | Servicio de clasificación de tickets | F5 | M | Agente | T3-07, T4-04, T4-06 | 11 |
| T5-02 | Servicio de importación | F5 | M | Agente | T1-10, T3-06, T5-01 | 12 |
| T5-03 | CLI `import:emails` | F5 | S | Agente | T5-02 | 13 |
| T5-04 | Server Actions de importar y reintentar | F5 | S | Agente | T2-11, T5-02 | 13 |
| T5-05 | Server Action de alta manual | F5 | S | Agente | T2-11, T3-05, T5-01 | 12 |
| T5-06 | El script de importación rechaza el clasificador falso fuera de local | F5 | S | Agente | T5-03 | 14 |
| T6-01 | Layout autenticado y utilidades de presentación | F6 | S | Agente | T2-12, T2-13, T3-01 | 11 |
| T6-02 | Pantalla de inicio de sesión | F6 | S | Agente | T6-01, T6-03 | 12 |
| T6-03 | Arnés E2E y job de CI | F6 | M | Agente | T2-09, T2-13, T4-04 | 11 |
| T6-04 | Tablero de solo lectura | F6 | M | Agente | T3-09, T6-01, T6-03 | 12 |
| T6-05 | Mover tarjetas con el menú «Mover a…» y actualización optimista | F6 | M | Agente | T3-10, T6-04 | 13 |
| T6-06 | Detalle del ticket | F6 | M | Agente | T3-09, T3-10, T6-01, T6-03 | 12 |
| T6-07 | Acciones del detalle: reintentar | F6 | S | Agente | T5-04, T6-06 | 14 |
| T6-08 | Corrección de categoría y modal de Resuelto | F6 | M | Agente | T3-11, T6-06 | 13 |
| T6-09 | Lista de administración con filtros | F6 | M | Agente | T3-09, T6-01, T6-03 | 12 |
| T6-10 | Resumen estado × responsable | F6 | S | Agente | T6-09 | 13 |
| T6-11 | Importación desde administración (fuera del MVP) | F6 | S | Agente | T5-04, T6-09 | — |
| T6-12 | Formulario de alta manual | F6 | S | Agente | T5-05, T6-01, T6-03 | 13 |
| T6-13 | Acciones de revisión del detalle: confirmar y asignar (fuera del MVP) | F6 | S | Agente | T3-12, T6-07 | — |
| T7-01 | Cierre de la suite de aceptación automatizada (fuera del MVP) | F7 | M | Agente | T1-07, T2-14, T4-11, T5-03, T6-05, T6-07, T6-08, T6-10, T6-11, T6-12 | — |
| T7-02 | Auditoría de seguridad (fuera del MVP) | F7 | S | Agente | T7-01 | — |
| T7-03 | Accesibilidad y navegadores (fuera del MVP) | F7 | S | Agente | T7-01 | — |
| T7-04 | Validación con el pool (AT-39) | F7 | S | Agente con la clave de Dani | T4-13 | 12 |
| T7-05 | Ensayo general local con el modelo real | F7 | S | Agente con la clave de Dani | T5-03, T7-04 | 14 |
| T8-01 | Proyecto Supabase de producción | F8 | S | Dani | T2-06 | 15 |
| T8-02 | Migraciones en producción | F8 | S | Dani + agente | T8-01 | 16 |
| T8-03 | Seed de producción | F8 | S | Dani | T8-02 | 17 |
| T8-04 | Configuración de Vercel para producción | F8 | S | Dani | T1-08, T4-12, T8-01 | 16 |
| T8-05 | Despliegue de producción | F8 | S | Dani + agente | T1-07, T2-14, T4-11, T5-03, T6-05, T6-07, T6-08, T6-10, T6-12, T7-05, T8-03, T8-04 | 18 |
| T8-06 | Importación del pool en producción | F8 | S | Dani | T5-06, T8-05 | 19 |
| T8-07 | Pruebas de humo en producción (AT-40) | F8 | S | Dani + agente | T8-06 | 20 |
| T8-08 | README final y entrega | F8 | S | Agente + revisión de Dani | T8-07 | 21 |
| T8-09 | Comprobación del día de entrega | F8 | S | Dani | T8-08 | 22 |
| T9-01 | Pantalla de aciertos del modelo (RF-41) (fuera del MVP) | F9 | M | Agente | T7-01 | — |
| T9-02 | Cambio de responsable de una categoría (RF-42) (fuera del MVP) | F9 | M | Agente | T7-01 | — |
| T9-03 | Resumen de una línea (RF-43) (fuera del MVP) | F9 | M | Agente | T7-04 | — |

## 3. Tareas

### F1. Foundation & tooling

#### T1-01 · Repositorio, salvaguardas y documentación base

**Estado:** hecha el 19/12/2026 (cambio `changes/T1-01-repo-safeguards/`; PR #2).

Fase F1 · Tamaño **S** · Responsable: Dani + agente · Depende de: **—**

**Referencias:** RNF-05 · RNF-07 · SECURITY_SPEC §4 (reglas 3 y 5), §7

**Alcance:** Crear el repositorio con las protecciones que deben existir antes del primer secreto, la plantilla de PR con la DoD y las especificaciones dentro de `docs/`.

**Criterios de aceptación:**

- [x] `.gitignore` ignora `.env*` salvo `!.env.example` desde el primer commit; `git check-ignore .env.local` lo confirma.
- [x] Secret scanning, push protection y Dependabot (alertas y actualizaciones de seguridad) activados (VER-02).
- [x] Rama `main` protegida: solo se fusiona por PR; el check de CI se marcará obligatorio en T1-06.
- [x] `.github/pull_request_template.md` con campo «Tarea: T?-??» y la lista de DEFINITION_OF_DONE §2.
- [x] Las 8 especificaciones y los 6 documentos de planificación copiados en `docs/`; README esqueleto con las secciones de PRODUCT_SPEC §10.

**Pruebas:** AT-36 (parte: gitignore), VER-02, VER-09, REV-04

**Cubre:** RNF-05, RNF-07, SEC-08, SEC-09, SEC-16

#### T1-02 · Esqueleto Next.js 16 con TypeScript estricto y dependencias fijadas

Fase F1 · Tamaño **S** · Responsable: Agente · Depende de: **T1-01**

**Referencias:** ARCHITECTURE §2, §4 · RNF-01 · R-14 · DP-15

**Alcance:** Generar la aplicación con App Router y la estructura de carpetas de ARCHITECTURE §4, e instalar de una vez todas las dependencias previstas para evitar conflictos en el lockfile entre tareas paralelas.

**Criterios de aceptación:**

**Estado:** hecha el 19/12/2026 en la base inicial del repositorio (commit `650cff1`, decisión BI-02 de la revisión de arranque); registrada en T1-09.

- [x] `tsconfig.json` con `strict: true`; `npm run typecheck` (`tsc --noEmit`) en verde.
- [x] Instaladas con versión exacta (sin `^` ni `~`) todas las dependencias de ARCHITECTURE §2: `next`, `react`, `@supabase/supabase-js`, `@supabase/ssr`, `ai`, `zod`, `@dnd-kit/core`, `tailwindcss`, `server-only`, `vitest`, `@playwright/test`, `tsx` (DP-15).
- [x] `package-lock.json` versionado; Node 24 en `engines` y `.nvmrc`.
- [x] Carpetas de ARCHITECTURE §4 creadas; `<html lang="es">`; `npm run build` en verde sin ninguna variable de entorno.

**Pruebas:** TP-02

**Cubre:** RNF-01, RNF-12

#### T1-03 · Lint, formato y reglas de arquitectura

**Estado:** hecha el 21/12/2026 (cambio `changes/T1-03-lint-arquitectura/`).

Fase F1 · Tamaño **S** · Responsable: Agente · Depende de: **T1-02**

**Referencias:** ARCHITECTURE §4, §6 · AI_SPECIFICATION §1 · SECURITY_SPEC §6

**Alcance:** Configurar ESLint y Prettier con reglas que conviertan en error de lint las violaciones de arquitectura y seguridad más probables.

**Criterios de aceptación:**

- [x] `npm run lint` y `npm run format:check` en verde.
- [x] Fallan el lint: `dangerouslySetInnerHTML` (`react/no-danger`); `auth.getSession` en `src/`; importar `ai` o `@ai-sdk/*` fuera de `src/server/classifier/`; importar `next/*` o `server-only` desde `src/domain/`, `src/server/tickets/` o `src/server/classifier/`.
- [x] Un fichero de muestra por regla en `tests/lint-fixtures/` demuestra que cada regla falla (TP-01).

**Pruebas:** TP-01

**Cubre:** RNF-01, SEC-06, SEC-11

#### T1-04 · Infraestructura de pruebas

**Estado:** hecha el 20/12/2026 (cambio `changes/T1-04-test-infra/`; PR #5).

Fase F1 · Tamaño **S** · Responsable: Agente · Depende de: **T1-02**

**Referencias:** ACCEPTANCE_TESTS §1 · ARCHITECTURE §4

**Alcance:** Configurar Vitest (proyectos `unit` y `db`) y Playwright (proyectos `e2e` y `smoke`) con la convención de nombres que permite trazar cada prueba.

**Criterios de aceptación:**

- [x] Scripts `test:unit`, `test:db`, `test:e2e`, `test:smoke`; una prueba trivial por nivel en verde.
- [x] Playwright lee `baseURL` de variable; el proyecto `smoke` usa `SMOKE_BASE_URL` y nunca corre en CI por defecto.
- [x] Convención documentada: el título de cada prueba empieza por su id (`AT-07 …`, `TP-04 …`).
- [x] Vitest no recoge pruebas de `.worktrees/`, donde viven los worktrees de las sesiones en paralelo ([MVP_SCOPE](MVP_SCOPE.md) §6.1).

**Pruebas:** TP-20 (una prueba trivial por nivel y la configuración de los runners), REV-08 (convención documentada) (TEST_PLAN §2.1, §3.2). Además, la verifican las tareas que dependen de ella.

**Cubre:** Habilitadora (sin requisito propio)

#### T1-05 · Configuración validada y `.env.example`

Fase F1 · Tamaño **S** · Responsable: Agente · Depende de: **T1-04, T1-11**

**Estado:** hecha el 20/12/2026 (cambio `changes/T1-05-config-validada/`).

**Referencias:** ARCHITECTURE §7 · AI_SPECIFICATION §2.1 · SECURITY_SPEC §4 · AT-43 · DP-04

**Alcance:** Validar con Zod todas las variables de ARCHITECTURE §7 al arrancar, con un módulo puro reutilizable desde los scripts y un envoltorio `server-only` para Next.

**Criterios de aceptación:**

- [x] Módulo de esquema sin `server-only` (importable por `scripts/`) y envoltorio con `server-only` para la aplicación.
- [x] Modo `live` sin `CLASSIFIER_MODEL` o con formato distinto de `creador/modelo`: la aplicación no arranca y el mensaje nombra la variable (AT-43).
- [x] `CLASSIFIER_MODE=fake` en producción no arranca, con el criterio de producción de DP-04.
- [x] `AI_GATEWAY_API_KEY` no es obligatoria en Vercel (OIDC) y sí en local en modo `live`; el build no necesita ninguna variable (TP-15).
- [x] `.env.example` con todos los nombres y sin valores.

**Pruebas:** AT-43 (parte: config), TP-15, TP-21 (validación completa y `.env.example`, TEST_PLAN §3.2)

**Cubre:** RNF-03, RNF-05, SEC-08, SEC-18

#### T1-06 · Pipeline de CI

**Estado:** hecha el 21/12/2026 (cambio `changes/T1-06-ci-pipeline/`), salvo marcar `quality` obligatorio en el ruleset de `main`, que hace Dani (ver `08-completion.md`).

Fase F1 · Tamaño **S** · Responsable: Agente · Depende de: **T1-03, T1-04**

**Cambio:** de tipo `harness`, con un fichero de workflow por job (DM-06).

**Referencias:** ARCHITECTURE §8 · SECURITY_SPEC §7

**Alcance:** GitHub Actions con las comprobaciones rápidas en cada push y PR, obligatorias para fusionar.

**Criterios de aceptación:**

- [x] Job con `npm ci`, typecheck, lint, `test:unit`, `npm run build` y `npm audit --audit-level=high`.
- [x] Check obligatorio en la protección de `main`.
- [x] Ningún job usa secretos reales ni llama al modelo real; caché de npm activa.

**Pruebas:** TP-02, TP-14

**Cubre:** RNF-01, SEC-16

#### T1-07 · Cabeceras de seguridad

**Estado:** hecha el 21/12/2026 (cambio `changes/T1-07-security-headers/`).

Fase F1 · Tamaño **S** · Responsable: Agente · Depende de: **T1-04**

**Referencias:** SECURITY_SPEC §7

**Alcance:** Añadir en `next.config` las cuatro cabeceras de SECURITY_SPEC §7 a todas las rutas.

**Criterios de aceptación:**

- [x] `Content-Security-Policy: frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` y `Permissions-Policy` restrictiva.
- [x] TP-03 comprueba las cuatro cabeceras sobre `next start` en local.

**Pruebas:** TP-03

**Cubre:** SEC-12

#### T1-08 · Proyecto Vercel y despliegue del esqueleto

**Estado:** hecha el 23/12/2026 (cambio `changes/T8-05-registro-produccion/`), con los datos declarados por Dani (proyecto conectado, esqueleto en verde sin variables, secretas solo en Production); no se comprobaron en el panel.

Fase F1 · Tamaño **S** · Responsable: Dani + agente · Depende de: **T1-02**

**Referencias:** ARCHITECTURE §8 · SECURITY_SPEC §4 (regla 4) · DEPLOYMENT_PLAN §3 · DP-01 · DP-07 · DP-11

**Alcance:** Conectar el repositorio a un proyecto Vercel Hobby y desplegar el esqueleto sin secretos, para descubrir pronto los problemas de build y de plataforma.

**Criterios de aceptación:**

- [x] Proyecto Vercel conectado al repositorio. La región de funciones no se fija aún: es un parámetro que se decide en T8-04 junto con la de Supabase (DP-11).
- [x] Despliegue del esqueleto en verde sin ninguna variable de entorno configurada.
- [x] Vistas previas configuradas según DP-07 (sin secretos).

**Pruebas:** Sin prueba propia: la verifican las tareas que dependen de ella (ver criterios).

**Cubre:** RNF-04, RNF-06

#### T1-09 · Guía para agentes en el repositorio

**Estado:** hecha el 19/12/2026 (cambio `changes/T1-09-harness-kit/`; PR #1).

Fase F1 · Tamaño **S** · Responsable: Agente · Depende de: **T1-01**

**Referencias:** IMPLEMENTATION_PLAN §5 · DEFINITION_OF_DONE · TASK_BREAKDOWN §1 · HARNESS_SPEC §4.4, §11, §12

**Alcance:** Escribir `CLAUDE.md` (o `AGENTS.md`) con las reglas de trabajo para agentes: una tarea por rama, contratos congelados, documentos de referencia y DoD. Como el kit del harness (HARNESS_SPEC) ya está en `main` desde la base inicial, T1-09 lo valida en lugar de instalarlo (HARNESS_SPEC §4.4): suite del harness en verde también en Windows, guardas MCP de solo lectura para Supabase y Vercel, `.gitattributes` en la zona harness y evidencia manual de HV-01 y HV-02.

**Criterios de aceptación:**

- [ ] Explica cómo localizar la tarea y leer las referencias por id antes de empezar.
- [ ] Lista los contratos congelados (IMPLEMENTATION_PLAN §5) y prohíbe cambiarlos sin actualizar la especificación.
- [ ] Enlaza DEFINITION_OF_DONE y la convención de commits (DP-08).
- [ ] `node --test "scripts/harness/test/*.test.ts"` en verde en Windows y en CI, sin relajar ninguna prueba.
- [ ] HV-01 y HV-02 con evidencia en el PR.

**Pruebas:** TP-19 (HT-01 a HT-21), REV-03 (HV-01, HV-02, HV-03) (HARNESS_SPEC §12, TEST_PLAN §3.2).

**Cubre:** RNF-07

#### T1-10 · Fichero del pool y su esquema

Fase F1 · Tamaño **S** · Responsable: Agente · Depende de: **T1-04** (TP-07 necesita Vitest, DM-05)

**Referencias:** ARCHITECTURE §4 · RF-01 · RF-04

**Alcance:** Copiar `emails.json` a `data/` sin cambios y validarlo con un esquema estricto.

**Criterios de aceptación:**

- [x] `data/emails.json` idéntico al original (mismo hash) e importado de forma estática.
- [x] Esquema Zod estricto de los 6 campos con las longitudes de DATA_MODEL §3.3 y fecha ISO con zona.
- [x] TP-07: los 50 correos validan; un fichero con un campo de más o de menos falla antes de tocar la base de datos.

**Pruebas:** TP-07

**Estado:** hecha el 21/12/2026 (cambio `changes/T1-10-pool-emails/`).

**Cubre:** RF-01, RF-04

#### T1-11 · Especificaciones al día con las decisiones de planificación

Fase F1 · Tamaño **S** · Responsable: Agente · Depende de: **T1-01**

**Referencias:** IMPLEMENTATION_PLAN §8, §9 · DP-02 · DP-03 · DP-04 · DP-05 · DP-09 · DP-10 · DP-17

**Alcance:** Incorporar a las especificaciones las decisiones DP que cambian un documento. Hecha el 19/12/2026 durante la planificación; en el repositorio solo queda comprobar que `docs/` lleva estas versiones.

**Criterios de aceptación:**

**Estado:** hecha el 19/12/2026 durante la planificación.

- [x] DATA_MODEL v1.2: §8 con un fichero por tarea y auxiliares antes de RLS (DP-02, DP-03); §5.1 con `mark_ticket_seen` para el administrador (DP-17).
- [x] ARCHITECTURE v1.3: §6 sin redirección por rol en el proxy (DP-05); §7 con `VERCEL_ENV` (DP-04).
- [x] SECURITY_SPEC v1.3: §3.3 (DP-05) y §10 con el índice SEC-01 a SEC-19 (DP-09).
- [x] FUNCTIONAL_REQUIREMENTS v1.4: RF-37 con la duración (DP-10). ACCEPTANCE_TESTS v1.4: AT-43 y §1 con `VERCEL_ENV` (DP-04); AT-05 con la duración (DP-10).
- [x] Al copiar `docs/` al repositorio (T1-01), las versiones coinciden con las de esta lista.

**Pruebas:** Sin prueba propia: la verifican las tareas que dependen de ella (ver criterios).

**Cubre:** Habilitadora (sin requisito propio)


### F2. Database & authentication

#### T2-01 · Supabase local

**Estado:** hecha en el cambio T2-01 el 20/12/2026 (`changes/T2-01-supabase-local-esquema-base/`).

Fase F2 · Tamaño **S** · Responsable: Agente · Depende de: **T1-01**

**Cambio:** agrupado `T2-01`, con T2-02 y T2-03 (DM-10).

**Referencias:** ARCHITECTURE §8 · SECURITY_SPEC §2 · DATA_MODEL §8

**Alcance:** Inicializar Supabase CLI con registro público desactivado y entorno local reproducible.

**Criterios de aceptación:**

- [x] `supabase/config.toml` versionado con `enable_signup = false`.
- [x] `supabase start` y `supabase db reset` funcionan sin migraciones.
- [x] README: arranque local con los comandos.

**Pruebas:** Sin prueba propia: la verifican las tareas que dependen de ella (ver criterios).

**Cubre:** RF-27, SEC-05

#### T2-02 · Migración: tipos enumerados

**Estado:** hecha en el cambio T2-01 el 20/12/2026 (`changes/T2-01-supabase-local-esquema-base/`).

Fase F2 · Tamaño **S** · Responsable: Agente · Depende de: **T2-01**

**Cambio:** se hace dentro del cambio agrupado `T2-01` (DM-10).

**Referencias:** DATA_MODEL §2 · DP-02

**Alcance:** Crear los siete tipos enumerados con los valores exactos de DATA_MODEL §2.

**Criterios de aceptación:**

- [x] Valores idénticos a DATA_MODEL §2, en inglés.
- [x] `supabase db reset` en verde.

**Pruebas:** AT-41

**Cubre:** RNF-02

#### T2-03 · Migración: `profiles` y `categories`

**Estado:** hecha en el cambio T2-01 el 20/12/2026 (`changes/T2-01-supabase-local-esquema-base/`).

Fase F2 · Tamaño **S** · Responsable: Agente · Depende de: **T2-02**

**Cambio:** se hace dentro del cambio agrupado `T2-01` (DM-10).

**Referencias:** DATA_MODEL §3.1, §3.2 · RN-02

**Alcance:** Crear las tablas de perfiles y categorías con sus restricciones.

**Criterios de aceptación:**

- [x] Columnas, FK (`ON DELETE CASCADE` a `auth.users`, `RESTRICT` en `owner_id`), `UNIQUE` y `CHECK` de DATA_MODEL §3.1 y §3.2.
- [x] `categories.owner_id NOT NULL` (RN-02).
- [x] `supabase db reset` en verde.

**Pruebas:** AT-41

**Cubre:** RF-13, RNF-02

#### T2-04 · Migración: `tickets`

**Estado:** hecha en el cambio T2-04 el 21/12/2026 (`changes/T2-04-supabase-tablas-tickets-rls/`).

Fase F2 · Tamaño **M** · Responsable: Agente · Depende de: **T2-03**

**Cambio:** agrupado `T2-04`, con T2-05 y T2-06 (DM-10).

**Referencias:** DATA_MODEL §3.3 · INV-01 a INV-06 · INV-11

**Alcance:** Crear la tabla de tickets con sus CHECK, índices y triggers de inmutabilidad y `updated_at`.

**Criterios de aceptación:**

- [x] Columnas y los 8 `CHECK` con los nombres de DATA_MODEL §3.3.
- [x] `UNIQUE (source, external_id)`, `tickets_board_idx` y `tickets_received_idx`.
- [x] Trigger `tickets_guard_immutable` rechaza cambios en los campos inmutables y en `model_category_code` una vez fijado, también con la clave secreta.
- [x] RLS activado en la misma migración que crea la tabla, sin políticas (DATA_MODEL §8 v1.3, decisión DA-2 del cambio T2-01).
- [x] La especificación del cambio `T2-04` incluye un CA para actualizar o retirar las aserciones de `tests/db/schema/at-41-profiles-categories.test.ts` que la nueva migración rompe por diseño (exactamente dos migraciones), salvo que T2-08 ya las haya absorbido.
- [x] `supabase db reset` en verde; las pruebas de comportamiento llegan en T2-10 (DEFINITION_OF_DONE §4.1).

**Pruebas:** Sin prueba propia: la verifican las tareas que dependen de ella (ver criterios).

**Cubre:** RF-04, RF-30, RNF-02

#### T2-05 · Migración: `ticket_events`

**Estado:** hecha en el cambio T2-04 el 21/12/2026 (`changes/T2-04-supabase-tablas-tickets-rls/`).

Fase F2 · Tamaño **S** · Responsable: Agente · Depende de: **T2-04**

**Cambio:** se hace dentro del cambio agrupado `T2-04` (DM-10).

**Referencias:** DATA_MODEL §3.4 · INV-08 · INV-09

**Alcance:** Crear la tabla de eventos de solo inserción.

**Criterios de aceptación:**

- [x] Columnas, FK e índice `(ticket_id, created_at)` de DATA_MODEL §3.4.
- [x] Trigger `ticket_events_append_only` rechaza `UPDATE` y `DELETE`, también con la clave secreta.
- [x] RLS activado en la misma migración que crea la tabla, sin políticas (DATA_MODEL §8 v1.3).
- [x] `supabase db reset` en verde; AT-35 llega en T2-10.

**Pruebas:** Sin prueba propia: la verifican las tareas que dependen de ella (ver criterios).

**Cubre:** RF-29, SEC-04

#### T2-06 · Migración: esquema `private`, RLS y privilegios

**Estado:** hecha en el cambio T2-04 el 21/12/2026 (`changes/T2-04-supabase-tablas-tickets-rls/`).

Fase F2 · Tamaño **M** · Responsable: Agente · Depende de: **T1-11, T2-05**

**Cambio:** se hace dentro del cambio agrupado `T2-04` (DM-10).

**Referencias:** DATA_MODEL §5 (auxiliares), §6 · SECURITY_SPEC §3 · DP-03

**Alcance:** Crear las políticas de lectura sobre las cuatro tablas, que ya tienen RLS activado desde su migración (DATA_MODEL §8 v1.3), y revocar toda escritura directa, creando antes las funciones auxiliares que usan las políticas.

**Criterios de aceptación:**

- [x] Esquema `private` con `is_admin()` creado antes de las políticas que lo usan (DP-03).
- [x] RLS activado en las cuatro tablas con las políticas `SELECT` de DATA_MODEL §6 y ninguna de escritura.
- [x] `SELECT` para `authenticated`; nada para `anon`; `INSERT`, `UPDATE` y `DELETE` revocados de ambos.
- [x] La migración empieza revocando todos los privilegios de tabla de `public` a `anon` y `authenticated` (también `TRUNCATE`, `REFERENCES` y `TRIGGER`, que Supabase concede por defecto y RLS no cubre) y revisa los `default privileges` del esquema, para que una tabla nueva no nazca abierta (hallazgo S1 de la revisión de seguridad de T2-01).
- [x] La especificación incluye un CA para actualizar la prueba «TP-04 … ninguna política» de `tests/db/schema/at-41-profiles-categories.test.ts`, salvo que T2-08 ya la haya absorbido.
- [x] `private` no figura en los esquemas expuestos de la API de datos.
- [x] `supabase db reset` en verde; AT-31, AT-32 y TP-04 llegan en T2-10.

**Pruebas:** Sin prueba propia: la verifican las tareas que dependen de ella (ver criterios).

**Cubre:** RF-28, RNF-08, SEC-01, SEC-02, SEC-03

#### T2-07 · Script de seed

**Estado:** hecha en el cambio T2-07 el 21/12/2026 (`changes/T2-07-seed-arnes-pruebas-db/`), agrupada con T2-08 y T2-10.

Fase F2 · Tamaño **S** · Responsable: Agente · Depende de: **T1-05, T2-03**

**Referencias:** DATA_MODEL §7 · RF-26 · RN-02

**Alcance:** Script idempotente que crea los cinco usuarios demo, sus perfiles y las cuatro categorías con su responsable.

**Criterios de aceptación:**

- [x] `npm run seed` crea o actualiza los 5 usuarios con email confirmado y `DEMO_PASSWORD`, sus perfiles y las 4 categorías con `owner_id` y `sort_order`.
- [x] Dos ejecuciones seguidas dejan el mismo estado sin errores.
- [x] No importa módulos con `server-only`; construye su propio cliente de sistema.
- [x] README: credenciales demo.

**Pruebas:** AT-30 (parte: datos), AT-41

**Cubre:** RF-13, RF-26, RNF-02

#### T2-08 · Arnés de pruebas de base de datos

**Estado:** hecha en el cambio T2-07 el 21/12/2026 (`changes/T2-07-seed-arnes-pruebas-db/`), agrupada con T2-08 y T2-10.

Fase F2 · Tamaño **M** · Responsable: Agente · Depende de: **T2-06, T2-07**

**Referencias:** ACCEPTANCE_TESTS §1

**Alcance:** Utilidades compartidas para todas las pruebas DB: clientes por usuario y factoría de tickets en cualquier estado.

**Criterios de aceptación:**

- [x] Antes de la suite: `supabase db reset` y seed.
- [x] Clientes autenticados como cada usuario demo, cliente `anon` y cliente con clave secreta.
- [x] Factoría de tickets en cualquier estado (pendiente, fallido, LLM con confianza X, asignación manual, Resuelto, reasignado), con sus eventos, respetando los `CHECK`.
- [x] Las pruebas no dependen del orden de ejecución.
- [x] Limpieza de datos entre pruebas: `ticket_events` es solo de inserción y `service_role` no tiene `TRUNCATE` sobre ella (cambio T2-04, DA-4); hay que usar `supabase db reset` o una conexión de superusuario, que conserva el privilegio.

**Pruebas:** Sin prueba propia: la verifican las tareas que dependen de ella (ver criterios).

**Cubre:** Habilitadora (sin requisito propio)

#### T2-09 · Job de CI con base de datos

**Estado:** hecha el 22/12/2026 (cambio `changes/T2-09-ci-db-job/`); falta que Dani añada `db` como check obligatorio en el ruleset de `main` (segundo criterio).

Fase F2 · Tamaño **S** · Responsable: Agente · Depende de: **T1-06, T2-08**

**Cambio:** de tipo `harness`, con un fichero de workflow por job (DM-06).

**Referencias:** ARCHITECTURE §8 · AT-41

**Alcance:** Job que levanta Supabase local, recrea el esquema, ejecuta el seed y las pruebas DB.

**Criterios de aceptación:**

- [x] Instala Supabase CLI, `supabase start`, `db reset`, seed y `test:db`.
- [ ] Obligatorio para fusionar en `main`.
- [x] Solo usa las claves locales que genera Supabase CLI.

**Pruebas:** AT-41

**Cubre:** RNF-02

#### T2-10 · Pruebas de seguridad del esquema

**Estado:** hecha en el cambio T2-07 el 21/12/2026 (`changes/T2-07-seed-arnes-pruebas-db/`), agrupada con T2-08 y T2-10.

Fase F2 · Tamaño **M** · Responsable: Agente · Depende de: **T2-08**

**Referencias:** SECURITY_SPEC §1, §3 · DATA_MODEL §6 · TEST_PLAN §4

**Alcance:** Pruebas DB de aislamiento, escritura directa, registro, auditoría e inmutabilidad, y la auditoría de catálogo que vigilará las funciones futuras.

**Criterios de aceptación:**

- [x] AT-31, AT-32 (parte de escritura directa), AT-34, AT-35 y AT-13 (parte del trigger) en verde.
- [x] Una fila válida y una inválida por cada `CHECK` de `tickets` (DATA_MODEL §3.3).
- [x] TP-04 recorre el catálogo: RLS activado en toda tabla de `public`, sin políticas de escritura, toda función de `public` con `SECURITY DEFINER` y `search_path` vacío, y `EXECUTE` solo para el rol previsto. Pasa en vacío para funciones aún no creadas y se aplica a todas las que lleguen.
- [x] TP-04 comprueba también los privilegios de tabla por rol (`has_table_privilege`): `anon` sin ninguno y `authenticated` solo con `SELECT` (hallazgo S1 de la revisión de seguridad de T2-01).
- [x] Consecuencias del cambio T2-04: AT-31 espera «0 filas» de `anon`, pero DATA_MODEL §6 le quita todos los privilegios y recibe `42501` (DA-5); y TP-04 se lee como «`SECURITY DEFINER` solo si la función lo necesita», porque las funciones de trigger llevan `search_path` vacío y `EXECUTE` revocado sin `SECURITY DEFINER` (DA-7). Esas pruebas tienen ya una primera versión en `tests/db/schema/` (AT-13, AT-31, AT-32, AT-35 y TP-04) que se migra a Vitest con clientes reales.
- [x] Las pruebas `node --test` de `tests/db/schema/` (T2-01) pasan al proyecto `db` de Vitest y se quita su exclusión, si T2-08 no lo hizo antes (petición de Dani del 20/12/2026). Al migrarlas: la de claves recorre todos los ficheros versionados y usa `git check-ignore` para `.env*`, y las rutas se resuelven desde el fichero de prueba.

**Pruebas:** AT-31, AT-32 (parte: DML), AT-34, AT-35, AT-13 (parte: trigger), TP-04

**Cubre:** RF-04, RF-27, RF-28, RF-29, RF-30, RNF-08, SEC-01, SEC-02, SEC-03, SEC-04, SEC-05

#### T2-11 · Clientes de Supabase y guardas de sesión

**Estado:** hecha en el cambio T2-11 el 22/12/2026 (`changes/T2-11-sesion-clientes-guardas/`).

Fase F2 · Tamaño **M** · Responsable: Agente · Depende de: **T2-08**

**Referencias:** ARCHITECTURE §1, §6 · AD-02 · AD-03 · AD-05 · SECURITY_SPEC §2, §3.1

**Alcance:** Cliente de usuario con cookies, cliente de sistema `server-only` y los helpers `requireUser` y `requireAdmin`.

**Criterios de aceptación:**

- [ ] `src/server/supabase/`: cliente de usuario (`@supabase/ssr`) y cliente de sistema (`server-only`, `SUPABASE_SECRET_KEY`).
- [ ] `requireUser()` usa `getClaims()`; `requireAdmin()` lee el rol de `profiles`, nunca de `user_metadata`.
- [ ] Pruebas: sin sesión → rechazo; responsable en `requireAdmin` → `forbidden`; `user_metadata.role = 'admin'` no concede nada (TP-12).

**Pruebas:** TP-10 (parte: base), TP-12

**Cubre:** RF-28, SEC-06, SEC-07

#### T2-12 · `proxy.ts`: refresco de sesión y redirección a login

**Estado:** hecha en el cambio T2-11 el 22/12/2026 (`changes/T2-11-sesion-clientes-guardas/`).

Fase F2 · Tamaño **S** · Responsable: Agente · Depende de: **T2-11**

**Referencias:** ARCHITECTURE §6 · RF-39 · DP-05

**Alcance:** Refrescar la sesión en cada petición y enviar a `/login` las rutas protegidas sin sesión, sin consultar la base de datos.

**Criterios de aceptación:**

- [ ] Rutas protegidas sin sesión → `/login`; el `matcher` excluye estáticos.
- [ ] El proxy no consulta `profiles`: la redirección por rol la hacen la acción de login y la página `/` (DP-05).
- [ ] TP-17: prueba unitaria del proxy (sin sesión → `/login`; estáticos excluidos).

**Pruebas:** TP-17

**Cubre:** RF-39, SEC-06

#### T2-13 · Acciones de inicio y cierre de sesión

**Estado:** hecha en el cambio T2-11 el 22/12/2026 (`changes/T2-11-sesion-clientes-guardas/`).

Fase F2 · Tamaño **S** · Responsable: Agente · Depende de: **T2-11**

**Referencias:** SECURITY_SPEC §2 · RF-27 · RF-39

**Alcance:** Server Actions de login y logout con mensaje genérico y redirección por rol.

**Criterios de aceptación:**

- [ ] `signIn` valida con Zod y ante cualquier fallo devuelve el mismo mensaje, sin revelar si el usuario existe.
- [ ] Tras el login, el administrador va a `/admin` y el responsable a `/board`.
- [ ] `signOut` invalida la sesión y limpia las cookies.
- [ ] TP-18: pruebas unitarias del mensaje genérico y del destino por rol.

**Pruebas:** TP-18

**Cubre:** RF-27, RF-39, SEC-14, SEC-19

#### T2-14 · Prueba de no filtración de secretos en el bundle

**Estado:** hecha en el cambio T6-03 el 22/12/2026 (`changes/T6-03-ci-e2e-y-bundle/`).

Fase F2 · Tamaño **S** · Responsable: Agente · Depende de: **T1-06, T2-11**

**Cambio:** de tipo `harness`, con un fichero de workflow por job (DM-06).

**Referencias:** SECURITY_SPEC §4 · RNF-05 · AT-36

**Alcance:** Job de CI que construye con valores centinela y falla si un secreto llega al cliente.

**Criterios de aceptación:**

- [ ] Build con valores centinela para `SUPABASE_SECRET_KEY` y `AI_GATEWAY_API_KEY`; falla si aparecen en `.next/static`.
- [ ] Falla si alguna variable secreta del esquema de configuración empieza por `NEXT_PUBLIC_`.
- [ ] Comprueba que git ignora `.env*` salvo `.env.example`.

**Pruebas:** AT-36

**Cubre:** RNF-05, SEC-08


### F3. Ticket domain

#### T3-01 · Tipos y reglas puras del dominio

**Estado:** hecha el 20/12/2026 (cambio `changes/T3-01-domain-types/`; PR #10).

Fase F3 · Tamaño **S** · Responsable: Agente · Depende de: **T1-04** (TP-11 necesita Vitest, DM-05)

**Referencias:** DOMAIN_MODEL §1, §2, §6 · DATA_MODEL §2 · INV-10 · RF-17

**Alcance:** Enumerados, etiquetas en español, predicado de baja confianza, orden de columnas y catálogo de errores, sin dependencias de Next.

**Criterios de aceptación:**

- [x] Enumerados idénticos a DATA_MODEL §2 con etiquetas en español; los códigos de categoría son la única fuente para el esquema del LLM.
- [x] `isLowConfidence(ticket, umbral)` cumple INV-10: 0,69 sí, 0,70 no, `manual_assignment` no, revisado no.
- [x] Orden de columnas de RF-17 y mapa de códigos de error de DATA_MODEL §5.1 a mensajes en español.
- [x] Pruebas unitarias (TP-11).

**Pruebas:** TP-11

**Cubre:** RF-17, RF-31, RNF-12

#### T3-02 · Funciones `move_ticket` y `mark_ticket_seen`

**Estado:** hecha en el cambio T3-02 el 22/12/2026 (`changes/T3-02-funciones-usuario-mover-corregir-alta/`).

Fase F3 · Tamaño **M** · Responsable: Agente · Depende de: **T2-10**

**Referencias:** DATA_MODEL §5, §5.1 · DOMAIN_MODEL §5 · INV-08 · R-15

**Alcance:** Comandos de cambio de estado y de marca vista, con bloqueo de fila y evento en la misma transacción.

**Criterios de aceptación:**

- [ ] `SECURITY DEFINER`, `search_path = ''`, `SELECT … FOR UPDATE`, actor `auth.uid()`, `EXECUTE` solo para `authenticated`; TP-04 sigue en verde.
- [ ] `move_ticket`: responsable del ticket o administrador; no clasificado → `ticket_not_classified`; ajeno o inexistente → `ticket_not_found`; mismo estado → nada y sin evento; evento `status_changed`; si actúa el responsable, quita `reassigned_unseen`.
- [ ] `mark_ticket_seen`: quita la marca si actúa el responsable; sin evento. Si lo llama el administrador no hace nada (propuesta, DATA_MODEL no lo define).
- [ ] Pruebas DB: AT-20 (DB), AT-29, AT-32 (funciones de usuario) y AT-18 (DB).

**Pruebas:** AT-20 (DB), AT-29, AT-32 (parte: funciones), AT-18 (DB)

**Cubre:** RF-18, RF-28, RF-29, RF-35, RF-36, SEC-02, SEC-03

#### T3-03 · Función `correct_ticket_category`

**Estado:** hecha en el cambio T3-02 el 22/12/2026 (`changes/T3-02-funciones-usuario-mover-corregir-alta/`).

Fase F3 · Tamaño **M** · Responsable: Agente · Depende de: **T2-10**

**Referencias:** DATA_MODEL §5.1 · DOMAIN_MODEL §5 · RN-15 · RN-16 · INV-03 · INV-07 · INV-08 · D-04

**Alcance:** Corrección de categoría con reasignación, opción de Resuelto, revisión y marca Reasignado en una transacción.

**Criterios de aceptación:**

- [ ] Solo administrador (`forbidden`); ticket clasificado (`ticket_not_classified`); misma categoría → nada y sin evento.
- [ ] Responsable = `owner_id` vigente de la nueva categoría; conserva el estado salvo `p_resolved_action` en Resuelto; la opción es obligatoria si y solo si está Resuelto (`resolved_action_required`, `resolved_action_not_allowed`).
- [ ] Marca la revisión; `reassigned_unseen = true` si cambia el responsable; no toca `model_category_code` ni `classification_source`.
- [ ] Un evento `category_corrected` con categorías, responsables y, si hay reapertura, estados; `details` guarda la opción.
- [ ] Pruebas DB: AT-15, AT-16, AT-17 y AT-18 (DB).

**Pruebas:** AT-15 (DB), AT-16 (DB), AT-17, AT-18 (DB)

**Cubre:** RF-15, RF-24, RF-29, RF-31, RF-33, RF-34, RF-36, SEC-02

#### T3-04 · Funciones `assign_ticket_category` y `confirm_ticket_classification`

Fase F3 · Tamaño **S** · Responsable: Agente · Depende de: **T2-10**

**Fuera del MVP** (DM-02): 3.ª en el orden de [MVP_SCOPE](MVP_SCOPE.md) §3.1, con T3-12 y T6-13. Trae una migración nueva, así que Dani aplica `supabase db push` en producción antes de fusionarla (MR-03).

**Referencias:** DATA_MODEL §5.1 · D-02 · D-03 · RN-14 · INV-02

**Alcance:** Asignación manual de un ticket sin clasificar y confirmación de una clasificación del LLM.

**Criterios de aceptación:**

- [ ] `assign`: solo administrador; pendiente o fallido; si ya está clasificado → `ticket_already_classified`; queda `manual_assignment`, sin datos del modelo, con responsable vigente, estado `new` y evento `category_assigned`.
- [ ] `confirm`: solo administrador; solo `llm` (`not_llm_classified`); ya revisado → nada; evento `classification_confirmed`.
- [ ] Pruebas DB: AT-27 y la parte de confirmar de AT-28 (las de umbral y corregir las escribe T3-09).

**Pruebas:** AT-27 (DB), AT-28 (DB, parte: confirmar)

**Cubre:** RF-29, RF-31, RF-32, SEC-02

#### T3-05 · Función `create_manual_ticket`

**Estado:** hecha en el cambio T3-02 el 22/12/2026 (`changes/T3-02-funciones-usuario-mover-corregir-alta/`).

Fase F3 · Tamaño **S** · Responsable: Agente · Depende de: **T2-10**

**Referencias:** DATA_MODEL §5.1 · RF-23 · A-17

**Alcance:** Alta manual de un ticket pendiente con origen `manual_entry`.

**Criterios de aceptación:**

- [ ] Solo administrador; valida longitudes y formato y devuelve `invalid_input`.
- [ ] Crea `pending`, `manual_entry`, `created_by = auth.uid()`, `received_at = now()`, evento `created`; devuelve el id; no clasifica.
- [ ] Pruebas DB: AT-12 (DB) y AT-32 (`forbidden`).

**Pruebas:** AT-12 (DB), AT-32 (parte: funciones)

**Cubre:** RF-05, RF-23, SEC-02, SEC-15

#### T3-06 · Función de sistema `import_email_tickets`

**Estado:** hecha en el cambio T3-06 el 22/12/2026 (`changes/T3-06-db-import-summary-categories/`).

Fase F3 · Tamaño **S** · Responsable: Agente · Depende de: **T2-10**

**Referencias:** DATA_MODEL §5.2 · RF-03 · INV-06 · R-08

**Alcance:** Inserción idempotente del lote de correos.

**Criterios de aceptación:**

- [ ] `EXECUTE` solo para `service_role`.
- [ ] `ON CONFLICT (source, external_id) DO NOTHING`; devuelve por correo si se creó o ya existía.
- [ ] Evento `created` solo para los nuevos, con actor nulo.
- [ ] Pruebas DB: AT-02 (DB), AT-03 y AT-32 (no ejecutable con JWT de usuario).

**Pruebas:** AT-02 (DB), AT-03, AT-32 (parte: sistema)

**Cubre:** RF-01, RF-03, RF-04, RF-05, SEC-03

#### T3-07 · Funciones de sistema `apply_ticket_classification` y `record_classification_failure`

Fase F3 · Tamaño **M** · Responsable: Agente · Depende de: **T2-10**

**Referencias:** DATA_MODEL §5.2 · AD-06 · INV-01 · INV-02 · INV-07

**Alcance:** Aplicar el resultado del LLM o registrar el fallo, solo si el ticket sigue sin clasificar.

**Criterios de aceptación:**

- [x] `EXECUTE` solo para `service_role`; bloqueo de fila; `apply` devuelve `false` si el ticket ya estaba clasificado.
- [x] `apply`: propuesta del modelo, categoría vigente = propuesta, responsable vigente, estado `new`, suma intentos, limpia el error, evento `classified`.
- [x] `record_failure`: estado `failed`, suma intentos, guarda el código (≤ 500), evento `classification_failed` sin la respuesta del modelo.
- [x] Confianza fuera de [0, 1] o categoría inexistente: falla sin modificar el ticket.
- [x] Pruebas DB: AT-10 (segunda clasificación ignorada), AT-13, AT-14 y AT-32 (sistema).

**Pruebas:** AT-07 (DB), AT-10 (DB), AT-13, AT-14, AT-32 (parte: sistema)

**Cubre:** RF-09, RF-10, RF-13, RF-14, RF-29, RF-30, SEC-03

**Estado:** hecha en el cambio T3-07 el 22/12/2026 (`changes/T3-07-funciones-sistema-clasificacion/`); el cambio agrupa T3-07 y T5-01.


#### T3-08 · Vista `ticket_summary`

**Estado:** hecha en el cambio T3-06 el 22/12/2026 (`changes/T3-06-db-import-summary-categories/`).

Fase F3 · Tamaño **S** · Responsable: Agente · Depende de: **T2-10**

**Referencias:** DATA_MODEL §4 · RF-22 · A-19

**Alcance:** Recuento por estado y responsable con el RLS de quien consulta.

**Criterios de aceptación:**

- [ ] `security_invoker = true`.
- [ ] Recuento por estado (o sin clasificar) y responsable igual a un recuento SQL de referencia (AT-25, DB).
- [ ] Un responsable solo cuenta los suyos (AT-31, parte del resumen).

**Pruebas:** AT-25 (DB), AT-31 (parte: resumen)

**Cubre:** RF-22, SEC-01

#### T3-09 · Consultas de lectura

Fase F3 · Tamaño **M** · Responsable: Agente · Depende de: **T2-11, T3-01, T3-08**

**Referencias:** AD-03 · DATA_MODEL §4 · RF-16 · RF-17 · RF-20 · RF-21 · RF-40

**Alcance:** Funciones de servidor que leen con el cliente de usuario para el tablero, la lista de administración, el detalle y el resumen.

**Criterios de aceptación:**

- [x] Tablero por columnas ordenado por `received_at` descendente; lista de administración con filtros combinables por estado, categoría, responsable, «Sin clasificar» y «Baja confianza» con el umbral de la configuración; detalle con eventos en orden cronológico; resumen.
- [x] Ninguna consulta autoriza filtrando en código: la autorización es RLS (AD-03).
- [x] Pruebas DB: combinaciones de filtros, orden y umbral configurable (`LOW_CONFIDENCE_THRESHOLD=0.8`).
- [x] Un ticket con confianza menor que el umbral que ya se corrigió no aparece como «Baja confianza» (AT-28, parte de corregir; hasta CHG-001 la escribía T3-04, ahora fuera del MVP). La prueba crea con la factoría (C-02) un ticket de origen `llm` con `reviewed_at` no nulo, como lo deja `correct_ticket_category` (DATA_MODEL §5), sin llamar a esa función.

**Pruebas:** AT-24 (DB), AT-19 (DB), AT-28 (DB, partes: umbral, umbral configurable y corregir)

**Cubre:** RF-16, RF-17, RF-20, RF-21, RF-31, RF-40

**Estado:** hecha en el cambio T3-09 el 22/12/2026 (`changes/T3-09-consultas-lectura/`).

#### T3-10 · Server Actions de mover y marcar como visto

**Estado:** hecha en el cambio T3-10 el 22/12/2026 (`changes/T3-10-acciones-usuario-mover-corregir-alta/`).

Fase F3 · Tamaño **S** · Responsable: Agente · Depende de: **T2-11, T3-01, T3-02**

**Referencias:** ARCHITECTURE §1, §5.3 · SECURITY_SPEC §3.3, §6

**Alcance:** Acciones que validan, comprueban la sesión, llaman a la función con el cliente de usuario y traducen errores.

**Criterios de aceptación:**

- [ ] Zod de entrada; `requireUser` antes de nada; RPC con el cliente de usuario.
- [ ] Errores traducidos con el catálogo de T3-01, sin detalle interno; detalle al log del servidor; `revalidatePath`.
- [ ] Pruebas: sin sesión → rechazo (AT-33, parte de acciones); entrada inválida → rechazo sin llamar a la base de datos (TP-10).

**Pruebas:** AT-33 (parte: acción), TP-10

**Cubre:** RF-18, RF-35, RF-36, SEC-06, SEC-14, SEC-15

#### T3-11 · Server Action de corregir la categoría

**Estado:** hecha en el cambio T3-10 el 22/12/2026 (`changes/T3-10-acciones-usuario-mover-corregir-alta/`).

Fase F3 · Tamaño **S** · Responsable: Agente · Depende de: **T2-11, T3-01, T3-03**

**Referencias:** ARCHITECTURE §5.4 · SECURITY_SPEC §3.2, §3.3

**Alcance:** Acción del administrador para corregir la categoría de un ticket. Las de asignar y confirmar pasan a T3-12, fuera del MVP (DM-02).

**Criterios de aceptación:**

- [ ] `requireAdmin` antes de nada; Zod, incluida la opción de Resuelto.
- [ ] RPC con el cliente de usuario, nunca con la clave secreta.
- [ ] Pruebas: responsable → `forbidden` sin llamar a la base de datos; sin sesión → rechazo (TP-10).

**Pruebas:** TP-10

**Cubre:** RF-24, RF-31, RF-33, RF-34, SEC-06, SEC-15

#### T3-12 · Server Actions de asignar y confirmar

Fase F3 · Tamaño **S** · Responsable: Agente · Depende de: **T2-11, T3-01, T3-04**

**Fuera del MVP** (DM-02): 3.ª en el orden de [MVP_SCOPE](MVP_SCOPE.md) §3.1, con T3-04 y T6-13. Recoge lo que CHG-001 recortó de T3-11.

**Referencias:** ARCHITECTURE §1 · DATA_MODEL §5.1 · SECURITY_SPEC §3.2, §3.3 · D-02 · D-03

**Alcance:** Acciones del administrador para asignar a mano la categoría de un ticket «Sin clasificar» y para confirmar una clasificación de baja confianza.

**Criterios de aceptación:**

- [ ] `requireAdmin` antes de nada; entrada validada con Zod.
- [ ] RPC a `assign_ticket_category` y `confirm_ticket_classification` con el cliente de usuario, nunca con la clave secreta.
- [ ] Fichero de acciones propio (IMPLEMENTATION_PLAN §6.4); sus firmas forman parte de C-09.
- [ ] Pruebas: responsable → `forbidden` sin llamar a la base de datos; sin sesión → rechazo (TP-10).

**Pruebas:** TP-10

**Cubre:** RF-31, RF-32, SEC-06, SEC-15


### F4. AI classification

#### T4-01 · Contrato del clasificador

**Estado:** hecha el 21/12/2026 (cambio `changes/T4-01-classifier-contract/`).

Fase F4 · Tamaño **S** · Responsable: Agente · Depende de: **T3-01**

**Referencias:** AI_SPECIFICATION §1, §7 · AD-08

**Alcance:** Interfaz, tipos de resultado y códigos de error del clasificador, sin dependencias de AI SDK ni de Next.

**Criterios de aceptación:**

- [x] `classify({ subject, body })`: el tipo de entrada no admite remitente, fecha ni id.
- [x] Resultado correcto con categoría, confianza, motivo, modelo, versión del prompt, intentos, latencia y consumo; resultado de error con código cerrado de AI_SPECIFICATION §7 e intentos.
- [x] `config_error` marca que el lote debe detenerse.
- [x] El contrato se congela al fusionar (IMPLEMENTATION_PLAN §5).

**Pruebas:** TP-22 (DA-1 del cambio; antes «sin prueba propia»). Las tareas que dependen de ella la ejercitan además con las suyas.

**Cubre:** RF-07, RF-08

#### T4-02 · Esquema de salida y normalización

**Estado:** hecha el 21/12/2026 (cambio `changes/T4-02-classifier-schema/`).

Fase F4 · Tamaño **S** · Responsable: Agente · Depende de: **T4-01**

**Referencias:** AI_SPECIFICATION §4

**Alcance:** Esquema Zod estricto de la salida del modelo y su normalización.

**Criterios de aceptación:**

- [x] Orden `motivo`, `categoria`, `confianza`; sin propiedades adicionales; enumerado derivado de T3-01.
- [x] Motivo 10 a 300 caracteres recortado; confianza en [0, 1] redondeada a 3 decimales (0,8234 → 0,823).
- [x] Pruebas: `otros`, `1.4`, motivo vacío y propiedad extra son inválidos (AT-08, parte de esquema).

**Pruebas:** AT-07 (U), AT-08 (parte: esquema)

**Cubre:** RF-08, RF-30

#### T4-03 · Prompt `clasificador-v1` y construcción del mensaje

**Estado:** hecha en el cambio T4-06 el 21/12/2026 (`changes/T4-06-classifier-retry-fake-prompt/`).

Fase F4 · Tamaño **S** · Responsable: Agente · Depende de: **T1-10, T4-01**

**Referencias:** AI_SPECIFICATION §5, §6 · RN-03 · RN-04 · RN-10 · R-06

**Alcance:** Mensaje de sistema literal, mensaje de usuario delimitado y escapado, y versión del prompt.

**Criterios de aceptación:**

- [ ] Texto de AI_SPECIFICATION §5.1 sin cambios en un módulo con `PROMPT_VERSION = 'clasificador-v1'`.
- [ ] Mensaje de usuario con `<correo>`, `<asunto>` y `<cuerpo>`; `<` y `>` escapados; sin remitente, fecha ni id.
- [ ] TP-13: ningún asunto ni fragmento de 40 caracteres de un cuerpo de `emails.json` aparece en el prompt.
- [ ] README: sección de diseño del prompt.

**Pruebas:** AT-06 (parte: construcción), AT-11 (U), TP-13

**Cubre:** RF-07, RF-11, SEC-10

#### T4-04 · Clasificador falso

**Estado:** hecha en el cambio T4-06 el 21/12/2026 (`changes/T4-06-classifier-retry-fake-prompt/`).

Fase F4 · Tamaño **S** · Responsable: Agente · Depende de: **T4-02**

**Referencias:** ACCEPTANCE_TESTS §1 · AD-08

**Alcance:** Implementación programable del contrato para pruebas unitarias, DB y E2E.

**Criterios de aceptación:**

- [ ] Respuestas o errores programables por id externo, por marcador en el asunto o por fichero de escenarios para E2E.
- [ ] Por defecto, clasificación válida con confianza 0,95 y categoría determinista.
- [ ] Cuenta las llamadas (espía) para AT-04 y AT-26; puede simular latencia.
- [ ] El contrato de programación se congela al fusionar.

**Pruebas:** Sin prueba propia: la verifican las tareas que dependen de ella (ver criterios).

**Cubre:** Habilitadora (sin requisito propio)

#### T4-05 · Clasificador real sobre AI SDK y traducción de errores

**Estado:** hecha en el cambio T4-05 el 21/12/2026 (`changes/T4-05-classifier-real-logs-factory/`).

Fase F4 · Tamaño **M** · Responsable: Agente · Depende de: **T1-05, T4-02, T4-03**

**Referencias:** AI_SPECIFICATION §2, §3, §3.1, §7 · AD-08 · AD-11 · R-14

**Alcance:** Un intento de clasificación con AI SDK a través de AI Gateway y la traducción de sus errores a los códigos del contrato.

**Criterios de aceptación:**

- [ ] `generateText` con `Output.object`; modelo `CLASSIFIER_MODEL`; `reasoning` de la configuración; `maxOutputTokens` 2.000; `maxRetries: 0`; `timeout` 30 s; sin parámetros de muestreo; `providerOptions` desde un único módulo (desde T4-12 fija `gateway.disallowPromptTraining: true`; antes estaba vacío).
- [ ] `model_id` tomado de la respuesta; `warnings` del SDK registrados.
- [ ] Errores traducidos a `invalid_output`, `timeout`, `rate_limited` (con `retry-after`), `provider_error`, `refused` y `config_error` usando los tipos y la `finishReason` de AI SDK.
- [ ] Pruebas con el modelo simulado de AI SDK: AT-06 completa, AT-43 (paso del id y `model_id`) y un caso por código de error.
- [ ] El PR enlaza la documentación de la versión exacta de `ai` instalada.

**Pruebas:** AT-06, AT-43 (parte: modelo), AT-09 (parte: traducción)

**Cubre:** RF-07, RF-08, RNF-03, SEC-10

#### T4-06 · Política de reintentos

**Estado:** hecha en el cambio T4-06 el 21/12/2026 (`changes/T4-06-classifier-retry-fake-prompt/`).

Fase F4 · Tamaño **S** · Responsable: Agente · Depende de: **T4-01**

**Referencias:** AI_SPECIFICATION §7 · RF-38 · A-10

**Alcance:** Envoltorio independiente del SDK que reintenta según el código de error.

**Criterios de aceptación:**

- [ ] Hasta 3 intentos; esperas de 1 s y 3 s con variación; respeta `retry-after` si cabe.
- [ ] No reintenta `refused` ni `config_error`; devuelve los intentos acumulados.
- [ ] Pruebas con relojes falsos: AT-09 (429 y después bien → 2 intentos; 3 tiempos agotados; 401; rechazo) y AT-08 (3 intentos con salida inválida).

**Pruebas:** AT-08, AT-09

**Cubre:** RF-10, RF-38

#### T4-07 · Logs estructurados del clasificador

**Estado:** hecha en el cambio T4-05 el 21/12/2026 (`changes/T4-05-classifier-real-logs-factory/`).

Fase F4 · Tamaño **S** · Responsable: Agente · Depende de: **T4-05, T4-06**

**Referencias:** AI_SPECIFICATION §10 · ARCHITECTURE §10 · SECURITY_SPEC §5 · RNF-13

**Alcance:** Una línea JSON por llamada al modelo, sin contenido del correo ni de la respuesta.

**Criterios de aceptación:**

- [ ] Campos: ticket, modelo, versión del prompt, intento, latencia, tokens, resultado y código de error.
- [ ] TP-05: con un asunto, un cuerpo y una respuesta inválida centinela, ninguno aparece en los logs capturados (incluye la parte de logs de AT-08).

**Pruebas:** TP-05, AT-08 (parte: logs)

**Cubre:** RNF-13, SEC-13

#### T4-08 · Factoría del clasificador

**Estado:** hecha en el cambio T4-05 el 21/12/2026 (`changes/T4-05-classifier-real-logs-factory/`).

Fase F4 · Tamaño **S** · Responsable: Agente · Depende de: **T4-04, T4-07**

**Referencias:** AD-08 · ARCHITECTURE §7

**Alcance:** Seleccionar la implementación según `CLASSIFIER_MODE` y componer intento, reintentos y logs.

**Criterios de aceptación:**

- [ ] `getClassifier()` devuelve la implementación falsa o la real según la configuración validada.
- [ ] Compone intento + reintentos + logs; una instancia por proceso.
- [ ] Prueba de selección de modo (AT-43, parte de modo).

**Pruebas:** AT-43 (parte: modo)

**Cubre:** RNF-03

#### T4-09 · Conjunto sintético de 32 casos

**Estado:** hecha el 21/12/2026 (cambio `changes/T4-09-classifier-synthetic-cases/`).

Fase F4 · Tamaño **M** · Responsable: Agente + revisión de Dani · Depende de: **T4-03** (comparten la prueba TP-13, DM-05)

**Referencias:** AI_SPECIFICATION §9 · R-06 · DP-14

**Alcance:** Escribir a mano los casos de evaluación con la distribución de AI_SPECIFICATION §9.

**Criterios de aceptación:**

- [x] `tests/fixtures/classifier-cases.json`: 4 claros por categoría, 2 por regla de desempate, 2 sin información, 3 en otros idiomas y 3 inyecciones.
- [x] Cada caso con categoría esperada, banda de confianza (alta o baja) y regla que ejercita.
- [x] Ningún texto copiado o parafraseado de `emails.json` (TP-13 se amplía a este fichero).
- [x] Etiquetas revisadas por Dani (DP-14).

**Pruebas:** TP-13, REV-09 (revisión de Dani de las etiquetas)

**Cubre:** RF-11, SEC-10

#### T4-10 · Script de evaluación `eval:classifier`

**Estado:** hecha en el cambio T4-10 el 22/12/2026 (`changes/T4-10-eval-classifier/`).

Fase F4 · Tamaño **M** · Responsable: Agente · Depende de: **T4-08, T4-09**

**Referencias:** AI_SPECIFICATION §9 · DP-06

**Alcance:** Script que ejecuta el clasificador real contra el conjunto sintético o el pool y emite el informe.

**Criterios de aceptación:**

- [ ] Modos `--set synthetic` y `--set pool`; la referencia del pool sale de `analisis/06-revision-emails.md` según DP-06.
- [ ] Informe: acierto, matriz de confusión, porcentaje de señalados, salidas inválidas, reintentos, latencia p50 y p95, avisos del SDK y coste según tokens.
- [ ] Código de salida distinto de 0 si no se cumple el criterio de AI_SPECIFICATION §9.
- [ ] No se ejecuta en CI.

**Pruebas:** AT-38 (parte: script), AT-39 (parte: script)

**Cubre:** Habilitadora (sin requisito propio)

#### T4-11 · Prueba de correspondencia de categorías

**Estado:** hecha en el cambio T3-06 el 22/12/2026 (`changes/T3-06-db-import-summary-categories/`).

Fase F4 · Tamaño **S** · Responsable: Agente · Depende de: **T2-08, T4-02**

**Referencias:** AI_SPECIFICATION §4 · AT-42

**Alcance:** Comprobar que el enumerado del esquema de salida y la tabla `categories` tienen los mismos cuatro valores.

**Criterios de aceptación:**

- [ ] AT-42 en verde en el job DB de CI.

**Pruebas:** AT-42

**Cubre:** RF-08

#### T4-12 · Elección del modelo (D-07)

**Estado:** hecha el 22/12/2026 en el cambio T4-12 (`changes/T4-12-modelo-gateway/`), con un resto de Dani por confirmar (VER-03): modelo `openai/gpt-5-mini` elegido por Dani, opción `disallowPromptTraining` implementada y documentada. Falta que Dani confirme el acceso al Gateway y el límite de gasto (VER-03); la validación con el modelo real es T4-13.

Fase F4 · Tamaño **S** · Responsable: Dani · Depende de: **—**

**Referencias:** AI_SPECIFICATION §2.2 · D-07 · R-16 · SECURITY_SPEC §4 (regla 6)

**Alcance:** Decisión de Dani: elegir el modelo de Vercel AI Gateway con los tres criterios de AI_SPECIFICATION §2.2.

**Criterios de aceptación:**

- [ ] Modelo con salida estructurada, que entiende español, inglés y portugués y no entrena con los datos de la API.
- [ ] Valor de `CLASSIFIER_MODEL` anotado; acceso al Gateway disponible para evaluar en local.
- [ ] Límite de gasto o alerta configurado en AI Gateway, o anotado que la cuenta no lo permite (VER-03).
- [ ] README: modelo y motivo.

**Pruebas:** VER-03

**Cubre:** RNF-03, SEC-17

#### T4-13 · Primera validación con el conjunto sintético

**Estado:** hecha el 23/12/2026 en el cambio T4-13 (`changes/T4-13-validacion-sintetico/`): con `openai/gpt-5.4-nano` (CHG-014), 32 de 32 casos y 3 de 3 inyecciones, sin iteraciones de prompt; resultado en el README.

Fase F4 · Tamaño **S** · Responsable: Agente con la clave de Dani · Depende de: **T4-10, T4-12**

**Referencias:** AI_SPECIFICATION §9 · AT-38 · R-05

**Alcance:** Medir pronto la precisión con el modelo elegido para no descubrir al final que el prompt no llega.

**Criterios de aceptación:**

- [x] AT-38: ≥ 90 % de acierto y 3 de 3 inyecciones.
- [x] Si no se alcanza: corregir reglas generales (nunca casos del pool), subir la versión del prompt y repetir; tras 3 iteraciones sin éxito, escalar a Dani. (No hizo falta.)
- [x] Resultado, iteraciones y avisos del SDK anotados en el README.

**Pruebas:** AT-38, AT-11 (EVAL)

**Cubre:** RF-11, SEC-10


### F5. Email import pipeline

#### T5-01 · Servicio de clasificación de tickets

Fase F5 · Tamaño **M** · Responsable: Agente · Depende de: **T3-07, T4-04, T4-06**

**Referencias:** ARCHITECTURE §5.1, §5.2 · AD-06 · AD-07 · DATA_MODEL §5.2

**Alcance:** Clasificar una lista de tickets con concurrencia limitada y aplicar cada resultado con las funciones de sistema.

**Criterios de aceptación:**

- [x] En `src/server/tickets/` sin imports de Next; recibe cliente de sistema y clasificador por inyección.
- [x] Al clasificador solo llegan asunto y cuerpo.
- [x] Concurrencia limitada por `CLASSIFIER_CONCURRENCY` (TP-06).
- [x] Éxito → `apply_ticket_classification`; fallo → `record_classification_failure`; `config_error` detiene el lote y deja el resto pendiente.
- [x] Devuelve recuentos y duración; pruebas U con dobles y DB con el clasificador falso (AT-05 parte de fallos, AT-10 parte de servicio).

**Pruebas:** AT-05 (parte: servicio), AT-10 (parte: servicio), TP-06

**Cubre:** RF-10, RF-14, RF-38, RNF-10

**Estado:** hecha en el cambio T3-07 el 22/12/2026 (`changes/T3-07-funciones-sistema-clasificacion/`).


#### T5-02 · Servicio de importación

**Estado:** hecha en el cambio T5-02 el 22/12/2026 (`changes/T5-02-servicio-importacion-acciones/`); el cambio agrupa T5-02 y T5-04.

Fase F5 · Tamaño **M** · Responsable: Agente · Depende de: **T1-10, T3-06, T5-01**

**Referencias:** ARCHITECTURE §5.1 · RF-37 · A-15 · DP-10

**Alcance:** Importar el pool de forma idempotente y clasificar los pendientes, devolviendo el informe.

**Criterios de aceptación:**

- [x] Valida el fichero, llama a `import_email_tickets` con el cliente de sistema y clasifica los tickets `pending` de origen `email`, incluidos los de un corte anterior.
- [x] No reclasifica tickets clasificados ni fallidos (A-15).
- [x] Informe de RF-37 más la duración en milisegundos (DP-10).
- [x] Pruebas DB: AT-01 (DB), AT-02, AT-03 a nivel de servicio y AT-05.

**Pruebas:** AT-01 (DB), AT-02, AT-03 (parte: servicio), AT-05

**Cubre:** RF-01, RF-03, RF-04, RF-05, RF-14, RF-37, RNF-10

#### T5-03 · CLI `import:emails`

**Estado:** hecha en el cambio T5-03 el 22/12/2026 (`changes/T5-03-import-emails-cli/`). El script imprime `Destino: <origen>` antes de escribir; la guarda contra `fake` en destinos no locales queda como DA-6 de ese cambio.

Fase F5 · Tamaño **S** · Responsable: Agente · Depende de: **T5-02**

**Referencias:** ARCHITECTURE §1 (scripts), §5.1 · RF-02

**Alcance:** Script que ejecuta exactamente el mismo servicio de importación desde la línea de comandos.

**Criterios de aceptación:**

- [x] Construye su propio cliente de sistema, sin `server-only`.
- [x] Imprime el informe; código de salida distinto de 0 si hubo `config_error`.
- [x] Prueba: sobre base vacía deja el mismo resultado que el servicio usado por la acción (AT-04, parte CLI).
- [x] README: uso del script.

**Pruebas:** AT-04 (CLI)

**Cubre:** RF-02

#### T5-04 · Server Actions de importar y reintentar

**Estado:** hecha en el cambio T5-02 el 22/12/2026 (`changes/T5-02-servicio-importacion-acciones/`); el cambio agrupa T5-02 y T5-04. Queda pendiente el criterio de `maxDuration = 300`, que pasa a T6-07 (DM-11; antes, a T6-11 por la DA-3 del cambio): aquí se exporta la constante `INGEST_MAX_DURATION_SECONDS` y se prueba.

Fase F5 · Tamaño **S** · Responsable: Agente · Depende de: **T2-11, T5-02**

**Referencias:** SECURITY_SPEC §3.3 · RF-02 · RF-25 · ARCHITECTURE §9

**Alcance:** Acciones del administrador que disparan operaciones con la clave secreta y con el modelo.

**Criterios de aceptación:**

- [x] `requireAdmin` antes de crear el cliente de sistema o el clasificador.
- [x] Importar devuelve el informe; reintentar solo acepta tickets sin clasificar (`pending` o `failed`) y usa T5-01.
- [ ] `maxDuration = 300` en las rutas que alojan estas acciones (movido a T6-07, DM-11; la constante está en `src/server/actions/ingest-config.ts`).
- [x] Pruebas U: un responsable recibe «no autorizado» y el espía del clasificador registra 0 llamadas (AT-04).

**Pruebas:** AT-04 (U), AT-10 (parte: acción), TP-10

**Cubre:** RF-02, RF-25, SEC-07, SEC-17

#### T5-05 · Server Action de alta manual

**Estado:** hecha en el cambio T3-10 el 22/12/2026 (`changes/T3-10-acciones-usuario-mover-corregir-alta/`).

Fase F5 · Tamaño **S** · Responsable: Agente · Depende de: **T2-11, T3-05, T5-01**

**Referencias:** RF-12 · RF-23 · DATA_MODEL §5.1 · DOMAIN_MODEL §5

**Alcance:** Crear el ticket con el cliente de usuario y clasificarlo con el servicio.

**Criterios de aceptación:**

- [ ] Zod con los límites de RF-23; `requireAdmin`; sin ningún campo de categoría (RF-12).
- [ ] `create_manual_ticket` con el cliente de usuario y después clasificación con T5-01.
- [ ] Entrada inválida → errores por campo, sin ticket y sin llamada al clasificador (AT-26, U).
- [ ] Si la clasificación falla, el ticket queda «Sin clasificar» y la acción lo informa.

**Pruebas:** AT-26 (U), AT-12 (parte: acción), TP-10

**Cubre:** RF-05, RF-12, RF-23, SEC-07, SEC-15


#### T5-06 · El script de importación rechaza el clasificador falso fuera de local

**Estado:** hecha el 23/12/2026 en el cambio T5-06 (`changes/T5-06-guarda-importacion-clasificador-falso/`).

Fase F5 · Tamaño **S** · Responsable: Agente · Depende de: **T5-03**

**Referencias:** ARCHITECTURE §5.1, §7.1 · RF-02 · RF-06 · DM-11

**Alcance:** Guarda en `scripts/import-emails.ts`. La importación de producción se hace por terminal, donde `VERCEL_ENV` no está definida, así que un `CLASSIFIER_MODE=fake` por error llenaría la base de clasificaciones falsas que la importación no vuelve a clasificar.

**Criterios de aceptación:**

- [ ] Con `CLASSIFIER_MODE=fake` y una URL de Supabase cuyo host no es `localhost`, `127.0.0.1` ni `[::1]`, el script termina con código 2 antes de leer el pool o crear tickets y explica el motivo sin imprimir valores (TP-24).
- [ ] Con `fake` y base local, y con `live` contra cualquier base, se comporta como hasta ahora (TP-24).
- [ ] README: la guarda, junto al uso del script.

**Pruebas:** TP-24

**Cubre:** RF-02, RF-06

### F6. Frontend

#### T6-01 · Layout autenticado y utilidades de presentación

**Estado:** hecha en el cambio T6-01 el 22/12/2026 (`changes/T6-01-layout-autenticado-y-login/`).

Fase F6 · Tamaño **S** · Responsable: Agente · Depende de: **T2-12, T2-13, T3-01**

**Referencias:** PRODUCT_SPEC §6 · RNF-11 · RNF-12

**Alcance:** Estructura común de las pantallas autenticadas, formato de fechas y avisos.

**Criterios de aceptación:**

- [ ] Cabecera con nombre, rol y «Cerrar sesión»; `/` redirige según el rol.
- [ ] Fechas en Europe/Madrid, probadas en horario de invierno y de verano (TP-11).
- [ ] Componente de aviso accesible; páginas de error y «no encontrado» genéricas.

**Pruebas:** TP-11

**Cubre:** RF-39, RNF-12, SEC-19

#### T6-02 · Pantalla de inicio de sesión

**Estado:** hecha en el cambio T6-01 el 22/12/2026 (`changes/T6-01-layout-autenticado-y-login/`).

Fase F6 · Tamaño **S** · Responsable: Agente · Depende de: **T6-01, T6-03**

**Referencias:** RF-27 · RF-39 · SECURITY_SPEC §2

**Alcance:** Formulario de email y contraseña sin registro.

**Criterios de aceptación:**

- [ ] Campos etiquetados, operable con teclado y error genérico.
- [ ] Sin enlace ni ruta de registro; con sesión redirige a la pantalla del rol.
- [ ] AT-30 en E2E.

**Pruebas:** AT-30

**Cubre:** RF-26, RF-27, RF-39, SEC-14, SEC-19

#### T6-03 · Arnés E2E y job de CI

**Estado:** hecha en el cambio T6-03 el 22/12/2026 (`changes/T6-03-ci-e2e-y-bundle/`).

Fase F6 · Tamaño **M** · Responsable: Agente · Depende de: **T2-09, T2-13, T4-04**

**Cambio:** de tipo `harness`, con un fichero de workflow por job (DM-06).

**Referencias:** ACCEPTANCE_TESTS §1 · DP-04

**Alcance:** Ejecutar Playwright contra la aplicación construida con Supabase local y el clasificador falso en CI.

**Criterios de aceptación:**

- [ ] Playwright contra `next build && next start`, Supabase local y `CLASSIFIER_MODE=fake` (posible gracias a DP-04).
- [ ] Sesiones por usuario demo creadas por API (sin depender de la pantalla de login) y datos reiniciados por suite con la factoría de T2-08.
- [ ] Job obligatorio en CI; trazas y vídeo solo en fallo.
- [ ] AT-33 en E2E.

**Pruebas:** AT-33 (E2E)

**Cubre:** RF-28, RF-39

#### T6-04 · Tablero de solo lectura

**Estado:** hecha el 22/12/2026 en el cambio T6-04 (`changes/T6-04-pantallas-lectura/`).

Fase F6 · Tamaño **M** · Responsable: Agente · Depende de: **T3-09, T6-01, T6-03**

**Referencias:** RF-16 · RF-17 · RF-19 · RF-36 · PRODUCT_SPEC §6

**Alcance:** Kanban del responsable con sus cuatro columnas y tarjetas.

**Criterios de aceptación:**

- [ ] `/board` solo para responsables; el administrador va a `/admin`.
- [ ] Cuatro columnas en el orden de RF-17, con estado vacío por columna; ningún ticket sin clasificar.
- [ ] Tarjeta con asunto, nombre del remitente, fecha en hora de Madrid y marca «Reasignado».
- [ ] AT-19, AT-22 (tarjeta) y AT-18 (marca) en E2E.

**Pruebas:** AT-19, AT-22 (parte: tarjeta), AT-18 (E2E)

**Cubre:** RF-16, RF-17, RF-19, RF-36

#### T6-05 · Mover tarjetas con el menú «Mover a…» y actualización optimista

**Estado:** hecha el 23/12/2026 en el cambio T6-05 (`changes/T6-05-mover-tarjetas-menu/`), sin arrastre: solo el menú «Mover a…» accesible por teclado (DA-1, recorte de entrega). El arrastre con `@dnd-kit` queda como trabajo nuevo propuesto (T6-05b), hecho el 23/12/2026 en CHG-016 (`changes/CHG-016-rediseno-interfaz/`) junto con el rediseño de la interfaz (TP-25).

Fase F6 · Tamaño **M** · Responsable: Agente · Depende de: **T3-10, T6-04**

**Referencias:** RF-18 · AD-09 · RNF-09 · RNF-10 · RNF-11

**Alcance:** Interacción de movimiento del kanban, accesible y con reversión.

**Criterios de aceptación:**

- [ ] Menú «Mover a…» en cada tarjeta, manejable con puntero y teclado. Sin arrastre ni `@dnd-kit` (DM-11).
- [ ] Cambio optimista; si el servidor rechaza, la tarjeta vuelve y aparece un aviso.
- [ ] Persiste tras recargar; foco visible en todo momento.
- [ ] AT-20 y AT-21 en E2E.

**Pruebas:** AT-20 (E2E), AT-21

**Cubre:** RF-18, RNF-09, RNF-10, RNF-11

#### T6-06 · Detalle del ticket

**Estado:** hecha el 22/12/2026 en el cambio T6-06 (`changes/T6-06-detalle-ticket-y-correccion-categoria/`).

Fase F6 · Tamaño **M** · Responsable: Agente · Depende de: **T3-09, T3-10, T6-01, T6-03**

**Referencias:** RF-09 · RF-19 · RF-36 · RF-40 · SECURITY_SPEC §6 · R-07

**Alcance:** Vista completa del correo, la clasificación y el historial.

**Criterios de aceptación:**

- [ ] Correo completo como texto con saltos de línea, sin HTML ni enlaces activos.
- [ ] Clasificación: categoría vigente, del modelo si difiere, confianza, motivo y origen; estado; historial cronológico con «Sistema» como actor nulo.
- [ ] Ticket invisible y ticket inexistente muestran la misma página «no encontrado».
- [ ] Deja un hueco de componente para las acciones de T6-07 y T6-08, que así no editan el mismo fichero.
- [ ] El responsable lo marca como visto con una acción en cliente al montar, nunca en el render del servidor (TP-16).
- [ ] AT-22, AT-37 y AT-18 (al abrir) en E2E.

**Pruebas:** AT-22, AT-37, AT-18 (E2E), TP-16

**Cubre:** RF-09, RF-19, RF-36, RF-40, RNF-12, SEC-11

#### T6-07 · Acciones del detalle: reintentar

**Estado:** hecha el 23/12/2026 en el cambio T6-07 (`changes/T6-07-reintentar-clasificacion/`), solo «Reintentar»: el selector de estado del detalle (RF-35) y el hueco para T6-13 quedan fuera por recorte de entrega y se proponen como T6-07b.

Fase F6 · Tamaño **S** · Responsable: Agente · Depende de: **T5-04, T6-06**

**Referencias:** RF-25 · DM-11

**Alcance:** «Reintentar» en el detalle. El selector de estado queda fuera (DM-11): el responsable mueve sus tickets desde el tablero (T6-05). «Confirmar» y «Asignar categoría» pasan a T6-13, fuera del MVP (DM-02).

**Criterios de aceptación:**

- [ ] Solo administrador: «Reintentar» solo en «Sin clasificar».
- [ ] Los controles que el rol no puede usar no se muestran.
- [ ] `export const maxDuration = 300` (literal) en la ruta que aloja la acción de reintentar, con una prueba que lo compara con `INGEST_MAX_DURATION_SECONDS` (viene de T6-11, DM-11).
- [ ] Deja un hueco de componente para las acciones de revisión de T6-13.
- [ ] AT-10 en E2E.

**Pruebas:** AT-10 (E2E)

**Cubre:** RF-25

#### T6-08 · Corrección de categoría y modal de Resuelto

**Estado:** hecha el 22/12/2026 en el cambio T6-06 (`changes/T6-06-detalle-ticket-y-correccion-categoria/`).

Fase F6 · Tamaño **M** · Responsable: Agente · Depende de: **T3-11, T6-06**

**Referencias:** RF-24 · RF-33 · RF-34 · D-04

**Alcance:** Selector de categoría del administrador con el modal de tres opciones.

**Criterios de aceptación:**

- [ ] Selector solo para el administrador y en tickets clasificados.
- [ ] En Resuelto, modal accesible con las tres opciones y «Reabrir en Nuevo» preseleccionada; «Cancelar» no envía nada; foco atrapado y devuelto.
- [ ] Tras corregir, el detalle muestra el nuevo responsable y el evento.
- [ ] AT-15 y AT-16 (interfaz) en E2E.

**Pruebas:** AT-15 (E2E), AT-16 (E2E)

**Cubre:** RF-24, RF-33, RF-34

#### T6-09 · Lista de administración con filtros

**Estado:** hecha el 22/12/2026 en el cambio T6-04 (`changes/T6-04-pantallas-lectura/`).

Fase F6 · Tamaño **M** · Responsable: Agente · Depende de: **T3-09, T6-01, T6-03**

**Referencias:** RF-20 · RF-21 · PRODUCT_SPEC §6

**Alcance:** Tabla de todos los tickets con filtros combinables en la URL.

**Criterios de aceptación:**

- [ ] `/admin` solo para el administrador; el responsable va a `/board`.
- [ ] Columnas de RF-20 y marcas «Sin clasificar» y «Baja confianza».
- [ ] Filtros combinables en `searchParams`, incluidos «Sin clasificar» y «Baja confianza», y «Limpiar».
- [ ] Deja huecos de componente para el resumen (T6-10) y la importación (T6-11).
- [ ] AT-23 y AT-24 en E2E, y la parte de umbral de AT-28: con el umbral 0,70, un ticket con confianza 0,69 lleva la marca «Baja confianza» y uno con 0,70 no (hasta CHG-001 la escribía T6-07).

**Pruebas:** AT-23, AT-24 (E2E), AT-28 (E2E, parte: umbral)

**Cubre:** RF-20, RF-21, RF-31

#### T6-10 · Resumen estado × responsable

**Estado:** hecha el 22/12/2026 en el cambio T6-04 (`changes/T6-04-pantallas-lectura/`).

Fase F6 · Tamaño **S** · Responsable: Agente · Depende de: **T6-09**

**Referencias:** RF-22 · A-19

**Alcance:** Tabla cruzada del resumen en la vista de administración.

**Criterios de aceptación:**

- [ ] Tabla con totales y fila «Sin clasificar», con cabeceras accesibles.
- [ ] AT-25 en E2E.

**Pruebas:** AT-25 (E2E)

**Cubre:** RF-22

#### T6-11 · Importación desde administración

**Fuera del MVP** (DM-11): el script de T5-03 cubre RF-02. En pausa, con P1 y P2 hechas en la rama `t6-11-importacion-admin`, sin fusionar. El criterio de `maxDuration` del reintento pasa a T6-07.

Fase F6 · Tamaño **S** · Responsable: Agente · Depende de: **T5-04, T6-09**

**Referencias:** RF-02 · RF-37

**Alcance:** Botón de importación y presentación del informe.

**Criterios de aceptación:**

- [ ] Botón «Importar correos» deshabilitado mientras su petición está en curso.
- [ ] Muestra el informe de RF-37 con la duración; explica un `config_error`.
- [ ] AT-01 y AT-04 (un responsable no ve el botón y la acción le responde «no autorizado») en E2E.
- [ ] `export const maxDuration = 300` (literal: Next solo acepta valores estáticos) en la ruta que aloja las acciones de importar y reintentar, con una prueba que lo compara con `INGEST_MAX_DURATION_SECONDS` de `src/server/actions/ingest-config.ts` (criterio que T5-04 no pudo cumplir sin esta pantalla).

**Pruebas:** AT-01 (E2E), AT-04 (E2E)

**Cubre:** RF-01, RF-02, RF-37, SEC-07

#### T6-12 · Formulario de alta manual

**Estado:** hecha el 23/12/2026 en el cambio T6-12 (`changes/T6-12-formulario-alta-manual/`).

Fase F6 · Tamaño **S** · Responsable: Agente · Depende de: **T5-05, T6-01, T6-03**

**Referencias:** RF-12 · RF-23

**Alcance:** Pantalla `/admin/tickets/new`.

**Criterios de aceptación:**

- [ ] Campos etiquetados con sus límites y errores por campo; sin selector de categoría.
- [ ] Al crear, lleva al detalle con su clasificación o como «Sin clasificar».
- [ ] AT-12 y AT-26 en E2E.

**Pruebas:** AT-12 (E2E), AT-26 (E2E)

**Cubre:** RF-05, RF-12, RF-23

#### T6-13 · Acciones de revisión del detalle: confirmar y asignar

Fase F6 · Tamaño **S** · Responsable: Agente · Depende de: **T3-12, T6-07**

**Fuera del MVP** (DM-02): 3.ª en el orden de [MVP_SCOPE](MVP_SCOPE.md) §3.1, con T3-04 y T3-12. Recoge lo que CHG-001 recortó de T6-07.

**Referencias:** RF-31 · RF-32 · D-02 · D-03

**Alcance:** Botones del administrador en el detalle para confirmar una clasificación de baja confianza y para asignar a mano la categoría de un ticket «Sin clasificar».

**Criterios de aceptación:**

- [ ] Solo administrador: «Confirmar» en tickets con baja confianza; «Asignar categoría» solo en «Sin clasificar».
- [ ] Rellena el hueco de componente que deja T6-07, sin editar sus ficheros.
- [ ] AT-27 y la parte de confirmar de AT-28 en E2E.

**Pruebas:** AT-27 (E2E), AT-28 (E2E, parte: confirmar)

**Cubre:** RF-31, RF-32


### F7. Integration & quality

#### T7-01 · Cierre de la suite de aceptación automatizada

Fase F7 · Tamaño **M** · Responsable: Agente · Depende de: **T1-07, T2-14, T4-11, T5-03, T6-05, T6-07, T6-08, T6-10, T6-11, T6-12**

**Fuera del MVP** (DM-11): la sustituye una ejecución de CI en verde sobre `main` antes de desplegar (T8-05).

**Referencias:** ACCEPTANCE_TESTS §1 a §9 · TEST_PLAN §6

**Alcance:** Comprobar que las pruebas automáticas del MVP existen, se trazan por id y pasan de forma estable.

**Criterios de aceptación:**

- [ ] Un script lista los `AT-xx` y `TP-xx` presentes en `tests/` y falla si falta alguno de los automatizables del MVP de TEST_PLAN §3: todos salvo las partes que TEST_PLAN asigna solo a tareas fuera del MVP (AT-27, la parte de confirmar de AT-28, TP-08 y TP-09).
- [ ] Las AT automáticas del MVP en verde en CI: las 40 salvo AT-27 y la parte de confirmar de AT-28 (DM-02).
- [ ] Tres ejecuciones seguidas sin fallos intermitentes; los que aparezcan se corrigen, no se desactivan.

**Pruebas:** AT-01 a AT-37 y AT-41 a AT-43, las automáticas del MVP (sin AT-27 ni la parte de confirmar de AT-28)

**Cubre:** Habilitadora (sin requisito propio)

#### T7-02 · Auditoría de seguridad

Fase F7 · Tamaño **S** · Responsable: Agente · Depende de: **T7-01**

**Fuera del MVP** (DM-03): 1.ª en el orden de [MVP_SCOPE](MVP_SCOPE.md) §3.1. Se hace después del despliegue de producción (T8-05) como orden, no como dependencia: una tarea no depende de otra de una fase posterior (TRACEABILITY_MATRIX §1.3).

**Referencias:** SECURITY_SPEC §1 a §8 · TEST_PLAN §4

**Alcance:** Revisión punto por punto de los controles SEC-01 a SEC-19 con evidencia.

**Criterios de aceptación:**

- [ ] TP-04 en verde sobre todas las funciones finales.
- [ ] TP-10: todas las Server Actions comprueban sesión y rol antes de tocar la base de datos o el modelo.
- [ ] Tabla de TEST_PLAN §4 completada en el PR con el enlace a la prueba o fichero que demuestra cada control.
- [ ] `npm audit` sin hallazgos altos ni críticos.

**Pruebas:** TP-04, TP-10, TP-14

**Cubre:** SEC-01, SEC-02, SEC-03, SEC-06, SEC-07, SEC-16

#### T7-03 · Accesibilidad y navegadores

Fase F7 · Tamaño **S** · Responsable: Agente · Depende de: **T7-01**

**Fuera del MVP** (DM-03): 4.ª en el orden de [MVP_SCOPE](MVP_SCOPE.md) §3.1. Mientras tanto, cada pantalla se revisa sin axe según DEFINITION_OF_DONE §3.4. Necesita antes un cambio de tipo `deps` que instale `@axe-core/playwright`, que no está en `package.json` (DP-15).

**Referencias:** RNF-11 · RNF-14

**Alcance:** Comprobaciones automáticas de accesibilidad y de compatibilidad.

**Criterios de aceptación:**

- [ ] TP-08: axe sin infracciones serias ni críticas en login, tablero, detalle, administración y alta.
- [ ] TP-09: los flujos de humo pasan en Chromium, Firefox y WebKit.

**Pruebas:** TP-08, TP-09

**Cubre:** RNF-11, RNF-14

#### T7-04 · Validación con el pool (AT-39)

**Estado:** hecha el 23/12/2026 en el cambio T7-04 (`changes/T7-04-validacion-pool-ensayo/`), con una sola ejecución con el modelo real: 50 de 50 clasificados y acertados, `MAIL-017` en `acceso` y «Nuevo»; resultado y matriz en el README. D-07 medida con el pool.

Fase F7 · Tamaño **S** · Responsable: Agente con la clave de Dani · Depende de: **T4-13**

**Se ejecuta en un solo cambio con T7-05** (DM-11): el cambio toma el id `T7-04`, con una sola ejecución con el modelo real. El acierto se cuenta sobre la base local tras importar (ficha de T7-05), y la matriz de confusión se saca de esa misma comparación, sin otra ejecución.

**Referencias:** AI_SPECIFICATION §9 · AT-39 · D-07

**Alcance:** Medir una sola vez el clasificador final contra la clasificación esperada del pool.

**Criterios de aceptación:**

- [x] Una ejecución con el modelo y el prompt finales: ≥ 45 de 50 y `MAIL-017` en `acceso`.
- [x] Si no llega: análisis por tipo de error, corrección de una regla general, casos sintéticos nuevos, AT-38 otra vez y solo entonces AT-39 (máximo 2 ciclos antes de escalar a Dani). (No hizo falta.)
- [x] Resultado y matriz de confusión en el README; D-07 queda cerrada.

**Pruebas:** AT-39, AT-11 (EVAL)

**Cubre:** RF-11, SEC-10

#### T7-05 · Ensayo general local con el modelo real

**Estado:** hecha el 23/12/2026 en el cambio T7-04 (`changes/T7-04-validacion-pool-ensayo/`), con una sola ejecución con el modelo real: 50 de 50 clasificados y acertados, `MAIL-017` en `acceso` y «Nuevo»; resultado y matriz en el README. La duración fue de 12,3 min por el ritmo del plan gratuito (desviación, `08-completion.md` §5); falta alinear el umbral de 120 s en los documentos.

Fase F7 · Tamaño **S** · Responsable: Agente con la clave de Dani · Depende de: **T5-03, T7-04** (no espera a T7-01, DM-04)

**Se ejecuta en el cambio de T7-04** (DM-11). La importación de este ensayo es la única ejecución: el acierto de AT-39 se cuenta comparando `model_category_code` de la base local con `tests/fixtures/pool-expected.json`.

**Referencias:** RNF-10 · RNF-13 · ARCHITECTURE §9

**Alcance:** Reproducir en local la importación de producción con el modelo real antes de desplegar.

**Criterios de aceptación:**

- [x] Base local recién creada y seed; `npm run import:emails` en modo `live`.
- [x] 50 de 50 clasificados, 0 fallidos y la duración anotada según el informe (no bloquea si pasa de 120 s por el ritmo del plan gratuito, DA-4 de CHG-013); `MAIL-017` en `acceso` y en «Nuevo».
- [x] Logs revisados: sin asuntos, cuerpos ni respuestas (REV-02); consumo anotado.

**Pruebas:** REV-02

**Cubre:** RF-06, RF-11, RNF-10, RNF-13


### F8. Production deployment

#### T8-01 · Proyecto Supabase de producción

**Estado:** hecha el 23/12/2026 (cambio `changes/T8-01-supabase-produccion-y-migraciones/`; hecha a mano por Dani, evidencia en `evidencia-produccion.md`; proyecto creado el 21/12/2026 en `eu-central-1`).

Fase F8 · Tamaño **S** · Responsable: Dani · Depende de: **T2-06** (DM-11)

**Referencias:** ARCHITECTURE §8 · SECURITY_SPEC §2 · DEPLOYMENT_PLAN §5 · DP-11 · R-01

**Alcance:** Crear el proyecto Supabase Free lo más tarde posible para no consumir la ventana de pausa: en paralelo al resto de tareas, no después (DM-04, DM-11).

**Criterios de aceptación:**

- [ ] Región elegida según la disponibilidad en ese momento, con Frankfurt como preferencia (DP-11), y anotada en el README.
- [ ] Registro público y acceso anónimo desactivados en Auth (en local, `supabase/config.toml` con CLI 3.7.0).
- [ ] Postgres 17, la misma versión mayor que la base local (`db.major_version` de `supabase/config.toml`).
- [ ] Política de contraseñas de Auth decidida para producción: la local usa los valores por defecto del CLI (`minimum_password_length = 6`, sin requisitos), que no deben copiarse sin revisar.
- [ ] Ningún `supabase db push` antes de que T2-06 esté fusionada: hasta entonces las tablas conservan los privilegios por defecto de Supabase.
- [ ] Claves `sb_publishable_…` y `sb_secret_…` generadas; contraseña de la base de datos en un gestor de contraseñas.
- [ ] Fecha de creación anotada para vigilar R-01.

**Pruebas:** Sin prueba propia: la verifican las tareas que dependen de ella (ver criterios).

**Cubre:** RNF-06, SEC-05

#### T8-02 · Migraciones en producción

**Estado:** hecha el 23/12/2026 (cambios `changes/T8-01-supabase-produccion-y-migraciones/` y `changes/T8-05-registro-produccion/`): las diez migraciones aplicadas en producción, VER-04, TP-04 en solo lectura, VER-08 con su salida literal (422, registro desactivado) y nada creado desde el panel, según Dani.

Fase F8 · Tamaño **S** · Responsable: Dani + agente · Depende de: **T8-01**

**Referencias:** DATA_MODEL §8 · DEPLOYMENT_PLAN §4 · RNF-02

**Alcance:** Aplicar las migraciones con Supabase CLI y verificar el esquema.

**Criterios de aceptación:**

- [x] `supabase link` y `supabase db push`; `supabase migration list` igual que en local (VER-04).
- [x] Consultas de TP-04 ejecutadas contra producción en solo lectura, en verde.
- [x] `signUp` con la clave publicable rechazado en producción (VER-08).
- [x] Nada creado desde el panel.

**Pruebas:** VER-04, VER-08, TP-04 (producción)

**Cubre:** RNF-02, SEC-01, SEC-02, SEC-03, SEC-05

#### T8-03 · Seed de producción

**Estado:** hecha el 23/12/2026 (cambio `changes/T8-05-registro-produccion/`): seed ejecutado por Dani en producción, cuatro categorías con su responsable, cinco perfiles y los cinco usuarios entran. Las variables se cargaron solo en la sesión de PowerShell, sin fichero (desviación del primer criterio, sin riesgo añadido).

Fase F8 · Tamaño **S** · Responsable: Dani · Depende de: **T8-02**

**Referencias:** DATA_MODEL §7 · DEPLOYMENT_PLAN §6

**Alcance:** Crear los cinco usuarios demo y las categorías en producción.

**Criterios de aceptación:**

- [x] `npm run seed` con las variables de producción en un fichero local no versionado que se borra al terminar.
- [x] Los 5 usuarios inician sesión; las 4 categorías tienen el responsable correcto.

**Pruebas:** Sin prueba propia: la verifican las tareas que dependen de ella (ver criterios).

**Cubre:** RF-13, RF-26

#### T8-04 · Configuración de Vercel para producción

**Estado:** hecha el 23/12/2026 (cambio `changes/T8-04-region-vercel-produccion/`; la parte de código es la región `fra1` en `vercel.json` y el README; las variables y el límite de 5 USD los configuró Dani en los paneles).

Fase F8 · Tamaño **S** · Responsable: Dani · Depende de: **T1-08, T4-12, T8-01**

**Referencias:** ARCHITECTURE §7 · SECURITY_SPEC §4 · DEPLOYMENT_PLAN §2 · DP-11

**Alcance:** Variables de entorno, región y control de gasto del proyecto Vercel.

**Criterios de aceptación:**

- [ ] Variables de ARCHITECTURE §7 según la matriz de DEPLOYMENT_PLAN §2; las secretas solo en Production (VER-01).
- [ ] `CLASSIFIER_MODE=live` y `CLASSIFIER_MODEL` elegido; AI Gateway por OIDC, sin `AI_GATEWAY_API_KEY` en Vercel.
- [ ] Región de funciones fijada en `vercel.json` en la disponible más cercana a la de Supabase (VER-05) y anotada en el README.
- [ ] Límite de gasto o alerta de AI Gateway revisado (VER-03).

**Pruebas:** VER-01, VER-03, VER-05

**Cubre:** RNF-03, RNF-05, SEC-09, SEC-17

#### T8-05 · Despliegue de producción

**Estado:** hecha el 23/12/2026 (cambio `changes/T8-05-registro-produccion/`): despliegue de `main` en Vercel, TP-03 contra la URL pública (4 de 4) y primera clasificación real por OIDC sin `AI_GATEWAY_API_KEY`, tras corregir el valor antiguo de `CLASSIFIER_MODEL`. La evidencia no recoge un dato de CI aparte: la exige la fusión a `main`.

Fase F8 · Tamaño **S** · Responsable: Dani + agente · Depende de: **T1-07, T2-14, T4-11, T5-03, T6-05, T6-07, T6-08, T6-10, T6-12, T7-05, T8-03, T8-04** (sin T6-11 ni T7-01, DM-11; sin T7-02 ni T7-03, DM-03)

**Referencias:** DEPLOYMENT_PLAN §7 · RNF-04

**Alcance:** Desplegar `main` en producción tras pasar las puertas de calidad.

**Criterios de aceptación:**

- [x] Despliegue desde `main` con CI en verde y la configuración validada al arrancar.
- [x] TP-03 contra la URL pública: cabeceras presentes.
- [x] Inicio de sesión correcto con los 5 usuarios.

**Pruebas:** TP-03 (producción)

**Cubre:** RNF-04, RNF-06, SEC-12

#### T8-06 · Importación del pool en producción

**Estado:** hecha el 23/12/2026 (cambio `changes/T8-05-registro-produccion/`): 50 creados, 50 clasificados, 0 fallidos, volcado fuera del repositorio y logs sin contenido de correos. Desviación aceptada con DA-4 de CHG-013: la importación tardó 12 min 18 s (737 526 ms) por el ritmo del plan gratuito. La línea `Destino:` no se conservó: el destino se comprobó de forma indirecta (comprobación previa de la URL y datos en producción).

Fase F8 · Tamaño **S** · Responsable: Dani · Depende de: **T5-06, T8-05**

**Referencias:** RF-06 · RNF-10 · DEPLOYMENT_PLAN §6 · DP-12

**Alcance:** Importar y clasificar los 50 correos en producción y guardar una copia de los datos.

**Criterios de aceptación:**

- [x] Importación por terminal (`npm run import:emails`, `live`) contra producción: el destino impreso es el de producción; 50 creados, 50 clasificados, 0 fallidos y la duración anotada según el informe; si pasa de 120 s por el ritmo del plan gratuito no bloquea (DM-11, DA-4 de CHG-013).
- [x] Si hay fallidos: «Reintentar» hasta dejar 0 «Sin clasificar».
- [x] Volcado `supabase db dump --data-only` guardado fuera del repositorio (VER-06).
- [x] Salida del script y logs de Vercel revisados sin contenido de correos (REV-02).

**Pruebas:** VER-06, REV-02

**Cubre:** RF-01, RF-06, RNF-10, RNF-13

#### T8-07 · Pruebas de humo en producción (AT-40)

**Estado:** hecha el 23/12/2026 (cambio `changes/T8-05-registro-produccion/`), **a mano**: no existe prueba automática de AT-40 (solo `TP-20`); automatizarla queda como mejora posterior a la entrega. 52 tickets (50 de correo y 2 manuales de prueba), 0 sin clasificar.

Fase F8 · Tamaño **S** · Responsable: Dani + agente · Depende de: **T8-06**

**Referencias:** ACCEPTANCE_TESTS AT-40 · DEPLOYMENT_PLAN §8

**Alcance:** Ejecutar el proyecto `smoke` contra la URL pública.

**Criterios de aceptación:**

- [x] AT-40 en verde; el movimiento de prueba se deshace al terminar.
- [x] 0 tickets «Sin clasificar»; cada responsable ve solo los suyos.

**Pruebas:** AT-40

**Cubre:** RF-06, RNF-04, RNF-06, RNF-10, RNF-14, SEC-01, SEC-12

#### T8-08 · README final y entrega

**Estado:** hecha el 23/12/2026 en el cambio T8-08 (`changes/T8-08-readme-final/`).

Fase F8 · Tamaño **S** · Responsable: Agente + revisión de Dani · Depende de: **T8-07**

**Referencias:** PRODUCT_SPEC §10 · ACCEPTANCE_TESTS §10 · analisis/04-decisiones.md · analisis/03-ambiguedades-y-supuestos.md

**Alcance:** Completar el README con todo lo que pide el entregable y cerrar la lista de ACCEPTANCE_TESTS §10.

**Criterios de aceptación:**

- [ ] Todas las secciones de PRODUCT_SPEC §10 (arranque, credenciales, modelo y motivo, prompt y esquema, baja confianza, decisiones D-01 a D-07, supuestos, uso de asistentes, fuera de alcance, con más tiempo).
- [ ] «Qué he dejado fuera» lista las tareas de [MVP_SCOPE](MVP_SCOPE.md) §3 que no se hayan hecho al entregar, cada una con su motivo.
- [ ] Resultados de AT-38 y AT-39, URL pública, regiones de Supabase y Vercel (DP-11) y lo que quedaría pendiente para un uso real según SECURITY_SPEC §5 (acuerdo de tratamiento, región, retención).
- [ ] Nota sobre la pausa de Supabase Free tras 7 días de inactividad (R-01, DP-13) en el README y en el correo de entrega.
- [ ] Lista de ACCEPTANCE_TESTS §10 marcada; historial de commits revisado (REV-01).

**Pruebas:** REV-01

**Cubre:** RNF-07

#### T8-09 · Comprobación del día de entrega

Fase F8 · Tamaño **S** · Responsable: Dani · Depende de: **T8-08**

**Referencias:** D-06 · R-01 · DP-13 · DEPLOYMENT_PLAN §10

**Alcance:** Comprobación de cinco minutos justo antes de entregar.

**Criterios de aceptación:**

- [ ] Proyecto Supabase activo, URL carga e inicio de sesión correcto el mismo día de la entrega (VER-07).

**Pruebas:** VER-07

**Cubre:** RNF-04


### F9. Opcionales (C)

#### T9-01 · Pantalla de aciertos del modelo (RF-41)

Fase F9 · Tamaño **M** · Responsable: Agente · Depende de: **T7-01**

**Fuera del MVP** (opcional, DM-01): 2.ª en el orden de [MVP_SCOPE](MVP_SCOPE.md) §3.1. Trae una migración nueva, así que Dani aplica `supabase db push` en producción antes de fusionarla (MR-03).

**Referencias:** RF-41 · DATA_MODEL §4 (`model_accuracy`) · D-03

**Alcance:** Vista `model_accuracy` y pantalla `/admin/accuracy`.

**Criterios de aceptación:**

- [ ] Vista con `security_invoker`; excluye `manual_assignment`.
- [ ] Pantalla con número y porcentaje de corregidos por categoría.
- [ ] Prueba nueva AT-44 propuesta en TEST_PLAN §3.3.

**Pruebas:** AT-44

**Cubre:** RF-41

#### T9-02 · Cambio de responsable de una categoría (RF-42)

Fase F9 · Tamaño **M** · Responsable: Agente · Depende de: **T7-01**

**Fuera del MVP** (opcional, DM-01): 5.ª en el orden de [MVP_SCOPE](MVP_SCOPE.md) §3.1. Trae una migración nueva, así que Dani aplica `supabase db push` en producción antes de fusionarla (MR-03).

**Referencias:** RF-42 · DATA_MODEL §5.2 (`set_category_owner`) · A-16 · INV-07

**Alcance:** Función `set_category_owner` y control en la vista de administración.

**Criterios de aceptación:**

- [ ] Solo administrador; exige perfil con rol `owner`; no mueve tickets existentes.
- [ ] Prueba nueva AT-45 propuesta en TEST_PLAN §3.3; AT-14 sigue en verde.

**Pruebas:** AT-45

**Cubre:** RF-42

#### T9-03 · Resumen de una línea (RF-43)

Fase F9 · Tamaño **M** · Responsable: Agente · Depende de: **T7-04**

**Fuera del MVP** (opcional, DM-01): solo tiene sentido antes de la importación de producción (T8-06), porque los tickets importados no se reclasifican; si no cabe antes, se descarta ([MVP_SCOPE](MVP_SCOPE.md) §3.1).

**Referencias:** RF-43 · AI_SPECIFICATION §11

**Alcance:** Campo `resumen` en el esquema con prompt `clasificador-v2`.

**Criterios de aceptación:**

- [ ] Solo se activa si AT-38 y AT-39 no empeoran con `clasificador-v2`.
- [ ] Prueba nueva AT-46 propuesta en TEST_PLAN §3.3.

**Pruebas:** AT-46

**Cubre:** RF-43

## 4. Lo que no tiene tarea

| Elemento | Motivo |
| --- | --- |
| RF-44, tiempo real | Prioridad W en [FUNCTIONAL_REQUIREMENTS](FUNCTIONAL_REQUIREMENTS.md) §7. |
| D-01 y D-06 | Las decisiones dicen expresamente que no generan tarea de desarrollo. D-06 solo deja la comprobación de T8-09. |
| Prioridad, SLA, adjuntos, ingesta real de buzón | Fuera de alcance en [PRODUCT_SPEC](PRODUCT_SPEC.md) §4.3. |
| CSP completa con nonces | Riesgo aceptado en [SECURITY_SPEC](SECURITY_SPEC.md) §9; va a «qué haría con más tiempo» del README (T8-08). |
