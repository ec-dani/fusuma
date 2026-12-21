# Cierre · T1-06 · Pipeline de CI

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

El job `quality` de `.github/workflows/quality.yml` ejecuta ahora, en cada push y PR, `npm ci`, typecheck, lint, `format:check`, `npm run test:unit`, `npm run build` y `npm audit --audit-level=high`, sin secretos, sin variables de entorno y sin el modelo real, con caché de npm y un tiempo límite de 15 minutos. La prueba HT-29 (`scripts/harness/test/ci-quality.test.ts`) fija la lista y el orden de los pasos.

## 2. Documentación actualizada

`docs/HARNESS_SPEC.md` v1.10: §10 con los siete pasos de `quality.yml`; §12 con HT-29 modificado y HV-05 nuevo. El README no cambia: no hay scripts ni variables nuevos.

## 3. Trazabilidad

RNF-01 y SEC-16 → T1-06 → TP-02, TP-14 (HT-29). TRACEABILITY_MATRIX ya recogía T1-06 en RNF-01 y SEC-16; sin cambios. Pruebas nuevas del harness: HT-29 ampliado y HV-05.

## 4. Estado del proyecto

Ficha T1-06 con `**Estado:** hecha` y criterios marcados. Contribuye al hito H1 de F1 (IMPLEMENTATION_PLAN §3: CI obligatorio en verde y esqueleto desplegado): cumple la mitad de la CI y falta marcar `quality` como obligatorio (Dani) y el despliegue (T1-08). `changes/INDEX.md` regenerado.

## 5. Desviaciones

Dos, dentro del plan. (1) P4: tras abrir el PR 20, el run de `push` y el de `pull_request` de `quality` compartían grupo de concurrencia con cancelación y uno quedaba `cancelled` sobre el mismo commit; con `quality` obligatorio, GitHub bloquea la fusión («Merging is blocked»). El grupo ahora incluye `github.event_name`. Se descartó limitar `push` a `main` porque HT-29 y HARNESS_SPEC §12 exigen el disparo en `push` a ramas distintas de `main` y cambiaría un criterio de CHG-008 y de esta tarea. (2) Se añadió P3 (prueba con título `TP-14`, que exige HC-08) porque la comprobación de la auditoría estaba dentro de una prueba titulada `TP-02`. Ninguna cambió los criterios de aceptación. La suite completa del harness no se pudo terminar en Windows (cada prueba de `repo.test.ts` y `flow.test.ts` tarda unos 25 s); se comprobó en el job `harness-consistency` de CI.

## 6. Trabajo nuevo propuesto

- **Marcar `quality` como check obligatorio en el ruleset de `main`** (CA-8, VER-09, HV-04): lo hace Dani en GitHub; HV-04 (PR de prueba con fallos a propósito) sigue pendiente de DA-6 de CHG-008.
- **Riesgo residual de `npm audit`:** una caída del registro de npm o una vulnerabilidad nueva ajena al PR deja `quality` en rojo sin culpa del PR. Si pasa, un cambio `deps` la resuelve; no se baja el nivel.
- **Frase de HARNESS_SPEC §10** sobre los gates de otros ficheros: añadir T6-03 junto a T2-09 y T2-14 en un próximo cambio `harness`.
- **Comprobación por texto de `quality.yml`:** no detecta `permissions` a nivel de job, `if: false` ni acciones de terceros añadidas; conviene una prueba de `uses:` permitidos cuando T2-09 ensanche los workflows.
- **Suite del harness en Windows:** `repo.test.ts` y `flow.test.ts` tardan unos 25 s por prueba y no se pueden ejecutar enteras en local; valorar un cambio `harness` que acelere el repositorio de ejemplo.
- **CI sin lint, formato ni pruebas de T1-03:** ya cubierto por CHG-008 y este cambio.

## 7. Pull request

https://github.com/ec-dani/fusuma/pull/20 · `ci(harness): pipeline de CI con pruebas, build y auditoría [T1-06]`

Evidencia de HV-05 (run 50848841215, `gh run view`):

```text
✓ t1-06-ci-pipeline quality · 50848841215
Triggered via push about 14 minutes ago

JOBS
✓ quality in 37s (ID 156940176331)

ANNOTATIONS
```

Pasos del job `quality` (`gh api …/jobs/156940176331`): 4 Instalar dependencias, 5 Tipos, 6 Lint, 7 Formato, 8 Pruebas unitarias, 9 Build, 10 Auditoría de dependencias, todos `success`.
