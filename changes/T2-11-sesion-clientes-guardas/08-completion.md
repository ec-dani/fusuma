# Cierre · T2-11 · Clientes de Supabase y guardas de sesión

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

El servidor ya sabe quién es el usuario y qué rol tiene sin fiarse del navegador, y las rutas protegidas llevan a `/login` sin sesión. Un solo cambio agrupa tres tareas: **T2-11** (cliente de usuario con cookies, cliente de sistema `server-only` y las guardas `requireUser` y `requireAdmin`, con la identidad por `getClaims()` y el rol de `profiles`), **T2-13** (Server Actions `signIn` y `signOut` con mensaje genérico y destino por rol) y **T2-12** (`src/proxy.ts`, que refresca la sesión y deniega por defecto salvo `/login`). Todavía no hay pantallas: `/login` y las páginas de rol llegan con T6-01 y siguientes.

## 2. Documentación actualizada

- `docs/ARCHITECTURE.md`: §7.1 regla 9 (el proxy lee `process.env` solo para `parseSupabaseConfig`) y la fila de `src/proxy.ts` de la tabla de módulos. Versión nueva: `pendiente`, la sube la consolidación (el cambio es de tipo `feature`).
- `docs/TASK_BREAKDOWN.md`: fichas T2-11, T2-12 y T2-13 marcadas como hechas.
- README: sin cambios (no cambian el arranque, los scripts ni las variables).

## 3. Trazabilidad

- RF-28, SEC-06, SEC-07 → T2-11 → TP-10, TP-12 (CA-1 a CA-5).
- RF-27, RF-39 → T2-13 → TP-18 (CA-6 a CA-8).
- RF-39, SEC-06 → T2-12 → TP-17 (CA-9 a CA-11).
- `docs/TRACEABILITY_MATRIX.md`: sin filas nuevas ni modificadas; las tres tareas y sus pruebas ya figuran en esas filas.

## 4. Estado del proyecto

Fichas T2-11, T2-12 y T2-13 de `docs/TASK_BREAKDOWN.md` marcadas como hechas (22/12/2026). Contribuyen a H2 de IMPLEMENTATION_PLAN §3 (F2): queda pendiente T2-14 y las demás tareas de la fase, así que el hito no se cumple todavía. `changes/INDEX.md` regenerado con `index`.

## 5. Desviaciones

- **DA-9, pendiente de decisión de Dani.** El proxy redirige a `/login`, que aún no existe, y eso rompió el arranque de Playwright y dos specs de otras tareas. Se ajustó lo mínimo: `webServer.url` pasa a `/favicon.ico` (fuera del `matcher`) con su prueba unitaria; TP-20 y TP-03 esperan 307 a `/login` con `maxRedirects: 0`; TP-03 mantiene las cuatro cabeceras también en las redirecciones y gana un 404 que no pasa por el proxy. TP-20 pierde la comprobación de HTML hasta que exista `/login` (T6-01 o T2-14 deben restituirla). Alternativa: dejar T2-11 sin proxy hasta T6-01.
- **DA-10, pendiente de decisión de Dani.** El `matcher` excluye cualquier ruta con extensión (CA-10), así que solo las guardas protegen una ruta como `/board/x.json`; hoy no existe ninguna. Propuesta: mantener CA-10 y exigir `requireUser` o `requireAdmin` en toda página, acción o handler nuevo.
- P9 y P10 se añadieron al plan tras la aprobación (ajustes de la verificación y hallazgos de la revisión); no cambian los criterios de aceptación.

## 6. Trabajo nuevo propuesto

- **T2-14 (E2E)**: arrancar la aplicación con variables de Supabase ficticias (el proxy lee la configuración en cada petición y exige las tres) y restituir la comprobación de HTML de TP-20 cuando exista `/login`.
- **T5-04 y T5-05**: llamar a `requireAdmin()` antes de crear el cliente de sistema (SEC-07).
- **T3-10, T5-xx y T6-xx**: toda página, acción o handler nuevo llama a `requireUser` o `requireAdmin`, también los que el `matcher` no cubre (DA-10).
- **Mejora menor**: que `user-client` use `parseSupabaseConfig` y no cargue la configuración del clasificador (revisión de seguridad S2).
- **Verificaciones manuales de despliegue**: límites de intentos de Auth y comportamiento del `Host` en Vercel (S3 y S4 de la revisión de seguridad).

## 7. Pull request

[PR 29](https://github.com/ec-dani/fusuma/pull/29): `feat(supabase): sesión, clientes y proxy [T2-11]`
