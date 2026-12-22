---
name: verification
description: Verificación de un cambio en Fusuma antes de darlo por terminado. Ejecuta y registra los quality gates sobre el último commit, comprueba cada criterio de aceptación con su prueba, recorre la Definition of Done con evidencia y justifica los ficheros fuera del alcance del plan. Úsala en la fase 7 de dev-flow, antes de pedir revisión y antes de afirmar que algo funciona, está terminado o está listo para PR.
---

# verification

Nada está terminado porque lo parezca. Cada afirmación de `07-verification.md` lleva su evidencia: una ejecución registrada, una prueba con su id o una salida de comando. «Debería funcionar» no es evidencia.

Referencias: DEFINITION_OF_DONE §2, §3 · TEST_PLAN §2, §6 · HARNESS_SPEC §6.2, HC-09, HC-10, HC-17.

## 1. Preparar

1. Todas las tareas del plan en `done` y fase `verification` (`node scripts/harness/cli.ts status`).
2. Rama rebasada sobre `main`; si hay migraciones, `supabase db reset` y seed tras el rebase.
3. Árbol limpio: todo confirmado. Una verificación con el árbol sucio no cuenta (HC-09).

## 2. Quality gates

`node scripts/harness/cli.ts verify <id>`. Ejecuta los gates aplicables y escribe el bloque de §1 de `07-verification.md`:

| Gate | Aplica |
| --- | --- |
| typecheck, lint, format, unit, build, audit | Siempre que exista el script |
| db | Si la rama toca `supabase/`, `src/server/`, `scripts/` (salvo `scripts/harness/**`) o `tests/db/` y hay pruebas DB relacionadas: `npm run test:db -- <ficheros>`. Suite completa si toca `supabase/**`, `tests/db/harness/**`, el seed, `vitest.config.ts`, `package.json`, `package-lock.json` o `tsconfig.json`, o con `verify <id> --full-db` |
| e2e | Si toca pantallas, `proxy.ts`, Server Actions o `tests/e2e/` |
| harness-tests | Si la rama toca `scripts/harness/**` o `.github/workflows/**`: `node --test` solo sobre las pruebas del harness afectadas (ligeras siempre; `repo` y `flow` si la rama las toca o importan lo que cambia). `verify <id> --full-harness` las ejecuta todas |
| harness | Siempre: `check --change <id>` |

Si un gate falla: `back <id>`, corrige con TDD (una prueba que reproduzca el fallo si no la había), vuelve a esta skill desde el principio. No marques un gate como «fallo conocido».

**Tras integrar `main` en `completion` o en `done` con el PR sin fusionar** (rebase o merge), el bloque de gates deja de corresponder al código y HC-09 falla. Vuelve con `back <id>` (de completion a verification; la aprobación y `08-completion.md` se conservan), ejecuta `verify <id>` sobre el `HEAD` integrado, confirma el bloque y `advance`. Desde `done`, `back` va directo a verification (se niega si el cambio ya está en `done` en `origin/main`: haz `git fetch` antes) y después son dos `advance`, a completion y a done. El veredicto de `code-reviewer` se conserva si el rebase fue limpio; si resolvió conflictos en ficheros del propio cambio, pide una revisión nueva y regístrala en `07-verification.md` §4 (esta regla es de la skill: ningún HC la comprueba, DA-1). Con la rama ya empujada, integra `main` con merge, nunca con rebase.

**La suite completa del harness es de la CI** (`harness-consistency`, HARNESS_SPEC §6.3). En local basta lo afectado; `verify` lista las pruebas omitidas, que debes mencionar en `07-verification.md`. Un cambio solo en `verify.ts`, `checks.ts`, `cli.ts` o `hooks.ts` no ejecuta `flow` en local y lo ve la CI.

**La suite completa de base de datos es del job `db` de la CI** (obligatorio en `main`, HARNESS_SPEC §6.2). En local `verify` ejecuta solo las pruebas de `tests/db/**` relacionadas con la rama y lista las omitidas, que debes mencionar en `07-verification.md`. Si el job `db` falla en el PR, se corrige con `back <id>` como cualquier fallo. Usa `--full-db` si dudas de una prueba ajena a la tarea.

**CI en verde.** `verify` en verde no basta para dar el cambio por bueno. Tras abrir el PR, no lo presentes como listo para fusionar hasta que `quality` y `harness-consistency` estén en verde y, tras `done`, también `harness-ready` (HC-20). Léelos con `gh pr checks` una vez por iteración, sin sondear; mientras tanto informa «PR abierto, CI pendiente». Si la CI falla: misma rama y mismo PR, reproduce el fallo en local con el fichero que falló (`node --test <fichero>`), `back <id>`, corrige con TDD, `verify`, `advance` y agrupa las correcciones en un solo push.

**Antes de pedir un push**, `verify` y `check --change <id>` en verde sobre el último commit, y di qué verificaste en local y qué solo cubre la CI. Los permisos de push no cambian: cada push (también los de iteración tras una CI en rojo) y cada PR necesitan el permiso expreso de Dani.

Un gate que aún no existe en el repositorio (antes de T1-03, T1-04 o T2-09) aparece como «no disponible»; no lo sustituyas por una comprobación manual inventada.

## 3. Criterios de aceptación

Rellena la tabla de §2: cada `CA` de `03-spec.md` → prueba (id) → resultado en la ejecución de §1 → evidencia (gate y commit, o enlace a la salida).

- Una prueba de nivel EVAL o SMOKE no corre en `verify`. Si la tarea la exige, la evidencia es la salida del comando que Dani ejecutó o autorizó en ese momento (ver `ai-classification` §6), con fecha.
- Una verificación manual (`VER-xx`, `REV-xx`) lleva captura, salida o enlace (DEFINITION_OF_DONE §3.7).
- Un CA sin evidencia bloquea el avance.

## 4. Definition of Done

Recorre DEFINITION_OF_DONE §2 completo y la sección de §3 del tipo de tarea, punto por punto, en §3 de `07-verification.md`: «cumple» con la evidencia, o «no aplica» con el motivo. Puntos que suelen olvidarse:

- Pruebas del camino de error, no solo del correcto (§2.3).
- Ninguna prueba existente desactivada o relajada (§2.3, HC-13).
- Especificación actualizada si el cambio tocó un contrato: versión nueva solo en cambios `docs` y `harness`; en los demás, listada en la §7 con `pendiente` (§2.1, HC-16).
- README actualizado si cambian el arranque, los scripts o las variables (§2.5).
- Ningún log con contenido de correos (§2.4).

## 5. Ficheros fuera del alcance del plan

Compara `git diff --name-only origin/main...HEAD` con los `Ficheros` del plan. Cada fichero que no encaje en ningún patrón se justifica en §6 de `07-verification.md`, uno por línea (HC-17). Si la justificación es «hacía falta para otra cosa», ese cambio no debería estar aquí.

## 6. Revisión

Con todo lo anterior en verde, sigue la skill `code-review`. Si la revisión obliga a cambiar código, después hay que volver a `verify`: la verificación vale para un commit concreto.

## 7. Salir

`node scripts/harness/cli.ts advance <id>` comprueba HC-09, HC-10 y HC-17 y pasa a `completion`.
