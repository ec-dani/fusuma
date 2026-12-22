# Impact analysis · T6-01 · Layout autenticado y utilidades de presentación

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

Cumple RF-27 y RF-39 (pantalla `/login` sin registro; `/` lleva a cada rol a `/admin` o `/board`; con sesión, `/login` también), RF-26 (los usuarios demo pueden entrar), RNF-11 (etiquetas, teclado, foco visible, contraste) y RNF-12 (textos en español, fechas en Europe/Madrid). Toca RF-39 en su mitad ya hecha: el proxy envía a `/login` y la acción `signIn` redirige por rol (T2-11); este cambio añade la pantalla y la página `/`. Sin riesgo para INV-xx.

## Arquitectura

Aplica DP-05 (el proxy no decide por rol: lo hacen `/` y las guardas de página) y ARCHITECTURE §4 y §6. Carpetas: `src/app/login/`, `src/app/page.tsx` y el layout de las pantallas autenticadas en `src/app/`, `src/components/` (cabecera, aviso) y `src/domain/` (formato de fechas, puro, sin Next). Las acciones `signIn` y `signOut` de `src/server/actions/auth.ts` se reutilizan sin cambios. El nombre del usuario sale de `profiles.full_name` con el cliente de usuario. Reglas de importación: `src/domain/` no importa Next; los componentes de cliente (`'use client'`) solo donde hay estado (el formulario de login con `useActionState`).

## Modelo de datos

No aplica: no hay migraciones ni funciones nuevas. Solo se lee `profiles` (`full_name`, `role`) del propio usuario con el cliente de usuario, que ya permite su RLS.

## Seguridad

Toca SEC-14 (el error del login es el único texto de `LOGIN_ERROR_MESSAGE`, sin pistas), SEC-19 (el botón «Cerrar sesión» llama a `signOut` con alcance global y lleva a `/login`) y SEC-06 (la página `/` y el layout comprueban sesión y rol con las guardas, no confían en el proxy). La clave secreta no entra. Hay una superficie nueva: una pantalla pública que recibe credenciales. Criticidad de SEC-14: Alto; de SEC-19: Medio. La revisión de seguridad no es obligatoria por el estado actual (`not-required`), pero se propone pedirla igualmente por ser la superficie de autenticación: decisión abierta para dani en la especificación (DA). Ningún HTML del usuario se interpreta; el nombre se escapa por React.

## Clasificador IA

No aplica: no toca el clasificador.

## Funcionalidades afectadas

Nuevas: `/login`, `/` (redirección por rol), la cabecera de las pantallas autenticadas, avisos, páginas de error y de «no encontrado». Existentes que deben seguir en verde: TP-17 (proxy), TP-18 (login igual ante usuario inexistente y contraseña incorrecta, redirección por rol), AT-33, `tests/e2e/security-headers.spec.ts` y `test-infra.spec.ts` (hoy no dependen de `/`: se comprueba al implementar). La página provisional `/` del esqueleto deja de existir.

## Dependencias y contratos

T2-12 y T2-13 (en `main`, T2-11), T3-01 (en `main`) para T6-01. T6-02 depende además de T6-03 (arnés E2E): sigue en otro carril, sin PR; la implementación de las pruebas E2E (AT-30) espera a que se fusione (DM-08). Contratos: usa C-04 (etiquetas de rol, `USER_ROLE_LABELS`) y las guardas de T2-11; no cambia ninguno. Choques posibles (IMPLEMENTATION_PLAN §6.4): T6-03 toca `playwright.config.ts`, `tests/e2e/` y workflows; este cambio no toca esos ficheros salvo el añadido de la prueba AT-30 cuando T6-03 se fusione. T6-04, T6-06, T6-09 y T6-12 esperan a este layout.

## Riesgos

- R-14 (API de Next 16 distinta de la conocida): se lee `node_modules/next/dist/docs/` antes de escribir páginas, layouts y `error.tsx`.
- Riesgo nuevo: que `/` ejecute la guarda y se produzca un bucle de redirecciones si un usuario con sesión no tiene perfil válido. Mitigación: sin perfil válido se cierra la sesión y se envía a `/login`, como hace `signIn`; se prueba.
- Riesgo nuevo: fechas en horario de verano e invierno. Mitigación: TP-11 con instantes a ambos lados de los dos cambios de hora y `Intl` con `Europe/Madrid`, sin dependencias nuevas (DP-15).

## Skills aplicadas

`sdd-workflow` (ids y trazabilidad), `coding-standards` (`nextjs-react.md`: Server Components por defecto, `'use client'` mínimo, estados de error en español) y `supabase-security` (lectura de `profiles`, guardas, SEC-14 y SEC-19). Gracias a ellas: el layout no consulta el rol del proxy, el formulario deshabilita el botón mientras envía (DEFINITION_OF_DONE §3.4) y se propone la revisión de seguridad.
