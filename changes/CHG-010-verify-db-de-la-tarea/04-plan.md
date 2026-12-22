# Plan · CHG-010 · Verificación local: solo las pruebas de base de datos de la tarea, la suite completa en la CI

> Fase 4. Especificación: [03-spec.md](03-spec.md). La implementación espera a que CHG-009 esté fusionado (DA-7).

## 1. Estrategia

Primero la selección pura (P1), que es lo único con lógica y se prueba rápido en `units.test.ts`; después el gate `db` en `verify` con `--full-db` y la aplicabilidad (P2), probado con repositorios de ejemplo en `flow.test.ts`; y por último la documentación del flujo (P3). P1 parte de `selectHarnessTests` de CHG-009 sin cambiar su comportamiento ni sus pruebas.

## 2. Tareas

### P1 · Selección de pruebas de base de datos

- **Depende de:** ninguna (requiere CHG-009 fusionado)
- **Ficheros:** `scripts/harness/lib/harnesstests.ts`, `scripts/harness/test/units.test.ts`
- **Pruebas:** TP-19, HT-36
- **Comando:** `node --test --test-name-pattern="HT-36" scripts/harness/test/units.test.ts`
- **TDD:** obligatorio
- **Ciclo:** RED: pruebas de CA-1 a CA-3 contra una función `selectDbTests(changed, testFiles, readText, full)` que aún no existe; GREEN: reutilizar el cierre de imports de `selectHarnessTests` sin cambiar su comportamiento; REFACTOR: extraer el cierre de imports a una función común
- **DoD:** §2 y §3 (harness)
- **Hecho cuando:** `selectDbTests` es pura, devuelve `{ run, omitted }` ordenado, las pruebas de CHG-009 (HT-32) siguen pasando sin tocarlas y las de HT-36 cubren fichero propio, auxiliar, transitividad, ciclo, casos de suite completa, `full`, orden y ficheros borrados.

### P2 · Gate `db` con selección, `--full-db` y aplicabilidad

- **Depende de:** P1
- **Ficheros:** `scripts/harness/lib/verify.ts`, `scripts/harness/cli.ts`, `scripts/harness/test/flow.test.ts`
- **Pruebas:** TP-19, HT-37
- **Comando:** `node --test --test-name-pattern="HT-37" scripts/harness/test/flow.test.ts`
- **TDD:** obligatorio
- **Ciclo:** RED: un repositorio de ejemplo cuyo cambio solo toca `scripts/harness/**` deja `db` en «no aplica» (hoy se activa); otro con una prueba DB nueva registra `npm run test:db -- <fichero>` y lista los omitidos; GREEN: aplicabilidad, comando y salida en `verify.ts`; `--full-db` en `cli.ts`; REFACTOR: compartir con el gate `harness-tests` el formato de omitidos
- **DoD:** §2 y §3 (harness)
- **Hecho cuando:** CA-4 a CA-7 pasan, `harness.yml`, `db.yml` y `.claude/settings.json` no cambian y las pruebas de `verify` existentes siguen en verde.

### P3 · Skills y guía del flujo

- **Depende de:** P2
- **Ficheros:** `.claude/skills/verification/SKILL.md`, `CLAUDE.md`
- **Pruebas:** REV-03, HV-10
- **Comando:** `node scripts/harness/cli.ts check --change CHG-010`
- **TDD:** no aplica: son instrucciones de documentación sin comportamiento ejecutable; CA-8 y CA-9 se revisan con REV-03 y HV-10
- **DoD:** §2 y §3 (harness)
- **Hecho cuando:** la skill `verification` y `CLAUDE.md` dicen que en local solo se ejecutan las pruebas DB relacionadas, cuándo se ejecuta la suite completa (`--full-db`) y que la CI `db` es obligatoria; ningún permiso de push cambia.

## 3. Orden y paralelismo

P1, P2 y P3 en secuencia: P2 usa la función de P1 y P3 describe lo que hacen P1 y P2.

## 4. Riesgos del plan

- La función de CHG-009 puede haber cambiado de forma al fusionarse: P1 se rehace sobre su firma real y no sobre la de la rama.
- Una prueba del gate `db` de los repositorios de ejemplo no puede ejecutar Supabase; se simula el comando, como hacen las pruebas de `verify` actuales.
- Los ids de HARNESS_SPEC pueden chocar al integrar `main` (DA-7): se renumeran sin reabrir.

## 5. Definition of Done aplicable

§2 (común) y §3 de los cambios `harness`. CI en verde en el PR, incluidos `quality`, `db` y `harness-consistency` (§2.5, tras CHG-009).

## 6. Revisión previa

<!-- pendiente de spec-reviewer -->
