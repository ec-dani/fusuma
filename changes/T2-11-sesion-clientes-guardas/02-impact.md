# Impact analysis · T2-11 · Clientes de Supabase y guardas de sesión

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

RF-27, RF-28 y RF-39 (requisitos existentes, sin cambios); SEC-06, SEC-07, SEC-14 y SEC-19; RNF de seguridad. TP-10, TP-12, TP-17 y TP-18 los implementa este cambio; AT-30 y AT-33 (E2E) los cierran T6-02 y T6-03 cuando existan las pantallas.

## Arquitectura

AD-02 y AD-03 (acceso con `supabase-js` y el JWT del usuario; las lecturas dependen de RLS), AD-05 (la clave secreta solo en módulos `server-only`) y ARCHITECTURE §6 (proxy sin base de datos, `getClaims`, rol de `profiles`). Ninguna se cuestiona. Módulos nuevos: `src/server/supabase/` (clientes y guardas), `src/server/actions/` (login y logout) y `src/proxy.ts`. Reglas de importación: ninguno entra en `src/domain/`, `src/server/tickets/` ni `src/server/classifier/`; el proxy no importa los clientes de servidor.

## Modelo de datos

No cambia tablas, funciones ni RLS. Lee `profiles` (`role`, política `profiles_select_authenticated` de T2-05) con el cliente de usuario para resolver el rol, y no la cambia. Sin migraciones.

## Seguridad

SEC-06 (crítico): identidad con `getClaims()` y rol desde `profiles`, nunca `user_metadata` ni `getSession()`; SEC-07 (crítico): el cliente de sistema es `server-only` y las guardas se ejecutan antes de crearlo; SEC-14: el mismo mensaje ante usuario inexistente y contraseña incorrecta; SEC-19: `signOut` invalida la sesión y limpia las cookies; SEC-13 (sin datos personales ni claves en logs). Revisión de seguridad: `required`, porque cita SEC-06 y SEC-07 críticos y toca `src/server/supabase/`, `src/server/actions/` y `src/proxy.ts`.

## Clasificador IA

No aplica: no toca el clasificador. Contratos: usa C-01 (esquema, RLS de `profiles`), C-02 (clientes de pruebas DB) y C-03 (configuración: `getConfig().supabase`) y C-04 (catálogo de errores: `forbidden`); no cambia ninguno. Las firmas de las guardas son nuevas y las usarán T3-10 y siguientes (C-09 aún no congelado: sus firmas no lo rompen).

## Funcionalidades afectadas

Ninguna pantalla nueva (T6-02 hace el login). Cambia el comportamiento de toda ruta: sin sesión, `/board`, `/admin` y `/tickets/*` redirigen a `/login`. El proxy se ejecuta en cada petición no estática y llama a `getClaims()`, con coste de verificación de firma por petición. Tests: nuevos U (TP-10 base, TP-17, TP-18) y DB (TP-12, con la pila local y el candado de la base).

## Dependencias y contratos

T2-08 (arnés DB, fusionada con T2-07), T1-05 (configuración, fusionada), T3-01 (catálogo de errores, fusionada) y T2-05 (RLS, fusionada con T2-04). Todas en `main`. Choques en curso: T3-10 (mía, después) y T6-02 usarán estas guardas; L1 y L2 no tocan `src/server/supabase/`, `src/server/actions/` ni `src/proxy.ts`. Uso de la pila local para TP-12: con el candado `.worktrees/.db-lock`.

## Riesgos

Riesgos nuevos: (1) el mensaje del login puede filtrar existencia de usuario por el tiempo de respuesta o el texto: mitigado con un solo texto y un solo camino de error; (2) una guarda que lee `user_metadata` o `getSession` rompería SEC-06: lo comprueban TP-12 y la regla de lint de T1-03; (3) el proxy protege rutas por prefijo y una ruta nueva sin proteger quedaría pública: DA-3 fija la lista y el `matcher`, y las Server Actions comprueban sesión de todos modos; (4) `@supabase/ssr` 0.12.7 con Next 16: el manejo de cookies en `proxy.ts` y en acciones se prueba con dobles y con la pila local. R-14 (cambios de API de Next 16): se leen `proxy.md` y la guía de cookies de la versión instalada.

## Skills aplicadas

`supabase-security` (getClaims, rol desde `profiles`, clave secreta con `server-only`, sin `getSession`), `sdd-workflow` (ids TP-10, TP-12, TP-17, TP-18, SEC-06, SEC-07) y `tdd-workflow` (cómo probar guardas con dobles y con la base real). Cambió: las guardas se separan en un núcleo que recibe el cliente (probable sin cookies) y envoltorios con cookies (DA-4).
