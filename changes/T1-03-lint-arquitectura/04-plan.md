# Plan · T1-03 · Lint, formato y reglas de arquitectura

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza `state.md`. El progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

Tres tareas, cada una con su ciclo TDD. Todo es de nivel U: una regla de lint se prueba analizando muestras con `ESLint.lintText` y una ruta virtual de `src/` (DD-3), y el formato, ejecutando Prettier sobre el repositorio. Toda la prueba usa el título `TP-01 CA-n …` y una tabla `{ muestra, regla esperada, ruta prohibida, ruta permitida }` (§3 de la especificación). Las pruebas que analizan el repositorio entero fijan su propio `testTimeout` (120 s) porque el de Vitest es de 5 s, y usan la API de ESLint en lugar de lanzar un proceso.

CA-1 se reparte: la parte de lint (cero errores en el repositorio) se comprueba en P1 y P2 y la de formato en P3; al cerrar P3 el criterio está completo.

1. **P1: `react/no-danger` y `getSession`** (CA-2, CA-3 y la tabla de CA-6). Ciclos de RED en este orden: primero `react/no-danger` (hoy no está activa y `dangerouslySetInnerHTML` pasa limpio), después cada forma de `getSession`. Antes de cada GREEN, el caso «no falla en ruta permitida» solo tiene sentido tras el GREEN de la prohibida. La infraestructura de la prueba (tabla, lectura de `tests/lint-fixtures/`, rechazo de resultados vacíos o ignorados) se crea en el primer ciclo.
2. **P2: fronteras de importación** (CA-4, CA-5). Ciclos: primero `ai` fuera del clasificador con los tres bloques de DD-1, después Next y `server-only` en dominio, tickets y clasificador, después las vías (`export … from`, `import()` y `require`) y los casos sin falso positivo (`ai-utils`, `nextra`). Cierra CA-6 completo (exclusión de las muestras del lint real y `typecheck`).
3. **P3: formato** (parte de formato de CA-1). La prueba comprueba que existen los scripts y que `prettier --check .` termina con 0; falla porque no hay scripts y 18 ficheros no están formateados. Después, scripts, exclusiones de DA-2 y un único commit mecánico `prettier --write` (DA-1).

P1 y P2 dejan sus ficheros nuevos ya formateados (`prettier --write` al escribirlos), de modo que P3 solo reformatea código ya fusionado.

## 2. Tareas

### P1 · Reglas `react/no-danger` y `getSession` en el lint

- **Depende de:** —
- **Ficheros:** `eslint.config.mjs`, `tests/unit/lint/architecture-rules.test.ts`, `tests/lint-fixtures/**`
- **Pruebas:** TP-01
- **Comando:** `npm run test:unit -- tests/unit/lint/architecture-rules.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** CA-2 y CA-3 pasan en todas sus formas y rutas, la tabla y la carpeta de muestras coinciden, y `eslint` sobre el repositorio no da errores (parte de lint de CA-1).

### P2 · Fronteras de importación de `ai`, Next y `server-only`

- **Depende de:** P1
- **Ficheros:** `eslint.config.mjs`, `tests/unit/lint/architecture-rules.test.ts`, `tests/lint-fixtures/**`
- **Pruebas:** TP-01
- **Comando:** `npm run test:unit -- tests/unit/lint/architecture-rules.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** CA-4 y CA-5 pasan con las cinco vías de importación, en las rutas prohibidas y permitidas y sin falsos positivos por prefijo; CA-6 completo (`npm run typecheck` acepta las muestras y `npm run lint` no las analiza); `eslint` sin errores sobre el repositorio.

### P3 · Prettier: scripts, exclusiones y formato del repositorio

- **Depende de:** P2
- **Ficheros:** `package.json`, `.prettierignore`, `tests/unit/lint/format-config.test.ts`, `src/server/classifier/contract.ts`, `src/server/classifier/schema.ts`, `tests/unit/classifier/*.test.ts`, `tests/unit/domain/*`, `tests/db/schema/*.test.ts`
- **Pruebas:** TP-01
- **Comando:** `npm run test:unit -- tests/unit/lint/format-config.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** `package.json` tiene `format` y `format:check`, `.prettierignore` excluye lo de DA-2, `npm run format:check` termina con 0 y `npm run test:unit` completo sigue en verde tras el reformateo (CA-1 completo).

### P4 · Directivas de TypeScript y tiempo de espera tras el formateo

- **Depende de:** P3
- **Ficheros:** `tests/unit/classifier/contract-input.test.ts`, `tests/unit/lint/architecture-rules.test.ts`
- **Pruebas:** TP-01
- **Comando:** `npm run test:unit -- tests/unit/lint/architecture-rules.test.ts`
- **TDD:** no aplica: corrige dos defectos que dejó el cambio (Prettier movió las directivas `@ts-expect-error` de `contract-input.test.ts` fuera de la línea que fallaba y rompió `typecheck`; la primera prueba de `architecture-rules.test.ts` pasa de 5 s con la suite entera en paralelo). Se comprueban con `npm run typecheck` y con `npm run test:unit` completo.
- **DoD:** §2
- **Hecho cuando:** `npm run typecheck` termina con 0, `npm run test:unit` completo está en verde sin depender del orden ni de la carga, y `npm run format:check` sigue en 0.

### P5 · Hallazgos de la revisión de código y de seguridad

- **Depende de:** P4
- **Ficheros:** `eslint.config.mjs`, `tests/unit/lint/architecture-rules.test.ts`, `tests/lint-fixtures/**`
- **Pruebas:** TP-01
- **Comando:** `npm run test:unit -- tests/unit/lint/architecture-rules.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** el título de cada caso empieza por `TP-01 CA-n` (B1); la prueba comprueba que `npm run lint` ignora cada muestra (I1); las reglas de `src/` cubren también `.js`, `.jsx`, `.mjs`, `.cjs`, `.mts` y `.cts` (I2, S1); `auth["getSession"]` también falla (S2).

### P6 · Formato de los ficheros que trajo T2-04

- **Depende de:** P5
- **Ficheros:** `tests/db/schema/*.ts`
- **Pruebas:** TP-01
- **Comando:** `npm run test:unit -- tests/unit/lint/format-config.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** tras integrar `main` (T2-04, PR 18), `npm run format:check` termina con 0 y `npm run typecheck` y `npm run test:unit` siguen en verde. El RED es la propia prueba de formato de P3, que falla con los ficheros nuevos de T2-04 sin formatear.

## 3. Orden y paralelismo

P1 a P6 en ese orden. No hay paralelismo: P1 y P2 tocan los mismos ficheros y P3 reformatea lo que dejan las dos anteriores.

## 4. Riesgos del plan

- **Una restricción de importación que borra otra** (ESLint solo aplica una configuración por regla y fichero): los tres bloques de DD-1 son disjuntos por construcción (`ignores` explícitos en el tercero) y la prueba cubre cada carpeta con su caso permitido y su caso prohibido.
- **Falsos positivos sobre código existente**: se detectan en el mismo ciclo, porque la prueba de CA-1 analiza el repositorio. Si aparece uno, se ajusta la regla, no el código ajeno.
- **`lintText` sobre una ruta ignorada**: devolvería un aviso en lugar de resultados; la prueba falla si recibe cero resultados o un aviso de fichero ignorado, y ejecuta ESLint con `cwd` en la raíz del repositorio.
- **Prueba lenta**: analizar el repositorio con ESLint y ejecutar `prettier --check .` tardan unos segundos; cada una fija un `testTimeout` de 120 s.
- **Conflicto de formato con L1 o L2** (DA-1): el reformateo va en un único commit mecánico y se avisa a Dani en el cierre. Si Dani elige la alternativa de DA-1, P3 sustituye el `prettier --write` por entradas en `.prettierignore`.
- **Si Dani cambia DA-3 o DA-4**: cambian CA-4 y CA-5; hay que `reopen` a especificación y volver a aprobar.

## 5. Definition of Done aplicable

DEFINITION_OF_DONE §2 completo. §3 no tiene sección para herramientas de desarrollo (configuración de lint y formato); no se aplica ninguna de sus listas. Sin excepciones de §4. La revisión de seguridad es obligatoria (`security_review: required`). En `completion` se actualizan `README.md` (comandos `format` y `format:check`) y la ficha de T1-03 en TASK_BREAKDOWN.

## 6. Revisión previa

Pendiente de `spec-reviewer`: primera pasada con veredicto «cambios necesarios» (5 bloqueantes y 9 importantes), ya resueltos en esta versión. Cada hallazgo y su resolución:

- R1: `react/no-danger` no está activa en `eslint-config-next`; se activa de forma explícita (DD-1, P1, 02-impact).
- R2: la revisión de seguridad es obligatoria (02-impact, §5 de este plan).
- R3: las muestras son TypeScript válido y declaran lo que usan (DD-3, CA-6).
- R4: la tabla `{ muestra, regla, rutas }` define la asociación (§3 de la especificación, §1 de este plan).
- R5: cifras corregidas a 18 ficheros de código y 21 de documentación y harness (DA-1, DA-2).
- I1: tercer bloque con `files` e `ignores` explícitos (DD-1).
- I2: CA-3 y DD-2 cubren formas anidada, con alias y encadenado opcional; límites aceptados en DD-2 y §6.
- I3: `testTimeout` propio y API de ESLint (§1 y §4); acoplamiento de la prueba de formato en DD-5 y DA-1.
- I4: ciclos de RED ordenados (§1).
- I5: P1 y P2 dejan sus ficheros formateados; nota sobre C-06 en §5 de la especificación.
- I6: eliminada la plantilla `03-spec-light.md`.
- I7: CA-1 con el alcance de `npm run lint`; avisos en DA-5.
- I8: reparto de CA-1 entre tareas explicado (§1).
- I9: títulos `TP-01 CA-n …`.
- O1 a O10: aceptadas; las DA indican qué criterios afectan; sin falsos positivos por prefijo en CA-4 y CA-5; la nota de cierre salió de «Fuera de alcance»; P1 partido en dos tareas.
