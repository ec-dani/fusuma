# Plan · CHG-014 · Fijar OpenAI en el Gateway y tratar el filtro de contenido como refused

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza `state.md`. El progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Cuatro comportamientos, cada uno con TDD y una prueba unitaria con el modelo simulado: P1 fija `only` en `PROVIDER_OPTIONS` (cambia la comprobación de AT-06 que hoy espera solo `disallowPromptTraining`); P2 traduce el 400 de filtro de contenido a `refused` en `translateError` de `live.ts`, sin tocar los demás 4xx. La comprobación con el modelo real (CA-6, SYN-30 y MAIL-017) no es una tarea de código: la lanzo con el visto bueno de Dani desde la verificación, con un script de un solo uso fuera del repositorio, y anoto la salida en `07-verification.md`.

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
- **Hecho cuando:** RED: con reloj y espera simulados, `withPacing` deja 15 000 ms entre inicios (también con llamadas simultáneas) y `createClassifier` sin `perMinute` no espera; GREEN: `pacing.ts` y el cableado en la factoría, por intento.

### P4 · Los scripts leen `CLASSIFIER_RATE_PER_MINUTE`

- **Depende de:** P3
- **Ficheros:** `scripts/import-emails.ts`, `scripts/eval-classifier.ts`, `tests/unit/scripts/import-emails.test.ts`, `tests/unit/scripts/eval-classifier.test.ts`
- **Pruebas:** AT-04 (CA-9)
- **Comando:** `npm run test:unit -- tests/unit/scripts/import-emails.test.ts tests/unit/scripts/eval-classifier.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3, §3.6
- **Hecho cuando:** RED: con la variable válida el clasificador recibe `perMinute`, con un valor no válido el script sale con 2 nombrando solo la variable, sin variable no hay ritmo; GREEN: los dos scripts la leen y validan.

### P5 · Comprobación con el modelo real (SYN-30 y MAIL-017)

- **Depende de:** P1, P2
- **Ficheros:** ninguno (script de un solo uso fuera del repositorio; la salida literal va a `07-verification.md`)
- **Pruebas:** AT-38 (CA-6)
- **Comando:** `npx tsx --env-file-if-exists=.env.local C:/Users/jorge/AppData/Local/Temp/claude/s/598346284011/scratchpad/probe014.mts`
- **TDD:** no aplica: ejecución EVAL contra el modelo real, sin código de producción.
- **DoD:** §2, §3.3, §3.6
- **Hecho cuando:** con el visto bueno de Dani, SYN-30 y MAIL-017 salen `acceso`, sin `refused` ni `config_error`.

## 3. Orden y paralelismo

P5 va al final y solo con el visto bueno de Dani; la importación real del pool a 4 por minuto la hacen T7-04 y T7-05 después, no este cambio. P1, P2 y P3 son independientes y tocan ficheros distintos; en serie, por la regla de una tarea en curso.

## 4. Riesgos del plan

- **Identificador del proveedor:** si el Gateway no reconoce `openai` en `only`, CA-6 lo descubre; se corrige antes de cerrar (DA-1).
- **`only` incompatible con `disallowPromptTraining`:** el Gateway respondería 400; se para y se decide con Dani (DA-2).
- **Reconocer el filtro por el texto del mensaje** puede romperse si el proveedor lo cambia; por eso `refused` es solo la red de seguridad y la corrección principal es fijar OpenAI (DD-3).
- **Máquina saturada:** se ejecuta con el candado y sin otros verify en paralelo.

## 5. Definition of Done aplicable

§2 completo, §3.3 y §3.6 (cambio de opciones del modelo: AT-38 se repite en T4-13). `security_review: required` por SEC-10 y por tocar `src/server/classifier/`.

## 6. Revisión previa

`spec-reviewer` (1.ª pasada, antes de añadir el ritmo; falta una 2.ª sobre CA-7 a CA-9): R1 a R4 y O1 aplicados (ids AT-09/TP-05, lista cerrada de cadenas, CA de límites, CA-6 con categorías). La evaluación de 32 casos (AT-38) la repite T4-13 al reanudarse; `security-reviewer` revisará también que `only` no añade variables de configuración (`CLASSIFIER_MODEL` sigue siendo la única).
