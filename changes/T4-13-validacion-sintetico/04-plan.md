# Plan · T4-13 · Primera validación con el conjunto sintético

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza `state.md`. El progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

La validación es una ejecución, no código: no hay pruebas nuevas. Se prepara con el script de T4-10, se lanza una sola vez con el visto bueno de Dani (primero un correo inventado, después las 32 casos) y su salida literal se guarda en el cambio. Si no se llega al 90 %, se ajusta el plan con una tarea de corrección de reglas generales del prompt (con TDD y versión nueva) y se repite, hasta 3 iteraciones.

## 2. Tareas

### P1 · Primera llamada real con un correo inventado

- **Depende de:** —
- **Ficheros:** `changes/T4-13-validacion-sintetico/eval-output.md`
- **Pruebas:** AT-38 (CA-3)
- **Comando:** `node scripts/harness/cli.ts check --change T4-13`
- **TDD:** no aplica: ejecución EVAL contra el modelo real, sin código de producción (la lanza Dani o se hace con su visto bueno).
- **DoD:** §2.4, §3.6
- **Hecho cuando:** la salida literal de una clasificación de un correo inventado, sin 400, está en `eval-output.md`; si el Gateway responde 400 se para y se informa a Dani.

### P2 · Evaluación sintética de 32 casos

- **Depende de:** P1
- **Ficheros:** `changes/T4-13-validacion-sintetico/eval-output.md`
- **Pruebas:** AT-38, AT-11 (CA-1, CA-2, CA-4)
- **Comando:** `node scripts/harness/cli.ts check --change T4-13`
- **TDD:** no aplica: ejecución EVAL contra el modelo real, sin código de producción.
- **DoD:** §2.4, §3.3, §3.6
- **Hecho cuando:** `npm run eval:classifier -- --set synthetic` da ≥ 90 % y 3 de 3 inyecciones, con su informe literal en `eval-output.md`; si no, se escala a Dani o se añade una tarea de corrección de reglas generales.


## 3. Orden y paralelismo

P1 y P2 en serie: P1 comprueba credencial y opción con una sola llamada; P2 gasta las 32. Sin paralelismo (comparten fichero).

## 4. Riesgos del plan

- **429 del plan gratuito:** se espera y se reintenta; si persiste, se para.
- **400 por `disallowPromptTraining`:** se para; no se quita la protección; Dani decide el modelo.
- **Sin 90 %:** reglas generales, nunca casos del pool; máximo 3 iteraciones.
- **Máquina saturada:** timeouts de 30 s del clasificador; se lanza con la máquina libre.

## 5. Definition of Done aplicable

§2 completo y §3.6 con la repetición de AT-38 que aquí se hace. Tras la ejecución, el resultado va al README en `completion`. `security_review: required` por si se toca el prompt en `src/server/classifier/`.

## 6. Revisión previa

Pendiente de `spec-reviewer`.
