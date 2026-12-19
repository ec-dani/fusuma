# Impact analysis · T1-09 · Guía para agentes en el repositorio

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

- **RNF-07** (FUNCTIONAL_REQUIREMENTS, «Historial de commits pequeños y descriptivos»): lo cubre la ficha. `CLAUDE.md` ya cita DP-08 en «Reglas de trabajo»; el cambio añade el enlace a DEFINITION_OF_DONE y a la convención de commits como documentos, que es lo que pide el criterio 3 de la ficha.
- Ningún RF, RN ni INV: el cambio no toca la aplicación.
- **Riesgo para RNF-07:** ninguno nuevo. Los commits de este cambio siguen `tipo(ámbito): … [T1-09]`, que el hook `commit-msg` ya comprueba (HC-12).

## Arquitectura

- No toca `src/` ni las capas de ARCHITECTURE §4 ni sus reglas de importación.
- Toca la zona **harness** de HARNESS_SPEC §11: `CLAUDE.md`, `scripts/harness/lib/bashguard.ts` (guarda MCP), `scripts/harness/lib/zones.ts`, `scripts/harness/test/units.test.ts` (fixture `gctx`), `scripts/harness/test/repo.test.ts` (HT-17, ver Riesgos) y, para BI-06, la lista de ficheros del harness (HARNESS_SPEC §11 y §15) con `.gitattributes`.
- Toca la zona **registro del proyecto**: `docs/TASK_BREAKDOWN.md` (fichas de T1-02 y T1-09).
- Toca la zona **resto**: `REVISION_ARRANQUE.md` en la raíz.
- **AGENTS.md** (generado por Next, confirmado en la base, BI-07) no se modifica: `next dev` lo reescribe.
- R-14 (`analisis/05-riesgos.md`): seguir la documentación de la versión instalada. La línea de `CLAUDE.md` que apunta a `node_modules/next/dist/docs/` lo aplica a Next 16.5.3.

## Modelo de datos

No aplica: no hay tablas, funciones, RLS ni migraciones.

## Seguridad

- **DP-16** (IMPLEMENTATION_PLAN §7, «operaciones de producción las hace Dani») y la regla de `CLAUDE.md` «Prohibido: ejecutar operaciones de producción (`supabase db push`, `vercel`)». La guarda MCP de Vercel pasa de lista negra a lista blanca de lecturas, igual que la de Supabase en `guardMcp`. Endurece una guarda; no la relaja.
- Las reglas HR-25 de `guardMcp` que fusionan, aprueban o escriben en GitHub no cambian y siguen antes de la regla de Vercel. La de crear o editar PR pasa a aplicarse solo a servidores de GitHub, porque en `completion` permitía y salía antes de las listas blancas (hallazgo S2 de `security-reviewer`).
- **SEC-08 y SEC-09** (SECURITY_SPEC §10, críticos) sí entran: las herramientas MCP de Vercel de lectura de variables de entorno, tokens o claves podrían traer `SUPABASE_SECRET_KEY` u otros secretos de Production a la transcripción. La primera versión de la lista blanca las dejaba pasar (hallazgo S1); la lista blanca las excluye y HT-20 lo prueba. Corrección del análisis inicial, que decía que ningún SEC se tocaba.
- No entra ninguna entrada externa de la aplicación ni superficie nueva.
- **Revisión de seguridad:** no obligatoria según `state.md` (`security_review: not-required`) ni según el criterio de la skill `dev-flow` (no toca `supabase/**`, sesión, Server Actions ni clasificador). Como el cambio sí toca una guarda (HR-25/DP-16), propongo pedir también `security-reviewer` en la fase 7 aunque no sea obligatorio.

## Clasificador IA

No aplica: no toca AI_SPECIFICATION, el prompt, el esquema ni el modelo. Las herramientas MCP de AI Gateway del plugin de Vercel (`generate_ai_gateway_*`) quedan fuera de la lista blanca, lo que impide además llamar al modelo real desde la sesión por esa vía.

## Funcionalidades afectadas

- **Para la aplicación:** ninguna pantalla ni comando; ningún AT puede romperse.
- **Para los agentes y Dani:**
  - Herramientas MCP de Vercel que hoy pasan y dejarán de pasar: todas las que no sean de lectura (por ejemplo `put_page_integrity_config`, `modify_team_firewall_config_draft`, `upload_file`, `sandbox_desktop_run`, `generate_ai_gateway_image`). Las de lectura (`list_*`, `get_*`, `search_*`, `search_vercel_documentation`…) siguen permitidas.
  - `CLAUDE.md` gana el enlace a DEFINITION_OF_DONE, la lista de contratos C-01 a C-10 por nombre y la línea de la documentación de Next.
  - El backlog muestra T1-02 «hecha» y la ficha de T1-09 con su alcance real.
- **Pruebas del harness que deben seguir en verde:** HT-01 a HT-19 (HARNESS_SPEC §12). Hoy fallan HT-09 (2), HT-17 y HT-19 en Windows; el cambio debe dejarlas en verde sin relajar ninguna aserción, salvo el umbral de HT-17 en Windows, que la especificación cambia a informativo con la decisión de Dani (DD-7). Se añade una prueba nueva para la lista blanca de Vercel (dentro de HT-19 o con un id nuevo de HARNESS_SPEC §12, a decidir en la especificación).
- **HV-01 y HV-02:** manuales, las ejecuta Dani y adjunta la evidencia en el PR.

## Dependencias y contratos

- **T1-01** (depende de ella): no cerrada. En `main` están `.gitignore`, la plantilla de PR y `docs/`; faltan las protecciones de GitHub, que hace Dani y que no afectan a este cambio. Va como DA con propuesta de empezar igualmente (DEFINITION_OF_DONE §1 pide dependencias fusionadas).
- **T1-02**: hecha en la base (BI-02); este cambio solo lo registra.
- **Contratos C-01 a C-10** (IMPLEMENTATION_PLAN §5): no usa ni cambia ninguno; solo los lista en `CLAUDE.md` por id y nombre, citando §5 como fuente.
- **Choques** (`changes/INDEX.md`, IMPLEMENTATION_PLAN §6.4): ningún otro cambio abierto. Los futuros cambios que toquen `docs/TASK_BREAKDOWN.md` regenerarán el índice; sin conflicto ahora.
- No añade dependencias (DP-15).

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| **HT-17 en Windows.** Medido el 19/12/2026: p95 = 527 ms con límite de 500 ms. Cada llamada al hook arranca Node (~110 ms) y varios `git` (~150 ms cada uno desde Git Bash en esta máquina): `rev-parse --show-toplevel` en `Repo.fromCwd` y las lecturas de `buildWriteContext`. El tiempo es de procesos, no de lógica. | Decidido en la puerta del 19/12/2026 (comentario de Dani): umbral por plataforma. En Linux y macOS (CI) sigue p95 < 500 ms y bloquea; en Windows la prueba solo informa. No se toca el código del hook: leer `.git/HEAD` a mano sería un parche y pondría en riesgo los worktrees (DD-7 de la especificación). |
| La lista blanca de Vercel deja fuera una herramienta de lectura útil con un nombre que no empieza por `list_`/`get_`/`search_`. | Lista blanca por prefijo más nombres concretos, con prueba que recorre lecturas y escrituras reales del plugin. Falso positivo = denegación con motivo; se amplía en un cambio `harness`. |
| Tocar `bashguard.ts` o el hook de escritura introduce un hueco en otras guardas. | Toda la suite HT en verde antes y después; `code-reviewer` y `security-reviewer` en fase 7. |
| HR-40: el harness protege frente a la deriva, no frente a un agente hostil. | Sin cambio; CI y la revisión de Dani siguen siendo la última barrera. |
| El fixture `gctx` arreglado oculta un fallo real de la guarda en Windows. | Comprobado en la revisión de arranque (BI-05) con rutas de Windows. El fixture usa las rutas nativas de cada plataforma (DD-2 de la especificación), así que HT-09 prueba rutas `D:\…` en Windows y POSIX en CI; no se añade un caso cruzado. |
| HV-01 requiere la máquina de Dani y una sesión real; puede no completarse a tiempo. | La aprobación de T1-09 ya ejerce el canal `prompt` (`APRUEBO T1-09`); el plan B es `approve` en su terminal (HARNESS_SPEC §4.4). |

## Skills aplicadas

- `dev-flow`: fases, zonas y orden de commits; de ahí sale que antes de la aprobación solo se confirman `changes/` y los `docs/` de la §7.
- `sdd-workflow`: citas por id y sección, decisiones abiertas con propuesta; me hizo comprobar cada id citado (RNF-07, DP-08, DP-15, DP-16, R-14, C-01 a C-10, HT-xx, HV-xx).
- `supabase-security` y `ai-classification`: no aplican (sin base de datos ni clasificador). Se revisó la relación con el clasificador solo para las herramientas MCP de AI Gateway.
- Regla `.claude/rules/harness.md`: las guardas no se debilitan; HT-17 no se arregla subiendo el umbral sin cambiar antes la especificación; por eso el umbral por plataforma va en HARNESS_SPEC §12 v1.2 y pasa por la puerta.
