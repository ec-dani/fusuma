---
name: implementation
description: Cómo ejecutar en Fusuma un plan ya aprobado. Disciplina de alcance, orden de tareas, commits, uso del CLI del harness, qué hacer ante desvíos, contratos, dependencias o bloqueos, y cómo dejar el estado en ficheros para que otra sesión pueda continuar. Úsala durante la fase 6 de dev-flow, junto con tdd-workflow y coding-standards, y siempre que retomes una implementación a medias.
---

# implementation

Los criterios de aceptación aprobados son el contrato; el plan es cómo se cumplen y se puede ajustar sin reabrir. Implementar es ejecutarlo tarea a tarea con TDD, sin ampliarlo ni reinterpretarlo, y dejando en el repositorio todo lo que la siguiente sesión necesite.

## 1. Antes de la primera tarea

1. `node scripts/harness/cli.ts status`: la fase debe ser `implementation` y la aprobación válida. Si no, vuelve a `dev-flow`.
2. Relee `03-spec.md` y el plan (`04-plan.md`, o la sección «Tareas» de `03-spec.md` en el nivel ligero) completos, y las referencias de la tarea del backlog.
3. Comprueba que la rama está al día con `main` y que `main` contiene los contratos que usa el plan.
4. Ejecuta la suite rápida (`npm run test:unit`, `npm run typecheck`) para saber de qué estado partes. Si algo ya está en rojo en `main`, para y avisa: no es tu tarea arreglarlo de paso.

## 2. Por cada tarea

1. `task start <id> <P>`: el CLI comprueba que sus dependencias están en `done`.
2. Lee los `Ficheros` y `Pruebas` de la tarea. Las reglas de `.claude/rules/` de esas carpetas se cargarán al abrirlos.
3. Ciclo de `tdd-workflow` hasta cubrir todos los casos de la tarea.
4. `task done <id> <P>`.
5. `note <id> "P<n> hecha: <qué quedó, qué decidiste, qué debe saber la siguiente>"` si hay algo que no está en el código ni en el plan.

Una tarea a la vez. No empieces la siguiente con la anterior en rojo.

## 3. Disciplina de alcance

| Situación | Respuesta |
| --- | --- |
| La tarea necesita un fichero auxiliar que el plan no lista, del mismo alcance | Hazlo y justifícalo en `07-verification.md` §6 (HC-17). |
| Descubres un bug o una mejora en otra parte | `note … "Fuera de alcance: …"` y al cerrar a `08-completion.md` §6. No lo arregles. |
| El plan se queda corto, hay que partir una tarea o corregir un hallazgo del revisor | No reabras: edita el plan y `task start` sincroniza `state.md`. Cada tarea nueva sigue su ciclo TDD. No se puede quitar ni renombrar una tarea ya iniciada. |
| Los criterios de aceptación son incorrectos o incompletos, o el plan nuevo promete más de lo aprobado | Para. `reopen <id> --to specification --reason "…"` y nueva aprobación. |
| Necesitas cambiar un contrato congelado (C-xx) | Para. Es un cambio de especificación con su aprobación. |
| Necesitas una dependencia de npm nueva | Para. Es un cambio propio de tipo `deps` (DP-15). |
| Falta una credencial, un servicio o una decisión de Dani | `block <id> --reason "…"` y explica qué necesitas. |
| Un hook te deniega una escritura | Lee el motivo. Normalmente falta `task start`, el RED o cambiaron los criterios de aceptación y la aprobación ya no vale. Corrige el estado; no escribas el fichero por otra vía. |

«Ya que estoy» es la frase que hay que evitar.

## 4. Commits

- Pequeños y frecuentes, uno por paso del ciclo: `test(…)` en RED, `feat(…)`/`fix(…)` en GREEN, `refactor(…)` en REFACTOR.
- Formato `tipo(ámbito): descripción en español [<id>]` (DP-08). El hook `commit-msg` lo comprueba (HC-12).
- Nunca `--no-verify`. Si el `pre-commit` falla, el fallo es información: corrige la causa.
- Sin ficheros ajenos al cambio, sin `console.log` de depuración, sin secretos (HC-18).
- Antes de abrir el PR, rebasa sobre `main`; si hay migraciones, `supabase db reset` después del rebase (IMPLEMENTATION_PLAN §6.4).

## 5. El estado al terminar una sesión

Antes de terminar el turno o si la conversación se va a compactar, el repositorio debe contar dónde estás:

- Tarea en curso y su último paso TDD: los registra el CLI.
- Decisiones tomadas que no están en el código ni en el plan: `note`.
- Siguiente paso concreto: `note <id> "Siguiente: …"`.
- Todo confirmado en git o, si queda trabajo a medias, dicho en la bitácora qué ficheros están sin terminar.

El hook `Stop` comprobará que el estado es coherente; si te bloquea, arregla lo que dice antes de terminar.

## 6. Cuando todas las tareas están hechas

`node scripts/harness/cli.ts advance <id>` pasa a `verification` si HC-08 se cumple. Sigue con las skills `verification` y `code-review`.
