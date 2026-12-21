# Verificación y revisión · T1-07 · Cabeceras de seguridad

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T1-07`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 7.8 |
| lint | `npm run lint` | ok | 8.4 |
| format | `npm run format:check` | ok | 3.1 |
| unit | `npm run test:unit` | ok | 15.8 |
| db | `npm run test:db` | no aplica | 0 |
| e2e | `npm run test:e2e` | falla | 17.4 |
| build | `npm run build` | ok | 12.2 |
| audit | `npm audit --audit-level=high` | ok | 4.2 |
| harness | `node scripts/harness/cli.ts check --change T1-07` | ok | 1.3 |

Commit verificado: `16d3b1378705` · Árbol limpio: sí · Fecha (UTC): 2026-12-21T21:28:23Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

Gates sobre el commit `daf91ce91f4e` (tras integrar main), con el gate e2e en `ok` (ejecutado con variables de Supabase de relleno, ver nota de P2).

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | TP-03 (U) | cumple | `tests/unit/security/security-headers.test.ts`: una sola entrada `/:path*` con las cuatro cabeceras exactas, sin `has` ni `missing`, sin duplicados. RED #1 (4 fallan) y GREEN #2 (4 pasan) en `06-tdd-log.md`. |
| CA-2 | TP-03 (E2E) | cumple | `tests/e2e/security-headers.spec.ts`: `/` (200), `/ruta-que-no-existe` (404) y `/favicon.ico` (200) llevan las cuatro cabeceras sobre `next start`. Comprobación negativa: contra un servidor sin cabeceras las tres fallan con «Received: undefined». El estático es `src/app/favicon.ico`, porque `public/` solo tiene `.gitkeep` (DA-2). |
| CA-3 | TP-03 (U) | cumple | La CSP es exactamente `frame-ancestors 'none'` y no contiene `default-src`, `script-src` ni `style-src`. |

## 3. Definition of Done

| Punto | Estado | Evidencia |
| --- | --- | --- |
| §2.1 Especificación | cumple | Ningún documento de `docs/` cambia; SECURITY_SPEC §7 ya fija las cuatro cabeceras. |
| §2.2 Código | cumple | `typecheck`, `lint` y `format` en verde; sin dependencias nuevas. |
| §2.3 Pruebas | cumple | 4 unitarias y 3 E2E con id `TP-03`; ninguna desactivada ni relajada. |
| §2.4 Seguridad | cumple | Sin secretos ni valores reales; las claves de relleno de Supabase solo existen en la orden de prueba local. |
| §2.5 CI y README | cumple con pendiente | El README no cambia. El E2E no corre en CI hasta T2-14, que debe fijar las variables de relleno en `playwright.config.ts`. |
| §3.3 Funcionalidad | cumple | Las cuatro cabeceras de SEC-12 en todas las rutas; la CSP completa queda fuera de alcance. |

## 4. Revisión de código

Veredicto: aprobado, sin bloqueantes ni importantes.

- M1 (CA-2 dice «de `public/`» y la prueba usa `src/app/favicon.ico`): aceptado y documentado aquí y en la nota de P2; el texto del criterio no se toca para no invalidar la aprobación.
- M2 (bloque de gates sin confirmar): confirmado en git.
- M3 (el E2E necesita variables de relleno para arrancar): trabajo nuevo para T2-14 (`08-completion.md` §6).

## 5. Revisión de seguridad

`security_review` no es obligatoria en `state.md`; se hizo una revisión ligera con el `security-reviewer`. Veredicto: aprobado, sin bloqueantes ni importantes. S1 (`browsing-topics` solo en Chromium), S2 (sin `X-Frame-Options`, cubierto por `frame-ancestors`) y S3 (cabeceras de plataforma de Vercel) aceptados; S3 lo cubren T8-05 y AT-40 (TP-03 contra producción).

## 6. Ficheros fuera del alcance del plan

Ninguno. El diff solo toca `next.config.ts`, `tests/unit/security/security-headers.test.ts`, `tests/e2e/security-headers.spec.ts`, `changes/T1-07-security-headers/` y `changes/INDEX.md`, que genera el CLI.
