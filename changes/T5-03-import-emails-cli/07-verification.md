# Verificación y revisión · T5-03 · CLI `import:emails`

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T5-03`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 10.8 |
| lint | `npm run lint` | ok | 11.7 |
| format | `npm run format:check` | ok | 4.8 |
| unit | `npm run test:unit` | ok | 38.9 |
| db | `npm run test:db` | ok | 282.3 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 16.1 |
| audit | `npm audit --audit-level=high` | ok | 5.4 |
| harness-tests | `node --test (sin pruebas afectadas)` | no aplica | 0 |
| harness | `node scripts/harness/cli.ts check --change T5-03` | ok | 1.8 |

Commit verificado: `4fd605a008af` · Árbol limpio: sí · Fecha (UTC): 2026-12-22T17:09:58Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

<!-- RELLENAR: cada CA de la especificación, la prueba que lo demuestra y su resultado en la última ejecución (gate y commit). -->

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | AT-04 CLI: construye su cliente de sistema, importa con el servicio y sale con 0 | pasa | gate unit/db en `e979ba5`; `tests/unit/scripts/import-emails.test.ts` |
| CA-2 | AT-04 CLI: un config_error del servicio imprime el informe, avisa y sale con 1 (y fallidos sin corte salen con 0) | pasa | gate unit/db en `e979ba5`; mismo fichero |
| CA-3 | AT-04 CLI: un entorno incompleto nombra las variables sin valores y sale con 2 | pasa | gate unit/db en `e979ba5`; mismo fichero |
| CA-4 | AT-04 CLI: un error del servicio o una excepción dan un mensaje genérico y salen con 2 | pasa | gate unit/db en `e979ba5`; mismo fichero |
| CA-5 | AT-04 CLI: la salida no contiene asuntos, cuerpos ni direcciones de los correos | pasa | gate unit/db en `e979ba5`; mismo fichero |
| CA-6 | AT-04 CLI con la base: sobre una base vacía deja los mismos tickets y el mismo informe de recuentos que el servicio de la acción | pasa | gate db en `e979ba5` (con el candado); `tests/db/tickets/import-cli.test.ts` |
| CA-7 | AT-04 CLI: package.json define import:emails y el README documenta su uso, variables y códigos de salida | pasa | gate unit/db en `e979ba5`; `tests/unit/scripts/import-emails-docs.test.ts` |

## 3. Definition of Done

Lista común (DEFINITION_OF_DONE §2):

- 2.1 Alcance: cumple los siete criterios de la especificación y no incluye trabajo de otra tarea; no cambia ningún contrato (C-10 se consume tal cual) ni documento de `docs/`.
- 2.2 Calidad: typecheck, lint y formato en verde (gates en `e979ba5`); sin `any` ni `@ts-ignore`; sin `console.log` (solo `console.error` del manejador fatal, como `eval-classifier.ts`, con el nombre del error y sin su mensaje); ninguna dependencia nueva (`@supabase/supabase-js` ya era dependencia); identificadores en inglés y textos en español.
- 2.3 Pruebas: las siete pruebas listadas están escritas y en verde con título que empieza por `AT-04`; hay pruebas de error (entorno inválido, `invalid_input`, `database_error`, excepción, corte por `config_error`); ninguna prueba existente desactivada (HC-13); ninguna llama al modelo real: usan el clasificador falso y dobles. P2 y P3 usan RED con expectativa invertida o fallo por falta de código, registrado en `06-tdd-log.md`.
- 2.4 Seguridad: ningún secreto en el diff (HC-18; la clave de prueba es `sb_secret_test123`); el entorno se valida con Zod por `parseAppConfig` y el pool y los correos por el servicio; las pruebas comprueban que la clave, los asuntos, los cuerpos y las direcciones no salen por stdout ni stderr; los mensajes de error son genéricos.
- 2.5 Integración: PR con plantilla en `completion`; CI al abrir el PR; revisión por subagentes de contexto limpio (§4 y §5); título de fusión `feat(import): … [T5-03]`; README actualizado con el uso, las variables y los códigos de salida.

Por tipo (§3 del tipo «script/CLI»): no aplica la sección de migraciones, acciones ni pantallas; el script no importa `server-only` ni `next/*` (CA-1) y construye su propio cliente de sistema (AD-05).

## 4. Revisión de código

<!-- RELLENAR: veredicto del subagente code-reviewer (aprobado / cambios necesarios), hallazgos por severidad y cómo se resolvió cada bloqueante. Formato del veredicto: «Veredicto: aprobado». -->

## 5. Revisión de seguridad

<!-- RELLENAR: veredicto del subagente security-reviewer si state.md dice security_review: required. Si no, «No aplica: <motivo>». -->

## 6. Ficheros fuera del alcance del plan

Ninguno. Los seis ficheros de código y pruebas del diff están en los «Ficheros» de P1, P2 y P3 de la especificación: `scripts/import-emails.ts`, `tests/unit/scripts/import-emails.test.ts`, `tests/db/tickets/import-cli.test.ts`, `package.json`, `README.md` y `tests/unit/scripts/import-emails-docs.test.ts`.
