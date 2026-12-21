# Discovery · CHG-006 · Reverificar un cambio en done con el PR sin fusionar

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que un cambio que ya llegó a `done` (PR abierto) y todavía no se ha fusionado pueda integrar `main`, repetir `verify` sobre el código integrado y volver a `done` sin `reopen` y sin perder la aprobación de Dani.

## Por qué

HARNESS_SPEC §4.3 promete que integrar `main` no invalida la aprobación. CHG-005 cubrió el caso en `completion` con `back`, pero el flujo de cierre (dev-flow, paso 6 de «Después de la aprobación») pasa el cambio a `done` justo después de abrir el PR, y HC-20 (job `harness-ready`) exige `done` para fusionar. Entre abrir el PR y fusionarlo, el cambio vive en `done`, que es justo cuando otro PR puede entrar en `main`.

## Problema que resuelve

Si otro PR se fusiona en `main` mientras un cambio está en `done`, al integrar `main` HC-09 falla (pre-push y CI) porque el bloque de gates ya no corresponde al código. Desde `done` no funcionan `back` (HC-01, HT-27 lo exige así), ni `verify` (solo en `verification`), ni `reopen` (solo hasta `completion`), y el hook de escritura deniega `changes/` porque el cambio está «cerrado». El cambio queda atrapado: no se puede empujar ni fusionar sin editar `state.md` a mano, que HR-03 prohíbe.

## Origen

Petición del 20/12/2026, vía el coordinador del proyecto: T2-01 (PR 11) pasó a `done` y quedó atrapado al fusionarse T3-01 (PR 10). Se reproduce con cualquier cambio en `done` cuya rama integre un commit de `main` posterior a su commit verificado.

## Fuera de alcance

- Desatascar T2-01: aplicará el camino nuevo en su worktree cuando este cambio esté en `main`.
- Integrar `main` desde el CLI (rebase o merge automático) y consultar GitHub para saber si un PR está fusionado.
- Cambiar los gates de §6.2, HC-20 o el cálculo de la aprobación (§4.3).
- Los cambios `model: sonnet` de `.claude/agents/`.

## Preguntas abiertas

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | ¿`done` debería significar «PR fusionado» en lugar de «listo para fusionar»? | HARNESS_SPEC §3.2, §5 (HC-20), §9; dev-flow | DA-1 en `03-spec.md`, con propuesta. |
| 2 | ¿`back` desde `done` vuelve un paso (a `completion`) o directo a `verification`? | HARNESS_SPEC §6 (`back`) | DA-2 en `03-spec.md`, con propuesta. |
| 3 | ¿Cómo sabe el CLI que el PR sigue sin fusionar, sin red? | HARNESS_SPEC §6, §9 | DA-3 en `03-spec.md`, con propuesta. |
