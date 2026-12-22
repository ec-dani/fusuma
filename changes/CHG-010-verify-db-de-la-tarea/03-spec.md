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
| §6.2 gate `db` | Comando con ficheros y condición de aplicabilidad | Modificado | HARNESS_SPEC §6.2 |
| TP-19 | La suite del harness | Existente | TEST_PLAN §3 |

## 3. Criterios de aceptación

HT-36 vive en `scripts/harness/test/units.test.ts` y prueba una función pura (la de CHG-009 generalizada o una hermana, DA-7) con lectura de ficheros inyectada. HT-37 vive en `scripts/harness/test/flow.test.ts`, con repositorios de ejemplo como las demás pruebas de `verify`.

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado un cambio solo en `tests/db/functions/import-email-tickets.test.ts`, cuando se selecciona, entonces sale esa prueba y ninguna otra; y dado un cambio en un auxiliar importado por varias (`tests/db/functions/import-helpers.ts`), entonces salen las que lo importan, también por imports transitivos y sin quedarse en bucle con un ciclo. | TP-19, HT-36 | U |
| CA-2 | Dado un cambio en `supabase/**`, `tests/db/harness/**`, `vitest.config.ts`, `package.json` o `scripts/seed*`, cuando se selecciona, entonces sale la suite completa; y dado `--full-db`, entonces sale la suite completa sea cual sea el cambio. | TP-19, HT-36 | U |
| CA-3 | Dada la misma entrada en otro orden, o con ficheros borrados, cuando se selecciona, entonces el resultado es el mismo y no incluye ficheros que ya no existen. | TP-19, HT-36 | U |
| CA-4 | Dado un cambio que solo toca `scripts/harness/**`, cuando se evalúa el gate `db`, entonces queda en «no aplica»; y dado un cambio en otro `scripts/**` o en `tests/db/**`, entonces el gate se activa. | TP-19, HT-37 | U |
| CA-5 | Dado `verify` en un cambio con pruebas DB seleccionadas, cuando termina, entonces el bloque registra el comando `npm run test:db -- <ficheros>` con la selección y la salida lista las pruebas omitidas y que las cubre el job `db` de la CI; y sin pruebas seleccionables el gate queda en «no aplica» con esa nota. | TP-19, HT-37 | U |
| CA-6 | Dado `verify <id> --full-db`, cuando termina, entonces el gate `db` ejecuta la suite completa (`npm run test:db`), y un fichero que falla lo deja en «falla»; y HC-09 acepta un bloque con `db` en «no aplica» y exige la fila si el gate aplica. | TP-19, HT-37 | U |
| CA-7 | Dados `.claude/settings.json` y `.github/workflows/db.yml`, cuando termina este cambio, entonces `git push` y `gh pr create` siguen en `ask` y `db.yml` no cambia. | TP-19, HT-37 | U |
| CA-8 | Dados HARNESS_SPEC §6.2 y la skill `verification`, cuando se leen, entonces dicen que en local solo se ejecutan las pruebas DB relacionadas, que la suite completa es del job `db` obligatorio en `main`, y cuándo se ejecuta completa. | REV-03, HV-10 | REV |
| CA-9 | Dado el PR de este cambio, cuando llega a `done`, entonces `db` pasa en la CI con la suite completa y sigue en el ruleset de `main`; y un `verify` local de un cambio con una prueba DB ejecuta solo esa. | REV-03, HV-10 | REV |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | La selección usa ficheros de prueba cambiados e imports relativos, igual que CHG-009. | Sin dependencias nuevas (DP-15), determinista, sin leer git dentro de la función. | Marcar cada prueba con la tarea a la que pertenece: cuesta mantener y puede quedar desfasado. |
| DD-2 | Los casos con radio de efecto amplio (migraciones, seed, arnés, configuración) ejecutan la suite completa en local. | Un fallo ahí puede salir en pruebas ajenas a la tarea; es el único caso en que la CI no debe ser la primera en verlo. | Seleccionar siempre solo lo cambiado: más rápido, pero un cambio del arnés podría romper tests que nadie ejecutó. |
| DD-3 | El candado `.worktrees/.db-lock` se mantiene, con tandas más cortas. | Sigue habiendo una sola base local compartida. | Una base por carril: se estudia si las E2E se atascan. |

## 5. Contratos

Ninguno. C-02 (arnés de pruebas DB) no cambia.

## 6. Fuera de alcance

Una base de datos por carril; el gate `e2e` (T6-03 lo deja a este cambio y se propone dejarlo como está, DA-6); hacer obligatorios `harness-consistency` y `harness-ready` en el ruleset; HC-09 relajado e `INDEX.md` solo en `main` (DA-4 y DA-5, como cambios aparte).

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/HARNESS_SPEC.md` | Borrador v1.12 | Borrador v1.15 | §6.2: gate `db` con ficheros, aplicabilidad y párrafo «Pruebas de base de datos»; §12: HT-36, HT-37 y HV-10. |

## 8. Decisiones abiertas

> **DA-1.** ¿Cómo sabe `verify` cuáles son las pruebas DB de la tarea y qué pasa con migraciones, seed y arnés? **Propuesta:** ficheros de `tests/db/**/*.test.ts` cambiados más los que los importan (transitivo); suite completa si la rama toca `supabase/**`, `tests/db/harness/**`, `vitest.config.ts`, `package.json` o el seed, o con `--full-db`. Alternativa: ejecutar siempre la suite completa en esos casos y además un subconjunto fijo de humo; descartada por añadir un mantenimiento sin ventaja clara.

> **DA-2.** `scripts/harness/**` activa hoy el gate `db` por estar bajo `scripts/**`. **Propuesta:** excluirlo (no puede afectar a la base de datos). Habría evitado los fallos de `db` de hoy en CHG-011. Riesgo: si el harness llegara a lanzar algo contra la base, quedaría sin cubrir en local; la CI lo cubre.

> **DA-3.** ¿Qué pasa si el cambio toca `src/server/**` y no añade ni cambia ninguna prueba DB? **Propuesta:** selección vacía, gate «no aplica» con nota, y que lo cubra la CI; los cambios que de verdad dependen de la base añaden o modifican sus pruebas DB (T3, T5). Alternativa: ejecutar la suite completa siempre que se toque `src/server/**`, que devuelve buena parte del problema original.

> **DA-4.** ¿Se relaja HC-09 para no exigir otro `verify` cuando, tras el commit verificado, solo ha entrado código que ya estaba en `main`? **Propuesta (no incluir aquí, cambio aparte):** aceptar el bloque si todos los ficheros posteriores vienen de commits de `main` ya fusionados y el merge no tuvo conflictos en código; `quality` y `db` de la CI prueban la mezcla. Riesgo: una combinación semánticamente rota sin conflicto textual pasaría la verificación local; la CI la ve, pero HC-09 deja de ser una garantía local. Mitigación: exigir `verify` si cambia cualquier fichero que el propio cambio toca. Se separa porque es una invariante de seguridad del flujo y su verificación necesita su propia revisión.

> **DA-5.** ¿Se evita el choque de `changes/INDEX.md` en cada fusión? **Propuesta (no incluir aquí, cambio aparte):** dejar de confirmarlo, con `index` calculándolo a demanda, o un controlador de fusión que lo regenere. Riesgo: el índice se usa como registro del proyecto (HC y README); dejar de versionarlo cambia qué ve un revisor en el PR. Es una decisión de proceso de Dani.

> **DA-6.** ¿Se recorta también el gate `e2e` (T6-03 lo deja a este cambio)? **Propuesta:** no ahora; aplicar el mismo patrón cuando haya E2E reales y se vea su coste; mientras tanto el gate sigue como está. Es un cambio aparte si hace falta.

> **DA-7.** Este cambio depende de CHG-009 (gate `harness-tests`, `GateSpec.omitted`, `selectHarnessTests` y el informe de omitidos). **Propuesta:** la implementación empieza cuando CHG-009 esté fusionado; generalizar `selectHarnessTests` en una función con el directorio de pruebas como parámetro, sin cambiar su comportamiento ni sus pruebas. Si el orden de fusión cambia, se renumeran los ids de HARNESS_SPEC (v1.15, HT-36, HT-37, HV-10) al integrar `main`.

> **DA-8.** Requisito previo para Dani, no implementable aquí: `db` ya es check obligatorio del ruleset 29996193 (verificado el 22/12/2026), pero `harness-consistency` no, y CHG-009 deja su suite completa en ese check. **Propuesta:** hacerlo obligatorio antes de fusionar CHG-009, una vez fusionados los PR que dependen de HC-09.
