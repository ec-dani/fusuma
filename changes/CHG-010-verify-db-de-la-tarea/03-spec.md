# Especificación · CHG-010 · Verificación local: solo las pruebas de base de datos de la tarea, la suite completa en la CI

> Fase 3. Depende de CHG-009 para su implementación (DA-7).

## 1. Objetivo

Que `verify` ejecute en local solo las pruebas de `tests/db/**` relacionadas con el cambio, y que el informe diga qué se dejó para el job `db` de la CI, que ya es obligatorio en `main`. Ver [01-discovery.md](01-discovery.md).

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| HT-36 | Selección de pruebas de base de datos | Nuevo | HARNESS_SPEC §12 |
| HT-37 | Gate `db` de `verify`: aplicabilidad, comando, omitidos y `--full-db` | Nuevo | HARNESS_SPEC §12 |
| HV-10 | Evidencia manual: el check `db` de la CI y `verify` de un cambio con una prueba DB | Nuevo | HARNESS_SPEC §12 |
| §6 y §6.2 | Comando `verify <id> [--full-db]`; gate `db` con ficheros y aplicabilidad | Modificado | HARNESS_SPEC §6 y §6.2 |
| TP-19 | La suite del harness | Existente | TEST_PLAN §3 |
| REV-03 | Validación manual del harness | Modificado | TEST_PLAN §3 |

## 3. Criterios de aceptación

HT-36 vive en `scripts/harness/test/units.test.ts` y prueba una función pura (la de CHG-009 generalizada, DA-7) con lectura de ficheros inyectada. HT-37 vive en `scripts/harness/test/flow.test.ts`, con repositorios de ejemplo como las demás pruebas de `verify`. En todos los criterios, «cambiados» son todos los ficheros de la rama frente a `main`, no solo los de `tests/db/**`; la selección es el cierre hacia atrás: una prueba se selecciona si ella misma cambió o si importa, directa o transitivamente, un fichero cambiado.

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado un cambio solo en `tests/db/functions/import-email-tickets.test.ts`, cuando se selecciona, entonces sale esa prueba y ninguna otra; y dado un cambio en un auxiliar importado sin extensión por varias (`./import-helpers`), entonces salen las que lo importan, también por imports transitivos (`a.test.ts -> ./helpers -> ../harness/sql`) y sin quedarse en bucle con un ciclo. | TP-19, HT-36 | U |
| CA-2 | Dado un cambio en un fichero de `src/` que importan pruebas de `tests/db/**` (por ejemplo `src/server/classifier/fake.ts`, por ruta relativa o por el alias `@/server/...`), cuando se selecciona, entonces salen esas pruebas; y dado un cambio en un fichero de `src/server/**` que no importa ninguna, entonces la selección es vacía. | TP-19, HT-36 | U |
| CA-3 | Dado un cambio en `supabase/**`, `tests/db/harness/**`, `scripts/seed.ts`, `scripts/seed/**`, `vitest.config.ts`, `package.json`, `package-lock.json` o `tsconfig.json`, o dado `--full-db`, cuando se selecciona, entonces sale la suite completa. | TP-19, HT-36 | U |
| CA-4 | Dada la misma entrada en otro orden, o con ficheros borrados o inexistentes, cuando se selecciona, entonces el resultado es el mismo, está ordenado y no incluye ficheros que ya no existen. | TP-19, HT-36 | U |
| CA-5 | Dado el gate `db`, cuando se evalúa, entonces aplica si y solo si hay un disparador (`supabase/**`, `src/server/**`, `scripts/**` salvo `scripts/harness/**`, o `tests/db/**`) y la selección no es vacía o se pide `--full-db`; así, un cambio solo en `scripts/harness/**`, solo en `scripts/eval-classifier.ts` o solo con una prueba DB borrada queda en «no aplica», y un cambio en otro `scripts/**` que importan pruebas DB (el seed) o en `tests/db/**` lo activa. | TP-19, HT-37 | U |
| CA-6 | Dado `verify` en un cambio con pruebas DB seleccionadas, cuando termina, entonces el bloque registra el comando `npm run test:db -- <ficheros>` y la salida lista las pruebas omitidas diciendo que las cubre el job `db` de la CI; con selección vacía el gate queda en «no aplica» con la misma nota. | TP-19, HT-37 | U |
| CA-7 | Dado `verify <id> --full-db`, cuando termina, entonces el gate `db` ejecuta la suite completa (`npm run test:db`) y un fichero que falla lo deja en «falla»; y HC-09 acepta un bloque con `db` en «no aplica» y falla si el gate está disponible, aplica y no figura. | TP-19, HT-37 | U |
| CA-8 | Dados `.claude/settings.json` y `.github/workflows/db.yml` leídos como ficheros, cuando termina este cambio, entonces `git push` y `gh pr create` siguen en `ask` y `db.yml` conserva `supabase db reset` y `npm run test:db` sin ficheros. | TP-19, HT-37 | U |
| CA-9 | Dados HARNESS_SPEC §6 y §6.2, la skill `verification`, `CLAUDE.md` y DEFINITION_OF_DONE §2.5, cuando se leen, entonces dicen que en local solo se ejecutan las pruebas DB relacionadas, cuándo se ejecuta la suite completa (`--full-db`), que la suite completa es del job `db` obligatorio en `main` y que un fallo de la CI se corrige con `back`. | REV-03, HV-10 | REV |
| CA-10 | Dado el PR de este cambio, cuando llega a `done`, entonces `db` pasa en la CI con la suite completa y sigue en el ruleset de `main`; y un `verify` local de un cambio con una prueba DB ejecuta solo esa. | REV-03, HV-10 | REV |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | La selección es el cierre hacia atrás por imports estáticos, con extensión opcional (`.ts`, `.tsx`, `/index.ts`) y el alias `@/` resuelto a `src/` (`tsconfig.json`). | Sin dependencias nuevas (DP-15), determinista y sin leer git dentro de la función; los imports de `tests/db/**` no llevan extensión. | Marcar cada prueba con la tarea a la que pertenece: se desfasa. |
| DD-2 | Los casos con radio de efecto amplio (migraciones, seed, arnés, configuración) ejecutan la suite completa en local. | Un fallo ahí puede salir en pruebas ajenas a la tarea y la CI no debe ser la primera en verlo. | Seleccionar siempre solo lo cambiado: más rápido, pero un cambio del arnés rompería pruebas que nadie ejecutó. |
| DD-3 | El candado `.worktrees/.db-lock` se mantiene, con tandas más cortas. | Sigue habiendo una sola base local compartida. | Una base por carril: se estudia si las E2E se atascan. |
| DD-5 | `ci-db.test.ts` pasa a `LIGHT_TESTS` de CHG-009 (hallazgo del `code-reviewer` de CHG-009: se omitía como pesada siendo una prueba de texto de workflow). | Es ligera y la CI la ejecuta igual; hoy `verify` no la corre aunque el cambio toque `db.yml`. | Dejarla omitida: cobertura asumida sin motivo. |
| DD-4 | `gateSpecs` recibe un objeto de opciones (`{ full, fullDb }`) en lugar de un booleano por flag. | CHG-009 ya pasa `full`; un segundo booleano posicional se confunde. | Parámetros posicionales. |

## 5. Contratos

Ninguno. C-02 (arnés de pruebas DB) no cambia.

## 6. Fuera de alcance

Una base de datos por carril; el gate `e2e` (T6-03 lo deja a este cambio y se propone dejarlo como está, DA-6); hacer obligatorios `harness-consistency` y `harness-ready` en el ruleset; HC-09 relajado e `INDEX.md` solo en `main` (DA-4 y DA-5, cambios aparte que se abrirán solo si Dani los aprueba; no hay tarea para ellos en este plan).

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/HARNESS_SPEC.md` | Borrador v1.12 | Borrador v1.15 | §6: `verify <id> [--full-db]`; §6.2: gate `db` con ficheros, aplicabilidad y párrafo «Pruebas de base de datos»; §12: HT-36, HT-37 y HV-10. La fila de `harnesstests.ts` de §15 la añade la integración con CHG-009. |
| `docs/TEST_PLAN.md` | Borrador v1.8 | Borrador v1.10 | §3: REV-03 cita también HV-10. |
| `docs/DEFINITION_OF_DONE.md` | Borrador v1.3 | Borrador v1.5 | §2.5: la suite completa de DB es del job `db` de la CI. |

## 8. Decisiones abiertas

> **DA-1.** ¿Cómo sabe `verify` cuáles son las pruebas DB de la tarea y qué pasa con migraciones, seed y arnés? **Propuesta:** cierre hacia atrás desde cualquier fichero cambiado (CA-1 y CA-2), con suite completa si se toca `supabase/**`, `tests/db/harness/**`, `scripts/seed.ts`, `scripts/seed/**`, `vitest.config.ts`, `package.json`, `package-lock.json` o `tsconfig.json`, o con `--full-db`. Riesgo: un import dinámico o no estático no se ve y esa prueba solo la verá la CI. Alternativa: ejecutar siempre la suite completa en esos casos y un subconjunto fijo de humo; descartada por mantenimiento.

> **DA-2.** `scripts/harness/**` activa hoy el gate `db` por estar bajo `scripts/**`. **Propuesta:** excluirlo (no puede afectar a la base de datos); habría evitado los fallos de `db` de CHG-011. Riesgo: si el harness llegara a lanzar algo contra la base, quedaría sin cubrir en local; la CI lo cubre.

> **DA-3.** ¿Qué pasa con un cambio en `src/server/**`? **Propuesta:** las pruebas DB que lo importan se seleccionan por el cierre (CA-2: `tests/db/**` importa varios módulos de `src/server/**` y de `src/domain/**`); si ninguna lo importa, selección vacía y gate «no aplica» con la nota de que lo cubre la CI. Riesgo: `src/server/supabase/**` (clientes y guards) lo importan casi todas las pruebas y equivale a una suite casi completa; es el comportamiento deseado. Alternativa: ejecutar la suite completa siempre que se toque `src/server/**`, que devuelve buena parte del problema original.

> **DA-4.** ¿Se relaja HC-09 para no exigir otro `verify` cuando, tras el commit verificado, solo ha entrado código que ya estaba en `main`? **Propuesta (cambio aparte):** aceptar el bloque si los ficheros posteriores vienen de commits de `main` y el merge no tuvo conflictos en código; `quality` y `db` de la CI prueban la mezcla. Riesgo: una combinación semánticamente rota sin conflicto textual pasaría la verificación local; la CI la ve, pero HC-09 deja de ser una garantía local. Mitigación: exigir `verify` si cambia cualquier fichero que el propio cambio toca. Se separa por ser una invariante del flujo que necesita su revisión propia.

> **DA-5.** ¿Se evita el choque de `changes/INDEX.md` en cada fusión? **Propuesta (cambio aparte):** dejar de confirmarlo y que `index` lo calcule a demanda, o un controlador de fusión que lo regenere. Riesgo: el índice es registro del proyecto; dejar de versionarlo cambia lo que ve un revisor en el PR. Es una decisión de proceso de Dani.

> **DA-6.** ¿Se recorta también el gate `e2e` (T6-03 lo deja a este cambio)? **Propuesta:** no ahora; aplicar el mismo patrón cuando haya E2E reales y se vea su coste. Riesgo: las E2E serán el gate más lento y compartirán el candado; se revisa en un cambio aparte.

> **DA-7.** Este cambio depende de CHG-009 (gate `harness-tests`, `GateSpec.omitted`, `selectHarnessTests` y el informe de omitidos). **Propuesta:** la implementación empieza cuando CHG-009 esté fusionado, y su primer paso comprueba que lo está (`git merge-base --is-ancestor`); `selectHarnessTests` se generaliza con el directorio de pruebas y la resolución de imports como parámetros, sin cambiar su comportamiento ni sus pruebas con imports con `.ts`. Riesgo: si CHG-009 cambia de forma al fusionarse, P1 se rehace. Si el orden de fusión cambia, se renumeran los ids al integrar `main`.

> **DA-8.** Requisito previo para Dani, no implementable aquí: `db` ya es check obligatorio del ruleset 29996193 (verificado el 22/12/2026), pero `harness-consistency` no, y CHG-009 deja su suite completa en ese check. **Propuesta:** hacerlo obligatorio antes de fusionar CHG-009, una vez fusionados los PR que dependen de HC-09. Con la política nueva, la CI `db` pasa a ser la única red para las pruebas DB ajenas: un fallo suyo se corrige con `back`, como en CHG-009.

> **DA-9.** ¿`src/server/supabase/**` y `tsconfig.json` disparan la suite completa? **Propuesta:** `tsconfig.json` y `package-lock.json` sí (cambian la resolución de imports); `src/server/supabase/**` no, porque el cierre ya selecciona casi todas las pruebas que lo importan. Riesgo: una prueba que use esos clientes sin importarlos estáticamente; la CI la cubre.

> **DA-10.** ¿El alias `@/` se resuelve con `tsconfig.json` o cualquier import con alias cuenta como suite completa? **Propuesta:** resolverlo a `src/` (la única regla de `paths`); si `tsconfig.json` cambia, suite completa (DA-9). Riesgo: un segundo alias futuro no se resolvería y la prueba que lo use quedaría omitida; se añade una prueba que falla si aparece otra clave en `paths`.
