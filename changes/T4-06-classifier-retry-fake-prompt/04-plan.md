# Plan · T4-06 · Reintentos, clasificador falso y prompt

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza `state.md`. El progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Tres módulos independientes, cada uno con su fichero nuevo y sus pruebas, en el orden del carril: reintentos (T4-06, P1 y P2), clasificador falso (T4-04, P3 a P5) y prompt (T4-03, P6 a P8). Todo es unitario y sin red, con espera, azar y reloj inyectados. En cada módulo la primera tarea crea el fichero, así que su RED es real (el módulo no existe) y la prueba de pureza va ahí. Las siguientes añaden un comportamiento con un RED que falla por la aserción que falta. Los tipos de los resultados se comprueban con `npm run typecheck` en cada REFACTOR. Cada commit y el PR citan el cambio `T4-06` y nombran la tarea del backlog en el cuerpo; al cerrar, las fichas de T4-04 y T4-03 quedan «hecha en el cambio T4-06».

## 2. Tareas

### P1 · [T4-06] Reintentos: una llamada, esperas de 1 s y 3 s y tope de 3 intentos

- **Depende de:** —
- **Ficheros:** `src/server/classifier/retry.ts`, `tests/unit/classifier/retry-schedule.test.ts`, `tests/unit/classifier/retry-purity.test.ts`
- **Pruebas:** AT-08, AT-09
- **Comando:** `npm run test:unit -- tests/unit/classifier/retry-schedule.test.ts tests/unit/classifier/retry-purity.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-1, CA-2, CA-3, CA-4 y CA-8 en verde. RED: `retry.ts` no existe.

### P2 · [T4-06] Reintentos: `retry-after`, acumulación y excepciones del intento

- **Depende de:** P1
- **Ficheros:** `src/server/classifier/retry.ts`, `tests/unit/classifier/retry-accumulation.test.ts`
- **Pruebas:** AT-09
- **Comando:** `npm run test:unit -- tests/unit/classifier/retry-accumulation.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-5, CA-6 y CA-7 en verde. RED: un `retryAfterMs` de 2000 no se respeta y los intentos no se acumulan.

### P3 · [T4-04] Falso: clasificación por defecto determinista y pureza

- **Depende de:** P2
- **Ficheros:** `src/server/classifier/fake.ts`, `tests/unit/classifier/fake-default.test.ts`, `tests/unit/classifier/fake-purity.test.ts`
- **Pruebas:** TP-23
- **Comando:** `npm run test:unit -- tests/unit/classifier/fake-default.test.ts tests/unit/classifier/fake-purity.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-9 y CA-16 en verde. RED: `fake.ts` no existe.

### P4 · [T4-04] Falso: reglas por id de ticket, asunto y marcador, con su prioridad

- **Depende de:** P3
- **Ficheros:** `src/server/classifier/fake.ts`, `tests/unit/classifier/fake-rules.test.ts`
- **Pruebas:** TP-23
- **Comando:** `npm run test:unit -- tests/unit/classifier/fake-rules.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-10, CA-11 y CA-12 en verde. RED: las reglas programadas se ignoran y el marcador no se interpreta.

### P5 · [T4-04] Falso: espía, latencia simulada y fichero de escenario

- **Depende de:** P4
- **Ficheros:** `src/server/classifier/fake.ts`, `tests/unit/classifier/fake-spy-scenario.test.ts`
- **Pruebas:** TP-23
- **Comando:** `npm run test:unit -- tests/unit/classifier/fake-spy-scenario.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** CA-13, CA-14 y CA-15 en verde, con `npm run typecheck`. RED: `callCount`, `calls`, `reset` y `parseFakeScenario` no existen.

### P6 · [T4-03] Prompt: versión, mensaje de sistema literal, sin correos del pool y pureza

- **Depende de:** P5
- **Ficheros:** `src/server/classifier/prompt.ts`, `tests/unit/classifier/prompt-system.test.ts`, `tests/unit/classifier/prompt-purity.test.ts`, `tests/unit/classifier/prompt-pool.test.ts`
- **Pruebas:** AT-06, TP-13
- **Comando:** `npm run test:unit -- tests/unit/classifier/prompt-system.test.ts tests/unit/classifier/prompt-purity.test.ts tests/unit/classifier/prompt-pool.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3, §3.6
- **Hecho cuando:** CA-17, CA-21 y CA-22 en verde. RED: `prompt.ts` no existe.

### P7 · [T4-03] Prompt: mensaje de usuario delimitado y escapado, y `MAIL-017`

- **Depende de:** P6
- **Ficheros:** `src/server/classifier/prompt.ts`, `tests/unit/classifier/prompt-user-message.test.ts`, `tests/unit/classifier/prompt-injection.test.ts`
- **Pruebas:** AT-06, AT-11
- **Comando:** `npm run test:unit -- tests/unit/classifier/prompt-user-message.test.ts tests/unit/classifier/prompt-injection.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3, §3.6
- **Hecho cuando:** CA-18, CA-19 y CA-20 en verde. RED: `buildUserMessage` no existe.

### P8 · [T4-03] README: sección «Diseño del prompt y del esquema»

- **Depende de:** P7
- **Ficheros:** `README.md`
- **Pruebas:** —
- **Comando:** `grep -q "clasificador-v1" README.md`
- **TDD:** no aplica: documentación; la comprobación es que el README ya no dice «Pendiente (T4-03)» y recoge lo que pide CA-23.
- **DoD:** §2
- **Hecho cuando:** CA-23 cumplido; en `07-verification.md` se registra un `grep -c` por cada elemento (versión, defensas, escape, pool, cambio de versión) y que ya no dice «Pendiente (T4-03)».

### P9 · [T4-06] Revisión: imports exactos en las pruebas de pureza y marcador con confianza vacía

- **Depende de:** P8
- **Ficheros:** `src/server/classifier/fake.ts`, `tests/unit/classifier/retry-purity.test.ts`, `tests/unit/classifier/fake-purity.test.ts`, `tests/unit/classifier/prompt-purity.test.ts`, `tests/unit/classifier/fake-rules.test.ts`
- **Pruebas:** AT-09, AT-06, TP-23
- **Comando:** `npm run test:unit -- tests/unit/classifier/retry-purity.test.ts tests/unit/classifier/fake-purity.test.ts tests/unit/classifier/prompt-purity.test.ts tests/unit/classifier/fake-rules.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** las pruebas de pureza comprueban la lista exacta de especificadores (incluidos los `./`), y un marcador con `confidence=` vacío da `config_error`. Hallazgos I2 y M3 del code-reviewer. RED: el marcador vacío da éxito con confianza 0.

## 3. Orden y paralelismo

P1 → P2 → P3 → P4 → P5 → P6 → P7 → P8, en serie: dentro de un cambio va una tarea en curso a la vez y cada módulo tiene sus tareas encadenadas sobre el mismo fichero. Los módulos son independientes entre sí: si una tarea de un módulo se bloquea, las del siguiente pueden adelantarse reordenando el plan sin reabrir.

## 4. Riesgos del plan

| Riesgo | Qué se hará |
| --- | --- |
| El cambio es largo (8 tareas) y una sola revisión. | Si a mitad hay un hallazgo grande, se parte: el módulo ya hecho y revisado va en este cambio y el resto en otro, con `reopen` y nueva aprobación. |
| El texto de `SYSTEM_PROMPT` copiado de §5.1 se desvía. | La prueba de P6 lo compara con el bloque del documento. |
| La prueba de TP-13 (ventanas de 40 caracteres sobre 50 correos) es lenta. | Se compara con un conjunto de ventanas; debe tardar milisegundos. |
| `README.md` es de otra carril o cambia en paralelo. | Solo se edita la sección del prompt; un conflicto se resuelve a mano en el rebase. |

## 5. Definition of Done aplicable

- §2 completa. §2.1: C-07 se crea y se actualiza a la vez su especificación (TEST_PLAN §7), con versión «pendiente» según la regla de carriles. §2.5: README actualizado en la parte del prompt.
- §3.3 (clasificador): sin `next/*` ni `server-only` (CA-8, CA-16, CA-22); al clasificador solo llegan asunto y cuerpo (CA-18, CA-19); respuesta inválida fuera de resultados (CA-7).
- §3.6 (prompt, esquema o modelo): crea el prompt `clasificador-v1` y no hay versión anterior; AT-38 la hará T4-13 con él.
- Revisión de seguridad obligatoria: toca `src/server/classifier/**`.

## 6. Revisión previa

spec-reviewer (1.ª pasada): 3 bloqueantes. R1 (listar TASK_BREAKDOWN en §7) no procede: HC-16 dice que es de registro y no se lista. R2 resuelto (ACCEPTANCE_TESTS §1 corregido y listado). R3 resuelto (P8 eliminada; CA-20 y CA-21 pasan a P7 y P6 con RED real). Observaciones O1 a O6 y O8 aplicadas en spec y plan.
