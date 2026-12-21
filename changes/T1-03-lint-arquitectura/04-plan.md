# Plan · T1-03 · Lint, formato y reglas de arquitectura

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza `state.md`. El progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Dos tareas, cada una con su ciclo TDD, en el orden de los criterios de la ficha. Todo el cambio es de nivel U: una regla de lint se prueba analizando muestras de código con la API de ESLint (`ESLint.lintText` con una ruta virtual, DD-3) y el formato, ejecutando Prettier sobre el repositorio.

1. **P1: reglas de arquitectura y seguridad** (CA-2 a CA-6 y la parte de lint de CA-1). La prueba y las muestras de `tests/lint-fixtures/` se escriben primero y fallan porque `eslint.config.mjs` aún no restringe nada; después se añaden los tres bloques de rutas de DD-1 y la exclusión de las muestras del lint real.
2. **P2: formato** (parte de formato de CA-1). La prueba comprueba que existen los scripts y que `prettier --check .` termina con 0; falla porque no hay scripts y 17 ficheros no están formateados. Después se añaden los scripts, las exclusiones de DA-2 y un único commit mecánico `prettier --write` (DA-1).

P2 va después de P1 para que el formateo final recoja también los ficheros nuevos de P1.

## 2. Tareas

### P1 · Reglas de arquitectura y seguridad en el lint

- **Depende de:** —
- **Ficheros:** `eslint.config.mjs`, `tests/unit/lint/architecture-rules.test.ts`, `tests/lint-fixtures/**`
- **Pruebas:** TP-01
- **Comando:** `npm run test:unit -- tests/unit/lint/architecture-rules.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** cada muestra falla con su regla en la ruta prohibida y no da error en la permitida (CA-2 a CA-5), no sobra ninguna muestra y el lint real no las analiza (CA-6), `eslint` no da errores sobre `src/` y `npm run lint` termina con 0.

### P2 · Prettier: scripts, exclusiones y formato del repositorio

- **Depende de:** P1
- **Ficheros:** `package.json`, `.prettierignore`, `tests/unit/lint/format-config.test.ts`, `src/server/classifier/contract.ts`, `src/server/classifier/schema.ts`, `tests/unit/classifier/*.test.ts`, `tests/unit/domain/*`, `tests/db/schema/*.test.ts`, `tests/unit/lint/*.test.ts`, `tests/lint-fixtures/**`
- **Pruebas:** TP-01
- **Comando:** `npm run test:unit -- tests/unit/lint/format-config.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** `package.json` tiene `format` y `format:check`, `.prettierignore` excluye lo de DA-2, `npm run format:check` termina con 0 y `npm run test:unit` completo sigue en verde tras el reformateo (CA-1).

## 3. Orden y paralelismo

P1 y después P2. No hay paralelismo: P2 reformatea ficheros que crea P1 y ambas tocan `tests/unit/lint/`.

## 4. Riesgos del plan

- **Una restricción de importación que borra otra** (ESLint solo aplica una configuración por regla y fichero): los tres bloques son disjuntos por construcción y la prueba cubre cada carpeta con su caso permitido y su caso prohibido.
- **Falsos positivos sobre código existente**: se detectan en el mismo ciclo, porque la prueba de CA-1 analiza `src/` entero. Si aparece uno, se ajusta la regla, no el código ajeno.
- **Conflicto de formato con L1 o L2** (DA-1): el reformateo va en un único commit mecánico y se avisa a Dani en el cierre. Si Dani elige la alternativa, P2 sustituye el `prettier --write` por entradas en `.prettierignore`.
- **`prettier --check .` lento en la prueba**: se limita con una espera explícita; si pasara de unos segundos, se prueba solo sobre las rutas que el cambio reformatea.

## 5. Definition of Done aplicable

DEFINITION_OF_DONE §2 completo. §3 no tiene sección para herramientas de desarrollo (configuración de lint y formato); no se aplica ninguna de sus listas. Sin excepciones de §4. README y la ficha de TASK_BREAKDOWN se actualizan en `completion`.

## 6. Revisión previa

Pendiente de `spec-reviewer`.
