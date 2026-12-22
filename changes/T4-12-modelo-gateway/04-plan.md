# Plan · T4-12 · Elección del modelo (D-07)

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza `state.md`. El progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Cuatro tareas pequeñas y en serie, todas en `src/server/classifier/`, la configuración de ejemplo y el README, sin dependencias de otros cambios (T4-01, T4-02 y T4-06 están fusionadas). P1 hace el cambio de comportamiento con TDD: la opción fija y su envío en la llamada. P2 fija con una prueba que el 400 del Gateway ya es `config_error` (sin código nuevo). P3 pone el valor del modelo en `.env.example` con una prueba contra el esquema. P4 escribe el README. Nunca se llama al modelo real: se usan modelos simulados de AI SDK (`ai-classification` §5). La evaluación con el modelo real (T4-13) y la clave del Gateway son de Dani y quedan fuera.

## 2. Tareas

### P1 · Opción del Gateway fija y enviada en cada llamada

- **Depende de:** —
- **Ficheros:** `src/server/classifier/provider-options.ts`, `tests/unit/classifier/live-purity.test.ts`, `tests/unit/classifier/live-call.test.ts`
- **Pruebas:** AT-06 (CA-1, CA-2)
- **Comando:** `npm run test:unit -- tests/unit/classifier/live-purity.test.ts tests/unit/classifier/live-call.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** RED: «AT-06 provider-options.ts no importa nada y fija gateway.disallowPromptTraining a true» (sustituye a la comprobación «vacío por defecto», que deja de ser cierta por CA-1) y «AT-06 la llamada a generateText lleva providerOptions con gateway.disallowPromptTraining true y ningún parámetro de muestreo». GREEN con `PROVIDER_OPTIONS = { gateway: { disallowPromptTraining: true } }`; `live.ts` ya lo envía y no cambia.

### P2 · El 400 del Gateway detiene el lote

- **Depende de:** P1
- **Ficheros:** `tests/unit/classifier/live-errors.test.ts`
- **Pruebas:** AT-09 (CA-3)
- **Comando:** `npm run test:unit -- tests/unit/classifier/live-errors.test.ts`
- **TDD:** no aplica: la regla 6 de AI_SPECIFICATION §7 ya traduce el 400 a `config_error`; la prueba fija ese comportamiento sin código de producción (DD-2)
- **DoD:** §2, §3.3
- **Hecho cuando:** «AT-09 un 400 del Gateway es config_error, no copia el mensaje del error, no se reintenta y detiene el lote» pasa; si no pasara, es un hallazgo y se vuelve a la especificación.

### P3 · Valor del modelo en la configuración de ejemplo

- **Depende de:** —
- **Ficheros:** `.env.example`, `tests/unit/config/env-example.test.ts`
- **Pruebas:** AT-43 (CA-4)
- **Comando:** `npm run test:unit -- tests/unit/config/env-example.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** RED: «AT-43 .env.example fija CLASSIFIER_MODEL a openai/gpt-5-mini y cumple el esquema en modo live». GREEN con la línea `CLASSIFIER_MODEL=openai/gpt-5-mini` y ningún otro valor ni secreto en el fichero.

### P4 · README: modelo elegido y motivo

- **Depende de:** P1, P3
- **Ficheros:** `README.md`
- **Pruebas:** VER-03 (anotación)
- **Comando:** `npm run format:check`
- **TDD:** no aplica: documentación sin comportamiento que probar
- **DoD:** §2.5
- **Hecho cuando:** la sección «Modelo elegido y motivo» nombra `openai/gpt-5-mini`, el motivo y la condición de no entrenar con los datos, dice que la validación la hace T4-13 y anota el límite de gasto como pendiente de Dani (VER-03).

## 3. Orden y paralelismo

P1 → P2 → P4, con P3 antes de P4. P3 no toca los ficheros de P1 y podría ir en paralelo, pero el cambio usa una sola tarea en curso.

## 4. Riesgos del plan

- **El 400 de P2 ya puede dar otro código** (por ejemplo, si `translateError` leyera mal el estado): sería un fallo real de la regla 6 y se corregiría con RED en un cambio aparte o con una tarea añadida.
- **Cambiar `AT-06 «vacío por defecto»`** afecta a una prueba existente: está dicho en CA-1 y es parte de lo aprobado, no una relajación.
- **El proveedor del modelo no cumple la condición:** se descubre en T4-13; si ocurre se vuelve a elegir modelo, no se quita la opción.

## 5. Definition of Done aplicable

§2 completo y §3.3 (clasificador), con `security_review: required` por tocar `src/server/classifier/`. La ficha de T4-12 queda parcial por las acciones de Dani (DA-1).

## 6. Revisión previa

Pendiente: pasar el subagente `spec-reviewer` antes de solicitar la aprobación.
