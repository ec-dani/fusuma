# Impact analysis · T1-06 · Pipeline de CI

> Fase 2. Qué toca el cambio, con ids y secciones concretas.

## Requisitos

RNF-01 (TypeScript estricto, TP-02) y SEC-16 (dependencias vigiladas, TP-14): `npm audit --audit-level=high` pasa a ejecutarse en CI, y también `test:unit` y `build`, que protegen DEFINITION_OF_DONE §2.2 y §2.3. No cambia ningún RF, RN ni INV.

## Arquitectura

ARCHITECTURE §8 y HARNESS_SPEC §10. Se amplía `.github/workflows/quality.yml` (job `quality`), no se crea un fichero nuevo, por la DA-1 aprobada de CHG-008. DM-06 pedía un fichero por job; aquí sigue habiendo un solo job, así que se respeta el espíritu: nadie edita el mismo fichero en paralelo salvo las tareas de CI que lo extiendan en orden (T2-09, T2-14 y T6-03 usan sus propios ficheros). No toca `src/`.

## Modelo de datos

No aplica: sin tablas, funciones ni migraciones.

## Seguridad

SEC-16: la CI no usa secretos reales ni llama al modelo real. Los tres pasos nuevos no necesitan variables de entorno: `test:unit` corre sin Supabase ni modelo, `build` compila sin variables (README), y `npm audit` solo consulta el registro de npm con el lockfile. El workflow mantiene `permissions: contents: read` y `persist-credentials: false`. El `npm audit` hace una petición de red al registro público; no envía código ni secretos. Riesgo: una vulnerabilidad nueva en una dependencia pone en rojo todos los PR sin que ellos la hayan causado (R-A). Revisión de seguridad: no obligatoria (`security_review: not-required`; no toca `supabase/**`, acciones, `proxy.ts` ni el clasificador).

## Clasificador IA

No aplica: el cambio no toca el prompt, el esquema ni el modelo. Ninguna prueba que corre en CI llama al modelo real (las pruebas unitarias usan el clasificador falso, C-07).

## Funcionalidades afectadas

Ninguna del usuario. Para el equipo: cada push y PR tarda más (unas decenas de segundos más) y puede fallar por pruebas, build o auditoría. Las pruebas del harness (`scripts/harness/test/`) siguen en verde; `ci-quality.test.ts` (HT-29) pasa a exigir la lista ampliada de pasos.

## Dependencias y contratos

- **T1-03** (lint y `format:check`) y **CHG-008** (`quality.yml`): fusionados en `main`.
- **T1-04** (Vitest y `test:unit`): fusionada.
- **T1-05** (configuración): fusionada; el build no depende de variables.
- Contratos C-xx: ninguno.
- Posterior: T2-09 añade los gates de base de datos y T2-14 los e2e, en ficheros propios.

## Riesgos

- R-A: `npm audit --audit-level=high` falla por una vulnerabilidad ajena al PR. Mitigación: se comprueba en local y en el primer run remoto; si falla en `main`, se resuelve con un cambio `deps` aparte, nunca relajando el nivel.
- R-B: `test:unit` incluye pruebas que lanzan ESLint y Prettier sobre todo el repositorio (T1-03) y pueden ser lentas en el runner. Mitigación: tienen tiempo límite de 60 a 120 s y el job tiene `timeout-minutes`; se vigila la duración en el primer run.
- R-C: `next build` puede necesitar red (fuentes) o variables. Mitigación: ya se ejecuta sin variables en `verify`; se confirma en el runner.
- R-D: el check no protege si no es obligatorio en `main`. Mitigación: lo marca Dani (VER-09) y se anota en `08-completion.md`.
- R-E: usar caché de npm no cachea `.next`; el build en frío es más lento. Aceptado, no hay tiempo límite relevante.

## Skills aplicadas

`dev-flow` (nivel completo por ser tipo `harness`), `sdd-workflow` (ids y trazabilidad), `tdd-workflow` (la prueba de HT-29 antes del workflow).
