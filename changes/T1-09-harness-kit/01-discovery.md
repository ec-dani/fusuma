# Discovery · T1-09 · Guía para agentes en el repositorio

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que el harness que ya está en `main` quede validado y alineado con la documentación, de forma que cualquier sesión de Claude Code (o persona) en Windows o Linux siga las ocho fases con las guardas funcionando, encuentre las reglas de trabajo para agentes en `CLAUDE.md` y vea en el backlog el estado real de las tareas que la base inicial ya cubrió.

## Por qué

- **Ficha T1-09** (TASK_BREAKDOWN): guía para agentes con cómo localizar una tarea y leer sus referencias por id, los contratos congelados de IMPLEMENTATION_PLAN §5 y los enlaces a DEFINITION_OF_DONE y a la convención de commits (DP-08). Cubre RNF-07.
- **HARNESS_SPEC §4.4 y §14 (primera decisión, resuelta)**: T1-09 instala y valida el kit del harness pasando por el flujo; HV-01 y HV-02 (§12) son su evidencia manual en la máquina de Dani.
- **REVISION_ARRANQUE.md, BI-01 a BI-09**, aceptadas por Dani el 19/12/2026: la base (kit + esqueleto) se confirmó en `main` como commit cero, fuera de §4.4 (BI-01). T1-09 pasa a **validar** en lugar de instalar y recoge los ajustes pendientes: BI-02 (T1-02 hecha en TASK_BREAKDOWN), BI-04 (guarda MCP de Vercel), BI-05 (pruebas del harness en Windows), BI-06 (`.gitattributes` en la lista de ficheros del harness) y BI-07 (`CLAUDE.md` apunta a la documentación de Next instalada).
- **DP-16**: las operaciones remotas de Supabase y Vercel las hace Dani. Hoy la guarda MCP de Vercel es una lista negra y deja pasar herramientas que escriben en remoto.

## Problema que resuelve

Comprobado el 19/12/2026 en la rama `t1-09-harness-kit`, Windows 11, Node 24:

1. **Pruebas del harness en rojo en Windows.** `node --test "scripts/harness/test/*.test.ts"` da 25 de 29: fallan HT-09 (dos pruebas) y HT-19 por el fixture `gctx` de `units.test.ts`, que simula la ruta del repositorio como `/repo/` (en Windows `path.resolve` devuelve `D:\repo\…`), y HT-17, que en esta máquina mide p95 = 527 ms frente a un límite de 500 ms. Con la suite en rojo no se puede usar como red de seguridad de los cambios `harness` posteriores (HR-09).
2. **La guarda MCP de Vercel deja pasar escrituras remotas.** `guardMcp` (`scripts/harness/lib/bashguard.ts`) solo deniega nombres que contienen `deploy|env|domain|promote|rollback|delete|create|update`; pasan, entre las que expone hoy el plugin, `put_page_integrity_config`, `modify_team_firewall_config_draft`, `patch_url_protection_bypass`, `invalidate_by_src_images`, `generate_ai_gateway_image`, `upload_file`, `write_session_files`, `sandbox_desktop_run`, `kill_session_command` o `stop_session`, y cualquier herramienta nueva que añada el plugin. La de Supabase ya es lista blanca. Va contra DP-16.
3. **El backlog no refleja la realidad.** TASK_BREAKDOWN describe T1-09 como «escribir `CLAUDE.md`» de tamaño S y no menciona el harness; T1-02 está terminada en la base pero su ficha no dice «hecha». Quien planifique leyendo el backlog duplicaría trabajo o lo daría por pendiente.
4. **`CLAUDE.md` no cubre del todo la ficha ni BI-07.** No enlaza DEFINITION_OF_DONE como documento ni lista los contratos C-01 a C-10 por nombre, y no dice a los agentes que lean la documentación de Next 16 instalada (`node_modules/next/dist/docs/`), que es la que corresponde a la versión fijada (R-14).
5. **Fines de línea.** `.gitattributes` (`eol=lf`) no está en la lista de ficheros del harness (HARNESS_SPEC §15), así que un cambio posterior podría quitarlo sin pasar por un cambio `harness`, y los git hooks volverían a salir con CRLF en Windows.
6. **`REVISION_ARRANQUE.md`** sigue diciendo «pendiente de revisión» aunque Dani aceptó todas las propuestas.
7. **HV-01 y HV-02 sin evidencia.** Nadie ha comprobado aún en una sesión real que la puerta deniega, que `APRUEBO` aprueba y que las skills, subagentes y reglas se cargan.

Tareas que dependen de esto: todas las posteriores usan el harness; las que lo modifiquen (tipo `harness`) necesitan su suite en verde.

## Origen

- Ficha **T1-09** de TASK_BREAKDOWN v1.2 (alcance: guía para agentes; cubre RNF-07).
- Petición de Dani del 19/12/2026 («Empieza T1-09»), con el alcance acordado en la revisión de arranque (REVISION_ARRANQUE.md §3, BI-01 a BI-09 aceptadas).
- HARNESS_SPEC §4.4 (arranque) y §12 (HV-01, HV-02).

## Fuera de alcance

| Qué | Por qué / quién |
| --- | --- |
| Protecciones de GitHub (secret scanning, push protection, Dependabot, proteger `main`) | T1-01, las hace Dani (REVISION_ARRANQUE §4) |
| Reglas de arquitectura de ESLint, `format:check`, revisión de ESLint 10 | T1-03 (BI-03) |
| Instalar Supabase CLI o añadirla a `package.json` | T2-01 / T2-09, en la máquina de Dani vía Scoop (BI-03) |
| Desactivar el plugin de Vercel | BI-04 aceptada: se mantiene activo |
| Importar `AGENTS.md` desde `CLAUDE.md` con `@AGENTS.md` | Descartado en BI-07: su bloque de upgrades choca con DP-15 |
| Marcar T1-01, T1-03, T1-05 o T1-10 como hechas | BI-02: siguen su flujo normal |
| Añadir el PDF del enunciado a `docs/` | BI-08: se deja fuera |
| Resolver HD-02 a HD-07 de HARNESS_SPEC | No las necesita este cambio |
| Firmar aprobaciones (HD-05) | Fuera; posible cambio `harness` futuro |

## Preguntas abiertas

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | T1-09 depende de T1-01, que no está cerrada (faltan las protecciones de GitHub, que hace Dani). ¿Se puede empezar igualmente? | DEFINITION_OF_DONE §1, TASK_BREAKDOWN T1-01, REVISION_ARRANQUE §4 | Pasa a decisión abierta con propuesta: sí; lo que T1-09 necesita de T1-01 (`.gitignore`, plantilla de PR, `docs/`) ya está en `main`, y las protecciones de GitHub no afectan a este cambio. |
| 2 | HT-17 (p95 < 500 ms) falla en esta máquina con 527 ms. ¿Se relaja el límite, se mide distinto o se acepta como límite de la máquina? | HARNESS_SPEC §12 (HT-17), CLAUDE.md «Prohibido» (relajar pruebas) | Decisión abierta. Relajar la prueba está prohibido sin cambiar antes la especificación; la propuesta irá en el análisis de impacto tras medir de dónde sale el tiempo. |
| 3 | ¿Qué se hace con `REVISION_ARRANQUE.md`: borrarlo o dejarlo como registro? | REVISION_ARRANQUE.md (cabecera: «se puede borrar en el cambio de T1-09 o dejar como registro») | Decisión abierta con propuesta en la especificación. |
| 4 | ¿Cómo se actualiza la ficha de T1-09 en TASK_BREAKDOWN para que refleje la validación del harness (tamaño, alcance, pruebas HT/HV)? | TASK_BREAKDOWN T1-09, HARNESS_SPEC §4.4 y HD-03 | Se especifica en la fase 3; la propuesta de alineación del kit no está en el repositorio (no se copió, según su README). |
