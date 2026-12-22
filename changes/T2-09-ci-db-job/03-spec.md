# Especificación · T2-09 · Job de CI con base de datos

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Que cada PR y cada push a una rama distinta de `main` ejecute las pruebas de base de datos en GitHub Actions, con una pila Supabase local levantada en el runner y solo con las claves locales que ella genera, y que Dani pueda marcar ese check como obligatorio para fusionar en `main`. Contexto en `01-discovery.md`; impacto en `02-impact.md`.

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RNF-02 | Migraciones y seed reproducibles | Existente (no cambia) | NON_FUNCTIONAL / FUNCTIONAL_REQUIREMENTS |
| AT-41 | `db reset` y seed sobre una base vacía recrean el esquema y las pruebas DB pasan | Existente (no cambia) | ACCEPTANCE_TESTS |
| HT-30 | Prueba del harness que lee el texto de `db.yml` | Nuevo | HARNESS_SPEC §12 (§7 de este fichero) |
| HV-06 | Validación manual del check `db` en el PR | Nuevo | HARNESS_SPEC §12 (§7 de este fichero) |

## 3. Criterios de aceptación

HT-30 es `scripts/harness/test/ci-db.test.ts`: lee el texto de `db.yml` (sin dependencias nuevas, DP-15) con la función `checkDb(texto, referencia)`, igual que `ci-quality.test.ts` con HT-29, y la prueba con el fichero real y con textos de ejemplo defectuosos. AT-41 es de nivel DB (CI): sus pruebas son las de `tests/db/` de T2-07, que el job ejecuta, y figura en CA-6 con HV-06; en CA-1 a CA-4 se cita como la prueba de fondo que el job pone en marcha, mientras que las pruebas de texto de HT-30 se titulan `HT-30 …`. Los criterios de la ficha de TASK_BREAKDOWN (instala la CLI y ejecuta `supabase start`, `db reset`, el seed y `test:db`; obligatorio para fusionar; solo claves locales) son CA-1, CA-3, CA-6 y CA-7.

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado `.github/workflows/db.yml`, cuando se lee, entonces `supabase/setup-cli@v3` con `version: 3.7.0` aparece antes de todos los pasos `run`, y estos son, en este orden, `npm ci`, `supabase start`, `supabase db reset` y `npm run test:db`. | AT-41, HT-30 | U |
| CA-2 | Dado `db.yml`, cuando se lee, entonces el job se llama `db`, hay `cache: npm` y `node-version: 24`, las versiones de `actions/checkout` y `actions/setup-node` son las de `harness.yml`, `permissions` es solo `contents: read`, el checkout lleva `persist-credentials: false`, hay `timeout-minutes: 20`, se dispara en `pull_request` y en `push` con `branches-ignore: [main]` sin filtro de rutas (un check obligatorio tiene que informar siempre), el grupo de `concurrency` incluye `github.event_name` y el checkout usa `ref: ${{ github.event.pull_request.head.sha || github.sha }}`. | AT-41, HT-30 | U |
| CA-3 | Dado `db.yml`, cuando se lee, entonces no contiene `secrets.`, `AI_GATEWAY`, `ANTHROPIC` ni `OPENAI`, ni un bloque `env:`, ni `continue-on-error`, ni `supabase link`, `db push`, `--linked` o `--db-url`, de modo que el job solo puede usar las claves locales que genera `supabase start` en el runner. | AT-41, HT-30 | U |
| CA-4 | Dado un texto de workflow que omite `supabase db reset`, cambia el orden de los pasos, usa otra versión de la CLI, define `env:`, usa un secreto o `continue-on-error`, apunta a un proyecto remoto, filtra por rutas, quita `pull_request`, ensancha los permisos, llama al job de otra forma, deja la CLI sin versión fija (`latest`), la coloca después de `supabase start` o cambia el `ref` del checkout, cuando se evalúa, entonces `checkDb` devuelve un fallo para cada defecto. | AT-41, HT-30 | U |
| CA-5 | Dado el repositorio al terminar este cambio, entonces `harness.yml` conserva sus jobs `harness-consistency` y `harness-ready`, `quality.yml` conserva su job `quality` y la suite completa del harness pasa; `git diff origin/main...HEAD` no toca `tests/db/`, `supabase/` ni `src/` (se anota en `07-verification.md`). | HT-30, TP-19 | U |
| CA-6 | Dado un push de este cambio a GitHub, cuando corre `db`, entonces el check termina en verde con los cuatro pasos de CA-1 y `test:db` pasa en el runner (`supabase db reset` y seed sobre una base vacía); se anota la duración del run. | AT-41, HV-06 | REV |
| CA-7 | Dado el repositorio, cuando termina este cambio, entonces el check `db` figura como obligatorio en el ruleset de `main`. | VER-09, HV-06 | REV |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Un fichero y un job por workflow: `db.yml` con el job `db` (DM-06). | Evita editar el mismo fichero en paralelo con T2-14 y T6-03, y los checks tienen un nombre propio. | Añadir el job a `quality.yml`. |
| DD-2 | `db.yml` copia los disparadores, el grupo de concurrencia (con `github.event_name`), los permisos y el checkout de `quality.yml`. | Lo aprendido en T1-06: un run cancelado bloquea el check obligatorio. | Disparadores propios. |
| DD-3 | `checkDb` lee texto, sin parser YAML, y sigue el patrón de `checkQuality`. | DP-15: sin dependencias nuevas. | Añadir una librería de YAML. |
| DD-4 | El job no define ninguna variable: `npm run test:db` obtiene la URL y las claves de `supabase status -o env` en su `globalSetup`. | Las claves son las locales del runner y no se escriben en ningún fichero; `supabase start` puede mostrarlas en su log, y son las claves por defecto de la pila local, sin valor fuera del runner (HV-06 lo comprueba). | Pasar las variables por `env:`. |
| DD-5 | Los tres pasos de Supabase usan los valores por defecto, igual que en local. | Misma pila en el portátil y en CI; un diagnóstico más simple. | Excluir contenedores con `-x` (DA-2). |

## 5. Contratos

Usa C-02 (arnés de pruebas DB, congelado y fusionado con T2-07). No crea ni cambia ningún contrato.

## 6. Fuera de alcance

- Los jobs E2E y de humo: T2-14 y T6-03.
- Marcar el check como obligatorio en GitHub: lo hace Dani en el ruleset (VER-09), igual que con `quality`.
- Acelerar el arranque de Supabase (caché de imágenes, exclusiones): se anota como trabajo nuevo si el job pasa de unos 6 minutos.
- Cambios en las pruebas de `tests/db/`, en `supabase/` o en `src/`.

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/HARNESS_SPEC.md` | Borrador v1.10 | Borrador v1.11 | §10: `db.yml` con el job `db` y el ruleset con `quality` y `db`; §12: HT-30 y HV-06 nuevos. |

## 8. Decisiones abiertas

> **DA-1.** ¿`supabase db reset` y el seed van como pasos propios del workflow? **Propuesta:** `supabase db reset` como paso propio, para ver un fallo de migraciones aislado en el log, y el seed dentro de `npm run test:db`, cuyo `globalSetup` recrea la base otra vez y siembra con el mismo código que `npm run seed` (T2-07, CA-6). Así AT-41 se cumple con una sola fuente del seed. Coste: la base se recrea dos veces en el job (el paso propio y el `globalSetup`); el paso propio solo sirve para aislar un fallo de migraciones en el log. Alternativa: un paso propio `npm run seed` con las variables sacadas de `supabase status`, que duplica el seed y obliga a pasar claves entre pasos.

> **DA-2.** ¿Se excluyen contenedores de Supabase para arrancar antes? **Propuesta:** no, `supabase start` sin `-x`, igual que en local; la primera ejecución en GitHub dirá cuánto tarda, y si pasa de unos 6 minutos se propone una tarea con la lista de exclusiones probada en el runner. Alternativa: excluir `studio`, `imgproxy`, `edge-runtime`, `logflare`, `vector`, `supavisor` y `mailpit` desde el principio, que ahorra descargas pero no se puede probar en local sin parar la pila compartida de los carriles.

> **DA-3.** ¿Qué versión de la CLI y de la acción se fijan? **Propuesta:** `supabase/setup-cli@v3` con `version: 3.7.0`, la versión con la que se probó el repositorio (README) y que tiene `supabase status -o env`; la acción por versión mayor, como `actions/checkout@v7`. Es una acción de terceros con etiqueta mutable: el riesgo queda acotado por los permisos mínimos y la ausencia de secretos. Alternativa: fijarla por SHA de commit, más seguro pero con mantenimiento manual. Alternativa: `version: latest`, que se actualiza sola y puede romper el job sin que cambie el código.

> **DA-4.** ¿El check se llama `db`? **Propuesta:** sí, un job `db` en `db.yml`, para que el ruleset de `main` pida `quality` y `db` con nombres cortos y distintos. Alternativa: `database` o `db-tests`.

> **DA-5.** ¿Se imprimen diagnósticos si el job falla? **Propuesta:** no; `supabase status` imprimiría las claves locales y los logs de contenedores no aportan a una prueba que falla con su propio informe. Si el arranque falla de forma sistemática en GitHub, se añade un paso `if: failure()` con `docker ps -a`, sin claves, en una tarea nueva. Alternativa: añadirlo ya.

> **DA-6.** ¿Debe `security_review` ser `required` en este cambio? **Propuesta:** `not-required` (HARNESS_SPEC §3.3.1: no cita un SEC crítico ni toca las rutas que la exigen; el workflow no tiene secretos ni permisos de escritura) y revisión de seguridad del workflow dentro del `code-reviewer`. Alternativa: `required`, con `security-reviewer`; hoy el CLI solo la sube si el impacto cita un SEC crítico, así que exigiría ampliar el impacto con uno.
