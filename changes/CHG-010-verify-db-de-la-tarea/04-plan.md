# Plan · CHG-010 · Verificación local: solo las pruebas de base de datos de la tarea, la suite completa en la CI

> Fase 4. Especificación: [03-spec.md](03-spec.md). La implementación espera a que CHG-009 esté fusionado (DA-7).

## 1. Estrategia

Paso 0: CHG-009 ya está fusionado (PR 33) ; el primer paso tras la aprobación es integrar `main` con merge (el commit de integración con código de `main` solo lo admite el hook desde implementation) y resolver los conflictos de versión de docs/ (HARNESS_SPEC v1.15, TEST_PLAN v1.11, DoD v1.5, después de las que reserve T6-03). Después, primero la selección pura (P1), que es lo único con lógica y se prueba rápido en `units.test.ts`; luego la aplicabilidad y el comando del gate `db` (P2), la opción `--full-db` con HC-09 y los permisos (P3), y la documentación del flujo (P4). P1 generaliza `selectHarnessTests` de CHG-009 sin cambiar su comportamiento con imports con `.ts`.

## 2. Tareas

### P1 · Selección de pruebas de base de datos

- **Depende de:** —
- **Ficheros:** `scripts/harness/lib/harnesstests.ts`, `scripts/harness/test/units.test.ts` (incluida la aserción de HT-32 sobre `LIGHT_TESTS`)
- **Pruebas:** TP-19, HT-36
- **Comando:** `node --test --test-name-pattern="HT-36" scripts/harness/test/units.test.ts`
- **TDD:** obligatorio
- **Ciclo:** RED: las pruebas de CA-1 a CA-4 llaman a `selectDbTests(changed, testFiles, readText, full)` por espacio de nombres (`import * as ht`), de modo que un export inexistente falla solo HT-36 y no todo `units.test.ts`; GREEN: resolución de imports sin extensión (`.ts`, `.tsx`, `/index.ts`) y del alias `@/` a `src/`, cierre hacia atrás desde cualquier fichero cambiado y casos de suite completa; REFACTOR: extraer el cierre de imports común con `selectHarnessTests`; además, `ci-db.test.ts` entra en `LIGHT_TESTS` (DD-5) y la aserción de HT-32 que lista las ligeras se actualiza en el mismo ciclo
- **DoD:** §2 y §3 (harness)
- **Hecho cuando:** (con CHG-009 fusionado, paso 0) `selectDbTests` es pura, devuelve `{ run, omitted }` ordenado, las pruebas de selección de CHG-009 siguen pasando sin tocarlas y las de HT-36 cubren fichero propio, auxiliar sin extensión, transitividad, ciclo, `src/` por ruta relativa y por alias, suite completa por cada disparador, `full`, orden, ficheros borrados y un `paths` con una clave nueva.

### P2 · Aplicabilidad y comando del gate `db`

- **Depende de:** P1
- **Ficheros:** `scripts/harness/lib/verify.ts`, `scripts/harness/test/flow.test.ts`
- **Pruebas:** TP-19, HT-37
- **Comando:** `node --test --test-name-pattern="HT-37" scripts/harness/test/flow.test.ts`
- **TDD:** obligatorio
- **Ciclo:** RED: un repositorio de ejemplo cuyo cambio solo toca `scripts/harness/**` deja `db` en «no aplica» (hoy se activa); otro con una prueba DB nueva registra `npm run test:db -- <fichero>` y lista los omitidos; uno solo con `scripts/eval-classifier.ts` o con una prueba DB borrada queda en «no aplica» con la nota; GREEN: predicado `disparador && (selección no vacía || full)` y comando en `verify.ts`, con `gateSpecs(repo, change, changed, opts)` donde `opts = { full, fullDb }` (DD-4); REFACTOR: compartir con el gate `harness-tests` el formato de omitidos
- **DoD:** §2 y §3 (harness)
- **Hecho cuando:** CA-5 y CA-6 pasan y las pruebas de `verify` existentes siguen en verde.

### P3 · `--full-db`, HC-09 y permisos

- **Depende de:** P2
- **Ficheros:** `scripts/harness/cli.ts`, `scripts/harness/lib/checks.ts`, `scripts/harness/test/flow.test.ts`
- **Pruebas:** TP-19, HT-37
- **Comando:** `node --test --test-name-pattern="HT-37" scripts/harness/test/flow.test.ts`
- **TDD:** no aplica: el parseo de `--full-db` y la comprobación de HC-09 ya salieron en P2 al compartir `gateSpecs`; esta tarea solo añade pruebas de confirmación que ya pasan
- **Ciclo:** pruebas de confirmación sin código de producción nuevo: `--full-db` ejecuta la suite completa y un fichero que falla deja `db` en «falla»; HC-09 acepta `db` en «no aplica» y falla si aplica y no figura; `.claude/settings.json` y `db.yml` se leen como ficheros (CA-7 y CA-8). Desvío registrado respecto a la versión aprobada del plan (TDD obligatorio)
- **DoD:** §2 y §3 (harness)
- **Hecho cuando:** CA-7 y CA-8 pasan y `.claude/settings.json`, `.githooks/`, `.github/workflows/db.yml` y `harness.yml` no cambian.

### P4 · Skills, guía del flujo y documentos

- **Depende de:** P3
- **Ficheros:** `.claude/skills/verification/SKILL.md`, `CLAUDE.md`
- **Pruebas:** REV-03, HV-10
- **Comando:** `node scripts/harness/cli.ts check --change CHG-010`
- **TDD:** no aplica: son instrucciones de documentación sin comportamiento ejecutable; CA-9 y CA-10 se revisan con REV-03 y HV-10
- **DoD:** §2 y §3 (harness)
- **Hecho cuando:** la skill `verification` y `CLAUDE.md` dicen que en local solo se ejecutan las pruebas DB relacionadas, cuándo se ejecuta la suite completa (`--full-db`), que la CI `db` es obligatoria y que su fallo se corrige con `back`; ningún permiso de push cambia.

### P5 · Imports de directorio en la selección de pruebas DB

- **Depende de:** P4
- **Ficheros:** `scripts/harness/lib/harnesstests.ts`, `scripts/harness/lib/verify.ts`, `scripts/harness/test/units.test.ts`, `scripts/harness/test/flow.test.ts`
- **Pruebas:** TP-19, HT-36, HT-37
- **Comando:** `node --test --test-name-pattern="HT-3[67] (un import de directorio|verify resuelve)" scripts/harness/test/units.test.ts scripts/harness/test/flow.test.ts`
- **TDD:** obligatorio
- **Ciclo:** RED: un import sin extensión que apunta a un directorio con `index.ts` (`@/server/config`) lanza EISDIR en el lector real de `verify` y se cae el gate `db`; GREEN: el lector devuelve `null` para directorios y el candidato `/index.ts` se resuelve; REFACTOR: el mismo lector para `harness-tests`
- **DoD:** §2 y §3 (harness)
- **Hecho cuando:** un cambio en `src/server/config/index.ts` selecciona las pruebas DB que lo importan por el alias, sin excepción en el sistema de ficheros real (hallazgo B1 del `code-reviewer`).

## 3. Orden y paralelismo

P1 a P5 en secuencia: cada una usa lo de la anterior.

## 4. Riesgos del plan

- La función de CHG-009 puede haber cambiado de forma al fusionarse: P1 se rehace sobre su firma real y no sobre la de la rama (DA-7).
- Los repositorios de ejemplo de `flow.test.ts` no pueden ejecutar Supabase; el comando se simula como en las pruebas de `verify` existentes. Cada caso de `flow.test.ts` tarda unos 25 s en Windows; por eso P2 y P3 son tareas aparte.
- Al integrar `main` habrá conflicto textual en la línea `Estado` de HARNESS_SPEC, en la tabla de §6.2 y en las listas HT/HV (CHG-009 y T6-03 reservan v1.13 y v1.14): se resuelve a mano y se renumeran los ids si el orden de fusión cambia, sin reabrir.
- No hay tarea para HC-09 relajado ni para `INDEX.md` solo en `main`; se abrirán como cambios nuevos si Dani los aprueba (DA-4 y DA-5).

## 5. Definition of Done aplicable

§2 (común) y §3 de los cambios `harness`. CI en verde en el PR, incluidos `quality`, `db` y `harness-consistency` (§2.5, tras CHG-009). Este PR no toca `supabase/**`, y `db` corre completo en la CI por `db.yml`.

## 6. Revisión previa

`spec-reviewer`, primera pasada: cambios necesarios. R1 (resolución de imports sin extensión y alias): fijada en DD-1, CA-1, CA-2 y P1. R2 (cierre desde `src/` y DA-3): CA-2 y DA-3 reescritos. R3 (predicado de aplicabilidad): CA-5 y P2. R4 (globs del seed y disparadores): CA-3, DA-9. R5 (documentos de la §7): `HARNESS_SPEC` §6, TEST_PLAN y DoD §2.5 añadidos. O1 (riesgo en DA): añadido. O3 (precondición y RED por espacio de nombres): paso 0 y P1. O4 (P2 partida): P2 y P3. O5 (`CLAUDE.md` en CA-9): añadido. O6 (leer los ficheros): CA-8. O7 (conflicto de versión): riesgos del plan. O9 (CI `db` única red): DA-8.
