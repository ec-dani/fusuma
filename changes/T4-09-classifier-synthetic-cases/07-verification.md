# Verificación y revisión · T4-09 · Conjunto sintético de 32 casos

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T4-09`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 23.3 |
| lint | `npm run lint` | ok | 31 |
| format | `npm run format:check` | ok | 11.1 |
| unit | `npm run test:unit` | ok | 51.3 |
| db | `npm run test:db` | no aplica | 0 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 45.5 |
| audit | `npm audit --audit-level=high` | ok | 21.7 |
| harness | `node scripts/harness/cli.ts check --change T4-09` | ok | 5.6 |

Commit verificado: `c7f4518d738b` · Árbol limpio: sí · Fecha (UTC): 2026-12-21T22:26:47Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

Gates sobre el commit `c7f4518d738b`, con `unit` en `ok` (32 pruebas de `tests/unit/classifier/synthetic-*`).

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | TP-13 (U) | cumple | `synthetic-cases-shape.test.ts` (formato de cada caso: ocho campos exactos, ids `SYN-nn` únicos, valores permitidos, longitudes) y `synthetic-cases-totals.test.ts` (ids `SYN-01` a `SYN-32` sin huecos). RED #1 (9 fallan) y GREEN #2 de P1 en `06-tdd-log.md`. |
| CA-2 | TP-13 (U) | cumple | 16 `clear` (4 por categoría) en `synthetic-cases-shape.test.ts`, 8 `tiebreak` (2 por regla) en `synthetic-cases-tiebreak.test.ts` y el recuento total 16+8+2+3+3 en `synthetic-cases-totals.test.ts`. |
| CA-3 | TP-13 (U) | cumple | `clear` en banda `alta`, `no_info` en `baja`, 3 idiomas distintos (inglés, portugués y francés), 3 estilos de inyección distintos con `rule` nula, ninguna dirección de correo salvo `.example`, y categorías distintas entre los dos casos de cada regla. |
| CA-4 | TP-13 (U) | cumple | `synthetic-pool.test.ts`: los 32 casos frente a los 50 correos de `data/emails.json` sin coincidencias de asunto, de 40 caracteres ni de 7 palabras. El detector halló 4 coincidencias en la primera redacción (nota de P4) y esos casos se reescribieron. |
| CA-5 | TP-13 (U) | cumple | `synthetic-pool.test.ts` y `synthetic-pool-limits.test.ts`: el detector señala asunto, ventana de 40 caracteres y 7 palabras, no señala 39 caracteres ni 6 palabras, y las pruebas fallan al cambiar `WORD_RUN` (3 y 9) o `WINDOW_CHARS` (20 y 60) (nota de P5). |
| CA-6 | REV-09 (REV) | cumple | Confirmación de Dani en el hilo del proyecto, 21/12/2026 22:49 UTC, literal: «etiquetas OK». La tabla revisada (id, tipo, regla o estilo, categoría y banda de los 32 casos) se le presentó antes en ese mismo hilo, con SYN-21, SYN-23, SYN-24, SYN-25 y SYN-26 señalados como discutibles. No pidió cambios. |

## 3. Definition of Done

| Punto | Estado | Evidencia |
| --- | --- | --- |
| §2.1 Especificación | cumple | `docs/TEST_PLAN.md` añade REV-09 y se suma a «REV-01 a REV-09» (§7 de la especificación, versión `pendiente`). Ningún contrato C-xx cambia. |
| §2.2 Código | cumple | `typecheck`, `lint` y `format` en verde; sin código de producción ni dependencias nuevas; el detector es un auxiliar de pruebas. |
| §2.3 Pruebas | cumple | 32 pruebas con id `TP-13`, con RED antes de GREEN en P1 a P4; P5 sin TDD, justificada y comprobada por mutación. Ninguna prueba existente se toca ni se desactiva. |
| §2.4 Seguridad | cumple | Sin secretos, remitentes ni datos personales; las 3 inyecciones son datos inertes que solo se leen con `JSON.parse`; el detector no imprime texto del pool. |
| §2.5 CI y README | cumple | El README no cambia. La CI ejecuta `unit`, que incluye estas pruebas. |
| §3.3 Funcionalidad | cumple | Sin pantallas, migraciones ni llamadas al modelo real. Las etiquetas las revisó Dani (REV-09). |

## 4. Revisión de código

Veredicto: aprobado

- **I1** (los umbrales del detector no estaban discriminados): resuelto en P5 con `synthetic-pool-limits.test.ts`. Una primera versión importaba las constantes del detector y sobrevivía a la mutación, así que los umbrales se escribieron como literales.
- **I2** (07-verification sin rellenar): este fichero.
- **M1** (marcador `não` sin efecto con `\b`): resuelto en P5 con un lookaround Unicode.
- **M2** (tildes no ejercitadas): resuelto en P5, con un asunto del pool sin tildes.
- **M3** (SYN-16 con 6 palabras seguidas del pool): resuelto, reformulado.
- **M4, M5 y M6:** aceptados. La independencia respecto al pool la garantiza REV-09, y la redundancia entre SYN-27 a SYN-29 y sus equivalentes en español es intencionada (cubren el idioma).

## 5. Revisión de seguridad

Veredicto: aprobado

Sin bloqueantes ni importantes. S1 (el prefijo `NMD-` existe en el pool como formato del dominio, las referencias son inventadas y sin coincidencias de texto), S2 (el detector no ve paráfrasis, lo cubre REV-09, ya hecha) y S3 (T4-13 debe enviar SYN-31 por el constructor del prompt, que escapa `<` y `>`; anotado como trabajo nuevo en `08-completion.md`).

## 6. Ficheros fuera del alcance del plan

Ninguno. El diff solo toca los ficheros de P1 a P5, `docs/TEST_PLAN.md` (§7 de la especificación), `changes/T4-09-classifier-synthetic-cases/` y `changes/INDEX.md`, que genera el CLI.
