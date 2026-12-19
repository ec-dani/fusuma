# Especificación · T1-09 · Guía para agentes en el repositorio

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Dejar el harness que ya está en `main` validado y alineado con su especificación: suite HT en verde también en Windows, guardas MCP de Supabase y Vercel de solo lectura (HR-25), `.gitattributes` protegido como fichero del harness, `CLAUDE.md` con lo que pide la ficha de T1-09 y la documentación de Next instalada, el backlog con el estado real de T1-02 y T1-09, y evidencia manual de HV-01 y HV-02. Contexto y problema: [01-discovery.md](01-discovery.md); impacto: [02-impact.md](02-impact.md).

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RNF-07 | Historial de commits pequeños y descriptivos. `CLAUDE.md` enlaza la convención (DP-08). | Existente | FUNCTIONAL_REQUIREMENTS |
| HR-25 | Push y PR con puerta; operaciones remotas de Supabase y Vercel nunca. Se concreta como lista blanca de lectura para las herramientas MCP de los dos plugins. | Modificado | HARNESS_SPEC §7 |
| HR-22 | Zonas de escritura. La zona harness incluye `.gitattributes`. | Modificado (vía §11) | HARNESS_SPEC §7, §11 |
| HR-09 | El harness solo cambia en un cambio de tipo `harness`. | Existente | HARNESS_SPEC §2 |
| HR-23 | Guarda de Bash; sus pruebas (HT-09) pasan con rutas de Windows. | Existente | HARNESS_SPEC §7 |

## 3. Criterios de aceptación

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado un agente que empieza una tarea, cuando lee `CLAUDE.md`, entonces encuentra cómo localizar la ficha en TASK_BREAKDOWN y leer todas sus referencias por id antes de tocar nada. | REV-03 (HV-03) | REV |
| CA-2 | Dado `CLAUDE.md`, cuando se busca la lista de contratos congelados, entonces aparecen C-01 a C-10 con su nombre según IMPLEMENTATION_PLAN §5 y la prohibición de cambiarlos sin actualizar antes su especificación en un cambio aprobado. | REV-03 (HV-03) | REV |
| CA-3 | Dado `CLAUDE.md`, cuando se busca la Definition of Done y la convención de commits, entonces hay un enlace a `docs/DEFINITION_OF_DONE.md` y a DP-08 (IMPLEMENTATION_PLAN §7). | REV-03 (HV-03) | REV |
| CA-4 | Dado `CLAUDE.md`, cuando un agente va a escribir código de Next.js, entonces la guía le remite a `node_modules/next/dist/docs/` de la versión instalada, sin importar `AGENTS.md` ni su bloque de actualizaciones. | REV-03 (HV-03) | REV |
| CA-5 | Dada la guarda de Bash con su contexto construido con rutas de la plataforma (POSIX o `D:\…`), cuando se ejecutan los casos de HT-09 y HT-19 en Windows y en Linux, entonces pasan todos sin cambiar ni quitar ninguna aserción. | TP-19 (HT-09) | U |
| CA-6 | Dada la suite del harness, cuando se ejecuta `node --test "scripts/harness/test/*.test.ts"` en esta máquina Windows y en el job `harness-consistency` de CI (Linux), entonces todas las pruebas pasan, con 0 fallidas y 0 omitidas. | TP-19 (HT-09, HT-19, HT-20) | U |
| CA-17 | Dada HT-17, cuando se ejecuta en Linux o macOS, entonces falla si el p95 de 12 llamadas al hook de escritura llega a 500 ms; cuando se ejecuta en Windows, entonces mide las mismas 12 llamadas, publica p50 y p95 como diagnóstico de la prueba y no falla por tiempo. Las mediciones de Windows se anotan en `07-verification.md` como información, no como criterio. | TP-19 (HT-17) | U |
| CA-7 | Dada cada una de las 12 herramientas MCP de Vercel que HR-25 lista por su nombre exacto, cuando pasa por la guarda MCP, entonces se permite. | TP-19 (HT-20) | U |
| CA-8 | Dada una herramienta MCP de Vercel que no está en esa lista, incluidas lecturas fuera de ella (`list_access_groups`, `get_bypass_ip`, `get_project`, `list_projects`, `get_team`, `list_teams`), un nombre inventado con prefijo de lectura (`get_project_vars`), `put_page_integrity_config`, `modify_team_firewall_config_draft`, `upload_file`, `sandbox_desktop_run`, `generate_ai_gateway_image`, `get_or_create_drive`, `get_access_to_vercel_url`, las que pueden devolver secretos o generar enlaces (`get_project_env`, `filter_project_envs`, `get_shared_env_var`, `get_global_config_token`, `list_global_config_tokens`, `list_feature_flag_sdk_keys`, `get_project_deletion_link`) y un nombre inventado, cuando pasa por la guarda MCP, entonces se deniega con motivo que cita DP-16 y dice que las operaciones de Vercel las hace Dani. | TP-19 (HT-20) | U |
| CA-9 | Dada la lista blanca de Supabase y las reglas de GitHub de HR-25, cuando se ejecuta HT-19 y HT-20, entonces su comportamiento no cambia: `execute_sql` y `apply_migration` siguen denegadas, `list_tables` permitida, `merge_pull_request` denegada. | TP-19 (HT-20) | U |
| CA-10 | Dado un cambio activo de tipo distinto de `harness`, cuando se intenta escribir `.gitattributes` con Write o por shell, entonces se deniega como zona harness; en un cambio `harness` en `implementation` con aprobación válida y tarea en curso, se permite. El motivo de la denegación nombra `.gitattributes` entre los ficheros del harness. | TP-19 (HT-07, HT-09) | U |
| CA-11 | Dado el backlog, cuando se lee la ficha de T1-02, entonces dice «hecha» con fecha y origen; y la ficha de T1-09 describe la validación del kit, conserva sus tres criterios originales y lista sus pruebas. | REV-03 (HV-03) | REV |
| CA-12 | Dada `REVISION_ARRANQUE.md`, cuando se lee su cabecera, entonces su estado dice que Dani aceptó BI-01 a BI-09 el 19/12/2026 y en qué cambio se aplicaron las pendientes (además, el comando de P6 lo comprueba). | REV-03 (HV-03) | REV |
| CA-13 | Dada HARNESS_SPEC §14 con HD-01 en el formato canónico, cuando la comprobación del harness (`check --change T1-09`) revisa un artefacto que cita HD-01, entonces HC-03 no la da por inexistente. | REV-03 (HV-03) | REV |
| CA-14 | Dada una sesión real de Claude Code en la máquina de Dani, cuando se ejecutan los pasos de HV-01 (escritura en `src/` sin aprobación denegada con HR-22, `APRUEBO T1-09` aprueba, `git push` antes de la aprobación denegado, el bloqueo se mantiene en modo auto), entonces cada paso da el resultado esperado y la captura va en el PR. | REV-03 (HV-01) | REV |
| CA-15 | Dada una sesión de Claude Code en el repositorio, cuando Dani lista skills y subagentes, abre un fichero de una ruta con regla en `.claude/rules/` y ejecuta `claude plugin validate .claude/skills`, entonces aparecen las 9 skills y los 3 subagentes del kit, la regla se carga y la validación no da errores; la captura va en el PR. | REV-03 (HV-02) | REV |
| CA-18 | Dado un cambio de tipo `harness` cuyo plan cita una TP de nivel U, cuando HC-08 busca su título, entonces lo encuentra en `tests/` o en `scripts/harness/test/`; dado un cambio de otro tipo, una prueba que solo está en `scripts/harness/test/` no cuenta y HC-08 falla. HC-08 usa la misma función que prueba HT-21 (sin duplicar la búsqueda). | TP-19 (HT-21) | U |
| CA-19 | Dadas las pruebas de `scripts/harness/test/*.test.ts`, cuando se ejecuta la prueba «TP-19 …», entonces falla si alguna usa `.only`, `.skip` o `.todo` como método de cualquier receptor (`test.skip(`, `t.skip(`…) o como opción, aunque la opción ocupe varias líneas, y pasa si no. | TP-19 | U |
| CA-20 | Dada una herramienta MCP de Supabase o Vercel cuyo nombre casa con la regla de PR de HR-25 (por ejemplo `mark_x_ready`), cuando el cambio está en `completion`, entonces se deniega por su lista blanca; la regla de PR solo permite herramientas de GitHub. | TP-19 (HT-20) | U |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Vercel MCP: lista blanca de 12 nombres exactos (HR-25), sacada de la revisión una a una del catálogo del plugin (S3, 19/12/2026); todo lo demás se deniega. Se eligieron las lecturas que el proyecto puede necesitar: documentación, despliegues y sus eventos, logs y errores de ejecución, dominios, modelos de AI Gateway (T4-12) y vulnerabilidades. Quedan fuera, entre otras, las de variables de entorno, tokens, claves, enlaces, accesos, facturación, firewall, flags, sandbox, tableros y analítica, y también `get_project`, `list_projects`, `get_team` y `list_teams`: el objeto proyecto o equipo de la API puede traer la URL de los deploy hooks, la clave de `protectionBypass`, valores de variables `plain` o el `inviteCode` (segunda pasada de `security-reviewer`; decisión de Dani del 19/12/2026). Los ids de proyecto se obtienen con `list_deployments` y `get_deployment`, que solo devuelven nombres de variables. | Con prefijos y exclusiones por palabra, una herramienta nueva con nombre de lectura (`get_project_vars`) pasaría sin revisar: era una lista negra disfrazada (comentario de Dani en la puerta; hallazgo S1 de `security-reviewer`: `SUPABASE_SECRET_KEY` está en Production y no debe llegar a la transcripción; SEC-08, SEC-09). Los nombres exactos son más simples, más seguros y se prueban uno a uno. Coste: si el plugin renombra una herramienta, deja de estar permitida hasta un cambio `harness`, que es el lado seguro. | Prefijos de lectura con exclusiones por palabra (`env`, `token`, `key`…): lista negra disfrazada. Lista negra pura: el problema de partida. |
| DD-2 | El fixture `gctx` construye `cwd`, `root` y `rel` con `path.resolve`/`path.relative` de la plataforma en lugar de `/repo/` literal. El GREEN de P1 solo toca `gctx`: ninguna aserción ni caso. | La guarda real usa `Repo.relPath` con rutas nativas; el fixture debe parecerse a ella para que HT-09 pruebe lo mismo en las dos plataformas. | Saltar las pruebas en Windows: prohibido (CLAUDE.md, relajar pruebas). |
| DD-3 | HD-01 se corrige en el documento (`> **HD-01.** Resuelta (…).`) y no en el catálogo. | Es la única decisión del repositorio con texto dentro de las negritas; el formato `> **DA-<n>.** …` de HARNESS_SPEC §3.3.3 ya es el canónico. Cero código. | Ampliar `boldRe` en `catalog.ts`: más permisivo, podría catalogar ids citados en negrita en mitad de un texto. |
| DD-4 | `CLAUDE.md` cita la documentación de Next con una línea propia; `AGENTS.md` se deja como lo genera Next y no se importa. | BI-07 aceptada: el bloque de actualizaciones de `AGENTS.md` empuja a actualizar Next, contra DP-15. | `@AGENTS.md` en `CLAUDE.md`. |
| DD-7 | HT-17 con umbral por plataforma, decidido en esta especificación: en Linux y macOS (CI) se mantiene p95 < 500 ms y bloquea; en Windows la prueba mide y publica el resultado sin umbral. No se cambia el código del hook. | Medido el 19/12/2026 en Windows: p95 = 527 ms, casi todo arranque de Node (~110 ms) y procesos `git` (~150 ms cada uno). Es coste de la plataforma, no de la lógica, y varía con la carga: como criterio daría rojos y verdes por casualidad. CI en Linux sigue protegiendo frente a regresiones reales. Comentario de Dani en la puerta del 19/12/2026. | Leer la rama de `.git/HEAD` a mano para ahorrar procesos `git`: es un parche y pone en riesgo los worktrees, donde `.git` es un fichero (§3.5). Mediana de N ejecuciones con el mismo umbral en todas las plataformas: sigue dependiendo de la carga en Windows. |
| DD-8 | HC-08 añade `scripts/harness/test/` a su búsqueda solo en cambios de tipo `harness`, y TP-19 tiene una prueba propia con ese título que comprueba que la suite no tiene `.only`, `.skip` ni `.todo`. | Descubierto al pasar a verificación (19/12/2026): HC-08 solo miraba `tests/` y ningún cambio `harness` podía cerrarse citando la suite del harness. Dani eligió esta opción mínima. La prueba TP-19 tiene contenido real: refuerza la regla de no omitir pruebas (CLAUDE.md, HC-13) en la suite del harness. | Crear un fichero en `tests/` solo con el título: rodea la comprobación. Hacer aquí también que HC-04 acepte HT/HV: más alcance; sigue como cambio aparte (DA-5). |
| DD-5 | `REVISION_ARRANQUE.md` se conserva con su estado actualizado (ver DA-3). | Es el único registro escrito de BI-01 a BI-09, que justifican el commit cero y este cambio. | Borrarlo. |

## 5. Contratos

No usa ni cambia ningún contrato C-01 a C-10 (IMPLEMENTATION_PLAN §5): solo los lista en `CLAUDE.md`. Las interfaces internas del harness que cambian (`guardMcp`, clasificación de zonas) no son contratos C-xx; las define HARNESS_SPEC (§7, §11).

## 6. Fuera de alcance

- Lo listado en [01-discovery.md](01-discovery.md) § «Fuera de alcance» (protecciones de GitHub de T1-01, ESLint y formato de T1-03, Supabase CLI, plugins, PDF del enunciado, HD-02 a HD-07).
- Cambiar el tamaño de T1-09 en TASK_BREAKDOWN o la ruta crítica de IMPLEMENTATION_PLAN §6: T1-09 no está en la ruta crítica y la validación cabe en S.
- `docs/TASK_BREAKDOWN.md` es documento de registro (HARNESS_SPEC §3.3.8): se actualiza en esta fase para que Dani lo vea en la puerta, pero no entra en el hash de la aprobación.
- `node scripts/harness/cli.ts install`, que BI-01 incluía en T1-09: Dani ya lo ejecutó tras el primer push (`core.hooksPath` apunta a `.githooks` en `.git/config`, comprobado el 19/12/2026).
- Cualquier otra herramienta MCP (GitHub, Claude Docs…) fuera de las reglas actuales de HR-25.

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/HARNESS_SPEC.md` | Borrador v1.1 | Borrador v1.2 | §1 y §4.4 con el arranque real (BI-01); HD-03 superada; HR-25 con lista blanca MCP de Supabase y Vercel; `.gitattributes` y `changes/README.md` en la zona harness (§11) y `.gitattributes` en §15; HV en el catálogo (§3.4); HT-09 con rutas de la plataforma; HT-17 con umbral por plataforma; HC-08 cuenta `scripts/harness/test/` en cambios harness (HT-21); HT-20 y HV-03 nuevas; formato de HD-01 |
| `docs/TEST_PLAN.md` | Borrador v1.2 | Borrador v1.3 | §3.2: TP-19 (suite del harness en Windows y CI) y REV-03 (validación manual HV-01 a HV-03); ver DA-5. TP-19 menciona su prueba propia en `scripts/harness/test/` |

`docs/TASK_BREAKDOWN.md` (registro) pasa de v1.2 a v1.3: T1-02 hecha; ficha de T1-09 con la validación del kit, sus criterios y pruebas.

## 8. Decisiones abiertas

> **DA-1.** T1-09 depende de T1-01, que no está cerrada (faltan secret scanning, push protection, Dependabot y la protección de `main`, que haces tú). ¿Se empieza igualmente? **Propuesta:** sí. Lo que T1-09 usa de T1-01 (`.gitignore`, plantilla de PR, `docs/`) ya está en `main`; las protecciones de GitHub no afectan a este cambio y siguen pendientes en T1-01. Alternativa: bloquear T1-09 hasta cerrar T1-01.

> **DA-2.** Resuelta en la puerta del 19/12/2026 por comentario de Dani: HT-17 con umbral por plataforma decidido ahora y sin leer `.git/HEAD` a mano (DD-7, CA-17). Se mantiene el número para no reutilizar ids.

> **DA-3.** ¿Qué se hace con `REVISION_ARRANQUE.md`? **Propuesta:** conservarlo en la raíz con la cabecera actualizada («Decidido por Dani el 19/12/2026: todas las propuestas aceptadas; aplicadas en T1-09») como registro de por qué existe el commit cero. Alternativa: borrarlo, o moverlo a `docs/process/`.

> **DA-4.** El cambio no exige revisión de seguridad (`security_review: not-required`), pero endurece una guarda de HR-25. ¿Se pide igualmente `security-reviewer` en la fase 7? **Propuesta:** sí, además de `code-reviewer`, limitado a `bashguard.ts` y a las zonas. Alternativa: solo `code-reviewer`.

> **DA-5.** Pediste que HC-04 acepte ids HT y HV en un cambio aparte, en lugar de crear TP-19 y REV-03. El problema es que ese cambio aparte también tiene que pasar por el HC-04 actual antes de aprobarse: sus criterios probarían HC-04 con pruebas HT y el `advance` desde `planning` los rechazaría igual. No hay excepción de arranque (`BOOTSTRAP_IDS` está vacío y solo afecta al canal de aprobación). Así que la primera vez hace falta un id TP o REV, sea en T1-09 o en ese cambio. **Propuesta:** mantener TP-19 y REV-03 en TEST_PLAN como entradas propias de la suite y de la validación manual del harness, que tienen sentido por sí mismas (TEST_PLAN §3.2 ya cataloga pruebas complementarias), y abrir después un cambio `harness` (CHG) para que HC-04 acepte HT y HV en cambios de tipo `harness`, citando TP-19 en sus criterios. Alternativa: incluir el arreglo de HC-04 en T1-09 como una tarea más, que sigue necesitando TP-19 para pasar la puerta hoy; o bloquear T1-09 hasta que exista ese CHG, que tiene el mismo problema.
