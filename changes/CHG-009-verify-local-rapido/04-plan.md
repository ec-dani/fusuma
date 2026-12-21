# Plan · CHG-009 · Verificación local rápida: la suite completa del harness pasa a la CI

> Fase 4.

## 1. Estrategia

Primero la selección pura (P1), que es lo único con lógica y se prueba rápido en `units.test.ts`; después el gate en `verify` y el indicador `--full-harness` (P2), probados con repositorios de ejemplo en `flow.test.ts`; la documentación de `docs/` ya va en la especificación (HARNESS_SPEC v1.11). P3 actualiza las skills y `CLAUDE.md` (reglas de CI en verde y permiso de push). P4 comprueba que no se tocan los permisos de push y deja la evidencia manual. Sin dependencias nuevas (DP-15). En Windows `flow.test.ts` es lento: el comando de P2 filtra por nombre (`--test-name-pattern`); la suite entera la ejecuta la CI.

## 2. Tareas

### P1 · Selección pura de pruebas del harness
- **Depende de:** —
- **Ficheros:** `scripts/harness/lib/harnesstests.ts`, `scripts/harness/test/units.test.ts`
- **Pruebas:** HT-30, TP-19
- **Comando:** `node --test scripts/harness/test/units.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** `selectHarnessTests` (función pura: ficheros cambiados, lista de pruebas y lector de texto, devuelve `run` y `omitted`) cumple, con un RED por cada caso y en este orden: (1) cambio en `lib/zones.ts` selecciona las ligeras y ninguna pesada; (2) cambio en `lib/repo.ts` añade `repo.test.ts` y no `flow.test.ts`; (3) cambio en `test/helpers.ts` selecciona quienes lo importan; (4) fichero de prueba modificado se incluye y uno nuevo es pesado; (5) sin `scripts/harness/**` ni `.github/workflows/**` no selecciona nada; (6) resultado idéntico con otro orden de entrada. Los títulos de las pruebas empiezan por «HT-30».

### P2 · Gate harness-tests en verify y --full-harness
- **Depende de:** P1
- **Ficheros:** `scripts/harness/lib/verify.ts`, `scripts/harness/cli.ts`, `scripts/harness/test/flow.test.ts`
- **Pruebas:** HT-31, HT-19, HT-11
- **Comando:** `node --test --test-name-pattern="HT-31|HT-19|HT-11" scripts/harness/test/flow.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** `gateSpecs` añade `harness-tests` antes de `harness`, con los ficheros de P1 y aplicabilidad de §6.2; `verify <id> --full-harness` lo aplica sobre todos los ficheros; la salida lista las pruebas omitidas y que las ejecuta la CI; el bloque generado conserva su formato. Con un RED por cada caso: (1) gate registrado con `node --test` y los ficheros seleccionados; (2) «no aplica» sin cambios del harness; (3) `--full-harness`; (4) fichero seleccionado que falla deja «falla» y salida 1; (5) `harness.yml` conserva su comando y `.claude/settings.json` conserva `ask` para `git push` y `gh pr create`. HT-11 y HT-19 siguen en verde.

### P3 · Skills y CLAUDE.md: CI en verde y permiso de push
- **Depende de:** P2
- **Ficheros:** `.claude/skills/verification/SKILL.md`, `.claude/skills/dev-flow/SKILL.md`, `CLAUDE.md`
- **Pruebas:** HV-06
- **Comando:** `node scripts/harness/cli.ts check --change CHG-009`
- **TDD:** no aplica: documentación de proceso, sin comportamiento ejecutable
- **DoD:** §2
- **Hecho cuando:** las dos skills y `CLAUDE.md` (fila de comandos con `verify <id> [--full-harness]` y `npm run test:harness`) recogen lo de HARNESS_SPEC §6.3: suite completa en CI, no verificado hasta CI en verde, iteración en la misma rama con `back`, y cada push con el permiso expreso de Dani. Sin tocar la regla de push.

### P4 · Permisos de push intactos y evidencia
- **Depende de:** P3
- **Ficheros:** `changes/CHG-009-verify-local-rapido/07-verification.md`, `changes/CHG-009-verify-local-rapido/08-completion.md`
- **Pruebas:** HV-06
- **Comando:** `git diff --exit-code origin/main...HEAD -- .claude/settings.json .githooks`
- **TDD:** no aplica: comprobación sobre el diff, sin código nuevo
- **DoD:** §2
- **Hecho cuando:** el comando sale con 0 (CA-8); en `07-verification.md` quedan el tiempo de `verify` en Windows y las pruebas omitidas; tras el push y el PR (con el permiso de Dani), la salida de `gh pr checks` con los tres checks en verde va a `08-completion.md` (CA-10). Si la CI falla, se itera en la misma rama según HARNESS_SPEC §6.3.

## 3. Orden y paralelismo

P1, P2, P3 y P4, en secuencia. Ninguna en paralelo: P1 y P2 comparten el contrato de la selección y P2 y P3 la redacción.

## 4. Riesgos del plan

- Que `node --test` con `--test-name-pattern` no sea reconocido por el ejecutor de TDD del CLI: se prueba en el primer RED de P2; si no, se parte `flow.test.ts` en un fichero propio `verify-gate.test.ts` (ajuste del plan, sin reabrir).
- Que `flow.test.ts` sea muy lento en Windows para P2: se ejecuta solo con el filtro y la suite entera queda para la CI.
- Que al integrar `main` choque la línea `Estado` de HARNESS_SPEC con otros cambios: merge, no rebase (HR-23).

## 5. Definition of Done aplicable

§2 siempre. No hay tarea de tipo §3.x (no es servicio, interfaz ni migración).

## 6. Revisión previa

Pendiente de `spec-reviewer`.
