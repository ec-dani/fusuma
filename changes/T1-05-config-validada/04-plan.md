# Plan · T1-05 · Configuración validada y `.env.example`

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Este fichero no cambia tras la aprobación: el progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

De dentro hacia fuera: primero el esquema puro por secciones (Supabase, clasificador, app y seed), que es casi toda la lógica y se prueba en U con objetos de entorno explícitos. Después el envoltorio `server-only`, `register()` de `instrumentation.ts`, `.env.example` y el ajuste de Playwright de DA-2. El README se escribe en planning, porque el harness solo lo deja escribir en specification, planning y completion (HARNESS_SPEC §11).

Cada RED es una prueba U que falla porque el módulo o la regla aún no existen: Vitest informa del fallo, que el harness exige (lección de T1-04). Las pruebas usan valores inventados con la forma correcta, nunca `process.env` real ni secretos.

Fuera de `tdd`, en verificación, se demuestran dos cosas con su salida literal en `07-verification.md`: que el build funciona sin variables (CA-9, gate `build` en un worktree sin `.env*`) y que `next start` no arranca con `fake` en producción (parte REV de CA-6).

## 2. Tareas

### P1 · Esquema de Supabase y ConfigError

- **Depende de:** —
- **Ficheros:** `src/server/config/schema.ts`, `tests/unit/config/supabase-config.test.ts`
- **Pruebas:** TP-21
- **Comando:** `npm run test:unit -- tests/unit/config/supabase-config.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** `parseSupabaseConfig` devuelve `url`, `publishableKey` y `secretKey` con un entorno válido. Ausente, vacía, URL no `http(s)` o prefijo incorrecto lanzan `ConfigError` con la variable en `variables` y en el mensaje, y sin el valor centinela (CA-11, y CA-12 para Supabase). La prueba importa `schema.ts` sin sustituir `server-only` (parte de CA-1).

### P2 · Esquema del clasificador

- **Depende de:** P1
- **Ficheros:** `src/server/config/schema.ts`, `tests/unit/config/classifier-config.test.ts`
- **Pruebas:** AT-43, TP-15, TP-21
- **Comando:** `npm run test:unit -- tests/unit/config/classifier-config.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** `parseClassifierConfig` cumple CA-3, CA-4, CA-5 (DP-04), CA-7, CA-8 (DA-1) y CA-10 (valores por defecto y rangos de DA-3), con una prueba por caso titulada con su id.

### P3 · Configuración de la app y del seed

- **Depende de:** P2
- **Ficheros:** `src/server/config/schema.ts`, `tests/unit/config/app-config.test.ts`
- **Pruebas:** TP-21
- **Comando:** `npm run test:unit -- tests/unit/config/app-config.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** `parseAppConfig` combina Supabase y clasificador; un solo `ConfigError` nombra todas las variables inválidas de las dos secciones, sin valores (CA-12), y no exige `DEMO_PASSWORD`. `parseSeedConfig` exige `DEMO_PASSWORD` (CA-13). `schema.ts` exporta las cinco piezas de C-03 (CA-1).

### P4 · Envoltorio server-only

- **Depende de:** P3
- **Ficheros:** `src/server/config/index.ts`, `tests/unit/config/server-config.test.ts`
- **Pruebas:** TP-21
- **Comando:** `npm run test:unit -- tests/unit/config/server-config.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** importar `index.ts` sin sustituir `server-only` falla. Con `vi.mock("server-only")`, importarlo no valida nada, y `getConfig()` valida `process.env` (fijado con `vi.stubEnv`) una vez y devuelve el mismo objeto en dos llamadas (CA-2).

### P5 · Validación al arrancar

- **Depende de:** P3
- **Ficheros:** `src/instrumentation.ts`, `tests/unit/config/instrumentation.test.ts`
- **Pruebas:** AT-43, TP-21
- **Comando:** `npm run test:unit -- tests/unit/config/instrumentation.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** `register()` lanza `ConfigError` con un entorno inválido en `nodejs`; termina con uno válido; no valida con `NEXT_PHASE=phase-production-build` ni con `NEXT_RUNTIME=edge` (CA-6, parte U).

### P6 · .env.example

- **Depende de:** —
- **Ficheros:** `.env.example`, `tests/unit/config/env-example.test.ts`
- **Pruebas:** TP-21
- **Comando:** `npm run test:unit -- tests/unit/config/env-example.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** `.env.example` declara exactamente las diez variables de ARCHITECTURE §7 con `NOMBRE=` y sin valor, con comentarios en español, y solo las dos públicas de Supabase llevan `NEXT_PUBLIC_` (CA-14).

### P7 · Clasificador falso en E2E

- **Depende de:** —
- **Ficheros:** `playwright.config.ts`, `tests/unit/playwright-config.test.ts`
- **Pruebas:** TP-21
- **Comando:** `npm run test:unit -- tests/unit/playwright-config.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** el `webServer` lleva `env` con `CLASSIFIER_MODE: "fake"` y el resto del entorno del proceso; las pruebas de T1-04 siguen en verde (CA-15, DA-2).

## 3. Orden y paralelismo

P1 → P2 → P3 → P4 → P5 → P6 → P7, una tarea en curso cada vez. P6 y P7 no dependen de las demás, pero no compensa adelantarlas.

## 4. Riesgos del plan

| # | Riesgo | Qué se hará |
| --- | --- | --- |
| 1 | `register()` también se ejecuta durante `next build` y la guarda `NEXT_PHASE` no basta. | El gate `build` de `verify` corre en el worktree sin `.env*`. Si falla, se diagnostica, y si hay que cambiar el diseño de DD-2, `reopen`. |
| 2 | Lanzar en `register()` no impide que `next start` sirva peticiones. | Se comprueba en verificación (parte REV de CA-6). Si el servidor arranca igual, `reopen` para decidir otro mecanismo. |
| 3 | La API de Zod 4 difiere de la recordada (R-14). | Se consultan los tipos de `node_modules/zod`. Los mensajes del `ConfigError` se construyen con los nombres de variable, sin depender del texto de Zod. |
| 4 | `vi.mock("server-only")` o la importación dinámica con `vi.resetModules` no se comportan como se espera. | Se ajusta la prueba sin cambiar lo que comprueba. Si no hay forma de probarlo en U, `reopen` y CA-2 pasa a revisión. |
| 5 | Playwright reemplaza el entorno en lugar de combinarlo cuando se pasa `webServer.env`. | La configuración combina `process.env` de forma explícita. |
| 6 | Sin `.env.local`, el gate `e2e` de los siguientes cambios falla en local (DA-2). | README y aviso a Dani en el cierre. T2-01 (L1) ya deja Supabase local, del que salen los valores. |

## 5. Definition of Done aplicable

DEFINITION_OF_DONE §2 y §3.3 (servicios: dependencias inyectadas; aquí, el entorno se pasa como parámetro a cada función del esquema). Sin excepciones de §4. Revisión de seguridad con `security-reviewer` (DD-7).

## 6. Revisión previa

<!-- Se completa tras el subagente spec-reviewer. -->
