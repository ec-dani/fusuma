# Impact analysis · T6-03 · Arnés E2E y job de CI (agrupa T2-14)

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

RF-28 y RF-39 (AT-33: sin sesión se acaba en `/login`), RNF-05 (los secretos no llegan al navegador, AT-36). No cambia ningún requisito: pone en CI dos comprobaciones que hoy solo se hacen a mano o no se hacen.

## Arquitectura

ARCHITECTURE §8 (CI) y TEST_PLAN §2 y §2.1 (E2E sobre `next build && next start` con Supabase local, seed y factoría por suite, clasificador falso por DP-04). Añade dos ficheros de workflow, uno por job (DM-06): `.github/workflows/e2e.yml` con el job `e2e` y `.github/workflows/bundle.yml` con el job `bundle`. Añade un arnés de E2E bajo `tests/e2e/` (sesiones por usuario demo creadas por API y reinicio de datos con la factoría de T2-08), un script y su prueba para AT-36, y pruebas del harness en `scripts/harness/test/` que leen el texto de cada workflow, como HT-29 y HT-30. Toca `playwright.config.ts` (vídeo solo en fallo, carga de variables) y `package.json` solo si hace falta un script, sin dependencias nuevas (DP-15). No toca `src/` ni `supabase/`. Sin reglas de importación nuevas: `tests/e2e/` reutiliza `tests/db/harness/` (C-02) por importación relativa.

## Modelo de datos

No aplica: no cambia tablas, funciones ni RLS. El arnés **usa** el esquema con `supabase db reset` y la factoría (C-02, congelada) para crear y reiniciar datos de las suites E2E.

## Seguridad

- **SEC-08 (crítico):** T2-14 es precisamente el control que verifica que `SUPABASE_SECRET_KEY` y `AI_GATEWAY_API_KEY` no acaban en `.next/static`, que ninguna variable secreta del esquema empieza por `NEXT_PUBLIC_` y que git ignora `.env*` salvo `.env.example`. Como cita un SEC crítico, la revisión de seguridad es **obligatoria** (HC-21, `security_review: required`).
- **SEC-06 y SEC-07:** AT-33 comprueba en E2E que sin sesión se llega a `/login`; el arnés crea sesiones de usuarios demo por la API de Supabase con las claves locales del runner y nunca las escribe en un fichero ni las imprime.
- **Superficie de CI:** dos workflows nuevos. Mismas reglas que `db.yml`: `permissions: contents: read`, sin `secrets.`, sin claves del modelo ni de producción, `persist-credentials: false`, `timeout-minutes`, sin `continue-on-error`. El job `bundle` usa valores centinela inventados, nunca claves reales (CLAUDE.md prohíbe secretos reales en CI). Si se suben trazas y vídeo como artefacto (DA-5), hay que cuidar que no contengan claves: el arnés no las imprime y los vídeos son de una aplicación con datos sintéticos.
- No entra ninguna clave de producción ni del modelo real (el clasificador va con `CLASSIFIER_MODE=fake`).

## Clasificador IA

No aplica: no toca el clasificador. Solo lo arranca en modo falso, como ya exige DP-04, y el job `bundle` usa un valor centinela para `AI_GATEWAY_API_KEY` sin llamar a ningún modelo.

## Funcionalidades afectadas

Ninguna pantalla ni comando para el usuario. En GitHub aparecen dos checks nuevos por PR (`e2e` y `bundle`) y el PR tarda más (Supabase, `next build` y Chromium en el runner). La suite E2E existente (TP-03 y TP-20 de T1-07 y T1-04, ya adaptadas a `/login` por T2-11) debe seguir en verde también contra una Supabase real y no solo con variables ficticias. `quality`, `db` y `harness-*` no cambian.

## Dependencias y contratos

T2-09 (job `db`, fusionada: el nuevo `e2e.yml` copia su plantilla de pila local), T2-13 (acciones de sesión, fusionada en T2-11), T4-04 (clasificador falso, fusionado en T4-06), T1-06 (pipeline y cabeceras) y T2-11 (guardas y proxy), todas en `main`. Contratos usados, no cambiados: C-02 (factoría y clientes DB) y C-03 (esquema de configuración, para el centinela y la lista de variables secretas). Choques en curso: `harness.yml`, `quality.yml` y `db.yml` no se tocan; HARNESS_SPEC §10 y §12 sí (cambio `harness`, sube versión) y no hay otro cambio abierto sobre esas secciones (CHG-011, el último, está fusionado). Comparte con otros carriles la pila local de Supabase: el candado `.worktrees/.db-lock` cubre `test:db`, `db reset` y `verify` mientras desarrollo el arnés.

## Riesgos

- **Job E2E lento o frágil:** Supabase, `next build`, Playwright y Chromium en cada PR. Mitigación: `timeout-minutes`, un reintento solo en CI (TEST_PLAN §9), trazas y vídeo solo en fallo; si pasa del tiempo razonable se propone caché de navegadores o de imágenes como trabajo nuevo.
- **Diferencias runner/portátil (primera ejecución real):** la aplicación y Playwright nunca se han ejecutado contra Supabase real en un runner. Mitigación: una validación manual nueva (HV) revisa el primer run en el PR.
- **Acciones de terceros:** `supabase/setup-cli` ya existe; `upload-artifact` sería una más (DA-5). Mitigación: acción oficial de GitHub, por versión mayor, permisos mínimos y sin secretos, y HT que fija exactamente cuáles se admiten.
- **Falso verde de AT-36:** un centinela que no llegue a la aplicación daría un verde vacío. Mitigación: una prueba que prueba el escáner con un bundle que sí contiene el centinela (debe fallar) y otro limpio.
- **Sesiones demo por API dependen del formato de cookies de `@supabase/ssr` (troceadas, con el nombre del proyecto):** puede cambiar con la versión. Mitigación: se construyen con el propio cliente de `@supabase/ssr` y una prueba lo comprueba contra la aplicación real.

## Skills aplicadas

`sdd-workflow` (ids y trazabilidad: AT-33, AT-36, HT nuevos, HV nuevo), `tdd-workflow` (cómo probar un workflow como texto, igual que HT-29 y HT-30, y el escáner del bundle con casos buenos y defectuosos) y `supabase-security` (las sesiones por API usan solo claves locales; nada de claves en ficheros ni en logs).
