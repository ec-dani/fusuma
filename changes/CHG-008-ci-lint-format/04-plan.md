# Plan · CHG-008 · CI: lint, format:check y typecheck en cada push y PR

> Fase 4.

## 1. Estrategia

Primero una prueba de `scripts/harness/test/` (HT-29) que lee `quality.yml` y falla porque no existe; después el workflow mínimo que la pone en verde; la documentación de HARNESS_SPEC (v1.9, HT-29, HV-04) ya va en la especificación. Sin dependencias nuevas: la prueba usa `node:test` y expresiones sobre el texto, como `suite.test.ts`.

## 2. Tareas

### P1 · Prueba HT-29 y workflow quality.yml
- **Depende de:** —
- **Ficheros:** `scripts/harness/test/ci-quality.test.ts`, `.github/workflows/quality.yml`
- **Pruebas:** TP-02, TP-19, HT-29
- **Comando:** `node --test scripts/harness/test/ci-quality.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.7
- **Hecho cuando:** `ci-quality.test.ts` (fichero nuevo; títulos que empiezan por «HT-29») tiene `checkQuality` y sus pruebas, escritas en este orden, cada una con su RED: (1) existe `quality.yml`; (2) orden de los `run`; (3) `cache: npm`, Node 24 y versiones de acciones iguales a `harness.yml`; (4) disparadores, `permissions: contents: read`, `timeout-minutes`, sin `continue-on-error`; (5) sin `secrets.`, `AI_GATEWAY`, `ANTHROPIC`, `OPENAI`; (6) textos defectuosos de ejemplo producen fallo; (7) `harness.yml` conserva sus dos jobs y HARNESS_SPEC §10 menciona `quality.yml`. Para deshacer el cambio basta borrar `quality.yml`.

### P2 · Verificación manual HV-04 en un PR
- **Depende de:** P1
- **Ficheros:** `changes/CHG-008-ci-lint-format/08-completion.md`
- **Pruebas:** VER-09, HV-04
- **Comando:** `gh pr checks`
- **TDD:** no aplica: verificación manual en un PR de GitHub, sin código
- **DoD:** §2
- **Hecho cuando:** con T1-03 fusionado, un PR de prueba con un fichero sin formatear, uno con error de lint y otro con error de tipos deja `quality` en rojo y la rama limpia en verde; Dani confirma `quality` en el ruleset de `main`; la salida literal está en `08-completion.md`.

## 3. Orden y paralelismo

P1 y después P2 (necesita el PR abierto y T1-03 fusionado).

## 4. Riesgos del plan

Que `typecheck` o `format:check` fallen en CI por algo que no pasa en local: se prueba `npm ci` limpio y, tras fusionarse T1-03, se mira el primer run. Si falla por T1-03, se anota y no se arregla aquí.

## 5. Definition of Done aplicable

§2 y §3.7 (operación) con la excepción de que el cambio no se despliega. La fusión espera a T1-03.

## 6. Revisión previa

`spec-reviewer` devolvió «cambios necesarios» con 8 bloqueantes (id de sección, pruebas de CA-3 y CA-5, cobertura de CA en el plan, CA-4 mezclado, patrones concretos, casos negativos, orden TDD, §7 y promesa sobre T1-06). Resueltos en esta versión: HV-04 nueva, CA-1 a CA-8, patrones y orden de pruebas en P1, DA-1 sin tocar la ficha de T1-06. Observaciones: O3 y TP-19 en DA-5; O4 (forks) sin riesgo porque no hay secretos y `contents: read`; O5 aceptada (deshacer en P1). Pendiente: segunda pasada.
