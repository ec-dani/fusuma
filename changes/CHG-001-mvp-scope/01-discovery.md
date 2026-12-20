# Discovery · CHG-001 · Alcance del MVP y ajustes del backlog

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que el repositorio describa el MVP que Dani ha aceptado: qué tareas del backlog forman la entrega, cuáles quedan para después, en qué orden se hacen y cómo se reparten entre varias sesiones de Claude Code, de forma que cada sesión que abra un worktree encuentre en `docs/` unas dependencias, unos alcances y unas reglas de trabajo que no la bloqueen a mitad de una tarea.

## Por qué

- Dani aceptó el 19/12/2026 las decisiones DM-01 a DM-09 de `MVP_SCOPE.md` v1.0 (carpeta del proyecto) con la propuesta de cada una, y el mismo día aceptó la opción B de DM-10 («Acepto opción B de DM-10», en el hilo del proyecto).
- `MVP_SCOPE` §6.2 (prerrequisito 3) y §9 (paso 2) piden un cambio de tipo `docs` que lleve el documento al repositorio y aplique los ajustes de su §4 antes de abrir worktrees, porque esos ajustes tocan TASK_BREAKDOWN, que todas las tareas actualizan al cerrarse.
- Riesgo MR-02 de `MVP_SCOPE` §7: abrir worktrees sin estos ajustes hace que T3-01, T1-10, T4-09 o las tareas de CI se bloqueen a mitad.
- Dani pidió que el coordinador reparta el trabajo en hilos, hasta 3 tareas a la vez (19/12/2026). Eso es el trabajo en paralelo de `MVP_SCOPE` §6 (DM-09), que necesita este cambio fusionado antes.

## Problema que resuelve

Hoy, sin este cambio:

- **Dependencias ocultas (DM-05).** TASK_BREAKDOWN v1.4 dice que T3-01 y T1-10 solo dependen de T1-02, pero sus pruebas (TP-11 y TP-07) necesitan Vitest, que llega con T1-04. Con TDD obligatorio y HC-08, una sesión que empiece T3-01 o T1-10 antes de T1-04 no puede cerrarlas. T4-03 y T4-09 escriben la misma prueba TP-13 y el backlog los pone en paralelo.
- **Tareas de CI que el harness bloquea (DM-06).** T1-06, T2-09, T2-14 y T6-03 escriben en `.github/workflows/`, que es zona harness (HR-09). Creadas como `feature` o `chore`, los hooks las deniegan en implementación.
- **Trabajo fuera del MVP en la ruta de entrega (DM-02, DM-03, DM-04).** T8-05 espera a T7-02 y T7-03; T8-01 y T7-05 esperan a T7-01; T6-07 y T3-11 dependen de T3-04. Las sesiones harían trabajo que no pide el enunciado antes de desplegar, y la ruta crítica es más larga de lo necesario.
- **No se puede preparar el siguiente cambio (DM-08).** DEFINITION_OF_DONE §1 exige las dependencias fusionadas «antes de empezar una tarea», así que una sesión no puede llevar el siguiente cambio de su carril por las fases 1 a 4 mientras el anterior espera revisión.
- **Ocho puertas seguidas en la base de datos (DM-10).** La cadena T2-01 a T2-10 son 8 cambios, cada uno con su `APRUEBO` y su fusión, antes de la primera función de F3.
- **Orden y carriles desactualizados.** IMPLEMENTATION_PLAN §6.1 a §6.4 y TRACEABILITY_MATRIX §1.5 describen oleadas, ruta crítica y carriles del backlog completo, no del MVP ni de las sesiones en paralelo (DM-09).
- **El documento de alcance no está en el repositorio.** `MVP_SCOPE.md` solo existe en la carpeta del proyecto: una sesión que lea solo el repositorio no sabe qué entra en la entrega.
- **Worktrees sin ignorar.** Las sesiones de este proyecto solo pueden trabajar dentro de la carpeta del repositorio, así que sus worktrees quedan en `.worktrees/`, que `.gitignore` no ignora. Un `git add` en la copia principal los incluiría.

## Origen

- Petición de Dani, a través del coordinador del proyecto, el 19/12/2026: «crear un cambio CHG de tipo docs "mvp-scope" para traer `docs/MVP_SCOPE.md` y aplicar los ajustes de su §4 al backlog y demás docs; si Dani responde a DM-10, incluirla». Antes, el mismo día, Dani pidió coordinar las tareas en hilos, «un máximo de 3 tareas por orden».
- Fuente del contenido: `MVP_SCOPE.md` v1.0 del 19/12/2026, carpeta del proyecto (`docs/MVP_SCOPE.md`), §4 «Ajustes que el MVP exige en el backlog» y §8 «Decisiones».
- DM-10: Dani aceptó la opción B el 19/12/2026, en respuesta a la pregunta de este cambio.
- `.worktrees/` en `.gitignore`: pedido por el coordinador el 19/12/2026 al ver dónde se creó el worktree de este cambio.

## Fuera de alcance

- **Código de la aplicación y pruebas automáticas.** Es un cambio de documentación. La única excepción es la línea de configuración que ignora `.worktrees/`, si se acepta en la especificación.
- **Especificaciones de producto** (PRODUCT_SPEC, FUNCTIONAL_REQUIREMENTS, DOMAIN_MODEL, DATA_MODEL, ACCEPTANCE_TESTS, AI_SPECIFICATION, SECURITY_SPEC). El MVP decide qué se entrega primero, no qué es el producto: RF-31 y RF-32 siguen siendo requisitos, con parte de su trabajo después del MVP. Se confirma o se corrige en la especificación.
- **El harness** (`CLAUDE.md`, `.claude/`, `scripts/harness/`, `.githooks/`, `.github/workflows/`). Lo que haga falta allí, como la ruta de ejemplo de los worktrees en `CLAUDE.md` y en la skill `dev-flow`, se anota como trabajo nuevo para un cambio de tipo `harness`.
- **Implementar las tareas** del MVP o de fuera del MVP, y abrir los worktrees de los carriles: lo hacen las sesiones que coordine el proyecto cuando este cambio esté en `main`.
- **El apartado «Qué he dejado fuera» del README**: lo escribe T8-08; este cambio solo ajusta su criterio.

## Preguntas abiertas

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | ¿Qué tarea hará después del MVP lo que se recorta de T3-11 (acciones de asignar y confirmar) y de T6-07 (botones «Confirmar» y «Asignar categoría», AT-27 y la parte de confirmar de AT-28 en E2E)? Sin tarea, TRACEABILITY_MATRIX §1.1 deja de cumplir «cada nivel de cada AT asignado a una tarea». | `MVP_SCOPE` §3 y §3.1 (solo dice «T3-04 y lo recortado de T3-11 y T6-07»); TASK_BREAKDOWN §1; TEST_PLAN §3.1 | Decisión abierta en la especificación, con propuesta. |
| 2 | ¿Las tareas de fuera del MVP pasan a depender de T8-05? `MVP_SCOPE` §3.1 lo dice solo de T7-02; el resto van «solo cuando el MVP esté en producción» (DM-01), pero T9-03 solo tiene sentido antes de T8-06. | `MVP_SCOPE` §3.1, §4, DM-01 | Decisión abierta en la especificación, con propuesta. |
| 3 | DEFINITION_OF_DONE §3.4 exige «sin infracciones de axe» (TP-08) en cada pantalla, pero TP-08 la escribe T7-03, que sale del MVP (DM-03). | DEFINITION_OF_DONE §3.4; TEST_PLAN §3.2; `MVP_SCOPE` §3 | Decisión abierta en la especificación, con propuesta. |
| 4 | ¿Dónde van los worktrees de las sesiones en paralelo? `CLAUDE.md`, DEV_FLOW §8, HARNESS_SPEC §3.5 y `MVP_SCOPE` §6.1 dicen `../fusuma-<id>`, pero las sesiones de este proyecto solo pueden situarse dentro de la carpeta del repositorio, y los hooks calculan la rama desde la carpeta de la sesión. | HARNESS_SPEC §3.5 y §8 (hooks por `cwd`); `scripts/harness/lib/hooks.ts`; `.gitignore` | Decisión abierta en la especificación, con propuesta. |
| 5 | ¿Se marcan RF-31 (parte de confirmar) y RF-32 como posteriores al MVP en FUNCTIONAL_REQUIREMENTS y PRODUCT_SPEC? | `MVP_SCOPE` §4 (no lo pide); FUNCTIONAL_REQUIREMENTS §4 | Decisión abierta en la especificación, con propuesta. |
