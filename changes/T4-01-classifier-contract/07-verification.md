# Verificación y revisión · T4-01 · Contrato del clasificador

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T4-01`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 12.9 |
| lint | `npm run lint` | ok | 13.5 |
| format | `npm run format:check` | no disponible | 0 |
| unit | `npm run test:unit` | ok | 7.3 |
| db | `npm run test:db` | ok | 4.4 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 26.3 |
| audit | `npm audit --audit-level=high` | ok | 9 |
| harness | `node scripts/harness/cli.ts check --change T4-01` | ok | 2 |

Commit verificado: `aba93e8815f8` · Árbol limpio: sí · Fecha (UTC): 2026-12-20T23:40:25Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

Todas las pruebas están en `tests/unit/classifier/` y corren en el gate `unit` de la ejecución de §1 (commit `aba93e8815f8`).

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | TP-22 `contract-input.test.ts` (copia de claves y 4 `@ts-expect-error`) | Cumple | Gates `unit` y `typecheck` |
| CA-2 | TP-22 `contract-errors.test.ts` (seis códigos en orden y tipo derivado) | Cumple | Gate `unit` |
| CA-3 | TP-22 `contract-errors.test.ts` (reintentables) | Cumple | Gate `unit` |
| CA-4 | TP-22 `contract-errors.test.ts` (solo `config_error` detiene el lote) | Cumple | Gate `unit` |
| CA-5 | TP-22 `contract-messages.test.ts` (seis mensajes y ≤ 500 caracteres) | Cumple | Gate `unit` |
| CA-6 | TP-22 `contract-result.test.ts` (`expectTypeOf` de todos los tipos y guarda `isClassificationSuccess`) | Cumple, con la salvedad de §4 (I1) | Gates `unit` y `typecheck` |
| CA-7 | TP-22 `contract-purity.test.ts` (único especificador `../../domain/categories`, sin `require(` ni `import(`) | Cumple | Gate `unit` |

## 3. Definition of Done

- §2 (común): pruebas con id en el título, camino de error cubierto (los seis códigos), ninguna prueba existente relajada, sin logs ni secretos: cumple (revisión de §4 y §5). Especificación actualizada: AI_SPECIFICATION §1.1 y §7 y TEST_PLAN TP-22, con versión «pendiente» según la regla de carriles (§2.1). README: no aplica, no cambian arranque, scripts ni variables.
- §3.3 (clasificador): sin `next/*` ni `server-only` (CA-7); al clasificador solo llegan asunto y cuerpo (CA-1); respuesta inválida fuera de logs y tablas (DD-5, CA-5). El prompt, el esquema y el modelo no cambian: no hace falta AT-38.
- §3.6 (evaluación con el modelo real): no aplica, no se toca el prompt, el esquema ni el modelo.
- Dependencias: ninguna nueva. Contratos: C-04 usado sin cambios; C-06 creado y congelado al fusionar; C-05 sin cambios (DA-5).

## 4. Revisión de código

Veredicto: aprobado

Sin bloqueantes. Hallazgos:

- **I1 (importante):** la prueba de CA-6 no demuestra que `isClassificationSuccess` estreche el tipo, porque los dos valores ya están estrechados por asignación. La guarda está bien tipada en `contract.ts`. No se corrige aquí: una tarea hecha no se reabre (HC-19) y una prueba que pasa a la primera no es un RED. Queda anotado con `note` y en `08-completion.md` §6 para T5-01, que la usa sobre una unión sin estrechar y la valida con `typecheck`.
- **I2:** los hashes de plan y documentos de `05-approval.md` van vacíos. Es el comportamiento del CLI con la aprobación por terminal; no es un defecto del cambio.
- **M2:** `EXPECTED` repite los mensajes del contrato; es aceptable porque CA-5 pide igualdad con la tabla de §7.
- **M3:** `NOT_RETRYABLE` con `includes` es correcto; una comprobación exhaustiva en compilación sería opcional.

## 5. Revisión de seguridad

Veredicto: aprobado

Sin bloqueantes ni importantes. Cumplen RF-07 (`toClassifierInput`), RN-09 y SEC-13 (el error solo admite códigos y cifras; los mensajes son una tabla fija), SEC-10 en lo que toca al contrato, la pureza de importaciones y que las pruebas no usan el modelo real ni secretos. Avisos para tareas siguientes:

- **S1:** `CLASSIFIER_ERROR_MESSAGES` es `as const` pero no se congela en ejecución; T4-05 y T4-06 la usan solo de lectura.
- **S2:** `retryAfterMs` viene de una cabecera externa y el contrato lo deja sin acotar. T4-06 debe acotarlo antes de esperar y probarlo.
- **S3:** `reason` es texto del modelo. T4-05 lo valida con Zod antes de construir el éxito y la interfaz lo pinta siempre escapado.

## 6. Ficheros fuera del alcance del plan

Ninguno. Los cambios en `docs/AI_SPECIFICATION.md` y `docs/TEST_PLAN.md` son los de la §7 de la especificación; `changes/INDEX.md` y los ficheros de `changes/T4-01-classifier-contract/` los escribe el CLI o son del cambio.
