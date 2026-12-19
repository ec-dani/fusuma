# Plan · T1-09 · Guía para agentes en el repositorio

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Este fichero no cambia tras la aprobación: el progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Primero se pone en verde lo que ya falla, porque la suite del harness es la red de seguridad del resto del cambio: el fixture de HT-09/HT-19 (P1). Después, los cambios de comportamiento de las guardas, cada uno con su prueba en rojo primero: lista blanca MCP de Vercel (P2, HT-20 nueva) y `.gitattributes` en la zona harness (P3, caso nuevo de HT-07). Luego HT-17 con umbral por plataforma (P4, DD-7): solo cambia la prueba, no el hook; va después de P2 y P3 para medir sobre el código final de las guardas. Por último la documentación (P5 `CLAUDE.md`, P6 `REVISION_ARRANQUE.md`) y una comprobación integral (P7) con la suite completa y la evidencia manual.

Todas las pruebas son de nivel U con `node:test` (HARNESS_SPEC §12); no hay pruebas DB ni E2E. El CLI decide RED/GREEN por el código de salida (ejecutor no Vitest, HARNESS_SPEC §6.1). La RED de P1 solo se reproduce en Windows; esta máquina lo es.

CA-13 ya queda cubierta por el formato de HD-01 corregido en HARNESS_SPEC durante la especificación; P7 lo comprueba con el `check` del CLI.

## 2. Tareas

### P1 · Suite de la guarda de Bash en verde en Windows

- **Depende de:** —
- **Ficheros:** `scripts/harness/test/units.test.ts`
- **Pruebas:** TP-19, HT-09, HT-19
- **Comando:** `node --test --test-name-pattern="HT-09|HT-19" scripts/harness/test/units.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** RED registrado con los fallos actuales del fixture `gctx` en Windows; el fixture construye `cwd`, `root` y `rel` con rutas de la plataforma (DD-2) y las pruebas HT-09 y HT-19 de `units.test.ts` pasan. El diff de GREEN solo toca la definición de `gctx` (sin cambiar ni quitar ninguna aserción ni caso), y se deja constancia con `note`.

### P2 · Lista blanca MCP de Vercel

- **Depende de:** P1
- **Ficheros:** `scripts/harness/lib/bashguard.ts`, `scripts/harness/test/units.test.ts`
- **Pruebas:** TP-19, HT-20, HT-19
- **Comando:** `node --test --test-name-pattern="HT-20|HT-19" scripts/harness/test/units.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** HT-20 cubre CA-7, CA-8 y CA-9 (lecturas permitidas, las escrituras listadas y un nombre inventado denegados con motivo DP-16, Supabase y GitHub sin cambios), falla antes del cambio en `guardMcp` y pasa después, con HT-19 en verde.

### P3 · `.gitattributes` en la zona harness

- **Depende de:** P1
- **Ficheros:** `scripts/harness/lib/zones.ts`, `scripts/harness/test/units.test.ts`
- **Pruebas:** TP-19, HT-07, HT-09
- **Comando:** `node --test --test-name-pattern="HT-07|HT-09" scripts/harness/test/units.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** HT-07 tiene casos para `.gitattributes` (denegado en un cambio no `harness`, permitido en uno `harness` en `implementation` con aprobación y tarea en curso) y HT-09 uno de escritura por shell denegada; fallan antes del cambio en `zones.ts` y pasan después (CA-10). El motivo de denegación de la zona harness (`zones.ts`, mensaje de HR-09) nombra `.gitattributes`, y `changes/README.md` sigue en la zona como hasta ahora (HARNESS_SPEC §11 v1.2).

### P4 · HT-17 con umbral por plataforma

- **Depende de:** P2, P3
- **Ficheros:** `scripts/harness/test/repo.test.ts`
- **Pruebas:** TP-19, HT-17
- **Comando:** `node --test --test-name-pattern="HT-17" scripts/harness/test/repo.test.ts`
- **TDD:** no aplica: cambia una prueba porque lo exige la especificación aprobada (DD-7, CA-17), sin código de producción; el «antes» (p95 = 527 ms en Windows) ya está medido y anotado
- **DoD:** §2, §3.5
- **Hecho cuando:** HT-17 sigue haciendo las 12 llamadas y la aserción p95 < 500 ms cuando `process.platform` no es `win32`; en `win32` publica p50 y p95 con `t.diagnostic` y no afirma un tiempo. No se toca el código del hook. Las mediciones de Windows se anotan con `note` para `07-verification.md`.

### P5 · `CLAUDE.md` con lo que pide la ficha de T1-09

- **Depende de:** —
- **Ficheros:** `CLAUDE.md`
- **Pruebas:** REV-03, HV-03
- **Comando:** `node -e "const t=require('fs').readFileSync('CLAUDE.md','utf8');const m=['docs/DEFINITION_OF_DONE.md','DP-08','node_modules/next/dist/docs/','TASK_BREAKDOWN','C-01','C-05','C-10'].filter(s=>!t.includes(s));if(m.length||t.includes('@AGENTS.md')){console.error('falta',m);process.exit(1)}"`
- **TDD:** no aplica: documentación para agentes; su contenido lo revisa HV-03 y el comando comprueba que están las piezas
- **DoD:** §2
- **Hecho cuando:** `CLAUDE.md` cumple CA-1 a CA-4: cómo localizar la ficha y leer referencias por id, la lista C-01 a C-10 con nombre y la prohibición de cambiarlos, enlaces a DEFINITION_OF_DONE y DP-08, y la línea de la documentación de Next instalada sin importar `AGENTS.md`.

### P6 · Estado de `REVISION_ARRANQUE.md`

- **Depende de:** —
- **Ficheros:** `REVISION_ARRANQUE.md`
- **Pruebas:** REV-03, HV-03
- **Comando:** `node -e "const t=require('fs').readFileSync('REVISION_ARRANQUE.md','utf8');if(t.includes('Pendiente de revisión')||!t.includes('T1-09'))process.exit(1)"`
- **TDD:** no aplica: documento de registro sin comportamiento
- **DoD:** §2
- **Hecho cuando:** la cabecera dice que Dani aceptó BI-01 a BI-09 el 19/12/2026 y que las pendientes se aplican en T1-09 (CA-12, DA-3).

### P7 · Comprobación integral del harness

- **Depende de:** P1, P2, P3, P4, P5, P6
- **Ficheros:** `changes/T1-09-harness-kit/04-plan.md`
- **Pruebas:** TP-19, REV-03, HT-09, HT-19, HT-20, HV-01, HV-02, HV-03
- **Comando:** `node --test "scripts/harness/test/*.test.ts"`
- **TDD:** no aplica: no añade comportamiento ni modifica ficheros (el único fichero listado es este plan, que no se edita tras la aprobación); comprueba la suite completa (CA-6) y prepara la evidencia manual
- **DoD:** §2, §3.5
- **Hecho cuando:** todas las pruebas de `scripts/harness/test/*.test.ts` pasan en Windows con 0 fallidas y 0 omitidas (CA-6; HT-17 solo informa, CA-17), `npm run typecheck` en verde, la comprobación del harness sobre T1-09 sin HC-03 (CA-13), y la lista de pasos de HV-01 y HV-02 queda escrita en la bitácora para que Dani los ejecute y adjunte la evidencia en el PR (CA-14, CA-15).

### P8 · HC-08 cuenta las pruebas del harness en cambios harness

- **Depende de:** P7
- **Ficheros:** `scripts/harness/lib/checks.ts`, `scripts/harness/test/repo.test.ts`, `scripts/harness/test/suite.test.ts`
- **Pruebas:** TP-19, HT-21
- **Comando:** `node --test --test-name-pattern="TP-19|HT-21" "scripts/harness/test/*.test.ts"`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** RED registrado con HT-21 en rojo (HC-08 no ve `scripts/harness/test/` en un cambio `harness`) y la prueba «TP-19 …» de `suite.test.ts` escrita (comprueba que ninguna prueba de `scripts/harness/test/` usa `.only`, `.skip` ni `.todo`, sin detectarse a sí misma). GREEN: HC-08 añade `scripts/harness/test/` al corpus solo si el cambio es de tipo `harness` (DD-8); HT-21 y TP-19 en verde (CA-18, CA-19); y el `advance` de T1-09 a verificación ya no da HC-08.

### P9 · Tipos de HC-08

- **Depende de:** P8
- **Ficheros:** `scripts/harness/lib/checks.ts`
- **Pruebas:** TP-19, HT-21
- **Comando:** `npm run typecheck`
- **TDD:** no aplica: corrige un error de tipos sin cambiar el comportamiento (`ctx.state.fm.type` puede ser `undefined`); HT-21 y TP-19 ya cubren el comportamiento y deben seguir en verde
- **DoD:** §2, §3.5
- **Hecho cuando:** `npm run typecheck` en verde, HT-21 y TP-19 en verde y `verify T1-09` sin fallos en typecheck.

### P10 · Lista blanca de Vercel con nombres exactos y regla de PR solo para GitHub

- **Depende de:** P9
- **Ficheros:** `scripts/harness/lib/bashguard.ts`, `scripts/harness/test/units.test.ts`
- **Pruebas:** TP-19, HT-20, HT-19
- **Comando:** `node --test --test-name-pattern="HT-20|HT-19" scripts/harness/test/units.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** RED: HT-20 permite exactamente las 16 herramientas de HR-25 y deniega `list_access_groups`, `get_bypass_ip`, `get_project_vars`, `filter_project_envs`, `get_project_env`, `get_shared_env_var`, `get_global_config_token`, `list_global_config_tokens`, `list_feature_flag_sdk_keys`, `get_project_deletion_link` y `mcp__plugin_vercel_vercel__mark_x_ready` en `completion`, y falla. GREEN: `guardMcp` sustituye prefijos y exclusiones por un conjunto de 16 nombres exactos (DD-1), y la regla de crear o editar PR solo se aplica a servidores de GitHub (CA-7, CA-8, CA-20); HT-19 y HT-20 en verde.

### P11 · HC-08 sin búsqueda duplicada, detector de TP-19 y comentarios

- **Depende de:** P10
- **Ficheros:** `scripts/harness/lib/checks.ts`, `scripts/harness/lib/bashguard.ts`, `scripts/harness/test/suite.test.ts`, `scripts/harness/test/repo.test.ts`
- **Pruebas:** TP-19, HT-21
- **Comando:** `node --test --test-name-pattern="TP-19|HT-21" "scripts/harness/test/*.test.ts"`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** RED: la prueba «TP-19 …» comprueba que el detector reconoce `t.skip(`, `t.todo(` y una opción `skip` repartida en varias líneas, y falla. GREEN: el detector acepta cualquier receptor y analiza cada fichero entero (CA-19). Después, con todo en verde: `hc08` usa `hasTestTitle` para cada id, sin repetir la combinación de corpus y título (CA-18, hallazgo I1); y los comentarios JSDoc de constantes y funciones internas en `checks.ts` y `bashguard.ts` pasan a comentarios de línea (M4). `npm run typecheck` en verde (P9).

### P12 · Lista blanca de Vercel sin proyectos ni equipos

- **Depende de:** P11
- **Ficheros:** `scripts/harness/lib/bashguard.ts`, `scripts/harness/test/units.test.ts`
- **Pruebas:** TP-19, HT-20
- **Comando:** `node --test --test-name-pattern="HT-20" scripts/harness/test/units.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** RED: HT-20 pasa `get_project`, `list_projects`, `get_team` y `list_teams` de permitidas a denegadas, y falla. GREEN: `VERCEL_ALLOWED` queda con los 12 nombres de HR-25 (CA-7, CA-8, DD-1); HT-20 en verde, y typecheck y lint en verde en el REFACTOR.

## 3. Orden y paralelismo

P1 → P2 → P3 → P4 → P5 → P6 → P7 → P8 → P9 → P10 → P11 → P12, una tarea en curso cada vez (CLAUDE.md). P2 y P3 tocan el mismo fichero de pruebas, así que no irían en paralelo aunque se permitiera. P5 y P6 no dependen de las demás y podrían ir antes, pero se dejan al final para que `CLAUDE.md` describa el harness ya validado.

## 4. Riesgos del plan

| Riesgo | Qué se hará |
| --- | --- |
| HT-17 en CI (Linux) también varía con la carga del runner. | Ya pasaba antes de este cambio y no se toca; si falla en CI, se mide y se decide en un cambio `harness` aparte. |
| Con HT-17 solo informativa en Windows, una regresión real de rendimiento en Windows no rompe la suite. | CI en Linux sigue bloqueando; las mediciones de Windows quedan en `07-verification.md` de cada cambio `harness` para compararlas. |
| La lista blanca de Vercel deniega una lectura útil. | Falso positivo con motivo claro; se amplía en un cambio `harness` posterior. |
| Un hook deniega un paso del plan porque la zona no está prevista. | Leer el motivo y corregir el estado con el CLI; si el plan no lo cubre, `reopen`. |

## 5. Definition of Done aplicable

- DEFINITION_OF_DONE §2 completa. §2.2 sobre `scripts/harness/` con su `tsconfig` estricto (`npm run typecheck` lo incluye). §2.4 sin secretos ni llamadas remotas.
- §3.5 (Scripts) para el código del harness en `scripts/harness/`.
- Sin excepciones de §4.
- §2.5: la revisión la hacen `code-reviewer` y, según DA-4, `security-reviewer`; Dani revisa y fusiona el PR.

## 6. Revisión previa

`spec-reviewer` (19/12/2026), veredicto «cambios necesarios» con 3 bloqueantes y 13 observaciones. Todos resueltos antes de solicitar la aprobación:

| Hallazgo | Resolución |
| --- | --- |
| R1 · HARNESS_SPEC §1 y §4.4 seguían diciendo que T1-09 instala el kit, en contradicción con la ficha nueva | §1 y §4.4 reescritas con el arranque real (BI-01) en la v1.2; listado en la §7 de la especificación |
| R2 · CA-11 y CA-12 citaban HV-03, que solo revisaba `CLAUDE.md` | HV-03 ampliada al backlog, a `REVISION_ARRANQUE.md` y al `check` de HD-01 |
| R3 · P4 cambiaba la lectura de la rama sin CA ni prueba, y sin ficheros de prueba en el plan | CA-16 con prueba HT-08 (descripción ampliada en HARNESS_SPEC) y HT-18; DD-6; ficheros de prueba añadidos a P4 |
| O1 · GREEN de P1 editando la prueba | «Hecho cuando» de P1 y DD-2: solo cambia `gctx`, ninguna aserción; `note` |
| O2 · caso cruzado `D:\…` prometido en el impacto | Quitada la promesa: cada plataforma prueba sus rutas nativas |
| O3 · número fijo de pruebas en CA-6 | «0 fallidas y 0 omitidas» y máquinas concretas |
| O4 · CA-13 con HT-01, que no lee el documento real | CA-13 con HV-03 y el `check` del CLI |
| O5 · CA-14 y CA-15 solapados | CA-14 solo HV-01; CA-15 con HV-02 completo |
| O6 · CA-10 sin HT-09 y mensaje de `zones.ts` sin `.gitattributes` | CA-10 cita HT-07 y HT-09; P3 actualiza el mensaje |
| O7 · P7 sin TDD con permiso para editar todas las pruebas | P7 lista solo este plan y declara que no modifica ficheros |
| O8 · HT-17 puede pasar en el RED por la carga | P4 dice qué hacer: anotar mediciones y registrar el RED con HT-08, sin repetir |
| O9 · `access` deniega `list_access_groups` | Exclusión limitada a `access_to`; `list_access_groups` en CA-7 |
| O10 · HD-03 obsoleta | Marcada «Superada» en la v1.2 |
| O11 · `install` sin mencionar | Fuera de alcance: Dani ya lo ejecutó (`core.hooksPath` comprobado) |
| O12 · HV fuera de §3.4 y `changes/README.md` fuera de §11 | Corregidas las dos en la v1.2 |
| O13 · línea `Estado` incompleta | Completada |

Preguntas del revisor para Dani: capturas de HV-01 al aprobar T1-09; máquina de referencia de HT-17; si se acepta ya un umbral por plataforma.

**Segunda ronda, comentarios de Dani en la puerta (19/12/2026), con `reopen` a especificación:**

| Comentario | Resolución |
| --- | --- |
| DA-2: no leer `.git/HEAD` a mano (parche, riesgo en worktrees); mediana o umbral por plataforma decidido ahora | Umbral por plataforma en HARNESS_SPEC §12 (DD-7, CA-17): Linux y macOS p95 < 500 ms; Windows informativo. Fuera DD-6, CA-16, los casos nuevos de HT-08 y el código del hook; P4 solo cambia la prueba |
| CA-6: un test de tiempo no debe ser criterio | CA-6 sin HT-17; HT-17 pasa a CA-17, informativa en Windows |
| HC-04 como cambio aparte, sin TP-19 ni REV-03 | No aplicado: ese cambio aparte también tendría que pasar el HC-04 actual y necesitaría igualmente un id TP o REV. Queda como DA-5 con propuesta para que decidas |
| Capturas de HV-01 ahora | En el resumen de la puerta se indica cuándo hacerlas |

Sin segunda pasada de `spec-reviewer`: los cambios reducen el alcance (se quita código del hook y un criterio) y no añaden comportamiento nuevo. `check --change T1-09` en verde.

**Tercera ronda, reapertura durante la implementación (19/12/2026):** con P1 a P7 hechas, el `advance` a verificación falló con HC-08: «No hay en tests/ ninguna prueba cuyo título empiece por TP-19». HC-08 solo mira `tests/`, y las pruebas del harness están en `scripts/harness/test/`. Dani eligió la opción mínima: P8 (DD-8, CA-18, CA-19, HT-21). P1 a P7 no cambian y siguen hechas.

**Cuarta ronda (19/12/2026):** `verify` falló en typecheck por P8 (`checks.ts`, `ctx.state.fm.type` es `string | undefined`). Tras `back`, el harness no deja reabrir una tarea `done`, así que Dani eligió añadir P9 con la corrección. P1 a P8 siguen hechas.

**Quinta ronda, revisiones de la fase 7 (19/12/2026):** `code-reviewer` aprobó sin bloqueantes; `security-reviewer` pidió cambios. Se reabre a especificación una sola vez para todo:

| Hallazgo | Resolución |
| --- | --- |
| S1 (bloqueante) · la lista blanca de Vercel deja pasar variables de entorno, tokens, claves y enlaces | P10; DD-1, CA-8 y HR-25 ampliados; impacto corregido (SEC-08, SEC-09) |
| S2 · la regla de PR permite y sale antes de las listas blancas | P10; CA-20 |
| S3 · catálogo del plugin sin revisar | Hecho en la sexta ronda: la revisión produce los 16 nombres de HR-25 |
| S4 · un servidor de Vercel sin `vercel` en el nombre se salta la regla | Ya existía; trabajo nuevo en `08-completion.md` §6 |
| I1 · HT-21 no prueba `hc08` | P11: `hc08` usa `hasTestTitle` |
| I2 · evidencias de HV-01, HV-02 y CI | En verificación: texto de HV-01 y HV-02 en `07-verification.md`; CI en el PR |
| M1 · TP-19 no ve `t.skip` ni opciones en varias líneas | P11 |
| M2 · TP-19 sin RED propio | P11 le da un RED propio (detector ampliado) |
| M3 · `filter_project_envs` permitida | Igual que S1 |
| M4 · JSDoc en código interno | P11 |
| M5 · prueba y código en el mismo commit | P10 y P11 confirman el RED aparte (`test(harness): …`) |
| Menores de seguridad (corpus de HC-08 en cambios harness; `.gitattributes` solo en la raíz) | Trabajo nuevo en `08-completion.md` §6 |

Además se corrigió una línea en blanco que partía la tabla de criterios de la especificación (CA-18 y CA-19 quedaban fuera).

**Sexta ronda, comentario de Dani en la puerta (19/12/2026):** prefijos con exclusiones por palabra son una lista negra disfrazada; la lista blanca de Vercel pasa a 16 nombres exactos sacados de la revisión S3 (HR-25, DD-1, CA-7, CA-8, P10). S2 y P11 sin cambios. Es la última ronda: tras ella T1-09 se cierra, y lo pendiente de `08-completion.md` §6 va a tareas aparte, incluido aplicar el mismo criterio de nombres exactos a la lista blanca de Supabase.

**Séptima ronda, segunda pasada de `security-reviewer` (19/12/2026):** aprobado, pero `get_project`, `list_projects`, `get_team` y `list_teams` podrían devolver secretos si el plugin pasa la respuesta cruda de la API. Dani eligió quitarlas ahora (P12; HR-25 y HT-20 con 12 nombres). El resto de hallazgos de la segunda pasada (logs con tokens de Supabase Auth, servidores de PR que no son GitHub) y los menores de `code-reviewer` van a `08-completion.md` §6.
