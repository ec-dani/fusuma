# Plan · T1-05 · Configuración validada y `.env.example`

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Este fichero no cambia tras la aprobación: el progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

De dentro hacia fuera: primero el esquema puro por secciones (Supabase, clasificador, app y seed), que es casi toda la lógica y se prueba en U con objetos de entorno explícitos. Después el envoltorio `server-only`, `register()` de `instrumentation.ts`, `.env.example` y el ajuste de Playwright de DA-2. El README se escribe en planning, porque el harness solo lo deja escribir en specification, planning y completion (HARNESS_SPEC §11).

Cada RED es una prueba U que falla porque el módulo o la regla aún no existen: Vitest informa del fallo, que el harness exige (lección de T1-04). Las pruebas usan valores inventados con la forma correcta, nunca `process.env` real ni secretos.

Fuera de `tdd`, en verificación, se demuestran tres cosas con su salida literal en `07-verification.md`: que el build funciona sin variables (CA-9, gate `build` en un worktree sin `.env.local`), que `next start` no arranca con `fake` en producción (parte manual de CA-6) y que `npm run test:e2e` pasa con variables de Supabase inventadas en el entorno del proceso, nunca en un `.env*` (parte manual de CA-15). Tras P8, además: `next start` con `fake`, `VERCEL_ENV=production` y sin peticiones termina en menos de 30 s con código 1, y `next dev` con un entorno inválido también termina (parte REV de CA-6, DA-6), comprobado en Windows.

No se pudo comprobar antes de la aprobación que un `register()` que lanza impide servir peticiones en Next 16.5.3: el harness deniega crear una app de prueba en el scratchpad (HR-23, por el nombre `package.json`). Es el riesgo 2.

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
- **TDD:** no aplica: `.env.example` ya existe desde T1-02 con los diez nombres y sin valores; la prueba de CA-14 lo caracteriza y lo protege
- **DoD:** §2
- **Hecho cuando:** la prueba pasa: `.env.example` declara exactamente las diez variables de ARCHITECTURE §7 con `NOMBRE=` y sin valor, y solo las dos públicas de Supabase llevan `NEXT_PUBLIC_` (CA-14). La cabecera deja de decir que la validación «llega con T1-05» y remite a ARCHITECTURE §7.1.

### P7 · Clasificador falso en E2E

- **Depende de:** —
- **Ficheros:** `playwright.config.ts`, `tests/unit/playwright-config.test.ts`
- **Pruebas:** TP-21
- **Comando:** `npm run test:unit -- tests/unit/playwright-config.test.ts`
- **TDD:** obligatorio
- **DoD:** §2
- **Hecho cuando:** un caso nuevo titulado «TP-21 …» comprueba que el `webServer` lleva `env` con `CLASSIFIER_MODE: "fake"` y el resto del entorno del proceso; los casos de TP-20 de T1-04 no se tocan y siguen en verde (CA-15, DA-2).

### P8 · Terminar el proceso si la configuración no es válida

- **Depende de:** P5
- **Ficheros:** `src/instrumentation.ts`, `tests/unit/config/instrumentation.test.ts`
- **Pruebas:** AT-43, TP-21
- **Comando:** `npm run test:unit -- tests/unit/config/instrumentation.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** con un entorno inválido y `VERCEL_ENV` ausente o igual a `development`, `register()` escribe en stderr el mensaje de `ConfigError`, que nombra la variable y no contiene ningún valor, llama a `process.exit(1)` (sustituido con `vi.spyOn`) y no lanza. Con `VERCEL_ENV=production` o `preview` sigue lanzando `ConfigError`. Con un entorno válido, durante el build o en edge, `process.exit` no se llama. `VERCEL_ENV` entra en la lista de variables que la prueba limpia. Los casos de P5 que esperan el lanzamiento fijan `VERCEL_ENV=production` y su título pasa a «… en Vercel lanza ConfigError»; no se quita ni relaja ninguna aserción (DA-6).

### P9 · Tipos de la prueba de P8

- **Depende de:** P8
- **Ficheros:** `tests/unit/config/instrumentation.test.ts`
- **Pruebas:** AT-43, TP-21
- **Comando:** `npm run test:unit -- tests/unit/config/instrumentation.test.ts`
- **TDD:** no aplica: corrige un tipo implícito (`any`, TS7031) en la prueba de P8 que rompió los gates `typecheck` y `build` de `verify`; no cambia ningún comportamiento ni aserción
- **DoD:** §2
- **Hecho cuando:** `npm run typecheck` pasa y las pruebas de `instrumentation.test.ts` siguen en verde sin cambiar sus aserciones.

### P10 · Código solo de Node fuera del módulo común de instrumentation

- **Depende de:** P9
- **Ficheros:** `src/instrumentation.ts`, `src/instrumentation-node.ts`
- **Pruebas:** AT-43, TP-21
- **Comando:** `npm run test:unit -- tests/unit/config/instrumentation.test.ts`
- **TDD:** no aplica: refactor sin cambio de comportamiento que quita dos avisos del build de Next (`process.exit` y `process.stderr` no existen en el runtime edge); lo cubren los casos de P5 y P8, que no se tocan
- **DoD:** §2
- **Hecho cuando:** `register()` solo comprueba `NEXT_RUNTIME`, importa dinámicamente `instrumentation-node.ts` (que contiene la validación, `process.stderr` y `process.exit`) y `npm run build` termina sin avisos de `instrumentation.ts`. Los casos de `instrumentation.test.ts` pasan sin cambios.

### P11 · Fallar cerrado ante cualquier error de arranque fuera de Vercel

- **Depende de:** P10
- **Ficheros:** `src/instrumentation-node.ts`, `tests/unit/config/instrumentation.test.ts`
- **Pruebas:** AT-43, TP-21
- **Comando:** `npm run test:unit -- tests/unit/config/instrumentation.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** fuera de un despliegue de Vercel, un error que no es `ConfigError` al validar (por ejemplo, un fallo inesperado de Zod) escribe en stderr solo el nombre del error, nunca su mensaje, y llama a `process.exit(1)`; en un despliegue sigue lanzando. Hallazgo S1 de `security-reviewer`: el camino de seguridad debe ser el mismo para cualquier error, no solo para `ConfigError`. Los casos existentes de P5, P8 y P9 no se tocan.

## 3. Orden y paralelismo

P1 → P2 → P3 → P4 → P5 → P6 → P7 → P8 → P9 → P10 → P11, una tarea en curso cada vez. P9, P10 y P11 se añaden en verificación. P1 a P7 ya están hechas; P8 se añade al reabrir por DA-6. P6 y P7 no dependen de las demás, pero no compensa adelantarlas.

## 4. Riesgos del plan

| # | Riesgo | Qué se hará |
| --- | --- | --- |
| 1 | `register()` también se ejecuta durante `next build` y la guarda `NEXT_PHASE` no basta. | El gate `build` de `verify` corre en el worktree sin `.env*`. Si falla, se diagnostica, y si hay que cambiar el diseño de DD-2, `reopen`. |
| 2 | Lanzar en `register()` no impide que `next start` sirva peticiones. **Ocurrió:** el proceso siguió vivo y respondió 500; se reabrió con DA-6 y P8. | En verificación se comprueba que `next start` y `next dev` terminan con código 1 sin peticiones. Si `process.exit` tampoco basta, o el mensaje se pierde, `reopen` otra vez y se lleva a Dani la alternativa (c) de DA-6. |
| 3 | La API de Zod 4 difiere de la recordada (R-14). | Se consultan los tipos de `node_modules/zod`. Los mensajes del `ConfigError` se construyen con los nombres de variable, sin depender del texto de Zod. |
| 4 | `vi.mock("server-only")` o la importación dinámica con `vi.resetModules` no se comportan como se espera. | Se ajusta la prueba sin cambiar lo que comprueba. Si no hay forma de probarlo en U, `reopen` y CA-2 pasa a revisión. |
| 5 | Playwright reemplaza el entorno en lugar de combinarlo cuando se pasa `webServer.env`. | La configuración combina `process.env` de forma explícita. |
| 6 | Sin `.env.local`, el gate `e2e` de los siguientes cambios falla en local (DA-2). | README y aviso a Dani en el cierre. T2-01 (L1) ya deja Supabase local, del que salen los valores. |

## 5. Definition of Done aplicable

DEFINITION_OF_DONE §2 y §3.3 por analogía: §3.3 es la lista de servicios y clasificador (T4 y T5); de ella aplica la inyección de dependencias (aquí, el entorno se pasa como parámetro a cada función del esquema) y no aplican las casillas sobre otras carpetas. Sin excepciones de §4. Revisión de seguridad con `security-reviewer` (DD-7).

## 6. Revisión previa

Subagente `spec-reviewer`, veredicto «cambios necesarios», con dos bloqueantes, los dos resueltos:

- **R1.** `.env.example` ya existía desde T1-02, así que no había RED posible para P6. Resuelto: discovery corregido; P6 pasa a `TDD: no aplica` con la prueba de CA-14 como comando, y actualiza la cabecera.
- **R2.** `schema.ts` e `instrumentation.ts` no cumplen la regla 2 de SECURITY_SPEC §4 tal como está escrita. Resuelto: regla 9 en ARCHITECTURE §7.1 (solo `index.ts` e `instrumentation.ts` leen `process.env`), CA-1 comprueba que `schema.ts` no contiene `process.env`, y DA-5 deja la excepción a decisión de Dani.

Observaciones aplicadas:

- O1: CA-3 cita `parseClassifierConfig`.
- O2: variables vacías en CA-10.
- O3: no se pudo hacer el experimento previo; queda en §1 y en el riesgo 2.
- O4: niveles de CA-6, CA-9 y CA-15 como verificación manual; CA-9 sin «ningún `.env*`».
- O5: E2E con variables inventadas en verificación.
- O6: DA-2 fija T1-06.
- O7: estado de la revisión de seguridad.
- O8: P7 añade un caso TP-21 sin tocar TP-20.
- O9: §3.3 por analogía.
- O10: DA-1 y la regla 6 usan `VERCEL_ENV` en lugar de `VERCEL=1`, y CA-7 y CA-8 se ajustan.

Preguntas del revisor para Dani: la excepción de DA-5 y quién pone las variables en CI (DA-2 propone T1-06).

Segunda revisión, tras reabrir por DA-6: veredicto «cambios necesarios», con dos bloqueantes, los dos resueltos.

- **R1.** DA-6 usaba `VERCEL=1`, en contra de DA-1. Ahora usa `VERCEL_ENV` igual a `production` o `preview`.
- **R2.** CA-6 no fijaba el procedimiento. Ahora: sin peticiones, termina en menos de 30 s con código 1.

Observaciones aplicadas:

- O1 y O2: P8 limpia `VERCEL_ENV` y prueba que no sale con un entorno válido, ni en build ni en edge, que stderr no lleva valores y que no lanza tras la salida.
- O3: títulos de P5.
- O4: `next dev` aceptado en DA-6 y comprobado en el REV.
- O5: la salida espera a que se escriba stderr; se comprueba en Windows.
- O6: fila de ARCHITECTURE en §7.
- O8: la parte REV, en §1.
- O9: riesgo 2.
- O11: DA-6 al final.
