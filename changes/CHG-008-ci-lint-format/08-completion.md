# Cierre · CHG-008 · CI: lint, format:check y typecheck en cada push y PR

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

La CI ejecuta ahora, en cada PR y en cada push a ramas distintas de `main`, `npm ci`, `npm run typecheck`, `npm run lint` y `npm run format:check` en un job `quality` (`.github/workflows/quality.yml`), sin secretos y con `contents: read`. `harness.yml` no cambia. T1-06 ampliará este mismo fichero con `test:unit`, build y `npm audit`.

## 2. Documentación actualizada

`docs/HARNESS_SPEC.md` pasa a Borrador v1.9: §10 describe `quality.yml`, §12 añade HT-29 y HV-04.

## 3. Trazabilidad

RNF-01 y SEC-16 → P1 → TP-02 y HT-29 (`scripts/harness/test/ci-quality.test.ts`); CA-6 → TP-19; CA-8 → VER-09 y HV-04. Sin filas nuevas en TRACEABILITY_MATRIX: el cambio no tiene ficha de backlog y no añade ids de requisito.

## 4. Estado del proyecto

Sin ficha propia en TASK_BREAKDOWN. **T1-06 sigue pendiente** y completa: este cambio cubre solo typecheck, lint y format:check, y T1-06 debe ampliar `quality.yml` en lugar de crear otro workflow (DA-1). `changes/INDEX.md` regenerado con `index`.

## 5. Desviaciones

- CA-8 / HV-04 queda **PENDIENTE (parcial)**. Hay un run remoto en verde: `gh run` 50828743469, `quality`, `completed success`, 37 s, sobre la rama con T1-03 integrado. El rojo con formato, lint y tipos rotos se comprobó solo en local (`prettier --check`, `tsc` TS2322). Faltan los PR de prueba remotos y que Dani marque `quality` en el ruleset de `main` (VER-09). Decisión de Dani en DA-6.
- P2 se reintrodujo en el plan tras la aprobación como «evidencia parcial» y se añadió P3 tras la revisión de código; los criterios no cambiaron (HR-47).
- El primer `verify` falló en el build por un `node_modules` corrupto del worktree; tras reinstalar, todos los gates pasan. `main` construye bien.

## 6. Trabajo nuevo propuesto

- Fijar las acciones de terceros por SHA en `harness.yml` y `quality.yml` (hoy por tag `@v7`). Motivo: riesgo residual M3 de la revisión; sería un cambio `harness` aparte.

## 7. Pull request

[ec-dani/fusuma#19](https://github.com/ec-dani/fusuma/pull/19) · `ci(harness): workflow de calidad con typecheck, lint y format:check [CHG-008]`
