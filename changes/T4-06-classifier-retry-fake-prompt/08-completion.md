# Cierre · T4-06 · Política de reintentos

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

Cambio agrupado `T4-06` (T4-06, T4-04 y T4-03). El clasificador gana la política de reintentos (`retry.ts`, 3 intentos con esperas de 1 s y 3 s y `retry-after` hasta 3 s), el clasificador falso programable (`fake.ts`, contrato C-07 congelado) y el prompt `clasificador-v1` con el mensaje de usuario delimitado y escapado (`prompt.ts`). Nada llama todavía al modelo real: lo hace T4-05.

## 2. Documentación actualizada

- `docs/AI_SPECIFICATION.md`: §5 «Forma en código» y §7 «Reintentos en código». `docs/TEST_PLAN.md`: TP-23 y §7 (C-07 definitivo). `docs/ACCEPTANCE_TESTS.md` §1: forma de programar el falso. `docs/IMPLEMENTATION_PLAN.md` DP-08 y `docs/TASK_BREAKDOWN.md` §1: excepción del cambio agrupado. `README.md`: «Diseño del prompt y del esquema».
- Versiones: «pendiente» (solo los cambios `docs` y `harness` suben versión).

## 3. Trazabilidad

- RF-10 y RF-38 → T4-06 → AT-08, AT-09. RF-07 y RN-03 → T4-03 → AT-06. RF-11 y RN-04 → T4-03 → AT-11, TP-13. C-07 → T4-04 → TP-23.
- TRACEABILITY_MATRIX: sin filas nuevas; ya recoge T4-03, T4-04 (infraestructura) y T4-06 para esos requisitos.

## 4. Estado del proyecto

Fichas T4-03, T4-04 y T4-06 de TASK_BREAKDOWN marcadas «hecha en el cambio T4-06». Contribuye a la fase F4 del carril L2; la fase sigue abierta (T4-05, T4-07 y siguientes). `changes/INDEX.md` regenerado.

## 5. Desviaciones

- Una novena tarea, P9, añadida al plan tras la revisión (imports exactos en las pruebas de pureza y marcador con confianza vacía); los criterios no cambiaron.
- CA-20: ningún correo del pool contiene `<` ni `>`; el escape lo prueba el correo sintético (nota en 07-verification §2).
- La comprobación de P8 pasó de `grep -L` a `grep -q` porque `grep -L` devuelve un código de salida engañoso.

## 6. Trabajo nuevo propuesto

- **Limitar el tope de `retry-after` a `rate_limited`** (hoy se aplica a cualquier error con `retryAfterMs`); y **normalizar `retryAfterMs`** (finito y no negativo). Hacerlo en T4-05 o T4-08.
- **Falso:** `Object.hasOwn` en las reglas por asunto y por id, tope de `latencyMs` del escenario y que el error de escenario nombre la clave desconocida.
- **T4-08:** comprobar que `CLASSIFIER_MODE=fake` con `VERCEL_ENV=production` no arranca y leer el fichero de escenario con `parseFakeScenario` (DA-5).
- **T4-05:** usar `PROMPT_VERSION`, `SYSTEM_PROMPT` y `buildUserMessage`, pasar `classifierOutputSchema` a `Output.object`, no registrar excepciones del modelo, y emitir el log por intento con `ticketId` (pendientes de T4-01 y T4-02).

## 7. Pull request

PR https://github.com/ec-dani/fusuma/pull/21 · título `feat(classifier): reintentos, clasificador falso y prompt [T4-06]` (cambio agrupado, DP-08 y DA-4).
