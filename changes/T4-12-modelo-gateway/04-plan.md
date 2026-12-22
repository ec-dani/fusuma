# Plan · T4-12 · Elección del modelo (D-07)

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza `state.md`. El progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Una sola tarea con TDD, en `src/server/classifier/` (T4-01, T4-02 y T4-06 están fusionadas): la opción fija y su envío en cada llamada. Nunca se llama al modelo real: se usan modelos simulados de AI SDK (`ai-classification` §5). El resto de la ficha es documentación y se escribe en esta fase y en `completion`: README y documentos de §7 de la especificación. El 400 del Gateway no necesita tarea: ya lo prueba `live-errors.test.ts` (DD-2). La evaluación con el modelo real (T4-13), la clave del Gateway y VER-03 son de Dani y quedan fuera.

## 2. Tareas

### P1 · Opción del Gateway fija y enviada en cada llamada

- **Depende de:** —
- **Ficheros:** `src/server/classifier/provider-options.ts`, `tests/unit/classifier/live-purity.test.ts`, `tests/unit/classifier/live-call.test.ts`
- **Pruebas:** AT-06 (CA-1, CA-2)
- **Comando:** `npm run test:unit -- tests/unit/classifier/live-purity.test.ts tests/unit/classifier/live-call.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3, §3.6 (la repetición de AT-38 y el resultado en el README se aplazan a T4-13, DA-2)
- **Hecho cuando:** RED: «AT-06 provider-options.ts no importa nada y fija gateway.disallowPromptTraining a true» (reemplaza la comprobación «vacío por defecto» de `live-purity.test.ts`, que deja de ser cierta por CA-1) y «AT-06 cada llamada a generateText, también en un reintento, lleva el mismo objeto PROVIDER_OPTIONS con gateway.disallowPromptTraining true y ningún parámetro de muestreo». GREEN con `PROVIDER_OPTIONS = { gateway: { disallowPromptTraining: true } }`; `live.ts` ya lo envía y no cambia.

## 3. Orden y paralelismo

Solo P1.

## 4. Riesgos del plan

- **Cambiar `AT-06 «vacío por defecto»`** afecta a una prueba existente: está dicho en CA-1 y es parte de lo aprobado, no una relajación.
- **El proveedor del modelo no cumple la condición:** se descubre en T4-13; si ocurre se vuelve a elegir modelo, no se quita la opción.

## 5. Definition of Done aplicable

§2 completo, §3.3 (clasificador) y §3.6 (prompt, esquema o modelo; con la excepción de DA-2), con `security_review: required` por tocar `src/server/classifier/`. La ficha de T4-12 queda parcial por las acciones de Dani (DA-1).

## 6. Revisión previa

Primera pasada del `spec-reviewer`: cambios necesarios (R1 a R5). R1: `.env.example` no lleva el valor (choca con TP-21 y SECURITY_SPEC §3); se quita CA-4 y su tarea (DD-3). R2: el 400 ya está probado; se quita CA-3 y su tarea (DD-2). R3: el README se escribe en planning, no en implementación; se quita su tarea. R4: se añade DoD §3.6 con el aplazamiento a T4-13 como DA-2. R5: se corrigen AI_SPECIFICATION, FUNCTIONAL_REQUIREMENTS (RNF-03), PRODUCT_SPEC (D-07) y ARCHITECTURE (AD-11 y variable) y se listan en §7. Observaciones aplicadas: motivo con lo estimado marcado como tal, aserción de que el mismo objeto va en los reintentos, enumeración de lo que cubre la ficha. Segunda pasada: listo para aprobación, sin bloqueantes; R1 a R5 resueltos, CA-1 y CA-2 cubiertos por P1. Observaciones: AT-06 se concreta en CA-1 y CA-2 sin tocar ACCEPTANCE_TESTS; la ficha de T4-05 de TASK_BREAKDOWN («módulo vacío por defecto») se anota para la consolidación de `completion`; P1 reemplaza la prueba «AT-06 … vacío por defecto» de `live-purity.test.ts` (CA-1).
