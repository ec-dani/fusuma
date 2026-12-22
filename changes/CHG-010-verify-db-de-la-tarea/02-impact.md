# Impact analysis · CHG-010 · Verificación local: solo las pruebas de base de datos de la tarea, la suite completa en la CI

> Fase 2. Qué toca el cambio, con ids y secciones concretas.

## Requisitos

HARNESS_SPEC §6.2 (gate `db`: comando y condición de aplicabilidad) y §10 (el job `db` de T2-09 como respaldo de la suite completa). DEFINITION_OF_DONE §2.5 (CI en verde). No cambia ningún RF, RN, INV ni RNF.

## Arquitectura

`scripts/harness/lib/verify.ts` (`gateSpecs` y el gate `db`), una función pura de selección en `scripts/harness/lib/` (la de CHG-009 generalizada o una hermana, DA-7) y el parseo de `--full-db` en `scripts/harness/cli.ts`. Las pruebas del harness (`units.test.ts`, `flow.test.ts`). Documentación: HARNESS_SPEC §6.2, §6.3 y §12, y la skill `verification`. No toca `src/` ni `supabase/`.

## Modelo de datos

No aplica: no cambia tablas, funciones ni migraciones; solo decide cuáles de las pruebas existentes de `tests/db/**` se lanzan en local.

## Seguridad

No aplica a SEC: sin secretos, permisos ni RLS nuevos. El cambio reduce lo que se ejecuta en local, no lo que se exige en CI: `db` sigue siendo obligatorio en `main`. Los permisos de `git push` y `gh pr create` no se tocan. Revisión de seguridad: no obligatoria (`security_review: not-required`).

## Clasificador IA

No aplica: el cambio no toca el contrato, el prompt, el esquema ni el modelo del clasificador.

## Funcionalidades afectadas

- El gate `db` de `verify`: pasa de `npm run test:db` a `npm run test:db -- <ficheros>` con la selección, y el informe lista lo omitido.
- La condición de aplicabilidad del gate `db`: hoy se activa con `scripts/**` entero, es decir, también con `scripts/harness/**` (DA-2).
- El flujo de verificación de las tareas T3, T5 y T6: sus pruebas DB nuevas se seleccionan porque son ficheros nuevos de `tests/db/**`.
- Pruebas que deben seguir en verde: TP-19 (la suite del harness) y las de `verify` de `flow.test.ts`.

## Dependencias y contratos

- Depende de CHG-009 (gate `harness-tests`, `GateSpec.omitted`, `selectHarnessTests` y el patrón del informe de omitidos): la especificación y el plan se preparan ya, y la implementación espera a que CHG-009 esté fusionado (DM-08).
- Choque con otros cambios en `docs/HARNESS_SPEC.md` y la tabla HT/HV (IMPLEMENTATION_PLAN §6.4): CHG-009 usa HT-32, HT-33, HV-08 y v1.13; T6-03 reserva v1.14, HT-34, HT-35 y HV-09. Este cambio usa la versión v1.15 y los ids siguientes de la serie HT y HV, y renumera al integrar `main` si el orden de fusión cambia.
- Contratos C-01 a C-10: ninguno. El contrato de pruebas DB (C-02, `tests/db/harness`) no cambia; el cambio solo lo trata como un caso que obliga a ejecutar la suite completa.

## Riesgos

- R-A: una prueba DB ajena a la tarea falla solo en la CI. Mitigación: `db` es obligatorio en `main`; los casos con mayor radio de efecto (migraciones, seed, arnés, configuración de Vitest) ejecutan la suite completa en local (DA-1); el informe dice qué se dejó para la CI.
- R-B: la selección omite una prueba que sí debía ejecutarse (un import no estático o una dependencia por datos, no por código). Mitigación: la CI; se anota como cobertura asumida, igual que en CHG-009.
- R-C: abaratar la verificación local hace que las pruebas DB se descubran rotas en el PR y se gasten minutos de CI. Aceptado: es el objetivo, y el PR ya espera a `db`.
- R-D: DA-4 (HC-09 relajado) y DA-5 (`INDEX.md` solo en `main`) tocan invariantes de seguridad y de flujo; se proponen aparte para no frenar lo principal.

## Skills aplicadas

`dev-flow` (nivel completo por ser tipo `harness`), `sdd-workflow` (ids HT/HV y §7), `tdd-workflow` (la prueba antes del cambio de `verify`).
