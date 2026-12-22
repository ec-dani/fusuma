# Discovery · T2-11 · Clientes de Supabase y guardas de sesión

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que la aplicación sepa quién es el usuario y qué rol tiene en el servidor, con los dos clientes de Supabase, las guardas `requireUser` y `requireAdmin`, las acciones de inicio y cierre de sesión y el `proxy.ts` que refresca la sesión y lleva a `/login`. Es la base de la que cuelgan todas las Server Actions (T3-10 en adelante) y las pantallas protegidas.

## Por qué

RF-27 (inicio de sesión con email y contraseña), RF-28 (permisos impuestos en servidor y base de datos) y RF-39 (destino por rol y redirección a `/login`); SEC-06 y SEC-07 (críticos: identidad con `getClaims`, rol de `profiles`, clave secreta solo tras comprobar al administrador), SEC-14 y SEC-19 (errores genéricos y cierre de sesión efectivo). ARCHITECTURE §1 y §6 (AD-02, AD-03, AD-05), SECURITY_SPEC §2 y §3, DP-05 (el proxy no consulta la base de datos). Pruebas TP-10 (parte base), TP-12, TP-17 y TP-18.

## Problema que resuelve

Hoy no hay ningún cliente de Supabase en `src/`, ninguna guarda ni sesión: las Server Actions de F3 y F5 y las pantallas de F6 no pueden escribirse sin ellas, y la seguridad de la aplicación (RF-28, SEC-06) descansa por entero en este código. Lo nota cualquiera que abra la app: no puede iniciar sesión y las rutas no se protegen.

## Origen

Fichas T2-11, T2-13 y T2-12 de TASK_BREAKDOWN (fase F2, tamaños M, S y S; T2-13 y T2-12 dependen de T2-11, que depende de T2-08, fusionada). Se agrupan en un solo cambio, `T2-11`, por orden de Dani (22/12/2026: «cada carril libre agrupa las tareas que pueda»), con una tarea P por tarea del backlog como en DM-10. Siguiente del carril L3 de MVP_SCOPE §6.3 tras T2-09.

## Fuera de alcance

- La pantalla de login y los formularios: T6-02. Aquí solo van las Server Actions `signIn` y `signOut`.
- Pruebas E2E de AT-30 y AT-33 (requieren pantallas): T6-03 y T6-02; aquí van las pruebas U de TP-17 y TP-18 y la DB de TP-12.
- Server Actions de negocio (mover, corregir, importar…): T3-10 y siguientes.
- La prueba de no filtración de la clave secreta en el bundle: T2-14.
- Límite de intentos de inicio de sesión: lo aplica Supabase Auth (SECURITY_SPEC §2).

## Preguntas abiertas

<!-- RELLENAR: una fila por pregunta que la documentación no responde. Si no hay, escribe «Ninguna.» -->

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | ¿Qué devuelven las guardas cuando no hay sesión o el rol no basta? El catálogo de errores (C-04, congelado) no tiene «sin sesión». | `src/domain/errors.ts`, TASK_BREAKDOWN T2-11 | DA-1 de `03-spec.md`. |
| 2 | ¿Qué forma tiene el resultado de `signIn` y `signOut`, y quién redirige? | SECURITY_SPEC §2, TASK_BREAKDOWN T2-13 (C-09 no incluye estas acciones) | DA-2 de `03-spec.md`. |
| 3 | ¿Qué rutas son protegidas y cuáles públicas en el proxy, y qué hace con `/`? | ARCHITECTURE §6, DP-05, TASK_BREAKDOWN T2-12 | DA-3 de `03-spec.md`. |
| 4 | ¿Cómo se prueba TP-12 (DB) si las guardas dependen de las cookies de Next? | TEST_PLAN TP-12, `tests/db/harness/clients.ts` | DA-4 de `03-spec.md`. |
