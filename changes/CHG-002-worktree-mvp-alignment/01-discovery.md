# Discovery · CHG-002 · Alinear CLAUDE.md y skills con DM-08 y una sola convención de worktrees

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que las sesiones de Claude Code preparen una tarea (fases 1 a 4) aunque sus dependencias sigan en PR, como permite DM-08, y que todas abran sus worktrees en el mismo sitio, `.worktrees/<id>`, sin depender de qué instrucción lean.

## Por qué

- [MVP_SCOPE](../../docs/MVP_SCOPE.md) DM-08, aceptada por Dani el 19/12/2026: «empezar» una tarea es empezar su implementación; discovery a planning se pueden preparar con las dependencias en revisión. [DEFINITION_OF_DONE](../../docs/DEFINITION_OF_DONE.md) §1 ya lo dice desde CHG-001.
- MVP_SCOPE §6.2, paso 4, y MR-02: antes de abrir los carriles hace falta un cambio `harness` que alinee `CLAUDE.md` y las skills `dev-flow` y `sdd-workflow`. Es DA-7 de CHG-001 ([03-spec.md](../CHG-001-mvp-scope/03-spec.md) §6 y §8; [08-completion.md](../CHG-001-mvp-scope/08-completion.md) §6, punto 1).
- CHG-001 no pudo tocar esos ficheros porque están en la zona harness (HR-09).

## Problema que resuelve

- **Sesiones que esperan sin necesidad.** El paso 0 de `dev-flow` exige dependencias fusionadas antes de `new`; `CLAUDE.md` dice que una tarea con un contrato no fusionado «no puede empezar»; `sdd-workflow` §3, que «bloquea el inicio». Una sesión que sigue sus instrucciones no prepara la siguiente tarea de su carril mientras Dani revisa la anterior. Es justo el solape que DM-08 aprovecha en la cadena de base de datos (MVP_SCOPE §5).
- **`next` propone tareas fuera del MVP.** La skill no conoce la marca «Fuera del MVP» de TASK_BREAKDOWN v1.5, así que puede proponer T3-04 o T9-01 antes que tareas del MVP.
- **C-09 desactualizado en `CLAUDE.md`.** La tabla no incluye T3-12, que IMPLEMENTATION_PLAN §5 ya lista.
- **Dos rutas de worktree.** `CLAUDE.md`, `dev-flow`, DEV_FLOW §8, HARNESS_SPEC §3.5 y MVP_SCOPE §6.1 proponen `../fusuma-<id>` y, como alternativa, `.worktrees/<id>`. Las sesiones de los hilos del proyecto solo pueden trabajar dentro de la carpeta del repositorio, así que en la práctica ya se usa `.worktrees/` (CHG-001 y este cambio). Con dos convenciones, Dani tiene que buscar los cambios en dos sitios y cada sesión puede elegir distinto.

## Origen

Petición de Dani a través del coordinador del proyecto, 20/12/2026: abrir el cambio `harness` de DA-7 de CHG-001, solo texto, y dejar una sola convención de worktrees en `.worktrees/<id>`. El 19/12/2026 Dani pidió coordinar las tareas en hilos con un máximo de tres a la vez, que es lo que obliga a trabajar dentro del repositorio. El 20/12/2026, a las 01:32 UTC, Dani añadió una norma para todas las sesiones: «Que no se te olvide hacer git pull en la rama main» (actualizar `main` antes de crear cada worktree y después de cada fusión); entra aquí porque toca las mismas líneas de los worktrees.

## Fuera de alcance

- Código del harness (`scripts/harness/`): los prefijos DM y MR en HC-03 y MVP_SCOPE como documento normativo son el segundo cambio `harness` de CHG-001 §6, punto 2.
- Que el CLI rechace rutas de worktree fuera de `.worktrees/`: sería código; la convención queda en texto.
- Que `next` lea la marca del MVP de forma automática: `next` es una instrucción de la skill, no un comando del CLI.
- Cerrar los worktrees ya creados (`.worktrees/chg-mvp-scope`): lo hace Dani o la sesión de CHG-001.
- La decisión sobre la exposición de producción antes de H7 y el resto de puntos 3 a 5 de CHG-001 §6.

## Preguntas abiertas

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | ¿Se elimina la alternativa `../fusuma-<id>` o se mantiene como excepción para sesiones fuera de los hilos? | MVP_SCOPE §6.1, DEV_FLOW §8, HARNESS_SPEC §3.5 (todas admiten las dos) | Pasa a DA-1 de la especificación con propuesta: una sola ruta, `.worktrees/<id>`. |
| 2 | ¿Entra el motivo completo de `npm ci` en cada worktree (CHG-001 §6, propuesta del punto 1)? | 07-verification.md de CHG-001 §4, I1 | Pasa a DA-2 con propuesta: sí, una frase en DEV_FLOW §8 y MVP_SCOPE §6.1. |
| 3 | ¿El id del worktree va en minúsculas (`.worktrees/t3-05`) o como el id (`T3-05`)? | DEV_FLOW §8 usa minúsculas; las ramas van en minúsculas (CLAUDE.md) | Se resuelve en la especificación: minúsculas, como la rama. |
