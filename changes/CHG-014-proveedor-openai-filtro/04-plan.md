# Plan · CHG-014 · Fijar OpenAI en el Gateway y tratar el filtro de contenido como refused

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza `state.md`. El progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Cuatro comportamientos con TDD y modelo simulado: P1 fija `only` en `PROVIDER_OPTIONS` (cambia la comprobación de AT-06), P2 traduce el 400 de filtro de contenido a `refused` en `translateError` (AT-09, TP-05), P3 añade `withPacing` y lo cablea en la factoría como `withRetries(withPacing(intento))`, y P4 hace que `import-emails.ts` y `eval-classifier.ts` lean `CLASSIFIER_RATE_PER_MINUTE`. P5 es la comprobación real (SYN-30 y MAIL-017, CA-6): sin código, solo con el visto bueno de Dani, con un script de un solo uso que hace un `generateText` con las opciones nuevas y las instrucciones del prompt real; la salida literal va a `07-verification.md`. CA-9 y CA-10 quedan en U; su prueba real con ritmo es la reanudación de T4-13 (`CLASSIFIER_RATE_PER_MINUTE=4 npm run eval:classifier -- --set synthetic`, unos 8 minutos).

## 2. Tareas

### P1 · Fijar OpenAI en el Gateway

- **Depende de:** —
- **Ficheros:** `src/server/classifier/provider-options.ts`, `tests/unit/classifier/live-purity.test.ts`, `tests/unit/classifier/live-call.test.ts`
- **Pruebas:** AT-06 (CA-1, CA-2)
- **Comando:** `npm run test:unit -- tests/unit/classifier/live-purity.test.ts tests/unit/classifier/live-call.test.ts -t "AT-06"`
- **TDD:** obligatorio
- **DoD:** §2, §3.3, §3.6 (la repetición de AT-38 la hace T4-13)
- **Hecho cuando:** RED: las dos pruebas esperan `{ gateway: { disallowPromptTraining: true, only: ["openai"] } }` y fallan; GREEN: el módulo lo exporta y sigue sin importar nada.

### P2 · El 400 de filtro de contenido es `refused`

- **Depende de:** —
- **Ficheros:** `src/server/classifier/live.ts`, `tests/unit/classifier/live-errors.test.ts`
- **Pruebas:** AT-09, TP-05 (CA-3, CA-4, CA-5)
- **Comando:** `npm run test:unit -- tests/unit/classifier/live-errors.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3, §3.6
- **Hecho cuando:** RED: un 400 con «content management policy» (en el error o en su causa) da `refused` con `attempts` 1 y sin `retryAfterMs`; un 400 con otro mensaje, sin mensaje o el mismo texto con 422 sigue dando `config_error`; el caso nuevo de TP-05 usa `${SECRET} content management policy` y ningún resultado copia el mensaje; GREEN: `translateError` los distingue y el mensaje no se registra.

### P3 · Ritmo de llamadas del clasificador

- **Depende de:** —
- **Ficheros:** `src/server/classifier/pacing.ts`, `src/server/classifier/factory.ts`, `tests/unit/classifier/pacing.test.ts`, `tests/unit/classifier/factory-pacing.test.ts`
- **Pruebas:** AT-06 (CA-7, CA-8)
- **Comando:** `npm run test:unit -- tests/unit/classifier/pacing.test.ts tests/unit/classifier/factory-pacing.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3, §3.6
- **Hecho cuando:** RED: con reloj y espera simulados, `withPacing` deja 15 000 ms entre inicios (también con llamadas simultáneas, sin espera tras un ocioso largo y con error si `perMinute` no es entero de 1 a 60) y `createClassifier` sin `perMinute` no espera, con `fake` lo ignora; GREEN: `pacing.ts` y el cableado en la factoría, por intento.

### P4 · Los scripts leen `CLASSIFIER_RATE_PER_MINUTE`

- **Depende de:** P3
- **Ficheros:** `scripts/import-emails.ts`, `scripts/eval-classifier.ts`, `tests/unit/scripts/import-emails.test.ts`, `tests/unit/classifier/eval/cli.test.ts`
- **Pruebas:** AT-04, AT-38 (CA-9, CA-10)
- **Comando:** `npm run test:unit -- tests/unit/scripts/import-emails.test.ts tests/unit/classifier/eval/cli.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3, §3.6
- **Hecho cuando:** RED: con la variable válida el clasificador recibe `perMinute` (el tipo de `createClassifier` en `Dependencies` pasa a `{ sink; perMinute?: number }`), con `0`, `61`, `4.5`, ` 4`, `04` o vacío el script sale con 2 nombrando solo la variable y antes de `Destino:`, sin variable no hay ritmo; GREEN: los dos scripts la leen y validan.

### P5 · Comprobación con el modelo real (SYN-30 y MAIL-017)

- **Depende de:** P1, P2
- **Ficheros:** ninguno (script de un solo uso en la carpeta del cambio (`probe-real.mts`, con rutas relativas); la salida literal va a `07-verification.md`)
- **Pruebas:** AT-38 (CA-6)
- **Comando:** `npx tsx --env-file-if-exists=.env.local changes/CHG-014-proveedor-openai-filtro/probe-real.mts`
- **TDD:** no aplica: ejecución EVAL contra el modelo real, sin código de producción.
- **DoD:** §2, §3.3, §3.6
- **Hecho cuando:** con el visto bueno de Dani, SYN-30 y MAIL-017 salen `acceso`, sin `refused` ni `config_error`. Las dos llamadas ya se hicieron el 23/12/2026 con `CLASSIFIER_MODEL=openai/gpt-5.4-nano` (SYN-30 `acceso` 0,97 y MAIL-017 `acceso` 0,95) y su salida está en la bitácora; P5 las repite una vez con el código final y `.env.local` actualizado a ese modelo, con una nueva autorización de Dani.

## 3. Orden y paralelismo

P1, P2, P3, P4 y P5 en serie (una tarea en curso). P4 depende de P3. P5 solo con el visto bueno de Dani. La importación real del pool a 4 por minuto la hacen T7-04 y T7-05 después. **Choque:** la tarea nueva de importación de CHG-013 (L4) toca `scripts/import-emails.ts` y su test; CHG-014 es más pequeño, así que propongo fusionarlo antes y que esa tarea rebase.

## 4. Riesgos del plan

- **Identificador del proveedor:** si el Gateway no reconoce `openai` en `only`, CA-6 lo descubre; se corrige antes de cerrar (DA-1).
- **`only` incompatible con `disallowPromptTraining`:** el Gateway respondería 400; se para y se decide con Dani (DA-2).
- **Reconocer el filtro por el texto del mensaje** puede romperse si el proveedor lo cambia; por eso `refused` es solo la red de seguridad y la corrección principal es fijar OpenAI (DD-3).
- **Máquina saturada:** se ejecuta con el candado y sin otros verify en paralelo.

## 5. Definition of Done aplicable

§2 completo, §3.3 y §3.6 (cambio de opciones del modelo: AT-38 se repite en T4-13). `security_review: required` por SEC-10 y por tocar `src/server/classifier/`.

## 6. Revisión previa

Cambio de modelo a `openai/gpt-5.4-nano` (23/12/2026) revisado en una 3.ª pasada. `spec-reviewer`: 1.ª pasada (R1 a R4 y O1 aplicados) y 2.ª pasada tras añadir el ritmo (R1 a R3 y O1 a O10 aplicados). `security-reviewer` revisará además que `only` y el ritmo no añaden variables a `parseAppConfig` (`CLASSIFIER_MODEL` sigue siendo la única del modelo) y que ningún log lleva el mensaje del proveedor.
