# Especificación · CHG-009 · Verificación local rápida: la suite completa del harness pasa a la CI

> Fase 3.

## 1. Objetivo

Que `verify` ejecute en local solo lo rápido y lo relacionado con el cambio (los gates de HARNESS_SPEC §6.2 más las pruebas del harness afectadas), que la suite completa del harness sea responsabilidad de la CI, que una verificación no se dé por buena hasta que la CI esté en verde en el PR y que se itere sobre la misma rama si falla. Los permisos de push no cambian. Ver [01-discovery.md](01-discovery.md).

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| TP-19 | La suite del harness pasa entera en la CI; en local se ejecutan las afectadas | Modificado | TEST_PLAN §3 |
| HT-30 | Selección de pruebas del harness afectadas | Nuevo | HARNESS_SPEC §12 |
| HT-31 | Gate `harness-tests` de `verify`, `--full-harness` y permisos de push intactos | Nuevo | HARNESS_SPEC §12 |
| HV-06 | Evidencia manual del tiempo en Windows y de la CI en verde en el PR | Nuevo | HARNESS_SPEC §12 |
| RNF-07 | Commits y proceso legibles (la regla queda escrita) | Existente | FUNCTIONAL_REQUIREMENTS |

## 3. Criterios de aceptación

HT-30 vive en `scripts/harness/test/units.test.ts` y prueba una función pura `selectHarnessTests` de `scripts/harness/lib/harnesstests.ts`. HT-31 vive en `scripts/harness/test/flow.test.ts` y usa repositorios de ejemplo.

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado un cambio solo en `scripts/harness/lib/zones.ts`, cuando se selecciona, entonces salen `units`, `suite` y `ci-quality` y ninguna pesada (`repo`, `flow`). | HT-30 | U |
| CA-2 | Dado un cambio en `scripts/harness/lib/repo.ts`, cuando se selecciona, entonces sale además `repo.test.ts` (lo importa) y no `flow.test.ts`; y dado un cambio en `test/helpers.ts`, salen los ficheros que lo importan. | HT-30 | U |
| CA-3 | Dado un fichero de prueba añadido o modificado en la rama, cuando se selecciona, entonces se incluye, y un fichero de prueba nuevo cuenta como pesado. | HT-30 | U |
| CA-4 | Dados ficheros cambiados sin `scripts/harness/**` ni `.github/workflows/**`, cuando se selecciona, entonces no sale ninguno, y la selección es la misma con el mismo conjunto de ficheros en cualquier orden. | HT-30 | U |
| CA-5 | Dado `verify` en un cambio que toca `scripts/harness/**`, cuando termina, entonces el bloque registra `harness-tests` con `node --test` sobre los ficheros seleccionados, y la salida lista las pruebas omitidas y que las ejecuta la CI; sin cambios del harness el gate queda en «no aplica». | HT-31 | U |
| CA-6 | Dado `verify <id> --full-harness`, cuando termina, entonces `harness-tests` se ejecuta sobre todos los ficheros de `scripts/harness/test/`; y un fichero seleccionado que falla deja el gate en «falla» y `verify` sale con 1. | HT-31 | U |
| CA-7 | Dados `.github/workflows/harness.yml` y `.claude/settings.json`, cuando termina este cambio, entonces `harness-consistency` sigue ejecutando `node --test "scripts/harness/test/*.test.ts"`, y `git push` y `gh pr create` siguen en la regla `ask` (HT-19 en verde). | HT-31, HT-19 | U |
| CA-8 | Dado el diff de la rama contra `main`, cuando se revisa, entonces no cambia `.claude/settings.json`, `.githooks/` ni las reglas HR-25 de `scripts/harness/lib/bashguard.ts` y `hooks.ts`. | HT-19, HV-06 | REV |
| CA-9 | Dados HARNESS_SPEC §6.3, DEFINITION_OF_DONE §2.5, DEV_FLOW §8 y las skills `verification` y `dev-flow`, cuando se leen, entonces dicen: la suite completa es de la CI, no se da por verificado hasta CI en verde, si falla se itera en la misma rama con `back`, y cada push pide el permiso expreso de Dani. | HV-06 | REV |
| CA-10 | Dado el PR de este cambio en GitHub, cuando termina, entonces `harness-consistency`, `harness-ready` y `quality` están en verde y Dani confirma el tiempo de `verify` en Windows. | HV-06 | REV |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Gate nuevo `harness-tests` dentro de `verify`, con la selección en `lib/harnesstests.ts` (función pura, sin leer git). | Lo registra el bloque de `07-verification.md` y HC-09 lo comprueba igual en CI y en local; la función pura se prueba rápido (HT-30). | Un script aparte fuera de `verify`: no queda registrado. |
| DD-2 | Ligeras siempre (con harness tocado) y pesadas solo si están afectadas por imports estáticos o modificadas. `--full-harness` para la suite entera. | Las ligeras cuestan unos 8 s cada una; las pesadas unos 25 s por prueba. | Solo grafo de imports: no ejecutaría nada al tocar `cli.ts`. |
| DD-3 | «CI en verde» es regla escrita (HARNESS_SPEC §6.3, DoD, skills), sin HC nueva. | La HC necesitaría consultar GitHub; HC-20 y `harness-ready` ya son obligatorios en `main` (§10). | Una HC que llame a `gh`: depende de red y de credenciales. |
| DD-4 | Los permisos de push no se tocan: ni `.claude/settings.json`, ni `.githooks/`, ni HR-25. | Restricción explícita de Dani. | Permitir push automático en iteraciones: descartado. |

## 5. Contratos

Ninguno. `verify` añade un gate y un indicador; el formato del bloque generado (§3.3.7) no cambia.

## 6. Fuera de alcance

Los permisos de push y de PR; recortar `db`, `e2e`, `build` o `audit` en local; cambiar la suite o los workflows de CI; que el CLI consulte GitHub; una HC de «CI en verde».

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/HARNESS_SPEC.md` | Borrador v1.10 | Borrador v1.11 | §6.2 gate `harness-tests`; §6.3 verificación local y CI; §6 comando `verify --full-harness`; §10; §12 HT-30, HT-31, HV-06; §15 `harnesstests.ts`. |
| `docs/TEST_PLAN.md` | Borrador v1.8 | Borrador v1.9 | TP-19: suite entera en CI, afectadas en local. |
| `docs/DEFINITION_OF_DONE.md` | Borrador v1.3 | Borrador v1.4 | §2.5: CI en verde antes de dar por verificado. |
| `docs/process/DEV_FLOW.md` | Borrador v1.6 | Borrador v1.7 | §8: verificación local lenta y CI roja. |

## 8. Decisiones abiertas

> **DA-1.** ¿Qué cuenta como «pruebas afectadas»? **Propuesta:** ligeras (`units`, `suite`, `ci-quality`) siempre que se toque el harness; pesadas (`repo`, `flow`) solo si la rama las modifica o importa lo que cambia; `--full-harness` para todo (DD-2). Alternativa: solo el grafo de imports (más estricto, pero tocar `cli.ts` no ejecutaría nada) o ninguna prueba local.

> **DA-2.** ¿Se recortan también `db`, `e2e`, `build` y `audit` en local? **Propuesta:** no; no son el problema y su recorte cambiaría HC-09. Alternativa: marcarlos opcionales en local.

> **DA-3.** ¿«CI en verde» se impone con una HC o con regla escrita? **Propuesta:** regla escrita en §6.3, DoD y skills, más HC-20 y `harness-ready` ya obligatorios en `main` (DD-3). Alternativa: HC que consulte `gh` (frágil y con red).

> **DA-4.** ¿Qué hacer con CHG-004 y CHG-007, abiertos y con bloques sin el gate nuevo? **Propuesta:** al integrar `main` en cada uno, `back`, `verify` y `advance` (CHG-005 y CHG-006); no se hace aquí. Alternativa: que el gate solo aplique a cambios creados después.

> **DA-5.** ¿Se mantiene el permiso expreso de Dani en cada push de iteración tras CI roja? **Propuesta:** sí, por la restricción de Dani («MANTENIENDO LOS PERMISOS DE PUSH»); se agrupan correcciones para empujar menos veces. Alternativa (solo si Dani lo escribe): permiso permanente por cambio.
