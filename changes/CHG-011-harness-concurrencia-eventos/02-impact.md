# Impact analysis · CHG-011 · CI: la concurrencia del workflow harness distingue push y pull request

> Fase 2. Qué toca el cambio, con ids y secciones concretas.

## Requisitos

HARNESS_SPEC §10: `harness-consistency` y `harness-ready` son «check obligatorio en `main`»; hoy no pueden serlo con fiabilidad. DEFINITION_OF_DONE §2.5 (CI en verde). No cambia ningún RF, RN, INV ni RNF.

## Arquitectura

Solo `.github/workflows/harness.yml` (una línea de `concurrency.group`) y una prueba del harness en `scripts/harness/test/ci-quality.test.ts`. Mismo patrón que `quality.yml` y `db.yml` (un fichero de workflow por job, DM-06). No toca `src/`.

## Modelo de datos

No aplica: sin tablas, funciones ni migraciones.

## Seguridad

No aplica a SEC: el workflow mantiene `permissions: contents: read`, sin secretos y sin variables nuevas. La expresión `github.event_name` no es una entrada controlada por el usuario. Revisión de seguridad: no obligatoria (`security_review: not-required`).

## Clasificador IA

No aplica: el cambio no toca el contrato, el prompt, el esquema ni el modelo del clasificador.

## Funcionalidades afectadas

El workflow `harness`: un push y un `pull_request` de la misma rama pasan a ser grupos distintos y ya no se cancelan entre sí; dos pushes seguidos siguen cancelándose (`cancel-in-progress`). Más runs simultáneos de `harness` por rama (como ya ocurre con `quality` y `db`). Pruebas que deben seguir en verde: HT-29 y HT-30 (`quality.yml` y `db.yml`) y la suite del harness (TP-19).

## Dependencias y contratos

- Ninguna tarea del backlog. Contratos C-01 a C-10: ninguno.
- Choques con cambios en curso (IMPLEMENTATION_PLAN §6.4): CHG-009 y CHG-010 también editan `docs/HARNESS_SPEC.md` (línea `Estado` y tabla HT/HV). Este cambio se fusiona antes y usa los primeros ids libres de la serie HT y HV; CHG-009 tendrá que renumerar los suyos si chocan con los de `main` al integrar `main`.

## Riesgos

- R-A: el arreglo no es la única causa de los rojos. Mitigación: validación manual con un PR real (especificación); si falla por otra cosa, se anota como trabajo nuevo y no se hacen obligatorios los checks.
- R-B: más minutos de CI por runs que antes se cancelaban. Aceptado: `quality` y `db` ya funcionan así.
- R-C: hacer obligatorio `harness-ready` antes de `done` bloquearía los PR en borrador. Es el diseño de §10 (puede estar en rojo hasta `done`); lo decide Dani al tocar el ruleset.

## Skills aplicadas

`dev-flow` (nivel completo por ser tipo `harness`), `sdd-workflow` (ids HT/HV), `tdd-workflow` (la prueba antes del cambio del workflow).
