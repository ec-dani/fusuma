# Plan · T4-01 · Contrato del clasificador

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Este fichero no cambia tras la aprobación: el progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Todo el contrato está en un fichero, `src/server/classifier/contract.ts`, sin E/S, así que todas las pruebas son unitarias (proyecto `unit` de Vitest), en `tests/unit/classifier/`, sin red ni modelo. Se empieza por la entrada, que crea el fichero; por eso la comprobación de pureza (CA-7) va en la primera tarea, cuando su RED es real: el fichero aún no existe. Después vienen los códigos con su política, los tipos de resultado (que dependen del tipo de código e importan `CategoryCode`, momento en que la prueba de pureza se amplía) y, por último, los mensajes breves.

La parte de tipos (CA-1 y CA-6) se escribe con `expectTypeOf` y `@ts-expect-error` en las mismas pruebas. La demuestra `npm run typecheck`, que corre en cada `tdd refactor` y en `verify`. El RED de esas tareas es de ejecución: falla porque el módulo o sus exportaciones de valor aún no existen. P3 añade una guarda de tipo, `isClassificationSuccess`, que da a la tarea de tipos un RED de ejecución real y sirve a T5-01 para elegir entre aplicar y registrar el fallo.

## 2. Tareas

### P1 · Entrada del clasificador y pureza del contrato

- **Depende de:** —
- **Ficheros:** `src/server/classifier/contract.ts`, `tests/unit/classifier/contract-input.test.ts`, `tests/unit/classifier/contract-purity.test.ts`
- **Pruebas:** TP-22
- **Comando:** `npm run test:unit -- tests/unit/classifier/contract-input.test.ts tests/unit/classifier/contract-purity.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-1 y CA-7 en verde, y `npm run typecheck` en verde (parte de tipos de CA-1). RED: `contract.ts` no existe (la prueba de pureza no puede leerlo y la de entrada no puede importar `toClassifierInput`). La prueba de pureza reutiliza `forbiddenImports` de `tests/unit/domain/forbidden-imports.ts`, que solo ve especificadores de `import … from` y `export … from`; por eso además busca `require(` e `import(` en el texto. En P1 el contrato no tiene importaciones; la prueba gana valor en P3, que la amplía.

### P2 · Códigos de error, política de reintento y lote

- **Depende de:** P1
- **Ficheros:** `src/server/classifier/contract.ts`, `tests/unit/classifier/contract-errors.test.ts`
- **Pruebas:** TP-22
- **Comando:** `npm run test:unit -- tests/unit/classifier/contract-errors.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-2, CA-3 y CA-4 en verde: los seis códigos en orden y `isRetryableError` y `stopsBatch` para cada uno. RED: `CLASSIFIER_ERROR_CODES` no existe.

### P3 · Tipos de resultado, contexto e interfaz

- **Depende de:** P2
- **Ficheros:** `src/server/classifier/contract.ts`, `tests/unit/classifier/contract-result.test.ts`, `tests/unit/classifier/contract-purity.test.ts`
- **Pruebas:** TP-22
- **Comando:** `npm run test:unit -- tests/unit/classifier/contract-result.test.ts tests/unit/classifier/contract-purity.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-6 en verde con `npm run typecheck`, y CA-7 sigue en verde ahora que el contrato importa `CategoryCode`. RED: la prueba construye un `ClassificationResult` y lo pasa por un clasificador de prueba que devuelve lo que recibe mediante una función de valor exportada que aún no existe (`isClassificationSuccess`, guarda de tipo por `ok`), y la prueba de pureza exige que el único especificador sea `../../domain/categories`, que aún no aparece.

### P4 · Mensajes breves de error

- **Depende de:** P3
- **Ficheros:** `src/server/classifier/contract.ts`, `tests/unit/classifier/contract-messages.test.ts`
- **Pruebas:** TP-22
- **Comando:** `npm run test:unit -- tests/unit/classifier/contract-messages.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-5 en verde: los seis mensajes exactos de AI_SPECIFICATION §7 y `<código>: <mensaje>` de 500 caracteres o menos. RED: `CLASSIFIER_ERROR_MESSAGES` no existe.

## 3. Orden y paralelismo

P1 → P2 → P3 → P4, en serie: las tres tocan `contract.ts` y dentro de un cambio va una tarea en curso cada vez. Ninguna toca ficheros de otro carril. `npm run typecheck`, `npm run lint` y el resto de gates los ejecuta `verify` en la verificación (fase 7).

## 4. Riesgos del plan

| Riesgo | Qué se hará |
| --- | --- |
| La parte de tipos de CA-1 y CA-6 no la comprueba `vitest run`. | `npm run typecheck` en cada REFACTOR y en `verify`; un fallo de tipos devuelve la tarea a GREEN. |
| Un `@ts-expect-error` que deja de ser necesario pasa en silencio a ser un error de tipos. | Es el comportamiento buscado: si el tipo dejase de rechazar el literal, `typecheck` falla por «directiva no usada». |
| La prueba de pureza depende de la utilidad de pruebas de T3-01 (`tests/unit/domain/forbidden-imports.ts`). | Se importa sin modificarla. Si una tarea futura la cambia, la prueba de este contrato se ejecuta igual en `npm run test:unit`. |
| El lint aún no tiene las reglas de arquitectura de T1-03 (imports de AI SDK fuera del clasificador). | CA-7 cubre la pureza del contrato mientras tanto. |

## 5. Definition of Done aplicable

- §2 completa. §2.1, último punto: el cambio crea C-06 y actualiza a la vez su especificación (AI_SPECIFICATION §1.1 y §7), con la versión `pendiente` según la regla de versionado por carriles.
- §3.3: sin imports de `next/*` ni `server-only` (CA-7); «al clasificador solo llegan asunto y cuerpo» (CA-1). «Dependencias inyectadas» no aplica: el contrato no tiene dependencias.
- Revisión de seguridad obligatoria: el plan toca `src/server/classifier/**`.
- Ninguna excepción de §4.

## 6. Revisión previa

`spec-reviewer` (21/12/2026): «cambios necesarios», con 2 bloqueantes y 9 observaciones, todos atendidos:

- R1: fila `timeout` de AI_SPECIFICATION §3 restaurada; el mensaje se había pegado en la tabla equivocada.
- R2: `record_classification_failure` (C-05) solo recibe el código, así que el contrato ya no construye el texto guardado. Publica `CLASSIFIER_ERROR_MESSAGES` y la composición queda para T3-07 (DA-5).
- O1, O2 y O4: tipos, límites, semántica de `retryAfterMs` y nombres de las funciones escritos en CA-6 y AI_SPECIFICATION §1.1.
- O3: el log por intento lo emite el clasificador de un intento, con el `ticketId` de un contexto que no llega al modelo (DD-7, DA-6).
- O5: la prueba de pureza busca también `require(` e `import(`, y P3 la amplía al importar `CategoryCode`.
- O6: P2 se parte en P2 (códigos y política) y P3 (tipos e interfaz); los mensajes pasan a P4.
- O7: `npm run typecheck` en el «Hecho cuando» de P1 y P3.
- O8: esta sección. O9: sin acción.
