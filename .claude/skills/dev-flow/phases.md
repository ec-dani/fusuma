# Fases de dev-flow: entrada, trabajo y salida

Cada fase termina con su artefacto completo y confirmado en git, y con `node scripts/harness/cli.ts advance <id>`. Las comprobaciones `HC-xx` están en `docs/HARNESS_SPEC.md` §5.

## 1. Discovery

**Objetivo:** entender qué se quiere cambiar, por qué y qué problema resuelve, antes de pensar en cómo.

**Lee:** la petición de Dani o la ficha de la tarea en TASK_BREAKDOWN (alcance, criterios, referencias, «Cubre»); PRODUCT_SPEC §1 a §5 si el cambio toca comportamiento visible; `analisis/03-ambiguedades-y-supuestos.md` si el tema aparece allí.

**Haz:**

1. Reformula el cambio en una frase con el verbo del objetivo, no de la acción («que el responsable vea solo sus tickets», no «añadir un filtro»).
2. Escribe el porqué en términos de requisito o de problema observado, citando ids.
3. Delimita lo que no entra.
4. Lista las preguntas que la documentación no responde. Para cada una, busca primero en `docs/` y `analisis/`. Las que sigan abiertas pasan a decisiones abiertas de la especificación con tu propuesta; solo pregunta a Dani ya si bloquean entender el cambio.

**Sale cuando:** HC-01 y HC-02 sobre `01-discovery.md`. Alguien que no ha leído la conversación entiende qué se va a hacer y por qué.

**Errores típicos:** describir la solución en lugar del problema; dejar preguntas sin propuesta; ampliar el alcance de la tarea del backlog.

## 2. Impact analysis

**Objetivo:** saber qué toca el cambio antes de especificarlo.

**Lee:** cada referencia de la tarea por id y sección; IMPLEMENTATION_PLAN §5 (contratos) y §6.4 (puntos de choque); la skill `sdd-workflow` § «Análisis de impacto».

**Haz:** rellena las nueve dimensiones de `02-impact.md` con ids y secciones concretas:

| Dimensión | Pregunta | Skill adicional |
| --- | --- | --- |
| Requisitos | ¿Qué RF, RNF, RN e INV cumple, cambia o pone en riesgo? | |
| Arquitectura | ¿Qué decisiones AD y qué capas toca? ¿Respeta ARCHITECTURE §4? | |
| Modelo de datos | ¿Tablas, funciones, vistas, RLS, migraciones? | `supabase-security` |
| Seguridad | ¿Qué controles SEC toca y con qué criticidad? ¿Entra una clave, una entrada externa o una nueva superficie? | `supabase-security` |
| Clasificador IA | ¿Toca contrato, prompt, esquema, modelo, reintentos, logs o evaluación? | `ai-classification` |
| Funcionalidades afectadas | ¿Qué pantallas, comandos o flujos cambian para el usuario? ¿Qué AT existentes pueden romperse? | |
| Dependencias y contratos | ¿Qué tareas deben estar fusionadas antes de implementar (DM-08)? ¿Usa o cambia contratos C-xx? ¿Choca con otra tarea en curso? | |
| Riesgos | ¿Qué riesgos R o IR aplican? ¿Alguno nuevo? | |
| Skills aplicadas | Qué skills consultaste y por qué | |

Si toca un SEC crítico, `supabase/**`, la sesión, las Server Actions o el clasificador, la revisión de seguridad será obligatoria; dilo en la sección de seguridad.

**Sale cuando:** HC-02 y HC-03. Ningún «puede que afecte a…» sin comprobarlo en el documento citado.

## 3. Specification

**Objetivo:** dejar escrito qué debe cumplir el cambio, de forma verificable.

**Lee:** la skill `sdd-workflow` § «Escribir la especificación».

**Haz:**

1. Requisitos (§2): los existentes por id; los nuevos o modificados con id propuesto y texto completo en el documento que los define.
2. Criterios de aceptación (§3): uno por comportamiento observable, *Dado / Cuando / Entonces*, cada uno con su prueba (AT, TP o VER) y nivel. Si la tarea del backlog ya trae criterios, se incorporan todos; puedes concretarlos, no quitarlos.
3. Decisiones de diseño (§4): las que no estén ya en ARCHITECTURE, con alternativa descartada y motivo. Si una decisión es de arquitectura, va también a ARCHITECTURE como AD nueva.
4. Contratos (§5): los que usa (congelados) y los que crea o cambia.
5. Actualiza los documentos de `docs/` que haga falta y lístalos en §7. Solo en un cambio `docs` o `harness` se sube la versión de la línea `Estado`; en los demás, «Versión nueva» es `pendiente` y la sube la consolidación.

**Nivel ligero:** `03-spec.md` usa la plantilla `03-spec-light.md` (Objetivo, Criterios de aceptación, Tareas con la gramática de HARNESS_SPEC §3.3.4, Fuera de alcance, Documentos afectados, Decisiones abiertas). No hay fases discovery, impact ni planning ni `spec-reviewer`: `advance` desde specification comprueba HC-02 a HC-05, HC-16 y HC-21 y pide la aprobación. Un `RECHAZO` vuelve siempre a `specification`.
6. Decisiones abiertas (§8) con tu propuesta.

**Sale cuando:** HC-02, HC-03 y HC-16. Cada criterio se puede comprobar con una prueba concreta; nada dice «correctamente» o «adecuado» sin definirlo.

## 4. Planning

**Objetivo:** partir el cambio en tareas pequeñas que se puedan implementar con TDD una detrás de otra.

**Lee:** la skill `tdd-workflow` § «Planificar para TDD»; DEFINITION_OF_DONE §2 y la sección de §3 del tipo de tarea.

**Haz:**

1. Tareas `P1…Pn` con la gramática exacta de HARNESS_SPEC §3.3.4. Cada tarea entrega un comportamiento con sus pruebas, cabe en unas dos horas y deja el repositorio en verde.
2. Orden por dependencias; ninguna tarea depende de otra posterior.
3. `TDD: no aplica` solo para configuración, andamiaje o documentación, con motivo; aun así lleva un `Comando` que demuestra que está hecha.
4. Cada CA de la especificación aparece en las `Pruebas` de alguna tarea.
5. Lanza el subagente `spec-reviewer` sobre la carpeta del cambio (solo en el nivel completo). Corrige los hallazgos bloqueantes y resume el resultado en §6 «Revisión previa».
6. Confirma especificación, plan y `docs/` en git y ejecuta `advance`: guarda la solicitud de aprobación.

**Sale cuando:** HC-02, HC-03, HC-04 y HC-05, y el resumen de la puerta presentado a Dani.

## 5. Approval gate

**Objetivo:** que Dani decida.

**Haz:** presenta el resumen de SKILL.md y termina tu turno. Nada más en este cambio.

**Sale cuando:** el canal humano registra `APRUEBO <id>` (fase `implementation`) o `RECHAZO <id>: …` (vuelta a `specification` o `planning`). Tú no provocas ninguna de las dos.

**Tras `APRUEBO`:** el primer commit contiene solo `05-approval.md`, `state.md` y `changes/INDEX.md` (`chore(<ámbito>): aprobación registrada [<id>]`). Hasta ese commit no toques ningún otro fichero (HC-06, HC-07).

## 6. Implementation

**Objetivo:** que el código cumpla la especificación aprobada, tarea a tarea, guiado por pruebas.

**Lee:** el plan aprobado; las skills `tdd-workflow`, `implementation` y `coding-standards`; las reglas de `.claude/rules/` se cargan solas al abrir los ficheros.

**Haz, por cada tarea en orden:**

1. `task start <id> <P>`.
2. RED: escribe la prueba (o las de la tarea), ejecútala con `tdd red` y comprueba que falla por la razón esperada.
3. GREEN: el código mínimo para que pase; `tdd green`.
4. REFACTOR: mejora el diseño sin cambiar comportamiento; `tdd refactor`.
5. Repite RED → GREEN para cada caso adicional de la misma tarea.
6. Commits pequeños: `test(…)` en RED, `feat(…)`/`fix(…)` en GREEN, `refactor(…)` en REFACTOR, todos con `[<id>]`.
7. `task done <id> <P>` y `note` con lo que la siguiente sesión deba saber.
8. Si quieres respaldar la rama en remoto: `git push -u origin <rama>` (sin forzar; Dani confirma cada push).

**Sale cuando:** todas las tareas `done` y HC-08.

## 7. Verification & review

**Objetivo:** demostrar que el cambio está terminado, no suponerlo.

**Lee:** las skills `verification` y `code-review`.

**Haz:**

1. `verify <id>` con el árbol limpio.
2. Criterios de aceptación: cada CA con la prueba que lo demuestra y su resultado en la última ejecución.
3. DEFINITION_OF_DONE §2 y la sección de §3 de su tipo, punto por punto, con evidencia.
4. Revisión con `code-reviewer` y, si `security_review: required`, con `security-reviewer`. Resuelve los bloqueantes (vuelta a implementation con `back` si requieren código) y registra el veredicto.
5. Justifica en §6 cada fichero tocado fuera de los `Ficheros` del plan.
6. Si algo falla: `back`, corrige con TDD y repite desde el punto 1.
7. Si ya estás en `completion` y integras `main` (rebase o merge), HC-09 falla: `back` (a verification), `verify` sobre el código integrado y `advance`. La aprobación y `08-completion.md` se conservan. Si ya está en `done` (PR abierto, sin fusionar), el camino es el mismo con un `advance` más: `back <id>` (de done a verification), `verify <id>`, commit del bloque, `advance` a completion y `advance` a done; `back` se niega si el cambio ya está en `done` en `origin/main` (PR fusionado), así que haz `git fetch` antes. Con la rama ya empujada, integra con merge, no con rebase.

**Sale cuando:** HC-09, HC-10 y HC-17, con todos los CA verificados.

## 8. Completion

**Objetivo:** dejar el proyecto en un estado que otro pueda continuar.

**Haz:**

1. `08-completion.md`: resumen, documentos actualizados, trazabilidad, desviaciones y trabajo nuevo propuesto.
2. TASK_BREAKDOWN: `**Estado:** hecha el <fecha> (PR #<n>)` en la ficha de la tarea. Si propones tareas nuevas, añádelas como propuesta para que Dani las acepte.
3. TRACEABILITY_MATRIX: filas nuevas o modificadas si el cambio añadió requisitos, tareas o pruebas.
4. README si cambia el arranque, los scripts, las variables o una decisión documentada allí.
5. `index` para regenerar `changes/INDEX.md`.
6. Commit, `git push -u origin <rama>` y PR con `.github/pull_request_template.md` (`gh pr create`; título `tipo(ámbito): descripción [<id>]`). Dani confirma el push y la creación del PR.
7. Enlace del PR en `08-completion.md` §7, `advance` a done y confirma.

**Sale cuando:** HC-11 y HC-02 sobre `08-completion.md`. `done` es «PR abierto y listo para fusionar»; mientras el PR no se fusione, si entra otro PR en `main`, se reverifica desde `done` (paso 7). Dani revisa y fusiona; tú nunca fusionas ni apruebas el PR.
