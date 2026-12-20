# Impact analysis · CHG-006 · Reverificar un cambio en done con el PR sin fusionar

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

- HARNESS_SPEC §3.2: `done` hoy es terminal (`done --> [*]`). El cambio añade una vuelta desde `done` mientras el PR no esté fusionado. HR-03 se mantiene: la fase solo la cambia el CLI.
- HARNESS_SPEC §4.3 y HC-06: la aprobación no cambia; el cambio extiende a `done` lo que CHG-005 hizo cumplible en `completion`.
- HC-09: su regla no se relaja; hoy ya se evalúa en `done` (`atLeast(phase, 'completion')`) y su ayuda en `done` propone `verify`, que es imposible. Solo cambia la ayuda.
- HC-11 (enlace del PR en `08-completion.md`) y HC-20 (`done` para fusionar): sin cambios. Al volver a `done` con `advance`, HC-11 se vuelve a comprobar sobre el `08-completion.md` conservado.
- HC-01: el historial con la fila nueva debe seguir siendo válido.
- HT-27 (CHG-005) afirma hoy que `back` falla desde `done` con HC-01: esa expectativa cambia para un `done` sin fusionar y se mantiene para uno ya fusionado.
- §6 (fila de `back`) y §7 (hook de escritura): en `done` el hook deniega `changes/` («cambio cerrado»); tras `back` el cambio está en `verification` y rigen sus zonas de hoy, sin tocar `zones.ts`.
- HR-25 (push y PR): `verification` y `done` ya están en `APPROVED_PHASES`; el push del merge de `main` y del bloque nuevo sigue permitido. Sin cambios.
- No aplica a RF, RNF, RN ni INV del producto: el cambio es del harness.

## Arquitectura

- `scripts/harness/lib/model.ts`: fila nueva en `TRANSITIONS`.
- `scripts/harness/cli.ts`: `cmdBack` acepta `done` con la guarda «PR sin fusionar» y su mensaje; ayuda del CLI.
- `scripts/harness/lib/checks.ts`: la ayuda de HC-09 en `done` propone `back`.
- Pruebas en `scripts/harness/test/flow.test.ts` (y `helpers.ts` si hace falta).
- `transition` no sobrescribe artefactos existentes: `07` y `08` se conservan.
- No aplica a ARCHITECTURE §4 ni a ninguna AD del producto.

## Modelo de datos

No aplica: no toca Supabase, migraciones ni RLS.

## Seguridad

No aplica a ningún SEC del producto. Dentro del harness, el riesgo es usar `back` para reabrir un cambio ya fusionado y escribir de nuevo en su carpeta; la guarda de DA-3 lo impide, y en `main` el hook ya deniega cualquier escritura. `security_review` no es obligatoria: no toca `SENSITIVE_GLOBS` ni un SEC crítico.

## Clasificador IA

No aplica: no toca el clasificador.

## Funcionalidades afectadas

- `back <id>` desde `done` con el PR sin fusionar: vuelve a `verification` (DA-2). Desde un `done` ya fusionado, falla con HC-01.
- Mensajes de HC-09 en `done`: proponen `back <id>`, `verify <id>` y `advance` hasta `done`.
- Pruebas que deben seguir en verde: TP-19 entera (HT-01 a HT-27); HT-27 ajusta solo su caso `done`.
- Instrucciones: skill `dev-flow` («Después de la aprobación», paso 6, y «Cambios de rumbo»), skill `verification` si cita el caso, `docs/process/DEV_FLOW.md` §6 y HARNESS_SPEC §3.2, §4.3, §6 y §12.

## Dependencias y contratos

- Depende de CHG-005 (PR 9) y CHG-004 (PR 7), fusionados en `main`.
- No usa ni cambia contratos C-01 a C-10.
- Desbloquea T2-01 (PR 11), que lo aplicará en su worktree tras integrar `main` con este cambio.
- Posible choque: `chg-003-docs-version-lanes` (no fusionada) toca `docs/HARNESS_SPEC.md`; si entra antes, se integra y se ajusta la línea `Estado`.

## Riesgos

- Nuevo: `back` sobre un cambio ya fusionado en otra rama o worktree antiguo. Mitigación: la guarda de DA-3 mira el `state.md` del cambio en la rama base.
- Nuevo: la rama base local está desactualizada y no ve la fusión. Mitigación: el mensaje pide `git fetch`; aunque pase, el cambio no puede volver a `main` sin PR (protección de rama) y el hook deniega escribir en `main`.
- HR-44 (coste de las reglas): una fila más en una tabla y una guarda; sin comando nuevo.

## Skills aplicadas

- `dev-flow`: paso 6 de cierre (PR y `advance` a `done`) y «Cambios de rumbo», que es donde aparece el hueco.
- `sdd-workflow`: citas por sección e id; versión de HARNESS_SPEC y DEV_FLOW subida por ser un cambio `harness`.
- No aplican `supabase-security` ni `ai-classification`.
