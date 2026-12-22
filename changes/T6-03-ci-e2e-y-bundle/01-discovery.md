# Discovery · T6-03 · Arnés E2E y job de CI (agrupa T2-14)

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que cada PR ejecute en CI las pruebas E2E contra la aplicación construida, con Supabase local y el clasificador falso, y que además un segundo job compruebe que ningún secreto llega al navegador. Un solo cambio de tipo `harness` agrupa las dos tareas, con una tarea P por cada una (como DM-10): **T6-03** (job `e2e` y el arnés de sesiones y datos que lo hace útil) y **T2-14** (job de no filtración de secretos en el bundle).

## Por qué

- **T6-03:** TEST_PLAN §2 pone E2E sobre `next build && next start` con Supabase local, seed y factoría por suite, clasificador falso (DP-04) y «cada push (CI)»; DEFINITION_OF_DONE §3.4 exige el AT de nivel E2E de cada pantalla en verde en CI; AT-33 (RF-28, RF-39) necesita un E2E que hoy no existe.
- **T2-14:** RNF-05 y SEC-08 (la clave secreta y la del modelo nunca llegan al cliente) y AT-36, de nivel «U (CI)»: un build con valores de prueba conocidos no los deja en `.next/static`, ninguna variable secreta empieza por `NEXT_PUBLIC_` y git ignora `.env*` salvo `.env.example`.
- DM-06 de MVP_SCOPE: las tareas de CI se hacen con `--type harness` y un fichero de workflow por job. DM-10 y la regla de carriles: cada carril libre agrupa las tareas que pueda.

## Problema que resuelve

- Hoy `npm run test:e2e` solo corre en el portátil (gate de `verify`) con variables ficticias de Supabase: ninguna prueba E2E se ejecuta en CI, así que una fusión puede romper la redirección a `/login` o el arranque de la aplicación sin que nadie lo vea. Sin sesiones por API ni reinicio de datos, T6-04 en adelante (tablero, detalle, importación) no pueden escribir sus E2E: T6-03 es su requisito.
- Nada comprueba hoy que `.next/static` no contenga `SUPABASE_SECRET_KEY` ni `AI_GATEWAY_API_KEY`. T2-11 acaba de introducir el cliente de sistema con la clave secreta y T4-xx el del modelo: es el momento de poner la red de seguridad antes de que haya consumidores.

## Origen

Fichas T6-03 (fase F6, tamaño M, depende de T2-09, T2-13 y T4-04, las tres fusionadas) y T2-14 (fase F2, tamaño S, depende de T1-06 y T2-11, fusionadas) de TASK_BREAKDOWN; ambas «de tipo `harness`, con un fichero de workflow por job». Siguiente cambio del carril L3 de MVP_SCOPE §6.3 tras T2-11 (fusionado en `main` el 22/12/2026). La agrupación de T6-03 con T2-14 es decisión mía por la instrucción de Dani del 21/12/2026 («en cada carril libre haz que se agrupen las tareas que se puedan»); queda marcada como DA-1 de la especificación.

## Fuera de alcance

- Las pantallas y los E2E de cada una (`/login`, tablero, detalle, importación): T6-01, T6-04 en adelante. Aquí solo el arnés y AT-33.
- La parte de AT-33 «una Server Action invocada sin sesión se rechaza»: hoy no hay ninguna acción protegida que invocar (las guardas las usarán T3-10 y siguientes). Se cubre en la primera tarea que cree una (DA-4).
- Marcar los checks `e2e` y `bundle` como obligatorios en el ruleset de `main`: lo hace Dani en GitHub (VER-09, como con `quality` y `db`).
- Acelerar el arranque de Supabase o cachear Chromium: solo si el job pasa del tiempo razonable (se anota como trabajo nuevo).
- Pruebas de humo contra producción y el despliegue: T8-xx.
- Restituir la comprobación de HTML de TP-20 que T2-11 dejó en espera (DA-9 de T2-11): llega con `/login` (T6-01).

## Preguntas abiertas

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | ¿Se agrupan T6-03 y T2-14 en un solo cambio? | Fichas, MVP_SCOPE DM-06, DM-10 y §6.3 | DA-1 de `03-spec.md`. |
| 2 | ¿Cómo se crea la sesión de un usuario demo «por API» en Playwright, si las cookies de `@supabase/ssr` van troceadas y con el nombre del proyecto? | `node_modules/@supabase/ssr`, `tests/db/harness/clients.ts` | DA-2 de `03-spec.md`. |
| 3 | ¿Dónde vive el reinicio de datos por suite y qué reutiliza de la factoría de T2-08? | `tests/db/harness/` (C-02), TEST_PLAN §2 | DA-3 de `03-spec.md`. |
| 4 | ¿Cómo se cumple en E2E la parte «Server Action sin sesión» de AT-33 si aún no hay acciones protegidas? | `src/server/actions/` (solo `auth.ts`) | DA-4 de `03-spec.md`. |
| 5 | ¿Trazas y vídeo «solo en fallo» se suben como artefacto de CI? Eso añade una acción de terceros (`upload-artifact`) a un workflow que hasta ahora solo usa `checkout`, `setup-node` y `setup-cli`. | `db.yml`, HT-30 (prohíbe acciones ajenas) | DA-5 de `03-spec.md`. |
| 6 | ¿Cómo se implementa AT-36 («U (CI)»): prueba Vitest sobre `.next/static` tras un build con centinelas, o script propio del job? | ACCEPTANCE_TESTS §1 y AT-36, TEST_PLAN §2 | DA-6 de `03-spec.md`. |
| 7 | ¿Dónde viven las variables del E2E en CI? El job no tiene secretos, pero la aplicación necesita las tres de Supabase y `CLASSIFIER_MODE=fake`. | `playwright.config.ts`, `db.yml` (DD-4 de T2-09) | DA-7 de `03-spec.md`. |
