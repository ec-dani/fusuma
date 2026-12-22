# Impact analysis · CHG-009 · Verificación local rápida: la suite completa del harness pasa a la CI

> Fase 2. Qué toca el cambio, con ids y secciones concretas.

## Requisitos

RNF-07 (commits y proceso legibles) y TP-19 (la suite del harness «pasa entera … en Windows y en CI»): TP-19 se reformula para que la suite entera sea obligación de la CI y en local se exija lo afectado. HARNESS_SPEC §6.2 (gates de `verify`) gana un gate y §10 (CI) conserva `harness-consistency` tal cual. DEFINITION_OF_DONE §2.3 y §2.5: «CI en verde» pasa a ser condición explícita de dar por verificado. No cambia ningún RF, RN ni INV.

## Arquitectura

Solo toca el propio harness (`scripts/harness/`, HR-09; el cambio es de tipo `harness`, nivel completo). Fichero nuevo `scripts/harness/lib/harnesstests.ts` (selección pura de ficheros de prueba afectados) y cambios en `scripts/harness/lib/verify.ts` y `scripts/harness/cli.ts` (indicador `--full-harness`). Sin dependencias nuevas (DP-15). `src/` no se toca.

## Modelo de datos

No aplica: sin tablas, funciones ni migraciones.

## Seguridad

No aplica a SEC: ningún control SEC cambia y no entra ninguna clave ni entrada externa. Restricción explícita de Dani: los permisos de push y de PR no cambian (HR-25, regla `ask` de `git push` y `gh pr create` de `.claude/settings.json`, git hook `pre-push`, HT-19). El cambio no añade ningún comando permitido, no cambia `.claude/settings.json` ni `.githooks/`. Revisión de seguridad: no obligatoria (`security_review: not-required`), pero `code-reviewer` comprobará que el diff no toca esas reglas (CA-8).

## Clasificador IA

No aplica: no toca el contrato, el prompt, el esquema ni el modelo.

## Funcionalidades afectadas

- `verify <id>` (HARNESS_SPEC §6): nuevo gate `harness-tests` y nuevo indicador `--full-harness`; la salida lista las pruebas omitidas en local. Los demás gates no cambian (DA-2).
- HC-09 (§5): recalcula los gates con `gateSpecs`; el gate nuevo debe ser determinista a partir de los ficheros cambiados para que CI y local coincidan.
- Skills `verification` y `dev-flow`, DEV_FLOW §6 y CLAUDE.md (fila de comandos): reglas de «CI en verde», iteración en la misma rama y petición de permiso de push con el resumen de lo verificado.
- Pruebas existentes que deben seguir en verde: HT-11 (`verify` registra el commit y el árbol), HT-19 (push y PR), HT-27 y HT-28 (reverificación), HT-29 y TP-19. Un bloque `07-verification.md` ya existente sin el gate nuevo falla HC-09 («Falta el gate») si la rama toca `scripts/harness/**`: afecta a los cambios `harness` abiertos al integrar este (CHG-004 y CHG-007 están en `completion`), cuya salida es `back` y `verify` de nuevo (CHG-005 y CHG-006).

## Dependencias y contratos

- Ninguna tarea del backlog. Se apoya en lo ya fusionado: `verify` y gates (T1-09), `quality.yml` (CHG-008, T1-06) y `back` desde `completion` y `done` (CHG-005, CHG-006).
- Contratos C-01 a C-10: ninguno.
- Choques con cambios en curso (IMPLEMENTATION_PLAN §6.4): CHG-004 y CHG-007 también tocan `docs/HARNESS_SPEC.md` y `scripts/harness/` (línea `Estado` y tabla HT); el conflicto probable es la línea `Estado`. Se resuelve integrando `main` con merge (HR-23), sin rebase.

## Riesgos

- R-A: la selección de «afectadas» omite una prueba que habría fallado y el fallo aparece solo en CI. Cobertura asumida: un cambio en `verify.ts`, `checks.ts`, `cli.ts` o `hooks.ts` no selecciona `repo` ni `flow` (no los importan de forma estática) y esas pruebas, p. ej. HT-11, HT-27 y HT-28, solo las ve la CI. Mitigación: las ligeras (`units`, `suite`, `ci-quality`, unos 8 s cada una medidas en Windows) corren siempre que la rama toca el harness; las pesadas (`repo`, `flow`) corren si la rama las toca o importa lo que cambia; la CI sigue ejecutando todo; `--full-harness` permite la suite entera cuando Dani la pida (DA-1).
- R-B: se normaliza no mirar la CI. Mitigación: regla escrita «no verificado hasta CI en verde» en HARNESS_SPEC §6.3, DoD §2.5 y en las skills; HC-20 y `harness-ready` siguen siendo obligatorios en `main` (§10).
- R-C: tentación de relajar permisos de push para iterar más rápido. Mitigación: fuera de alcance y comprobado en CA-8; cada iteración pide su permiso.
- R-D: una CI roja en un cambio ya en `done` obliga a `back`, `verify`, dos `advance` y un push más (cada uno con su permiso). Coste asumido: es el camino de CHG-006.
- Medición: `suite` 8 s, `ci-quality` 7 s y `units` 8 s en la máquina de Dani; `repo` y `flow` son las pesadas (el encargo cifra unos 25 s por prueba). La cifra de `repo` y `flow` se completa en la verificación.

## Skills aplicadas

`dev-flow` (nivel completo por ser tipo `harness`), `sdd-workflow` (ids HT/HV y trazabilidad), `tdd-workflow` (planificar la selección pura primero). `supabase-security` y `ai-classification`: no aplican.
