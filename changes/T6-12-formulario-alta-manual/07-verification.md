# Verificación y revisión · T6-12 · Formulario de alta manual

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T6-12`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 30.3 |
| lint | `npm run lint` | ok | 59.8 |
| format | `npm run format:check` | ok | 23.2 |
| unit | `npm run test:unit` | ok | 119.8 |
| db | `npm run test:db (sin pruebas relacionadas)` | no aplica | 0 |
| e2e | `npm run test:e2e` | ok | 116.2 |
| build | `npm run build` | ok | 26.9 |
| audit | `npm audit --audit-level=high` | ok | 6.9 |
| harness-tests | `node --test (sin pruebas afectadas)` | no aplica | 0 |
| harness | `node scripts/harness/cli.ts check --change T6-12` | ok | 2.5 |

Commit verificado: `9a52efcb85f7` · Árbol limpio: sí · Fecha (UTC): 2026-12-22T23:14:21Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

El E2E con base de datos (`tests/e2e-db`) no lo ejecuta `verify` en local: lo corrí aparte, contra la pila local, y lo ejecuta la CI en el job `e2e`.

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | AT-12 · `tests/unit/components/manual-ticket-form.test.ts` | Pasa | gate unit (commit `9a52efcb85f7`, ok) |
| CA-2 | AT-26 · `tests/unit/components/manual-ticket-form.test.ts` | Pasa | gate unit (commit `9a52efcb85f7`, ok) |
| CA-3 | AT-26 · `tests/e2e-db/manual-ticket.spec.ts` | Pasa | `npm run test:e2e:db -- tests/e2e-db/manual-ticket.spec.ts`: 4 passed en 45,5 s (2026-12-22, tras P4) |
| CA-4 | AT-12 · `tests/e2e-db/manual-ticket.spec.ts` | Pasa | `npm run test:e2e:db -- tests/e2e-db/manual-ticket.spec.ts`: 4 passed en 45,5 s (2026-12-22, tras P4) |
| CA-5 | AT-12 · `tests/unit/components/manual-ticket-form.test.ts` (aviso y enlace) y E2E (redirección) | Pasa | gate unit (commit `9a52efcb85f7`, ok); `npm run test:e2e:db -- tests/e2e-db/manual-ticket.spec.ts`: 4 passed en 45,5 s (2026-12-22, tras P4) |
| CA-6 | AT-12 · `tests/unit/app/admin-ticket-new-page.test.ts` | Pasa | gate unit (commit `9a52efcb85f7`, ok) |
| CA-7 | AT-12 · `tests/unit/app/admin-ticket-new-page.test.ts` (maxDuration = INGEST_MAX_DURATION_SECONDS) | Pasa | gate unit (commit `9a52efcb85f7`, ok) |
| CA-8 | AT-12 · `tests/unit/components/manual-ticket-form.test.ts` | Pasa | gate unit (commit `9a52efcb85f7`, ok) |
| CA-9 | AT-12 · `tests/unit/components/admin/admin-view.test.ts` y E2E desde `/admin` | Pasa | gate unit (commit `9a52efcb85f7`, ok); `npm run test:e2e:db -- tests/e2e-db/manual-ticket.spec.ts`: 4 passed en 45,5 s (2026-12-22, tras P4) |

## 3. Definition of Done

Lista común (DoD §2) y de tipo feature (§3.4):

- Criterios y pruebas: cumple; cada CA tiene prueba con id (tabla de §2) y los caminos de error están probados (AT-26).
- Pruebas no relajadas: cumple; ninguna prueba existente tocada (HC-13); solo se corrigió un código de error inválido en una prueba nueva del propio cambio.
- Especificación y contratos: no aplica; no cambia `docs/` ni contratos congelados (`createManualTicket`, C-09, sin tocar).
- Accesibilidad (RNF-11): cumple; labels con `htmlFor`, `aria-invalid`, `aria-describedby`, `role="alert"`, foco visible, botón deshabilitado al enviar (revisión de código y pruebas U).
- Logs sin contenido de correos: cumple; el cambio no añade logs.
- README: no aplica; no cambian arranque, scripts ni variables.
- Gates: cumple; todos en verde o «no aplica» en §1.

## 4. Revisión de código

Veredicto: aprobado

Sin bloqueantes. Menores, sin cambio por decisión: M1 el envoltorio `ManualTicketForm` solo lo cubre el E2E; M2 `setValues` dentro de la acción de `useActionState` funciona y no se toca; M3 tras un alta sin clasificar el formulario conserva lo escrito (la especificación no pide vaciarlo); M4 el enlace es un `<a>` nativo, igual que el patrón del repositorio. El importante I1 (rellenar este documento) queda resuelto con esta versión.

## 5. Revisión de seguridad

No aplica: `state.md` dice `security_review: not-required`; el cambio no toca Supabase, sesión, acciones, clave secreta ni clasificador.

## 6. Ficheros fuera del alcance del plan

- `changes/INDEX.md`: lo regenera el CLI (`index`) al integrar `main`.
- `changes/T6-12-formulario-alta-manual/state.md`, `05-approval.md`, `06-tdd-log.md`: los escribe el CLI.
- `changes/T6-12-formulario-alta-manual/03-spec.md`: documento propio del cambio (ruta real de AdminView en P4, anotada en la bitácora).
