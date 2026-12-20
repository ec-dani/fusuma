# Cierre · T1-04 · Infraestructura de pruebas

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

El repositorio tiene ya un comando por nivel de prueba: `test:unit` y `test:db` con Vitest, y `test:e2e` y `test:smoke` con Playwright. La configuración sigue TEST_PLAN §2.1. Cada nivel tiene una prueba trivial «TP-20 …» en verde, y la propia configuración está cubierta por pruebas U. Desde la fusión, `verify` ejecuta los gates `unit`, `db` y `e2e`, y las tareas pueden registrar RED y GREEN. Con eso se desbloquea el carril L2 (T3-01) y también T1-05, T1-06, T1-07 y T1-10.

## 2. Documentación actualizada

| Documento | Versión | Cambio |
| --- | --- | --- |
| `docs/TEST_PLAN.md` (normativo) | Borrador v1.7 | §2.1 nueva con las convenciones de los runners y de los títulos, y la exclusión de `tests/db/schema/`. TP-20 y REV-08 en §3.2, y lista de salida en §10 |
| `docs/ARCHITECTURE.md` (normativo) | Borrador v1.4 | §4: `tests/smoke/` y los tres ficheros de configuración |
| `docs/TASK_BREAKDOWN.md` (registro) | Borrador v1.6 | Ficha de T1-04: `**Estado:**`, criterios marcados y pruebas TP-20 y REV-08 |
| `docs/TRACEABILITY_MATRIX.md` (registro) | Borrador v1.5 | T1-04 sale de las tareas sin prueba propia (12 → 11) |
| `README.md` | — | Los cuatro comandos de prueba, `E2E_BASE_URL`, `SMOKE_BASE_URL`, cómo instalar Chromium y un enlace a TEST_PLAN §2.1 |

## 3. Trazabilidad

| Requisito | Tarea | Prueba | Evidencia |
| --- | --- | --- | --- |
| Habilitadora (TEST_PLAN §1 punto 4, §2, §9; MVP_SCOPE §6.1) | T1-04 | TP-20 (U, DB, E2E, SMOKE) | 07-verification §1 y §2 |
| TEST_PLAN §2.1 | T1-04 | REV-08 | 07-verification §2 (CA-9) |

TRACEABILITY_MATRIX no gana filas de requisito porque TP-20 y REV-08 no cubren ningún RF, RNF ni SEC. Solo cambia la tabla de tareas sin prueba propia.

## 4. Estado del proyecto

- La ficha de T1-04 en TASK_BREAKDOWN dice `**Estado:** hecha el 20/12/2026`, con el PR.
- `changes/INDEX.md` regenerado con `index`.
- **Hito H1** (IMPLEMENTATION_PLAN §3): T1-04 contribuye, pero H1 no queda cumplido. Siguen pendientes T1-03, T1-05 a T1-08 y T1-10.
- **Carriles** (MVP_SCOPE §6.3): con T1-04 en `main`, L2 puede implementar T3-01. Lo siguiente en L3 es T1-05.

## 5. Desviaciones

- **RED de P1 y P2.** Con Vitest, el harness exige su informe y no admite un script inexistente como RED. Por eso el RED se registró con el script y una configuración mínima ya escritos. Tres pruebas no llegaron a verse fallar: la trivial U, el `include` de `unit` y la prueba DB «sin abrir conexión». En P5, con Playwright, el script ausente sí se aceptó por el código de salida. Detalle en 07-verification §3 y en la bitácora.
- **Prueba DB de P2.** Comprueba además `fileParallelism: false` (CA-2, «en serie»), porque una prueba trivial sola no podía fallar. P3 repite esa aserción en la prueba U de configuración.
- **CA-11.** Hoy solo está comprobado en la configuración. `tests/db/schema/` aparecerá cuando se fusione T2-01.

## 6. Trabajo nuevo propuesto

| Propuesta | Motivo | Referencias | Quién |
| --- | --- | --- | --- |
| Migrar las pruebas `node --test` de T2-01 en `tests/db/schema/` al proyecto `db` de Vitest y quitar la exclusión `tests/db/schema/**` de `vitest.config.ts` | Así no hay dos formas de probar la base de datos. Lo pidió Dani el 20/12/2026 | DA-5 · TEST_PLAN §2.1 | T2-08 o T2-10 (L1) |
| Repetir `npx vitest list --project db` después de rebasar sobre T2-01 | Para demostrar con ficheros reales la parte de comportamiento de CA-11 | CA-11 · 07-verification §2 | La primera tarea de L3 tras la fusión de T2-01 |
| Quitar las aserciones no nulas `!` de las pruebas de TP-20, o justificarlas con un comentario | Lo exige coding-standards §3. No se pudo corregir aquí: tras `back`, HC-19 no deja reabrir tareas `done` | I2 de la revisión · 07-verification §4 | Siguiente tarea de L3 que toque esas pruebas, o un cambio `chore` |
| Que el harness admita como RED un script inexistente también con Vitest, o que documente cómo hacer RED en tareas de configuración | Las tareas que crean un runner o un script no pueden hacer un RED de comportamiento | HARNESS_SPEC §6.1 · I1 de la revisión | Cambio `harness` (CHG) |
| Reabrir una tarea `done` después de `back` | Ya lo propuso T1-09. Aquí impidió corregir I2 | HC-19 · `changes/T1-09-harness-kit/08-completion.md` §6 | Cambio `harness` (CHG) |
| Cargar `vitest.config.ts` como ESM, renombrándolo a `.mts` o declarando `"type": "module"` | Vite avisa de que `configLoader: 'native'` será el valor por defecto y de que este fichero se carga como CommonJS | Aviso de `vitest list` · R-14 | Cambio `chore` antes de actualizar Vite |
| Instalar Chromium en el runner de CI (`npx playwright install --with-deps chromium`) | El gate `e2e` lo necesita | TEST_PLAN §2 | T1-06 |

## 7. Pull request

[#5](https://github.com/ec-dani/fusuma/pull/5): `chore(tests): infraestructura de pruebas con Vitest y Playwright [T1-04]`. Fusión squash; la hace Dani.
