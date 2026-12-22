# Plan · CHG-009 · Verificación local rápida: la suite completa del harness pasa a la CI

> Fase 4.

## 1. Estrategia

Primero la selección pura (P1), que es lo único con lógica y se prueba rápido en `units.test.ts`; después el gate en `verify` (P2) y `--full-harness` con el caso de fallo y HC-09 (P3), probados con repositorios de ejemplo en `flow.test.ts`; la documentación de `docs/` ya va en la especificación (HARNESS_SPEC v1.11). P4 actualiza las skills y `CLAUDE.md`. P5 comprueba que no se tocan los permisos de push. La evidencia manual (tiempo de `verify`, CI en verde) no es una tarea: va en `07-verification.md` y en el PR como pasos de fase (DA-8). Sin dependencias nuevas (DP-15). En Windows `flow.test.ts` es lento: los comandos de P2 y P3 filtran por nombre (`HT-33`); HT-11 y HT-19 están dentro de otra prueba larga y las cubre la CI (DA-9).

Efectos esperados, no sorpresas: el gate `harness-tests` se inserta antes de `harness` en el bloque generado; los cambios `harness` abiertos con un bloque anterior (CHG-004, CHG-007) fallarán HC-09 «Falta el gate» hasta reverificar (DA-4). `gateSpecs` recibe `--full-harness` como cuarto parámetro opcional; sin él, la aplicabilidad y el comando dependen solo de los ficheros cambiados, y HC-09 en CI lo llama sin el parámetro. Para HT-33, el repositorio de ejemplo gana ficheros sintéticos en `scripts/harness/test/` (uno que pasa y otro que falla) creados por la propia prueba.

## 2. Tareas

### P1 · Selección pura de pruebas del harness
- **Depende de:** —
- **Ficheros:** `scripts/harness/lib/harnesstests.ts`, `scripts/harness/test/units.test.ts`
- **Pruebas:** HT-32, TP-19
- **Comando:** `node --test scripts/harness/test/units.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** `selectHarnessTests(changed, testFiles, readText, full)` (función pura; devuelve `{ run, omitted }`; ligeras en `LIGHT_TESTS`) cumple, con un RED por caso y en este orden: (1) cambio en `lib/zones.ts` selecciona las ligeras y ninguna pesada; (2) cambio en `lib/repo.ts` añade `repo.test.ts` y no `flow.test.ts`; (3) cambio en `test/helpers.ts` selecciona quienes lo importan; (4) fichero de prueba cambiado se incluye y uno fuera de `LIGHT_TESTS` es pesado; (5) sin `scripts/harness/**` ni `.github/workflows/**` no selecciona nada; (6) resultado idéntico con otro orden de entrada; (7) ficheros de prueba borrados o inexistentes no se seleccionan y sin ninguna seleccionable no se devuelve nada; (8) `full` selecciona todos los existentes. Los títulos empiezan por «HT-32».

### P2 · Gate harness-tests en verify
- **Depende de:** P1
- **Ficheros:** `scripts/harness/lib/verify.ts`, `scripts/harness/test/flow.test.ts`
- **Pruebas:** TP-19, HT-33
- **Comando:** `node --test --test-name-pattern="HT-33" scripts/harness/test/flow.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** `gateSpecs` añade `harness-tests` antes de `harness`, con los ficheros de P1 y la aplicabilidad de §6.2; el bloque generado conserva su formato; la salida de `verify` lista las pruebas omitidas y que las ejecuta la CI. Con un RED por caso: (1) un cambio que toca `scripts/harness/**` registra `harness-tests` con `node --test` sobre los ficheros seleccionados; (2) sin cambios del harness el gate queda «no aplica»; (3) la salida lista los omitidos.

### P3 · --full-harness, fallo del gate y HC-09
- **Depende de:** P2
- **Ficheros:** `scripts/harness/lib/verify.ts`, `scripts/harness/lib/checks.ts`, `scripts/harness/cli.ts`, `scripts/harness/test/flow.test.ts`
- **Pruebas:** TP-19, HT-33, HT-19
- **Comando:** `node --test --test-name-pattern="HT-33" scripts/harness/test/flow.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** con un RED por caso: (1) `verify <id> --full-harness` ejecuta el gate sobre todos los ficheros; (2) un fichero seleccionado que falla deja el gate en «falla» y `verify` sale con 1; (3) un bloque con `harness-tests` ausente o en «falla» en una rama que toca el harness hace fallar HC-09; (4) `harness.yml` conserva `node --test "scripts/harness/test/*.test.ts"` y `.claude/settings.json` conserva `ask` para `git push` y `gh pr create`. `checks.ts`, `hooks.ts` y `bashguard.ts` no cambian sus reglas de push (HT-19 lo cubre en la CI).

### P4 · Skills y CLAUDE.md: CI en verde y permiso de push
- **Depende de:** P3
- **Ficheros:** `.claude/skills/verification/SKILL.md`, `.claude/skills/dev-flow/SKILL.md`, `CLAUDE.md`
- **Pruebas:** REV-07, HV-03, HV-08
- **Comando:** `grep -c "test:harness" CLAUDE.md`
- **TDD:** no aplica: documentación de proceso, sin comportamiento ejecutable
- **DoD:** §2
- **Hecho cuando:** las dos skills y `CLAUDE.md` (fila de comandos con `verify <id> [--full-harness]` y `npm run test:harness`, que ya existe en `package.json`) recogen HARNESS_SPEC §6.3: suite completa en CI, no listo hasta CI en verde, iteración en la misma rama con `back`, cada push (y el PR) con el permiso expreso de Dani; el comando devuelve al menos 1 y la revisión (`code-reviewer`) comprueba las cuatro ideas. Sin tocar la regla de push.

### P5 · Permisos de push intactos
- **Depende de:** P4
- **Ficheros:** `.claude/settings.json`
- **Pruebas:** REV-07, HV-08
- **Comando:** `git diff --exit-code origin/main...HEAD -- .claude/settings.json .githooks scripts/harness/lib/bashguard.ts scripts/harness/lib/hooks.ts`
- **TDD:** no aplica: comprobación sobre el diff, sin código nuevo
- **DoD:** §2
- **Hecho cuando:** el comando sale con 0, es decir, ninguna de las cuatro rutas cambia respecto a `main` (CA-8). Si P3 tuviera que tocar `hooks.ts`, se ajusta el plan con una comprobación por contenido de las reglas HR-25.

### P6 · Ajustes de la revisión de código
- **Depende de:** P5
- **Ficheros:** `scripts/harness/lib/verify.ts`, `scripts/harness/test/units.test.ts`, `docs/HARNESS_SPEC.md`, `docs/process/DEV_FLOW.md`
- **Pruebas:** HT-32
- **Comando:** `node --test scripts/harness/test/units.test.ts`
- **TDD:** no aplica: hallazgos I3, I4, M1 y M3 de `code-reviewer`: una prueba de caracterización de la transitividad (el código de P1 ya la cumple, por eso no tiene RED), un comentario, una cita y una nota de cobertura asumida; sin código de producción nuevo
- **DoD:** §2
- **Hecho cuando:** `units.test.ts` incluye una prueba «HT-32» con una cadena `a.test.ts -> ./helpers.ts -> ../lib/x.ts` y un ciclo de imports, y pasa; el JSDoc de `gateSpecs` está sobre `gateSpecs`; la línea `Estado` de DEV_FLOW v1.7 cita §6; HARNESS_SPEC §6.3 añade `.claude/**` y los ficheros no importados a la cobertura asumida.

### P7 · Renumerar los ids de prueba tras integrar main

- **Depende de:** P6
- **Ficheros:** `scripts/harness/test/units.test.ts`, `scripts/harness/test/flow.test.ts`, `scripts/harness/test/helpers.ts`
- **Pruebas:** HT-32, HT-33, TP-19
- **Comando:** `node --test --test-name-pattern="HT-3[23]" scripts/harness/test/units.test.ts scripts/harness/test/flow.test.ts`
- **TDD:** no aplica: solo cambian los ids en los títulos y comentarios de pruebas que ya existen (HT-30 a HT-32 y HT-31 a HT-33); ninguna aserción se toca
- **DoD:** §2 y §3 (harness)
- **Hecho cuando:** ninguna prueba ni comentario de CHG-009 cita HT-30, HT-31 ni HV-06 con el significado antiguo, y el comando pasa.

## 3. Orden y paralelismo

P1 a P7 en secuencia. Ninguna en paralelo: P1 a P3 comparten la selección y `verify.ts`, y P4 recoge lo que hacen.

## 4. Riesgos del plan

- Que `node --test --test-name-pattern` no sea reconocido por el ejecutor de TDD del CLI: se prueba en el primer RED de P2; si no, se pasa HT-33 a un fichero propio `verify-gate.test.ts` (ajuste del plan, sin reabrir; DA-9).
- Que `flow.test.ts` sea lento en Windows: solo se ejecuta con el filtro; la suite entera la ejecuta la CI.
- Que al integrar `main` choque la línea `Estado` de HARNESS_SPEC con otros cambios: merge, no rebase (HR-23).
- Que `P5` falle si P3 toca `hooks.ts`: se resuelve como se dice en P5.

## 5. Definition of Done aplicable

§2 siempre. No hay tarea de tipo §3.x (no es servicio, interfaz ni migración).

## 6. Revisión previa

`spec-reviewer` (dos pasadas) devolvió «cambios necesarios». Bloqueantes de la primera y de la segunda, resueltos: P4 antiguo mezclaba evidencia de fases 7 y 8 con una tarea (ahora es paso de fase, DA-8); la regla «CI en verde» era circular con HC-20 (§6.3 y DA-6 precisan `quality` y `harness-consistency` tras abrir el PR y `harness-ready` tras `done`); HV-08 prometía una omisión que este cambio no cumple porque modifica `flow.test.ts` (ahora se mide el tiempo real, DA-7); la firma de `selectHarnessTests` y la fuente del diff están en §3 de la especificación; el comando de P2 ejecutaba una prueba larga entera (ahora filtra HT-33, DA-9); CA-8 cubre ahora `bashguard.ts` y `hooks.ts` con su comprobación; archivos borrados o inexistentes en la selección (CA-4, P1); cita de DEV_FLOW corregida a §6. Observaciones aceptadas: cobertura asumida de `cli.ts`, `verify.ts`, `checks.ts` y `hooks.ts` (DA-1); P2 partida en P2 y P3; fixture de ejemplo descrita; HC-09 comprueba solo existencia y `ok` (rebajada la afirmación); orden de HV-08 y DA-4 alineados. Pendiente: tercera pasada, opcional, que decide Dani.
