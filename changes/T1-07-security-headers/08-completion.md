# Cierre · T1-07 · Cabeceras de seguridad

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

`next.config.ts` añade `headers()`: todas las rutas (`/:path*`) responden con `Content-Security-Policy: frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` y `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()`. Ninguna página puede incrustarse en un marco de otro sitio. La CSP completa con nonces queda fuera, como dicen SECURITY_SPEC §7 y §9.

## 2. Documentación actualizada

Ningún documento normativo cambia. `docs/TASK_BREAKDOWN.md`: ficha de T1-07 con `**Estado:** hecha`. El README no cambia.

## 3. Trazabilidad

SEC-12 → T1-07 → TP-03 (4 pruebas unitarias en `tests/unit/security/` y 3 E2E en `tests/e2e/`). TRACEABILITY_MATRIX ya recoge T1-07 en SEC-12; sin cambios.

## 4. Estado del proyecto

Ficha T1-07 con `**Estado:** hecha` y criterios marcados. Contribuye a la fase F1 (IMPLEMENTATION_PLAN §3); el hito H1 sigue pendiente del despliegue (T1-08) y de marcar `quality` obligatorio. `changes/INDEX.md` regenerado.

## 5. Desviaciones

Una menor: CA-2 dice «un fichero estático de `public/`» y la prueba usa `/favicon.ico`, porque `public/` solo tiene `.gitkeep` y el icono lo sirve `src/app/favicon.ico` (DA-2 admitía `/favicon.ico`). El criterio no se reescribe para no invalidar la aprobación.

## 6. Trabajo nuevo propuesto

- **E2E en CI (T2-14):** el servidor arranca solo con la configuración válida (ARCHITECTURE §7). En local hizo falta dar variables de Supabase de relleno (`sb_publishable_…`, `sb_secret_…`) y `CLASSIFIER_MODE=fake`; T2-14 debe fijarlas en `playwright.config.ts` o en el workflow, sin secretos reales.
- **TP-03 contra producción:** comprobar las mismas cuatro cabeceras en `/`, un 404 y un estático del despliegue de Vercel, porque la plataforma puede añadir cabeceras propias (T8-05 y AT-40).
- **`browsing-topics`** es solo de Chromium y puede dar un aviso en la consola; se deja a propósito (DA-1).

## 7. Pull request

Pendiente de abrir (Dani confirma el push y el PR). Título: `feat(headers): cabeceras de seguridad en todas las rutas [T1-07]`.
