# Impact analysis · CHG-008 · CI: lint, format:check y typecheck en cada push y PR

> Fase 2. Qué toca el cambio, con ids y secciones concretas.

## Requisitos

RNF-01 (TypeScript estricto): el typecheck pasa a ejecutarse en CI (TP-02). SEC-16 y DEFINITION_OF_DONE §2.5: la CI es lo que protege `main`. No cambia ningún RF, RN ni INV.

## Arquitectura

Aplica DM-06: un fichero de workflow por job. Se crea `.github/workflows/quality.yml` con el job `quality`, independiente de `harness.yml`, para no editar el mismo fichero en paralelo. No toca `src/` ni las reglas de importación; solo hace cumplir en CI las de T1-03.

## Modelo de datos

No aplica: sin tablas, funciones ni migraciones.

## Seguridad

SEC-16 (CI sin secretos). El workflow usa `permissions: contents: read`, ningún secreto y ninguna llamada al modelo real. Ninguna acción de terceros más allá de `actions/checkout` y `actions/setup-node`, ya usadas en `harness.yml` y fijadas a la misma versión. Superficie nueva: ninguna entrada externa, el título del PR no se usa. Revisión de seguridad: no obligatoria (`security_review: not-required`; no toca `supabase/**`, acciones, `proxy.ts` ni el clasificador).

## Clasificador IA

No aplica: el cambio no toca el prompt, el esquema ni el modelo.

## Funcionalidades afectadas

Ninguna del usuario. Para el equipo: cada push y PR ejecuta un job nuevo de CI. Un PR con lint, formato o tipos rotos pasa a rojo. Las pruebas del harness (`scripts/harness/test/`) siguen en verde y se añade una prueba nueva del harness (id propuesto en la especificación).

## Dependencias y contratos

- **T1-03** (lint y `format:check`): PR abierto, no fusionado. Sin ese script el job fallaría; este cambio **debe fusionarse después de T1-03** (DM-08: se prepara con la dependencia en PR; se exige fusionada antes de implementation y de la verificación definitiva).
- **T1-04** (infraestructura de pruebas): ya fusionada o en PR; no se usa.
- Contratos C-xx: ninguno.
- Choque posible con **T1-06**, que escribirá en `.github/workflows/` (IMPLEMENTATION_PLAN §6.4): se resuelve con DA-1.

## Riesgos

- R-A: `npm run format:check` falla en `main` por ficheros sin formatear (ej. `changes/`, `docs/`). Mitigación: verificar con T1-03 integrado; DA-3.
- R-B: `typecheck` ejecuta `next typegen`, que puede pedir variables de entorno o red. Mitigación: se comprueba en una ejecución local limpia (`npm ci && npm run typecheck`).
- R-C: duplicar trabajo con T1-06. Mitigación: DA-1.
- R-D: el check no sirve si no es obligatorio en `main`. Mitigación: lo marca Dani (VER-09), se avisa en `08-completion.md`.

## Skills aplicadas

`dev-flow` (nivel completo por ser tipo `harness`), `sdd-workflow` (ids y trazabilidad), `tdd-workflow` (la prueba nueva antes del workflow).
