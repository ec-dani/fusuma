# Verificación y revisión · T1-05 · Configuración validada y `.env.example`

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T1-05`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 14.8 |
| lint | `npm run lint` | ok | 18.5 |
| format | `npm run format:check` | no disponible | 0 |
| unit | `npm run test:unit` | ok | 7.5 |
| db | `npm run test:db` | ok | 4.8 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 22.6 |
| audit | `npm audit --audit-level=high` | ok | 9.7 |
| harness | `node scripts/harness/cli.ts check --change T1-05` | ok | 3.2 |

Commit verificado: `7c626297c5eb` · Árbol limpio: sí · Fecha (UTC): 2026-12-20T22:07:58Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

Commit de la verificación: `7c626297c5eb` (gates). Las pruebas U están en `tests/unit/config/` (y `tests/unit/playwright-config.test.ts`); todas pasan en el gate `unit`. Las REV se ejecutaron en el commit `16ea921`, con el árbol limpio.

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | TP-21 | cumple | `app-config.test.ts`: exporta las cinco piezas y `schema.ts` no importa `server-only` ni `next` y no contiene `process.env`. Gate `unit`. |
| CA-2 | TP-21 | cumple | `server-config.test.ts`: sin sustituir `server-only` el import falla; con él sustituido no valida; `getConfig()` devuelve el mismo objeto. Gate `unit`. |
| CA-3 | AT-43 | cumple | `classifier-config.test.ts` y `app-config.test.ts`: `live` sin `CLASSIFIER_MODEL` lanza `ConfigError` con la variable. |
| CA-4 | AT-43 | cumple | `classifier-config.test.ts`: rechaza `gpt-5`, `anthropic/`, `/modelo`, `Anthropic/claude`; acepta `anthropic/claude-x.1` y `openai/gpt-5-mini`. |
| CA-5 | AT-43 | cumple | `classifier-config.test.ts`: `fake` con `VERCEL_ENV=production` rechaza `CLASSIFIER_MODE`; con `NODE_ENV=production` sin `VERCEL_ENV` y con `preview`, acepta. |
| CA-6 | AT-43, TP-21 | cumple con una desviación del texto (ver abajo) | U: `instrumentation.test.ts`, 11 casos (lanza en Vercel; sale con código 1 fuera de Vercel; no valida en build ni en edge; error inesperado, S1). REV: §2.1. |
| CA-7 | TP-15 | cumple | `classifier-config.test.ts`: `live` sin clave con `VERCEL_ENV` `production` o `preview` se acepta. |
| CA-8 | TP-15 | cumple | `classifier-config.test.ts`: sin clave, fuera de Vercel y sin token, nombra `AI_GATEWAY_API_KEY`; con `VERCEL_OIDC_TOKEN` acepta; `fake` nunca la exige. |
| CA-9 | TP-15 | cumple | §2.2: build sin variables ni `.env.local`, código 0, sin avisos. Gate `build`. |
| CA-10 | TP-21 | cumple | `classifier-config.test.ts`: valores por defecto, variables vacías, razonamientos, concurrencia (0, 21, 2.5, cinco, 1, 20) y umbral (0, 1, alto, 0.5). |
| CA-11 | TP-21 | cumple | `supabase-config.test.ts`: ausente, vacía y forma inválida por cada variable; claves heredadas. |
| CA-12 | TP-21 | cumple | `app-config.test.ts` y `supabase-config.test.ts`: un solo `ConfigError` con todas las variables y sin el valor centinela. |
| CA-13 | TP-21 | cumple | `app-config.test.ts`: `parseSeedConfig` exige `DEMO_PASSWORD`; `parseAppConfig` no. |
| CA-14 | TP-21 | cumple | `env-example.test.ts`: exactamente las diez variables, `NOMBRE=` sin valor, solo dos `NEXT_PUBLIC_`. |
| CA-15 | TP-21 | cumple | U: `playwright-config.test.ts` (caso TP-21). REV: §2.3. |

### 2.1 CA-6, parte REV (`next start` y `next dev`)

**Desviación del texto de CA-6.** Su parte REV pide que `next start` con `CLASSIFIER_MODE=fake` y `VERCEL_ENV=production` «termine con código 1». Pero con `VERCEL_ENV=production` el código lanza y no sale, que es lo que dice DA-6 («en un despliegue»). Con ese entorno el REV no puede pasar tal como está escrito. Se ejecutaron los dos casos coherentes con DA-6, y la desviación queda para que Dani la resuelva (ver `08-completion.md`).

Entorno común: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` y `SUPABASE_SECRET_KEY` con valores de prueba inventados, sin ningún `.env*`. Salida literal (sin códigos de color):

```
== A. next start, live sin CLASSIFIER_MODEL, sin VERCEL_ENV, sin peticiones
▲ Next.js 16.5.3
- Local:         http://localhost:3111
✓ Ready in 1043ms
Configuración no válida (ARCHITECTURE §7):
- CLASSIFIER_MODEL: es obligatoria en modo live
- AI_GATEWAY_API_KEY: es obligatoria en modo live fuera de Vercel (o el token de vercel env pull)
exit=1 segundos=14

== B. next dev, mismo entorno
▲ Next.js 16.5.3 (Turbopack)
✓ Ready in 2.3s
Configuración no válida (ARCHITECTURE §7):
- CLASSIFIER_MODEL: es obligatoria en modo live
- AI_GATEWAY_API_KEY: es obligatoria en modo live fuera de Vercel (o el token de vercel env pull)
exit=1 segundos=18

== C. next start, CLASSIFIER_MODE=fake y VERCEL_ENV=production (despliegue: lanza)
Failed to prepare server [ConfigError]: An error occurred while loading instrumentation hook: Configuración no válida (ARCHITECTURE §7):
- CLASSIFIER_MODE: fake no puede arrancar en producción (DP-04)
GET / -> http=500 ; el proceso sigue vivo y fue detenido por timeout (exit=124)

== D. next start, CLASSIFIER_MODE=fake, sin VERCEL_ENV (local y CI): arranca
GET / -> http=200
```

La salida de A y B es en Windows con TTY redirigido a un fichero y a una tubería: el mensaje se escribe completo antes de salir.

### 2.2 CA-9 (build sin variables)

```
variables de la aplicación en el entorno: 0
ficheros .env* en el worktree: .env.example (Next no lo carga)
npm run build -> ✓ Compiled successfully in 2.5s ; ✓ Generating static pages (4/4) ; build-exit=0
sin avisos de instrumentation (tras P10)
```

### 2.3 CA-15 (E2E con la configuración)

`npm run test:e2e` con las tres variables de Supabase inventadas en el entorno del proceso, sin `.env*`:

```
ok 1 [e2e] › tests\e2e\test-infra.spec.ts:3:1 › TP-20 la app local responde con HTML en la URL base (779ms)
1 passed (33.9s)
```

## 3. Definition of Done

DEFINITION_OF_DONE §2 y §3.3, por analogía (§3.3 es la lista de servicios y clasificador: aquí aplica la inyección del entorno).

| Punto | Estado | Evidencia |
| --- | --- | --- |
| §2.1 Especificación al día con su versión | cumple | ARCHITECTURE v1.5 (§7.1 con C-03), TEST_PLAN v1.8 (TP-21), TASK_BREAKDOWN v1.7. Matiz: la regla nueva de CHG-004 pide «pendiente» a un `feature`; ver `08-completion.md`. |
| §2.2 Criterios con prueba | cumple | §2 de este fichero. |
| §2.3 Camino de error y pruebas sin relajar | cumple | Pruebas de ausente, vacía, forma inválida y error inesperado. P8 añadió `VERCEL_ENV=production` a dos casos de P5 y cambió dos títulos, sin quitar aserciones; los casos TP-20 de Playwright no se tocan. |
| §2.4 Sin secretos ni contenido en logs | cumple | `ConfigError` nunca lleva valores (pruebas con valor centinela); un error inesperado escribe solo su nombre. HC-18 verde. Revisión de seguridad en §5. |
| §2.5 README al día | cumple | Arranque con `.env.local`, variables y E2E. |
| §3.3 Dependencias inyectadas | cumple | Cada función del esquema recibe el entorno; solo `index.ts` e `instrumentation*.ts` leen `process.env`. |
| Dependencias nuevas (DP-15) | cumple | Ninguna: Zod y `server-only` ya estaban. |

## 4. Revisión de código

Veredicto: aprobado.

Sin bloqueantes. Dos importantes y cinco menores:

- **I1** (CA-6, REV, contradice DA-6): no se resuelve en código. Ver §2.1 y `08-completion.md`: hace falta que Dani decida entre reescribir CA-6 (cambia los criterios y exige otra aprobación) o aceptar la desviación.
- **I2** (ARCHITECTURE §7.1 no cita `instrumentation-node.ts`, que desde P10 también lee `process.env`): pendiente. Los documentos normativos solo se editan en specification o planning; se corrige junto con I1 si Dani reabre, y si no, queda en `08-completion.md` como trabajo para la consolidación.
- M1 (versiones de `docs/` en un `feature`): ver §3.
- M2 (rama inalcanzable en `parseClassifierConfig`): se mantiene; solo estrecha el tipo.
- M3 (`isVercelDeployment` duplicada en `schema.ts` e `instrumentation-node.ts`): se deja; exportarla ampliaría el contrato C-03.
- M4 (el doble de `stderr.write` es síncrono): lo cubre la salida real de §2.1 en Windows.
- M5 (07 sin rellenar): este fichero.

## 5. Revisión de seguridad

Veredicto: aprobado.

Sin bloqueantes; HC-18, `NEXT_PUBLIC_`, `server-only`, DP-04 y la exención de la clave del Gateway cumplen. Un importante y cinco menores:

- **S1** (importante: fuera de Vercel, un error que no fuera `ConfigError` se relanzaba y Next sigue escuchando): resuelto con P11. Fuera de Vercel, cualquier error escribe su nombre (nunca su mensaje) y termina el proceso; en un despliegue sigue lanzando. Prueba: dos casos nuevos en `instrumentation.test.ts`.
- S2: `fake` arranca con `VERCEL_ENV` ausente (lo que dice DP-04; el E2E local lo necesita). Límite conocido.
- S3: `VERCEL_ENV=preview` exime la clave del Gateway aunque no haya OIDC; falla en la primera llamada con `config_error`. Aceptado.
- S4: `webServerEnv()` copia todo `process.env`; Playwright ya lo hace. Inocuo, y `fake` impide llamar al modelo real.
- S5: `next dev` también termina con una configuración inválida (aceptado en DA-6).
- S6: los literales de prueba son falsos; HC-18 no los marca.

Quedan dos comprobaciones que no se pueden hacer leyendo código y son de Dani (DP-16): que Vercel de verdad no inicialice la función cuando `register()` lanza (desplegar un preview con `SUPABASE_SECRET_KEY` vacía y ver que responde 500), y un preview con `live` y sin credencial, que debe dar `config_error`.

## 6. Ficheros fuera del alcance del plan

- `docs/ARCHITECTURE.md`, `docs/TEST_PLAN.md`, `docs/TASK_BREAKDOWN.md`, `README.md`: documentos de §7 de la especificación, escritos en specification y planning.
- `.env.example`: P6 (solo cambia la cabecera).
- `changes/INDEX.md`: lo genera el CLI.
- `src/instrumentation-node.ts`: lo añade P10 (está en sus «Ficheros»).
