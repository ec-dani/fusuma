# Especificación · T1-07 · Cabeceras de seguridad

> Nivel ligero (docs/HARNESS_SPEC.md §3.6): un solo fichero con lo que debe cumplir el cambio y las tareas para hacerlo. Lo que aprueba Dani son los criterios de la sección 2; las tareas se pueden ajustar sin reabrir mientras no cambien esos criterios.

## 1. Objetivo

Que la aplicación envíe en todas sus rutas las cuatro cabeceras de SECURITY_SPEC §7 (SEC-12): `Content-Security-Policy: frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` y una `Permissions-Policy` restrictiva. Así ninguna página puede incrustarse en un marco de otro sitio, el navegador no adivina tipos de contenido, no se filtra la URL completa a terceros y se desactivan las funciones del navegador que la aplicación no usa. Ficha T1-07 de TASK_BREAKDOWN; fase F1, depende de T1-04.

## 2. Criterios de aceptación

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado `next.config.ts`, cuando se resuelve `headers()`, entonces devuelve una única entrada con `source` `/:path*` que cubre todas las rutas, con exactamente las cuatro cabeceras y estos valores: `Content-Security-Policy: frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` y `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()`. | TP-03 | U |
| CA-2 | Dada la aplicación compilada y arrancada con `next start` en local, cuando se pide `/`, una ruta que no existe (404) y un fichero estático de `public/`, entonces cada respuesta lleva las cuatro cabeceras con los valores de CA-1. | TP-03 | E2E |
| CA-3 | Dado `next.config.ts`, cuando se resuelve `headers()`, entonces la política de `Content-Security-Policy` es solo `frame-ancestors 'none'` (sin `default-src`, `script-src` ni otras directivas, que quedan para «con más tiempo» de SECURITY_SPEC §7 y §9), de modo que no rompe los estilos ni los scripts de Next.js. | TP-03 | U |

## 3. Tareas

### P1 · Cabeceras de seguridad en `next.config.ts`

- **Depende de:** —
- **Ficheros:** `next.config.ts`, `tests/unit/security/security-headers.test.ts`
- **Pruebas:** TP-03
- **Comando:** `npm run test:unit -- tests/unit/security/security-headers.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** la prueba, escrita antes, falla con la configuración actual (sin `headers`) y pasa con `headers()` devolviendo la entrada de CA-1; hay además casos para CA-3 y uno que falla si se añade una cabecera de más o falta una. Los títulos empiezan por `TP-03`. La configuración de Turbopack existente no cambia.

### P2 · Prueba E2E de las cabeceras sobre `next start`

- **Depende de:** P1
- **Ficheros:** `tests/e2e/security-headers.spec.ts`
- **Pruebas:** TP-03
- **Comando:** `npm run test:e2e -- tests/e2e/security-headers.spec.ts`
- **TDD:** no aplica: verifica sobre el servidor real lo que P1 ya prueba en unidad; no puede fallar antes de P1 sin deshacerla. Se comprueba además que la prueba falla si se quita la entrada de `headers()` y se registra con `note`.
- **DoD:** §2, §3.3
- **Hecho cuando:** la prueba pide `/`, una ruta inexistente y un estático de `public/` con el cliente de peticiones de Playwright (sin navegador) y comprueba las cuatro cabeceras de CA-1 en cada respuesta; pasa con la app compilada y arrancada por `playwright.config.ts`. El título empieza por `TP-03`.

## 4. Fuera de alcance

- Una CSP completa con nonces (`script-src`, `style-src`, etc.): SECURITY_SPEC §7 y §9 la dejan para «con más tiempo».
- Otras cabeceras (`Strict-Transport-Security`, `X-Frame-Options`): `Strict-Transport-Security` lo añade Vercel en producción y `frame-ancestors` cubre el marcado de `X-Frame-Options`.
- Comprobar las cabeceras contra la URL de producción: lo hacen T8-05 y AT-40 (TP-03 contra producción).
- Ejecutar el E2E en CI: es de T2-14.

## 5. Documentos de especificación afectados

Ninguno.

## 6. Decisiones abiertas

> **DA-1.** ¿Qué valor lleva la `Permissions-Policy` restrictiva? **Propuesta:** `camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()`: desactiva las funciones que una mesa de soporte no usa, sin romper nada de la aplicación. Alternativa: una lista más corta (`camera`, `microphone`, `geolocation`) o más larga; SECURITY_SPEC §7 solo dice «restrictiva».

> **DA-2.** ¿Se prueba la ruta de un estático de `public/` en el E2E? **Propuesta:** sí, `/favicon.ico` o el primer fichero de `public/`, porque «todas las rutas» incluye los estáticos y el patrón `/:path*` los cubre. Alternativa: probar solo `/` y un 404.
