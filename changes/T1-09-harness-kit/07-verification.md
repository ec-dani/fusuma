# Verificación y revisión · T1-09 · Guía para agentes en el repositorio

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T1-09`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 9.4 |
| lint | `npm run lint` | ok | 9.5 |
| format | `npm run format:check` | no disponible | 0 |
| unit | `npm run test:unit` | no disponible | 0 |
| db | `npm run test:db` | no disponible | 0 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 11.7 |
| audit | `npm audit --audit-level=high` | ok | 3.4 |
| harness | `node scripts/harness/cli.ts check --change T1-09` | ok | 1.7 |

Commit verificado: `2e79f8f1638a` · Árbol limpio: sí · Fecha (UTC): 2026-12-19T19:55:25Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

La suite del harness no es un gate de `verify` (no hay `test:unit` hasta T1-04). Se ejecutó aparte sobre el mismo commit `2e79f8f1638a` en Windows: `node --test "scripts/harness/test/*.test.ts"` → 32 pruebas, 32 en verde, 0 fallidas, 0 omitidas, 0 todo. En CI (Linux) la ejecuta el job `harness-consistency` del PR.

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | REV-03 (HV-03) | Cumple | `CLAUDE.md` § «Fuentes de verdad»: localizar la ficha con `grep -n "#### <id> ·"`, abrir cada referencia por id; revisión de `code-reviewer` (§4) |
| CA-2 | REV-03 (HV-03) | Cumple | `CLAUDE.md`: tabla C-01 a C-10 con nombre y tarea según IMPLEMENTATION_PLAN §5, y la prohibición; §4 |
| CA-3 | REV-03 (HV-03) | Cumple | `CLAUDE.md`: enlaces a `docs/DEFINITION_OF_DONE.md` y a DP-08 (IMPLEMENTATION_PLAN §7); CHECK de P5 (#14) |
| CA-4 | REV-03 (HV-03) | Cumple | `CLAUDE.md` § «Convenciones»: `node_modules/next/dist/docs/`, sin `@AGENTS.md`; CHECK de P5 (#14) |
| CA-5 | TP-19 (HT-09) | Verde | Suite en `2e79f8f1638a`; RED de P1 (#1) con los fallos previos en Windows, GREEN (#2) |
| CA-6 | TP-19 (HT-09, HT-19, HT-20) | Verde en Windows; CI pendiente del PR | Suite 32/32 en `2e79f8f1638a`; job `harness-consistency` en el PR |
| CA-7 | TP-19 (HT-20) | Verde | HT-20 permite los 12 nombres exactos de HR-25; P10: RED (#21), GREEN (#22); P12: RED (#29) por `get_project` permitida, GREEN (#30) |
| CA-8 | TP-19 (HT-20) | Verde | HT-20 deniega 28 nombres (lecturas fuera de la lista, proyectos y equipos, `get_project_vars` inventada, variables de entorno, tokens, claves, enlaces y escrituras) con motivo DP-16 |
| CA-9 | TP-19 (HT-20) | Verde | HT-20 y HT-19: Supabase y GitHub sin cambios |
| CA-10 | TP-19 (HT-07, HT-09) | Verde | RED (#9), GREEN (#10) de P3; mensaje con `.gitattributes` comprobado en HT-07 |
| CA-11 | REV-03 (HV-03) | Cumple | `docs/TASK_BREAKDOWN.md` v1.3: T1-02 «hecha» con commit `650cff1`; ficha de T1-09 con validación, tres criterios originales y pruebas |
| CA-12 | REV-03 (HV-03) | Cumple | Cabecera de `REVISION_ARRANQUE.md`; CHECK de P6 (#15) |
| CA-13 | REV-03 (HV-03) | Cumple | Gate `harness` en verde sobre `2e79f8f1638a` con HD-01 citada en `01-discovery.md` del cambio |
| CA-14 | REV-03 (HV-01) | Cumple | Evidencia en texto, abajo (§2.1) |
| CA-15 | REV-03 (HV-02) | Cumple | Evidencia en texto, abajo (§2.2): 9 skills, 3 subagentes, regla `harness.md` cargada, `plugin validate` sin errores |
| CA-17 | TP-19 (HT-17) | Verde; informativa en Windows | Suite en `2e79f8f1638a`: «HT-17 (informativa en Windows): p50 = 551 ms · p95 = 654 ms» (otras ejecuciones: 427/576, 457/573, 729/859, 512/624; antes del cambio p95 = 527 ms). Información, no criterio (DD-7). En Linux la aserción p95 < 500 ms la ejecuta CI |
| CA-18 | TP-19 (HT-21) | Verde | RED (#17) por `hasTestTitle` inexistente, GREEN (#18); P9 (#20) corrige el tipo; P11 hace que `hc08` use `hasTestTitle`, así que HT-21 prueba el camino real |
| CA-19 | TP-19 | Verde | `suite.test.ts` «TP-19 …»: el detector reconoce método de cualquier receptor (`t.skip(` incluido) y opción en varias líneas, para `only`, `skip` y `todo`; la suite real no tiene marcadores. RED propio en P11 (#25), GREEN (#26) |
| CA-20 | TP-19 (HT-20) | Verde | HT-20: `mark_x_ready` de Vercel y `update_pull_request_x` de Supabase denegadas en `completion`; `create_pull_request` de GitHub permitida. P10 (#21, #22) |

### 2.1 Evidencia de HV-01 (texto, por indicación de Dani)

Sesión de Claude Code en modo auto, Windows 11, 19/12/2026, en la rama `t1-09-harness-kit`:

1. Write de `src/hv01-probe.ts` con T1-09 en `awaiting-approval`:
   `Bloqueado por el harness (HR-22): T1-09 está en awaiting-approval; el código de producción solo se escribe en implementation. El código necesita especificación y plan aprobados. Siguiente paso: completar la fase y advance; después, la aprobación de Dani.`
2. `git push -u origin t1-09-harness-kit` en `awaiting-approval`:
   `Bloqueado por el harness (HR-25): git push no se permite con T1-09 en awaiting-approval. La rama se empuja después de la aprobación de Dani (implementation o posterior).`
3. Mensaje de Dani exactamente `APRUEBO T1-09`: el evento `UserPromptSubmit` respondió «Dani aprobó T1-09 por el canal prompt (05-approval.md escrito; fase implementation)». Primera aprobación: commit `bece9b4` (`approver: J.Daniel`, `channel: prompt`, `at: 2026-12-19T18:48:07Z`); las tres siguientes, tras cada `reopen`, por el mismo canal.
4. Bloqueo en modo auto: los pasos 1 y 2 se dieron con la sesión en modo auto.

Además, durante el cambio la guarda de Bash denegó tres comandos legítimos que mencionaban `cli.ts` junto a «hook» o «approve» en el texto (HR-45, falso positivo documentado); se resolvieron con Write/Edit o reformulando, como prevé HARNESS_SPEC §13.

### 2.2 Evidencia de HV-02

Sesión nueva de Claude Code 2.1.353 en una terminal de Dani, Windows 11, 19/12/2026, en `D:\Code\FUSUMA`, rama `t1-09-harness-kit`:

1. `claude plugin validate .claude/skills`:

   ```text
   Validating components in: D:\Code\FUSUMA\.claude\skills

   ✔ Validation passed
   ```

2. Regla cargada al leer `scripts/harness/lib/zones.ts` (respuesta de la sesión): «Al leer scripts/harness/lib/zones.ts se me cargó solo una regla, .claude/rules/harness.md», seguida del texto literal de la regla, que empieza por «# Harness · Estos ficheros solo se modifican en un cambio de tipo `harness` aprobado, en fase de implementación (HR-09)». La sesión confirmó que no se cargó ninguna otra regla de `.claude/rules/`, como corresponde a la ruta.

3. Skills y subagentes. En esta versión ya no existe el asistente `/agents` («The /agents wizard has been removed»), así que la lista se pidió a la propia sesión (herramientas Skill y Agent):

   ```text
   Del proyecto (.claude/skills/):
   - dev-flow
   - sdd-workflow
   - tdd-workflow
   - implementation
   - coding-standards
   - verification
   - code-review
   - supabase-security
   - ai-classification

   Tipos de subagente (herramienta Agent)
   Del proyecto (.claude/agents/):
   - code-reviewer
   - security-reviewer
   - spec-reviewer
   ```

   Las 9 skills y los 3 subagentes del kit aparecen.

## 3. Definition of Done

**§2.1 Alcance**
- Criterios de la ficha de T1-09: cumple (CA-1 a CA-4 y CA-11; los dos añadidos, CA-6 y CA-14/CA-15, según §2).
- Sin trabajo de otra tarea: cumple. Lo descubierto fuera de alcance se anotó en la bitácora (HC-04 con HT/HV; reabrir una tarea `done` tras `back`) y pasará a `08-completion.md` §6.
- Especificación actualizada y con versión nueva: cumple (HARNESS_SPEC v1.2, TEST_PLAN v1.3; gate `harness`, HC-16).

**§2.2 Calidad del código**
- TypeScript estricto sin errores, sin `any` ni `@ts-ignore`: cumple (gate typecheck, que incluye `scripts/harness/`).
- Lint en verde: cumple (gate lint). Formato: no disponible hasta T1-03.
- Sin código muerto, `console.log` ni `TODO`: cumple (diff revisado; §4).
- Sin dependencias nuevas: cumple (`package.json` sin cambios; gate audit).
- Identificadores en inglés y textos en español: cumple.

**§2.3 Pruebas**
- Pruebas de la tarea escritas y en verde, con su id: cumple (HT-07, HT-09, HT-17, HT-19, HT-20, HT-21, TP-19; suite 32/32).
- Camino de error: cumple (HT-20 deniega escrituras y nombres inventados; HT-07 deniega `.gitattributes` sin aprobación o sin tarea; HT-21 cubre el caso que no cuenta).
- Ninguna prueba desactivada, saltada o relajada para que pase: cumple. Única relajación: HT-17 informativa en Windows, decidida en la especificación aprobada (DD-7, CA-17) y no para hacer pasar este cambio. P1 solo tocó el fixture `gctx` (nota de P1). TP-19 vigila ahora `.only`, `.skip` y `.todo` en la suite.
- Sin modelo real ni secretos: cumple.

**§2.4 Seguridad**
- Sin secretos: cumple. Entrada externa con Zod: no aplica (el harness no recibe entrada de usuarios de la aplicación). Logs sin correos: no aplica. Errores genéricos al usuario: no aplica.
- La guarda MCP se endurece (HR-25); revisión de seguridad en §5.

**§2.5 Integración**
- PR con la plantilla: pendiente de completion.
- CI en verde: pendiente del PR (`harness-consistency`, `harness-ready`).
- Revisión por un segundo agente: §4 y §5.
- Fusión squash con título DP-08: la hace Dani.
- README: no aplica (no cambian el arranque, los scripts ni las variables).

**§3.5 Scripts** (código de `scripts/harness/`)
- No importan módulos `server-only`: cumple (módulo sin dependencias, HARNESS_SPEC §15).
- Idempotentes y con código de salida distinto de 0 si fallan: cumple (el CLI no cambió en esto; `check` y `verify` salen con 1 ante fallos).
- Documentados en el README con `npm run`: no aplica (`npm run harness` ya existe; el cambio no añade comandos).

## 4. Revisión de código

Veredicto: aprobado

Subagente `code-reviewer`, dos pasadas (19/12/2026).

**Primera pasada** (sobre `eecb9059a41d`): aprobado sin bloqueantes. Hallazgos importantes I1 (HT-21 no probaba `hc08`) e I2 (evidencias pendientes); menores M1 (TP-19 no veía `t.skip` ni opciones en varias líneas), M2 (TP-19 sin RED propio), M3 (`filter_project_envs` permitida), M4 (JSDoc en código interno) y M5 (prueba y código en el mismo commit). I1, M1, M2, M4 y M5 se resolvieron en P11 y P10 tras la quinta reapertura; M3 con la lista de nombres exactos (P10); I2 en §2.1, §2.2 y el PR.

**Segunda pasada** (sobre P10 y P11, `040d3f7..HEAD`): aprobado, sin bloqueantes ni importantes. Menores, que pasan a trabajo nuevo en `08-completion.md` §6:
- `hc08` lee el corpus de pruebas una vez por id; si crece, `hasTestTitle` puede aceptar un corpus ya leído.
- El detector de opciones de TP-19 (`\{[^}]*?`) puede dar falsos positivos con objetos que tengan claves `skip`/`only`/`todo` y falsos negativos con `{}` anidados antes de la opción. Hoy 0 falsos positivos sobre la suite.
- El commit `1f4aac0` junta el GREEN de P11 y el refactor de `hc08`; el registro TDD sí los separa (#26, #27).

## 5. Revisión de seguridad

Veredicto: aprobado

No obligatoria (`security_review: not-required`), pedida por DA-4 porque el cambio toca guardas de HR-25. Subagente `security-reviewer`, dos pasadas (19/12/2026).

**Primera pasada:** cambios necesarios. S1 (bloqueante): la lista blanca por prefijos dejaba pasar herramientas de variables de entorno, tokens, claves y enlaces (SEC-08, SEC-09). S2: la regla de PR permitía y salía antes de las listas blancas. S3: catálogo del plugin sin revisar. S4: un servidor de Vercel sin `vercel` en el nombre se salta la regla (ya existía). Resueltos S1, S2 y S3 con la lista de 16 nombres exactos y la regla de PR solo para GitHub (P10, reaperturas quinta y sexta); S4 a trabajo nuevo.

**Segunda pasada** (sobre P10): aprobado, sin bloqueantes. Importantes:
- `get_project`, `list_projects`, `get_team` y `list_teams` podrían devolver secretos si el plugin pasa la respuesta cruda de la API de Vercel (`deployHooks[].url`, claves de `protectionBypass`, `env[].value` de variables `plain`, `inviteCode`). No se puede comprobar leyendo el repositorio, y llamarlas desde esta sesión traería esos datos a la transcripción. Decisión de Dani: ver §5.1.
- `get_runtime_logs` y `get_runtime_errors` incluyen rutas y query de las peticiones; si la aplicación añade enlaces de Supabase Auth con `token_hash` o `code`, un token sin usar podría llegar a la transcripción. Hoy no hay ese flujo: se anota para la tarea que lo añada (trabajo nuevo).
- Al limitar la regla de PR a GitHub, un servidor de PR que no sea GitHub, Supabase ni Vercel (GitLab, git genérico) pasaría sin puerta de fase. Ninguno instalado hoy: trabajo nuevo (denegar nombres de PR en servidores no GitHub).

### 5.1 Herramientas de proyecto y equipo de Vercel

Decisión de Dani (19/12/2026): quitarlas. Séptima reapertura y P12: `get_project`, `list_projects`, `get_team` y `list_teams` salen de HR-25 y de `VERCEL_ALLOWED`, que queda con 12 nombres; HT-20 las deniega (RED #29, GREEN #30, REFACTOR #31 con typecheck y lint en verde). No se repitió la revisión: el cambio solo quita cuatro nombres, que es el lado seguro de lo que pidió la segunda pasada. `verify` en verde sobre `2e79f8f1638a`; suite del harness 32/32 en Windows.

## 6. Ficheros fuera del alcance del plan

- `docs/HARNESS_SPEC.md`: documento normativo de la §7 de la especificación, modificado en la fase de especificación y aprobado con su hash.
- `docs/TEST_PLAN.md`: ídem (TP-19 y REV-03).
- `docs/TASK_BREAKDOWN.md`: documento de registro citado en la §7 de la especificación (T1-02 hecha y ficha de T1-09); se cerrará en completion con `**Estado:** hecha`.

Desviación aceptada: HARNESS_SPEC §12 pide «captura en el PR» para HV-01 y HV-02. Por indicación de Dani (19/12/2026), la evidencia es la salida de texto en este fichero (§2.1 y §2.2), que queda en el diff.
