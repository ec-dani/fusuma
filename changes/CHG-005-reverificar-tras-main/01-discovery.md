# Discovery · CHG-005 · Reverificar un cambio en completion tras integrar main

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que un cambio ya verificado, en fase `completion`, pueda volver a demostrar que está verde después de integrar `main` (rebase o merge), con los gates ejecutados sobre el código integrado, sin reabrir el cambio y sin perder la aprobación de Dani mientras sus criterios de aceptación no cambien.

## Por qué

- HARNESS_SPEC §4.3 dice que un rebase o un merge de `main` no invalida la aprobación, y `CLAUDE.md` pide rebasar `main` antes de la implementación y tras cada fusión (DEV_FLOW §8). Pero HC-09 (HARNESS_SPEC §5) exige que el bloque de gates de `07-verification.md` corresponda al `HEAD` o a un commit tras el cual solo cambien `changes/**` y los documentos de registro.
- Tras un rebase, el commit verificado deja de existir; tras un merge, `main` trae ficheros fuera de `changes/` (por ejemplo, `.claude/**` y `scripts/harness/**` de CHG-004). En ambos casos HC-09 falla en `completion`, tanto en `check` como en CI.
- No hay camino para recuperarse sin perder la aprobación: `verify` solo corre en `verification` (`scripts/harness/lib/verify.ts`), `back` solo va de `verification` a `implementation` (HARNESS_SPEC §3.2 y §6) y `reopen` borra la solicitud y la aprobación (§3.2), lo que contradice §4.3.

## Problema que resuelve

- Quién lo nota: Claude y Dani al cerrar T2-01 (worktree `.worktrees/t2-01`) y T3-01 (`.worktrees/t3-01`), ambos en `completion` y ya rebasados sobre CHG-004. `check` y el job de CI del harness fallan con HC-09 («el commit verificado … no existe» o «han cambiado ficheros después del commit verificado»), así que no se pueden empujar ni abrir su PR con CI en verde.
- Hoy la única salida es `reopen`, que obliga a pedir otra aprobación de Dani por un motivo ajeno a los criterios, o editar `state.md` a mano, que prohíbe HR-03.
- Sin este cambio, cualquier tarea que tarde en fusionarse mientras `main` avanza vuelve a quedarse bloqueada en `completion`.

## Origen

Petición de Dani del 20/12/2026 en el proyecto, transmitida por el coordinador: «Abre el hilo pequeño para t2-01 y t3-01». El coordinador resume el problema (HC-09 tras rebase en `completion`, sin forma de reverificar) y el objetivo (volver a verificar sin reabrir ni invalidar la aprobación, con los gates de nuevo sobre el código integrado).

## Fuera de alcance

- Cerrar T2-01 y T3-01: cada uno usará el mecanismo en su propio worktree y sesión cuando este cambio esté en `main`.
- Cambiar qué gates se ejecutan (§6.2) o cómo se calcula la aprobación (§4.3, HC-06).
- Que HC-09 acepte un bloque de gates antiguo sin volver a ejecutarlos: el objetivo exige gates sobre el código integrado.
- Los cambios `model: sonnet` de `.claude/agents/` (PR #6): no se tocan.
- Integración automática de `main` (rebase o merge por el CLI): la hace la persona o Claude con git, como hoy.

## Preguntas abiertas

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | ¿Cómo se vuelve a verificar: una transición `completion → verification` o permitir `verify` en `completion` sin cambiar de fase? | HARNESS_SPEC §3.2, §6, §6.2 | Decisión de diseño en la especificación, con propuesta. |
| 2 | Tras integrar `main`, ¿hay que repetir la revisión de `code-reviewer`? | HARNESS_SPEC HC-10; skill `code-review` | Decisión abierta en la especificación, con propuesta. |
| 3 | ¿Qué pasa con `08-completion.md` y los documentos de registro ya escritos en `completion` al volver a `verification`? | HARNESS_SPEC §3.2, §7 (hook de escritura) | Se conservan; se fija en la especificación. |
