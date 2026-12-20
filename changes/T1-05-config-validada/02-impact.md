# Impact analysis · T1-05 · Configuración validada y `.env.example`

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

- **RNF-03:** el modelo se configura por variable. Este cambio valida `CLASSIFIER_MODEL` (forma `creador/modelo`, obligatoria en `live`); el uso en AI SDK es de L2. AT-43, parte de configuración.
- **RNF-05:** secretos solo en servidor y `.env.example` incluido. Se cumple con el envoltorio `server-only` y con `.env.example`.
- **SEC-08 (crítico):** secretos fuera del bundle del cliente. Ninguna variable secreta lleva `NEXT_PUBLIC_`, y el módulo que lee el entorno completo importa `server-only` (SECURITY_SPEC §4, reglas 1 y 2). TP-15.
- **SEC-18 (alto):** el clasificador falso no arranca en producción (DP-04).
- No toca RF, RN ni INV.

## Arquitectura

- ARCHITECTURE §7 es el contrato C-03. Hoy enumera las variables, pero no dice qué módulo exporta la configuración ni con qué forma. Este cambio lo añade a §7 para congelar C-03.
- ARCHITECTURE §4: el módulo de configuración no tiene carpeta. Se propone `src/server/config/`, con un esquema puro, sin `server-only`, importable desde `scripts/` (coding-standards §2: los scripts no importan módulos con `server-only`, IR-05), y un envoltorio con `server-only` para la aplicación.
- Arranque: Next 16 llama a `register()` de `src/instrumentation.ts` una vez al iniciar el servidor, y debe terminar antes de servir peticiones (`node_modules/next/dist/docs/app/api-reference/file-conventions/instrumentation.md`). Es el punto donde validar «al arrancar». No está documentado si `register` corre durante `next build`, así que se protege con `NEXT_PHASE` y se comprueba con el gate `build` sin variables.
- La lectura de `NEXT_PUBLIC_*` en el navegador no pasa por este módulo. Next las inserta en el bundle al compilar, y las leerá el cliente de navegador de Supabase (T2-xx).
- No cambia ninguna AD.

## Modelo de datos

No aplica: no toca tablas, funciones, RLS ni migraciones.

## Seguridad

- SEC-08 (crítico) y SEC-18 (alto). Entra el manejo de `SUPABASE_SECRET_KEY`, `AI_GATEWAY_API_KEY` y `DEMO_PASSWORD`.
- Los mensajes de error nombran la variable, nunca su valor. Ningún log ni prueba contiene un valor real; las pruebas usan valores inventados con la forma correcta.
- **Revisión de seguridad:** el CLI creó el cambio con `security_review: not-required`. Por la skill dev-flow (fase 2), tocar un SEC crítico y la clave secreta la hace obligatoria. Se pedirá el subagente `security-reviewer` en la fase 7 aunque el estado no lo exija, y así se dice en la especificación.

## Clasificador IA

- Valida las variables que leerá el clasificador: `CLASSIFIER_MODE`, `CLASSIFIER_MODEL`, `CLASSIFIER_REASONING`, `CLASSIFIER_CONCURRENCY` y `LOW_CONFIDENCE_THRESHOLD` (AI_SPECIFICATION §2.1, §3, §7). No toca el contrato C-06, el prompt ni el esquema de salida.
- `CLASSIFIER_REASONING` admite los valores portables de AI SDK 7: `provider-default`, `none`, `minimal`, `low`, `medium`, `high`, `xhigh` y `max` (`node_modules/ai/docs/03-ai-sdk-core/26-reasoning.mdx`).
- Autenticación del Gateway (AI_SPECIFICATION §2.1): OIDC en Vercel; en local, la clave o el token de `vercel env pull`.

## Funcionalidades afectadas

- Ninguna pantalla cambia. Cambia el arranque: sin variables válidas, `next start` y `next dev` no sirven peticiones.
- **Rompe la prueba E2E trivial de T1-04 (TP-20)** si `next start` se lanza sin variables. Ahora pasa porque la app no lee nada. Ver DA en la especificación.
- Las vistas previas de Vercel construyen sin secretos y fallarán al abrirlas, lo que DEPLOYMENT_PLAN §2 ya acepta.
- README: hay que documentar `.env.example` y cómo crear `.env.local` (DEFINITION_OF_DONE §2.5).

## Dependencias y contratos

- T1-04 (PR #5) y T1-11 ya están fusionadas. Se puede implementar en cuanto se apruebe.
- **Crea y congela C-03** (ARCHITECTURE §7). Lo usarán T2-07 y T2-11 (clientes de Supabase, L3), T4-02 y siguientes (clasificador, L2), T5-03 (`import-emails`), T4-10 (`eval-classifier`) y `scripts/seed.ts` (T2-07). Si C-03 cambia después, hará falta un cambio aprobado que actualice ARCHITECTURE §7.
- Choques:
  - L2 prepara T3-01 en `src/domain/`, sin solaparse con este cambio.
  - `package.json` no cambia.
  - `playwright.config.ts` (L3, de T1-04) puede cambiar según la DA de E2E.
  - ARCHITECTURE: T1-04 la subió a v1.4, ya en `main`. Ningún otro carril la tiene en curso, según los worktrees `t2-01` y `chg-*`.

## Riesgos

| Riesgo | Mitigación |
| --- | --- |
| R-14: API de Next 16 o de Zod 4 distinta de la recordada | Documentación instalada; `register` comprobado en `instrumentation.md`. Zod 4 se consulta en `node_modules/zod` al escribir el esquema. |
| Nuevo: `register` se ejecuta durante `next build` y rompe TP-15 | Guarda `NEXT_PHASE !== 'phase-production-build'`; el gate `build` de `verify` corre sin variables en el worktree. |
| Nuevo: importar `server-only` desde `instrumentation.ts` lanza fuera de la capa de React Server Components | `register` usa el esquema puro, no el envoltorio. |
| Nuevo: `server-only` lanza al importarlo desde Vitest | Las pruebas del envoltorio lo sustituyen con `vi.mock("server-only")`. |
| Nuevo: E2E deja de arrancar sin variables | DA de E2E en la especificación. |
| IR-06 / IC-02: `fake` rechazado en E2E por `NODE_ENV` | DP-04: solo `VERCEL_ENV`. Una prueba lo comprueba con `NODE_ENV=production` y sin `VERCEL_ENV`. |
| Nuevo: un mensaje de error filtra un secreto | Los mensajes se construyen solo con nombres de variable. Una prueba comprueba que el valor de un secreto inválido no aparece en el mensaje. |

## Skills aplicadas

- `dev-flow` y `sdd-workflow`: fases y citas.
- `supabase-security`: secretos y claves nuevas (SECURITY_SPEC §4). De ahí la revisión de seguridad.
- `ai-classification`: variables del clasificador y autenticación del Gateway, sin tocar C-06.
- `coding-standards` §2: límites de importación para `scripts/` y `server-only`.
