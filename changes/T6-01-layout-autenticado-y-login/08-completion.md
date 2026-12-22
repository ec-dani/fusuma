# Cierre · T6-01 · Layout autenticado y utilidades de presentación

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

Las pantallas autenticadas (`/board`, `/admin`, `/tickets/*`) tienen una cabecera común con nombre, rol y «Cerrar sesión», un enlace «Saltar al contenido» y un `main`. La página `/` lleva a cada rol a su pantalla y `/login` muestra el formulario de correo y contraseña, sin registro. Se añaden `formatDateTime`/`formatDate` en Europe/Madrid, el aviso accesible `Notice`, `getCurrentUser` y las páginas de error y «no encontrado». AT-30 corre en E2E con el arnés de T6-03.

## 2. Documentación actualizada

- `docs/ARCHITECTURE.md` §4 y §6: pantallas autenticadas y contenido de `components/`; la versión no se sube aquí y consta como `pendiente` en la §7 de la especificación.
- `docs/TASK_BREAKDOWN.md`: fichas T6-01 y T6-02 marcadas como hechas.
- README: sin cambios.

## 3. Trazabilidad

RF-39, RNF-12 y SEC-19 → T6-01; RF-26, RF-27, RF-39, SEC-14 y SEC-19 → T6-02; pruebas TP-11 (fechas, avisos, páginas de error) y AT-30 (U y E2E). `TRACEABILITY_MATRIX` ya contenía estas filas; no se modifica.

## 4. Estado del proyecto

Fichas T6-01 y T6-02 marcadas como hechas el 22/12/2026. Desbloquea T6-04 (tablero), T6-06 y T6-08 y la pantalla de administración. `changes/INDEX.md` regenerado.

## 5. Desviaciones

- AT-30 E2E vive en `tests/e2e-db/login.spec.ts` (arnés de T6-03) y no en `tests/e2e/`, y la DA-1 de la especificación quedó superada: T6-03 se fusionó antes del cierre.
- `error.tsx` usa `retry` con `reset` de reserva (DD-8).
- Se añaden marcadores mínimos de `/board` y `/admin` (ver `07-verification.md` §6).

## 6. Trabajo nuevo propuesto

- Las páginas que sustituyan a los marcadores de `/board` y `/admin` deben comprobar el rol (`requireUser`/`requireAdmin`) con su prueba (hallazgo S1 de la revisión de seguridad). Va en las fichas de T6-04 y de administración.
- Comprobación manual en la vista previa de Vercel: banderas de las cookies de sesión y ausencia del `digest` del error.

## 7. Pull request

https://github.com/ec-dani/fusuma/pull/39 · `feat(ui): layout autenticado y pantalla de inicio de sesión [T6-01]`
