# Plan · CHG-008 · CI: lint, format:check y typecheck en cada push y PR

> Fase 4.

## 1. Estrategia

Primero una prueba de `scripts/harness/test/` (HT-29) que lee `quality.yml` y falla porque no existe; después el workflow mínimo que la pone en verde; al final la documentación. Sin dependencias nuevas: la prueba usa `node:test` y expresiones sobre el texto, como `suite.test.ts`.

## 2. Tareas

### P1 · Prueba HT-29 y workflow quality.yml
- **Depende de:** —
- **Ficheros:** `scripts/harness/test/ci-quality.test.ts`, `.github/workflows/quality.yml`
- **Pruebas:** HT-29
- **Comando:** `node --test scripts/harness/test/ci-quality.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.7
- **Hecho cuando:** HT-29 falla sin el fichero (RED) y pasa con él (GREEN): pasos `npm ci`, typecheck, lint y format:check en orden, `cache: npm`, `contents: read`, sin `secrets.`, disparadores como `harness.yml`.

### P2 · HARNESS_SPEC §10 y §8
- **Depende de:** P1
- **Ficheros:** `docs/HARNESS_SPEC.md`
- **Pruebas:** TP-19
- **Comando:** `node --test "scripts/harness/test/*.test.ts"`
- **TDD:** no aplica
- **DoD:** §2
- **Hecho cuando:** v1.9 con la entrada de CHG-008, §10 describe `quality.yml` y HT-29 está en el catálogo; la suite del harness sigue en verde.

## 3. Orden y paralelismo

P1 y luego P2. Sin paralelismo.

## 4. Riesgos del plan

Que `typecheck` o `format:check` fallen en CI por algo que no pasa en local: se prueba `npm ci` limpio y, tras fusionarse T1-03, se mira el primer run. Si falla por T1-03, se anota y no se arregla aquí.

## 5. Definition of Done aplicable

§2 y §3.7 (operación) con la excepción de que el cambio no se despliega. La fusión espera a T1-03.

## 6. Revisión previa

Pendiente: `spec-reviewer`.
