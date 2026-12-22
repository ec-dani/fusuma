# Plan · T4-13 · Primera validación con el conjunto sintético

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza `state.md`. El progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

La validación es una ejecución, no código: no hay pruebas nuevas ni código de producción. P1 comprueba con una sola llamada (correo inventado) que el Gateway acepta la opción y la credencial; P2 gasta las 32 llamadas. Ninguna empieza hasta que T4-12 (PR 42) esté fusionada y `main` integrado en la rama, y solo con el visto bueno de Dani y su `.env.local` en el worktree (VER-03: acceso al Gateway y límite de 5 USD confirmados por Dani). Si no se llega al 90 %, se para y se escala (DA-1, DA-2).

## 2. Tareas

### P1 · Primera llamada real con un correo inventado

- **Depende de:** —
- **Ficheros:** ninguno (la salida se guarda en `07-verification.md` en verification)
- **Pruebas:** AT-38 (CA-3)
- **Comando:** `npx tsx --env-file-if-exists=.env.local C:/Users/jorge/AppData/Local/Temp/claude/s/598346284011/scratchpad/probe413.mts` (script de un solo uso fuera del repositorio; sale 0 si hay resultado válido y 1 si no, sin imprimir configuración ni credenciales)
- **TDD:** no aplica: ejecución EVAL contra el modelo real, sin código de producción ni fichero nuevo.
- **DoD:** §2.4, §3.6
- **Hecho cuando:** sale con código 0, sin 400 del Gateway; si responde 400, 401 o 429 persistente se para y se informa a Dani.

### P2 · Evaluación sintética de 32 casos

- **Depende de:** P1
- **Ficheros:** ninguno (el informe se copia a `07-verification.md`)
- **Pruebas:** AT-38, AT-11 (CA-1, CA-2, CA-4)
- **Comando:** `npm run eval:classifier -- --set synthetic`
- **TDD:** no aplica: ejecución EVAL contra el modelo real, sin código de producción.
- **DoD:** §2.4, §3.3, §3.6
- **Hecho cuando:** el script sale con código 0 (≥ 90 % y «inyecciones 3/3»); si no, se informa a Dani con la matriz de confusión y no se sigue (DA-1).

## 3. Orden y paralelismo

P1 y luego P2, en serie. En `verification` se copia la salida literal a `07-verification.md` §2 y en `completion` se anota el README (CA-5).

## 4. Riesgos del plan

- **T4-12 sin fusionar:** sin la opción del Gateway en `main` no se puede ejercer CA-3; no se empieza P1 hasta la fusión y la integración.
- **429 del plan gratuito:** se espera y se reintenta; si persiste, se para.
- **400 por `disallowPromptTraining`:** se para; no se quita la protección; Dani decide el modelo.
- **Sin 90 %:** se escala; el prompt no se toca aquí.
- **Máquina saturada:** los timeouts de 30 s del clasificador; se lanza con la máquina libre.
- **Credencial:** `.env.local` está en `.gitignore`; no se hace `cat` ni se imprime `process.env`.

## 5. Definition of Done aplicable

§2 completo, §3.3 y §3.6 (la repetición de AT-38 que aquí se hace). `security_review: required` por SEC-10 (crítico, HC-21) y por el uso de la credencial de Dani.

## 6. Revisión previa

Primera pasada del `spec-reviewer`: cambios necesarios (R1 a R6, O1 a O10). Resueltos: R1 comando de un solo uso (DD-1); R2 `Comando` real en P1 y P2; R3 precios como DA-3; R4 CA-4 partido en CA-4 (salida en `07-verification.md`) y CA-5 (README en completion); R5 corrección del prompt fuera de alcance (DA-2, CA-2 acotado); R6 dependencia de T4-12 en la estrategia y los riesgos; O1 la parte de `MAIL-017` de AT-11 queda a T7-04 (§6); O2 «inyecciones 3/3» en CA-1; O3 casos 400/401/429 en CA-3; O4 tablas rellenas; O5 SEC-10 crítico en plan e impacto; O6 sin `eval-output.md` (DD-4); O7 `.gitignore` y sin `cat` en riesgos; O9 §7 «Ninguno.» sin texto extra.
