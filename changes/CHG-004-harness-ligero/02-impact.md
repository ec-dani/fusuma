# Impact analysis · CHG-004 · Harness ligero: dos niveles de tarea y una sola aprobación

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

Es un cambio de proceso; no toca RF, RNF, RN ni INV de la aplicación. Toca los principios y las comprobaciones del harness (HARNESS_SPEC):

- HR-01 y HR-03: el cambio sigue siendo la unidad de trabajo y la fase solo la cambia el CLI. Se añade un segundo recorrido de fases (nivel ligero) que el CLI también controla.
- HR-05: «la aprobación aprueba un contenido concreto». Cambia el contenido ligado: ya no son tres hashes (especificación, plan y documentos de `docs/`), sino la sección de criterios de aceptación de la especificación.
- HR-04 y HR-06: no cambian. Solo Dani saca un cambio de `awaiting-approval` y el código de una tarea con TDD sigue exigiendo un RED registrado.
- HR-07, HR-08, HR-09, HR-10: no cambian. CI sigue siendo la fuente de verdad, las guardas siguen fallando en cerrado y el harness solo cambia en un cambio `harness` aprobado.
- HC-01 (historial sin saltos), HC-02 (secciones), HC-04 y HC-05 (plan), HC-06 (aprobación), HC-16 (versión de `docs/`) y HC-19 (coherencia de los ficheros del CLI) se modifican. HC-08, HC-09, HC-10, HC-13 a HC-15, HC-17, HC-18 y HC-20 no cambian. Se añade una comprobación nueva que impide que una tarea sensible use el nivel ligero.
- HR-44 (las reglas añaden trabajo a tareas pequeñas): este cambio es la aplicación de su mitigación («si una regla resulta costosa sin aportar, se cambia en un cambio `harness`»).

## Arquitectura

No aplica a la arquitectura de la aplicación: no toca AD ni las capas de ARCHITECTURE §4. Toca la implementación del harness (HARNESS_SPEC §15): `scripts/harness/lib/model.ts` (fases por nivel), `state.ts` (campo `level` opcional), `artifacts.ts` (especificación ligera con plan embebido), `approval.ts` (hash de criterios), `checks.ts` (HC-01, HC-02, HC-04, HC-05, HC-06, HC-16, HC-19 y la nueva), `zones.ts` y `hooks.ts` (edición de especificación y plan tras la aprobación), `tdd.ts` (sincronizar las tareas del plan con el estado) y `cli.ts` (`new --level`, `advance` por nivel). También el texto de `CLAUDE.md`, las skills `dev-flow`, `sdd-workflow`, `tdd-workflow`, `implementation`, `verification` y `code-review`, los subagentes y las plantillas.

## Modelo de datos

No aplica: no hay tablas, funciones, vistas, RLS ni migraciones. Lo único «de datos» es el formato de `state.md` y `05-approval.md` (HARNESS_SPEC §3.3). Se añade un campo opcional `level` en `state.md`; su ausencia significa nivel completo, de modo que los `state.md` y las aprobaciones de los cambios ya creados siguen siendo legibles sin editarlos (ver «Dependencias y contratos»).

## Seguridad

La puerta de aprobación es un control de seguridad del proceso (HR-04, HR-40). Este cambio la relaja de forma deliberada, así que se revisa con cuidado aunque no toque ningún SEC de la aplicación:

- No cambia quién puede aprobar: canales `prompt` y `cli` (§4.2), HR-04, HR-21, HR-23 y las reglas `deny` de §8.2 quedan intactos.
- No cambia HR-25 (push y PR con puerta) ni los git hooks de §9 en lo que se refiere a `main`, `--no-verify`, fusionar o aprobar PR.
- Lo que se debilita, a propósito: que el hash cubra el plan y los documentos de `docs/`. Una vez aprobado, el plan y el resto de la especificación pueden cambiar sin reaprobar; lo que sigue ligado a la firma de Dani son los criterios de aceptación. Riesgo residual nuevo (se documentará como límite en HARNESS_SPEC §13): un cambio de alcance disfrazado de ajuste de plan. Mitigación: HC-17 (ficheros fuera del plan justificados), `code-reviewer`, la revisión de Dani en el PR, y los CA siguen ligados.
- Revisión de seguridad: **no obligatoria** por la regla actual (no toca `supabase/**`, sesión, Server Actions ni clasificador, y no cita un SEC crítico). Dudoso: hay un argumento a favor de pedirla porque se relaja una guarda. Propuesta marcada como DA-6 de la especificación: `code-reviewer` con la lista de comprobación de la puerta (HR-04, HR-25, §4.2) y sin `security-reviewer`.

## Clasificador IA

No aplica: no toca el contrato C-06, el prompt, el esquema, el modelo, los reintentos ni los logs del clasificador.

## Funcionalidades afectadas

Solo el flujo de trabajo de quien implementa (Dani y Claude Code), no la aplicación:

- Comandos del CLI: `new` (opción `--level`), `advance` (recorrido por nivel), `task start` (sincroniza las tareas del plan), `status` y `hook` (mensajes y zonas).
- Artefactos: el nivel ligero usa un solo fichero (`03-spec.md`) en lugar de `01` a `04`.
- Aprobación: una sola, ligada a los criterios de aceptación; `reopen` queda para cambios de criterios.
- Pruebas que deben seguir en verde: toda la suite HT existente (HT-01 a HT-21), con los casos que cambian de expectativa actualizados en esta misma tarea; el resto es regresión. No hay AT de la aplicación afectados.

## Dependencias y contratos

- Dependencias: ninguna tarea del backlog. Parte de `main` en `fcdcd08` (PR #5 y #6 fusionados).
- Contratos C-01 a C-10: no usa ni cambia ninguno.
- **Carriles en marcha (T1-05, T2-01, T3-01):** sus cambios y worktrees ya existen con `state.md` sin campo `level`, con aprobaciones o solicitudes con los tres hashes antiguos y en el recorrido completo de ocho fases. Tras fusionar este cambio deben seguir válidos sin tocarlos. Garantía: (a) sin `level` se aplica el nivel completo; (b) una aprobación con `plan_sha256` no vacío es «antigua» y se valida por spec y plan completos como hoy, sin mirar `docs_sha256`; (c) las relajaciones de HC-16 y HC-19 solo quitan exigencias; (d) HC-16 para ellos solo avisa si suben la versión de un documento compartido. Se comprueba con pruebas de regresión con un `state.md` y una aprobación en el formato antiguo (CA-9 y CA-10).
- **CHG-003** (rama `chg-003-docs-version-lanes`, worktree `.worktrees/chg-003`): se abandona. Este cambio no lo toca; reutiliza la idea de «pendiente» en la §7 y de que solo `docs` y `harness` suben la versión, y descarta su hash sobre el diff propio, su sección de pendientes en el índice y `LEGACY_VERSIONING_IDS`.
- Choques con otros cambios en curso (IMPLEMENTATION_PLAN §6.4): solo si un carril modifica `scripts/harness/**`, `.claude/**` o `HARNESS_SPEC`, que HR-09 prohíbe fuera de un cambio `harness`.
- Este cambio se ejecuta con el harness actual: las ediciones de `docs/` se hacen en la fase de especificación, antes de la aprobación, para que el hash de documentos de la aprobación vigente siga valiendo cuando después se cambie el código del harness.

## Riesgos

- Riesgos del propio harness: HR-40 (un agente decidido evade el harness), HR-44 (las reglas añaden trabajo a tareas pequeñas; es lo que se mitiga) y un riesgo nuevo, el **nivel ligero mal elegido**: una tarea sensible clasificada como ligera. Mitigación: la guarda mecánica por rutas y SEC críticos al solicitar la aprobación, y un nivel completo por defecto para las tareas de F2 y F4 y para el tipo `harness`.
- Riesgo nuevo: **cambio de alcance sin reaprobar**. Mitigación: los criterios de aceptación siguen ligados a la aprobación, HC-17 y la revisión de Dani en el PR.
- Riesgo de implementación: cambiar el harness mientras este mismo cambio se ejecuta con él. Mitigación: la compatibilidad con aprobaciones antiguas es un criterio de aceptación y una tarea con prueba, y el orden del plan deja el cambio del hash para el final.

## Skills aplicadas

`dev-flow` (fases y puerta), `sdd-workflow` (impacto y trazabilidad de ids) y `tdd-workflow` (cómo partir el plan). `supabase-security` y `ai-classification` no aplican. La lectura de `scripts/harness/lib/` y de HARNESS_SPEC §3 a §12 mostró que HC-19 y la regla de edición de plan y especificación (zona «Definición del cambio», §11) son las dos causas de los `reopen` evitables, y que el hash de documentos es la causa de las reaprobaciones por rebase.
