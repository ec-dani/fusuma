# Especificación · CHG-002 · Alinear CLAUDE.md y skills con DM-08 y una sola convención de worktrees

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Que las instrucciones que leen las sesiones (`CLAUDE.md` y las skills `dev-flow` y `sdd-workflow`) digan lo mismo que la documentación aprobada: una tarea se prepara con sus dependencias en PR y solo su implementación espera a que estén en `main` (MVP_SCOPE DM-08), `next` propone solo tareas del MVP, C-09 incluye T3-12, y todo worktree va en `.worktrees/<id>`. Es el paso 4 de MVP_SCOPE §6.2, sin el que no se abren los carriles. Contexto en [01-discovery.md](01-discovery.md).

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| DM-08 | Empezar una tarea es empezar su implementación; las fases 1 a 4 se preparan con dependencias en revisión. | Existente | MVP_SCOPE §8; DEFINITION_OF_DONE §1 |
| C-09 | Firmas de las Server Actions, congeladas por T3-10, T3-11, T3-12, T5-04 y T5-05. | Existente | IMPLEMENTATION_PLAN §5 |
| MVP_SCOPE §6.1, regla 1 | Un cambio por worktree, siempre en `.worktrees/<id>`, con `main` al día y `npm ci`. | Modificado (antes admitía `../fusuma-<id>`) | MVP_SCOPE §6.1; DEV_FLOW §8; HARNESS_SPEC §3.5 |
| REV-07 | Revisión de que las instrucciones de las sesiones coinciden con la documentación. | Nuevo | TEST_PLAN §3 (catálogo, pruebas REV) |

## 3. Criterios de aceptación

CA-1 a CA-7 son de revisión (REV-07), con comando y salida literal en `07-verification.md`.

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado el repositorio tras el cambio, cuando se buscan rutas `../fusuma-` fuera de `changes/`, entonces no aparece ninguna; y `CLAUDE.md`, `dev-flow`, DEV_FLOW §8, HARNESS_SPEC §3.5 y MVP_SCOPE §6.1 dan `.worktrees/<id>` como única ruta. | REV-07 (`git grep -n -F "../fusuma-" -- . ":!changes"` sin resultados; el nombre de paquete `fusuma-harness` no es una ruta) | REV |
| CA-2 | Dado `CLAUDE.md`, cuando se lee la regla de contratos de «Fuentes de verdad», entonces dice que una tarea con un contrato no fusionado no puede empezar la implementación, y que discovery a planning sí se pueden preparar (DM-08). | REV-07 | REV |
| CA-3 | Dada la tabla de contratos de `CLAUDE.md`, cuando se compara C-09 con IMPLEMENTATION_PLAN §5, entonces lista las mismas tareas (T3-10, T3-11, T3-12, T5-04, T5-05). | REV-07 | REV |
| CA-4 | Dado el paso 0 de `dev-flow`, cuando una tarea del backlog tiene dependencias en PR o en verificación, entonces la skill permite `new` y las fases 1 a 4, y exige la condición de DEFINITION_OF_DONE §1 antes de implementar (tras `APRUEBO`, con la rama rebasada sobre `main`). | REV-07 | REV |
| CA-5 | Dado `next` en `dev-flow`, cuando se busca la siguiente tarea, entonces la skill descarta las fichas con la marca «Fuera del MVP» y ordena por la oleada de TASK_BREAKDOWN §2 y la ruta crítica de MVP_SCOPE §5, y admite proponer una tarea cuyas dependencias estén en PR para prepararla (DM-08). | REV-07 | REV |
| CA-6 | Dada `sdd-workflow` §3, cuando se lee la dimensión de contratos, entonces dice que usar un contrato no fusionado bloquea la implementación, no el inicio. | REV-07 | REV |
| CA-7 | Dados `CLAUDE.md` y `dev-flow`, cuando se lee cómo abrir un worktree, entonces piden actualizar `main` en el checkout principal antes de crearlo y después de cada fusión, con quién lo hace y con qué comando según DA-3, y `npm ci` dentro del worktree. | REV-07 | REV |
| CA-8 | Dado el cambio terminado, cuando se ejecuta `npm run test:harness` (y `verify CHG-002`), entonces la suite del harness, HT-18 incluida, sigue en verde: no se ha tocado código del harness. | TP-19 | U |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | `CLAUDE.md` y las skills remiten a DEFINITION_OF_DONE §1 y a MVP_SCOPE DM-08 en lugar de copiar la condición de inicio. | Las especificaciones se citan por id, no se copian (`CLAUDE.md`, «Fuentes de verdad»); una sola fuente evita que vuelvan a divergir. | Repetir la lista de §1 en la skill. |
| DD-2 | `next` se apoya en la marca «Fuera del MVP» y la columna Oleada de TASK_BREAKDOWN §2 (recalculadas en CHG-001), y en MVP_SCOPE §5 para la ruta crítica. | Es donde ya está el dato por tarea; IMPLEMENTATION_PLAN §6.1 y §6.2 ahora remiten a MVP_SCOPE. | Una lista de tareas del MVP dentro de la skill, que habría que mantener a mano. |
| DD-3 | La norma de Dani de hacer `git pull` en `main` antes de crear un worktree y tras cada fusión entra en DEV_FLOW §8, `CLAUDE.md` y `dev-flow`. | Dani la pidió el 20/12/2026 para todas las sesiones; sin ella el checkout principal no muestra lo fusionado. `new` ya parte de `origin/main` tras un `fetch`, así que el pull es para el checkout de Dani, no para la rama. | Dejarla solo en la memoria de las sesiones, que no ve una sesión nueva. |
| DD-4 | La ruta única es de proceso: el CLI sigue aceptando cualquier `--worktree <ruta>`. | Este cambio es solo texto (alcance de DA-7). Validar la ruta sería código del harness, con TDD y pruebas HT. | Hacer que `new` rechace rutas fuera de `.worktrees/`. |

## 5. Contratos

No usa ni cambia contratos. Corrige la copia de C-09 en `CLAUDE.md` para que coincida con IMPLEMENTATION_PLAN §5, que lo define y ya incluye T3-12 desde CHG-001.

## 6. Fuera de alcance

- Código del harness: prefijos DM y MR en HC-03, MVP_SCOPE como documento normativo en HARNESS_SPEC §3.3.8 y `model.ts`, y validar la ruta del worktree (CHG-001 `08-completion.md` §6, punto 2).
- Puntos 3 a 5 de CHG-001 `08-completion.md` §6 (exposición de producción antes de H7, rol en las funciones de T3-04, TDD en los cambios agrupados).
- Mover o cerrar `.worktrees/chg-mvp-scope`.
- El historial de `changes/CHG-001-mvp-scope/`, que cita `../fusuma-<id>` como registro de lo que se decidió entonces.

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/process/DEV_FLOW.md` | v1.2 | v1.3 | §8: una sola ruta `.worktrees/<id>`, actualizar `main` antes del worktree y tras cada fusión (DA-3), y motivo completo de `npm ci`. |
| `docs/HARNESS_SPEC.md` | v1.3 | v1.4 | §3.5: una sola ruta de worktree; el CLI acepta cualquiera, la convención es de proceso. |
| `docs/TEST_PLAN.md` | v1.5 | v1.6 | REV-07 nueva; la casilla de cierre cuenta REV-01 a REV-07. |

También cambia `docs/MVP_SCOPE.md` (v1.1 → v1.2): §6.1 con una sola ruta y el motivo de `npm ci`, y §6.2 paso 4 nombra CHG-002. No va en la tabla porque aún no es documento normativo para el harness (HARNESS_SPEC §3.3.8, HC-16) y no entra en el hash de la aprobación; incluirlo es el segundo cambio `harness` de CHG-001 §6. El diff del PR lo muestra para revisión.

## 8. Decisiones abiertas

> **DA-1.** ¿Se elimina la ruta `../fusuma-<id>` o se mantiene como alternativa para sesiones de Claude Code abiertas en el portátil fuera de los hilos del proyecto? **Propuesta:** eliminarla y dejar solo `.worktrees/<id>`, porque las sesiones de los hilos no pueden salir de la carpeta del repositorio, todo cambio en curso queda en un mismo sitio y `.worktrees/` ya está ignorada en git, ESLint, TypeScript y Prettier. El coste es que Vitest (desde T1-04) y cualquier herramienta nueva que no respete `.gitignore` deben excluir `.worktrees/`. Alternativa: mantener las dos rutas, como en CHG-001, y que cada sesión elija.

> **DA-2.** ¿Entra en este cambio el motivo completo de `npm ci` en cada worktree, que CHG-001 dejó como propuesta (su `07-verification.md` §4, I1)? **Propuesta:** sí, una frase en DEV_FLOW §8 y MVP_SCOPE §6.1, porque son las mismas líneas que ya se tocan por la ruta y la instrucción actual da un motivo incompleto (el build falla sin `node_modules` propio). Alternativa: dejarlo para el siguiente cambio `docs`.

> **DA-3.** ¿Quién actualiza `main` en el checkout principal (`D:\Code\FUSUMA`) antes de crear un worktree y tras cada fusión? **Propuesta:** la sesión que va a crear el worktree o que ve la fusión, con `git -C <raíz> pull --ff-only origin main`, solo si la raíz está en `main` y sin cambios; si no lo está, no toca nada y avisa a Dani. Así se cumple la norma de Dani sin que una sesión cambie de rama ni pise trabajo en la raíz. Alternativa: que lo haga siempre Dani.
