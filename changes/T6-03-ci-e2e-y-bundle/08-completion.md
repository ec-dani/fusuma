# Cierre · T6-03 · Arnés E2E y job de CI

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

Se añaden los jobs de CI `e2e` (Playwright contra la app construida con Supabase local y el clasificador falso) y `bundle` (build con centinelas aleatorios y escáner que falla si un secreto llega a `.next/static`), con sus pruebas del harness (HT-34, HT-35). El E2E con base de datos vive aparte (`npm run test:e2e:db`): sesiones de usuarios demo por API, reinicio de datos por suite y AT-33 sin sesión y con sesión. `npm run test:e2e` y el gate `e2e` de `verify` siguen sin necesitar la pila. Cierra T6-03 y T2-14.

## 2. Documentación actualizada

`docs/HARNESS_SPEC.md` v1.14 (§10, HT-34, HT-35, HV-09, ruleset con `quality`, `db`, `e2e` y `bundle`), `docs/TEST_PLAN.md` v1.10 (§2.1 arnés E2E; TP-19 cita HT-01 a HT-35), `README.md` (scripts `test:e2e` y `test:e2e:db`, jobs `e2e` y `bundle`).

## 3. Trazabilidad

T6-03 y T2-14 → AT-33 (parcial), AT-36, TP-20, HT-34, HT-35, HV-09, VER-09. RNF-05 y SEC-08 ya listan T2-14 y AT-36 en TRACEABILITY_MATRIX, y RF-28 y RF-39 listan T6-03 y AT-33; no hay ids nuevos y la matriz no cambia.

## 4. Estado del proyecto

Fichas T2-14 y T6-03 de TASK_BREAKDOWN marcadas como hechas en el cambio T6-03. Contribuye a la F6 y a la F2 (prueba de secretos del bundle); el arnés E2E queda disponible para T6-01, T6-02 y las pantallas siguientes. `changes/INDEX.md` regenerado.

## 5. Desviaciones

- P9 (AT-33 en E2E) se añadió tras la aprobación sin cambiar criterios y sin RED, porque caracteriza el proxy ya fusionado en T2-11 (nota en la bitácora y en el plan).
- P10 se añadió tras las revisiones (URL de Supabase solo local, exención exacta de la clave publicable); sin cambio de criterios.
- La parte «Server Action sin sesión» de AT-33 (DA-4) no se prueba en E2E: la cubre T3-10, ya fusionada.

## 6. Trabajo nuevo propuesto

- Restaurar la comprobación HTML de TP-20 sobre `/login` cuando exista la pantalla (T6-01 o la de login), DA-9 de T2-11.
- Dani: marcar `e2e` y `bundle` como obligatorios en el ruleset de `main` (CA-16, HV-09), provocar un fallo de prueba E2E en una rama de prueba para ver el artefacto `test-results/`, y revisar que las acciones permitidas del repositorio y los PR de forks no reciben secretos (revisión de seguridad).
- Opcional, cambio harness aparte: fijar las acciones de CI por SHA en todos los workflows (S2).

## 7. Pull request

Pendiente: se añade al abrir el PR, con el título `ci(harness): job E2E y prueba de bundle sin secretos [T6-03]`.
