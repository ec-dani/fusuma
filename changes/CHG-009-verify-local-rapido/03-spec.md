# Especificación · CHG-009 · Verificación local rápida: la suite completa del harness pasa a la CI

> Fase 3.

## 1. Objetivo

Que `verify` ejecute en local solo lo rápido y lo relacionado con el cambio (los gates de HARNESS_SPEC §6.2 más las pruebas del harness afectadas), que la suite completa del harness sea responsabilidad de la CI, que una verificación no se dé por buena hasta que la CI esté en verde en el PR y que se itere sobre la misma rama si falla. Los permisos de push no cambian. Ver [01-discovery.md](01-discovery.md).

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| TP-19 | La suite del harness pasa entera en la CI; en local se ejecutan las afectadas | Modificado | TEST_PLAN §3 |
| HT-32 | Selección de pruebas del harness afectadas | Nuevo | HARNESS_SPEC §12 |
| HT-33 | Gate `harness-tests` de `verify`, `--full-harness` y permisos de push intactos | Nuevo | HARNESS_SPEC §12 |
| HV-08 | Evidencia manual del tiempo en Windows y de la CI en verde en el PR | Nuevo | HARNESS_SPEC §12 |
| RNF-07 | Commits y proceso legibles (la regla queda escrita) | Existente | FUNCTIONAL_REQUIREMENTS |

## 3. Criterios de aceptación

HT-32 vive en `scripts/harness/test/units.test.ts` y prueba la función pura `selectHarnessTests(changed, testFiles, readText, full)` de `scripts/harness/lib/harnesstests.ts`: `changed` son las rutas cambiadas que ya usan los demás gates (`repo.diffNames(base)`, commits de la rama frente a la base más el árbol de trabajo), `testFiles` los ficheros de `scripts/harness/test/*.test.ts`, `readText` el lector de ficheros y `full` el indicador `--full-harness`; devuelve `{ run, omitted }`. Las ligeras son la constante `LIGHT_TESTS` (`units`, `suite`, `ci-quality`); todo otro fichero de prueba es pesado, así que uno nuevo es pesado por definición y no hace falta distinguir «añadido» de «modificado». HT-33 vive en `scripts/harness/test/flow.test.ts` y usa repositorios de ejemplo.

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado un cambio solo en `scripts/harness/lib/zones.ts`, cuando se selecciona, entonces salen `units`, `suite` y `ci-quality` y ninguna pesada (`repo`, `flow`). | TP-19, HT-32 | U |
| CA-2 | Dado un cambio en `scripts/harness/lib/repo.ts`, cuando se selecciona, entonces sale además `repo.test.ts` (lo importa) y no `flow.test.ts`; y dado un cambio en `test/helpers.ts`, salen los ficheros que lo importan. | TP-19, HT-32 | U |
| CA-3 | Dado un fichero de prueba cambiado en la rama (añadido o modificado), cuando se selecciona, entonces se incluye, y un fichero de prueba que no está en `LIGHT_TESTS` es pesado. | TP-19, HT-32 | U |
| CA-4 | Dados ficheros cambiados sin `scripts/harness/**` ni `.github/workflows/**`, cuando se selecciona, entonces no sale ninguno, y la selección es la misma con el mismo conjunto de ficheros en cualquier orden; los ficheros de prueba borrados o inexistentes no se seleccionan, y si el harness está tocado pero no existe ninguna prueba seleccionable el gate queda en «no aplica» y no se lanza `node --test` sin argumentos. | TP-19, HT-32 | U |
| CA-5 | (Nivel U: pruebas del harness con repositorios de ejemplo, como TP-19; no son la pirámide de TEST_PLAN §2.) Dado `verify` en un cambio que toca `scripts/harness/**`, cuando termina, entonces el bloque registra `harness-tests` con `node --test` sobre los ficheros seleccionados, y la salida lista las pruebas omitidas y que las ejecuta la CI; sin cambios del harness el gate queda en «no aplica»; y un bloque con `harness-tests` ausente o en «falla» en una rama que toca el harness hace fallar HC-09. | TP-19, HT-33 | U |
| CA-6 | Dado `verify <id> --full-harness`, cuando termina, entonces `harness-tests` se ejecuta sobre todos los ficheros de `scripts/harness/test/`; y un fichero seleccionado que falla deja el gate en «falla» y `verify` sale con 1. | TP-19, HT-33 | U |
| CA-7 | Dados `.github/workflows/harness.yml` y `.claude/settings.json`, cuando termina este cambio, entonces `harness-consistency` sigue ejecutando `node --test "scripts/harness/test/*.test.ts"`, y `git push` y `gh pr create` siguen en la regla `ask` (HT-19 en verde). | TP-19, HT-33, HT-19 | U |
| CA-8 | Dado el diff de la rama contra `main`, cuando se revisa, entonces no cambia `.claude/settings.json`, `.githooks/`, `scripts/harness/lib/bashguard.ts` ni `scripts/harness/lib/hooks.ts` (las reglas HR-25 viven ahí). | REV-07, HV-08 | REV |
| CA-9 | Dados HARNESS_SPEC §6.3, DEFINITION_OF_DONE §2.5, DEV_FLOW §6 y las skills `verification` y `dev-flow`, cuando se leen, entonces dicen: la suite completa es de la CI, no se presenta como listo para fusionar hasta CI en verde, si falla se itera en la misma rama con `back`, y cada push pide el permiso expreso de Dani. | REV-07, HV-03, HV-08 | REV |
| CA-10 | Dado el PR de este cambio en GitHub, cuando el cambio llega a `done`, entonces `quality` y `harness-consistency` (tras abrir el PR) y `harness-ready` (solo tras `done`, HC-20) están en verde, con la salida de `gh pr checks` en un comentario del PR que Dani confirma (DA-8), y `07-verification.md` registra el tiempo real de `verify` de este cambio en Windows (que ejecuta las pruebas que el propio cambio modifica) para que Dani lo valore. | REV-07, HV-08 | REV |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Gate nuevo `harness-tests` dentro de `verify`, con la selección en `lib/harnesstests.ts` (función pura, sin leer git). | Lo registra el bloque de `07-verification.md` y HC-09 lo comprueba igual en CI y en local; la función pura se prueba rápido (HT-32). | Un script aparte fuera de `verify`: no queda registrado. |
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
| `docs/HARNESS_SPEC.md` | Borrador v1.12 | Borrador v1.13 | §6.2 gate `harness-tests`; §6.3 verificación local y CI; §6 comando `verify --full-harness`; §10; §12 HT-32, HT-33, HV-08; §15 `harnesstests.ts`. |
| `docs/TEST_PLAN.md` | Borrador v1.8 | Borrador v1.9 | TP-19: suite entera en CI, afectadas en local. |
| `docs/DEFINITION_OF_DONE.md` | Borrador v1.3 | Borrador v1.4 | §2.5: CI en verde antes de dar por verificado. |
| `docs/process/DEV_FLOW.md` | Borrador v1.6 | Borrador v1.7 | §6: verificación local lenta y CI roja. |

## 8. Decisiones abiertas

> **DA-1.** ¿Qué cuenta como «pruebas afectadas»? **Propuesta:** ligeras (`units`, `suite`, `ci-quality`) siempre que se toque el harness; pesadas (`repo`, `flow`) solo si la rama las modifica o importa lo que cambia; `--full-harness` para todo (DD-2). Se acepta que un cambio en `verify.ts`, `checks.ts`, `cli.ts` o `hooks.ts` no ejecute `flow` en local y lo vea solo la CI (cobertura asumida). Alternativa: un mapa explícito de lib a prueba pesada (más cobertura local, más mantenimiento); o solo el grafo de imports (más estricto, pero tocar `cli.ts` no ejecutaría nada) o ninguna prueba local.

> **DA-2.** ¿Se recortan también `db`, `e2e`, `build` y `audit` en local? **Propuesta:** no; no son el problema y su recorte cambiaría HC-09. Alternativa: marcarlos opcionales en local.

> **DA-3.** ¿«CI en verde» se impone con una HC o con regla escrita? **Propuesta:** regla escrita en §6.3, DoD y skills, más HC-20 y `harness-ready` ya obligatorios en `main` (DD-3). Alternativa: HC que consulte `gh` (frágil y con red).

> **DA-4.** ¿Qué hacer con CHG-004 y CHG-007, en `completion` y con bloques sin el gate nuevo? **Propuesta:** al integrar `main` en cada uno, `back`, `verify` y `advance` (CHG-005 y CHG-006); no se hace aquí. Alternativa: que el gate solo aplique a cambios creados después.

> **DA-5.** ¿Se mantiene el permiso expreso de Dani en cada push de iteración tras CI roja? **Propuesta:** sí, por la restricción de Dani («MANTENIENDO LOS PERMISOS DE PUSH»); se agrupan correcciones para empujar menos veces. Alternativa (solo si Dani lo escribe): permiso permanente por cambio.

> **DA-6.** ¿Qué significa «verificado con CI en verde» dada la fase en que se abre el PR? **Propuesta:** `verify` en verde habilita pedir el push; tras abrir el PR, el cambio no se presenta como listo para fusionar hasta que `quality` y `harness-consistency` estén en verde; `harness-ready` exige HC-20 (fase `done`) y solo puede estar en verde tras `done`, así que mientras tanto se informa «PR abierto, CI pendiente» (HARNESS_SPEC §10). Alternativa: exigir también `harness-ready` antes de dar por verificado (circular por HC-20).

> **DA-7.** ¿Cómo se evidencia la rapidez en este PR, si este cambio modifica `flow.test.ts` y por tanto `verify` lo ejecuta? **Propuesta:** la omisión la prueban HT-32 y HT-33 con repositorios de ejemplo; en HV-08 se mide y registra el tiempo real de `verify` de CHG-009 sin prometer omisión. Alternativa: medirla en una rama temporal con un cambio solo en `lib/zones.ts`, a decidir por Dani.

> **DA-8.** ¿Dónde y cuándo se evidencia «CI en verde» de este cambio, si la salida de `gh pr checks` solo existe tras empujar y abrir el PR? **Propuesta:** la salida va en un comentario del PR (lo confirma Dani en la puerta) y `08-completion.md` recoge solo el número del PR y los checks esperados, sin un commit ni un push extra solo para eso. Alternativa: guardarla en `08-completion.md` con un push adicional (otro permiso y otra CI).

> **DA-9.** ¿Dónde vive HT-33? **Propuesta:** en `flow.test.ts` y se ejecuta en local con `--test-name-pattern="HT-33"`; HT-11 y HT-19, que están dentro de otra prueba larga del mismo fichero, las cubre la CI. Alternativa: un fichero propio `verify-gate.test.ts` (pesado por defecto, hay que cambiar HT-33 y §12).

> **DA-10.** Al integrar `main` (CHG-011 y T2-09) los ids HT-30, HT-31 y HV-06 ya existían con otro significado. **Propuesta:** CHG-009 pasa a HT-32 (selección), HT-33 (gate `harness-tests`) y HV-08 (evidencia manual), y HARNESS_SPEC a v1.13, en los criterios, el plan, las pruebas y los docs. El contenido de los criterios no cambia; solo los ids de prueba que citan. Como los criterios citan esos ids, el CLI pide aprobar de nuevo.
