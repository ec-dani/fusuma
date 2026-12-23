# Verificación y revisión · T6-07 · Reintentar la clasificación desde el detalle

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T6-07`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 32.7 |
| lint | `npm run lint` | ok | 47.8 |
| format | `npm run format:check` | ok | 27.5 |
| unit | `npm run test:unit` | ok | 105 |
| db | `npm run test:db (sin pruebas relacionadas)` | no aplica | 0 |
| e2e | `npm run test:e2e` | ok | 174.4 |
| build | `npm run build` | ok | 75.2 |
| audit | `npm audit --audit-level=high` | ok | 23 |
| harness-tests | `node --test (sin pruebas afectadas)` | no aplica | 0 |
| harness | `node scripts/harness/cli.ts check --change T6-07` | ok | 10.9 |

Commit verificado: `9849a20e9c0b` · Árbol limpio: sí · Fecha (UTC): 2026-12-22T23:49:56Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | AT-10 `canRetry` solo al administrador en un ticket pendiente o fallido; `StatusActions` | ok | gate unit, commit 9849a20e9c0b |
| CA-2 | AT-10 la vista deshabilitada con «Reintentando…» y `aria-busy`; `runRetry` llama con el id | ok | gate unit, commit 9849a20e9c0b |
| CA-3 | AT-10 `runRetry` con clasificados no deja aviso | ok | gate unit, commit 9849a20e9c0b |
| CA-4 | AT-10 `runRetry` sin clasificados da el aviso fijo, sin motivos internos | ok | gate unit, commit 9849a20e9c0b |
| CA-5 | AT-10 `runRetry` con rechazo o excepción: mensaje del catálogo o genérico, sin ids | ok | gate unit, commit 9849a20e9c0b |
| CA-6 | AT-10 E2E: el administrador reintenta un ticket fallido y queda clasificado, en Nuevo, asignado y con evento `classified` | ok | `tdd green T6-07 P2` (#5): 2 pasan (playwright); gate e2e |
| CA-7 | AT-10 E2E: el administrador no ve «Reintentar» en un ticket clasificado | ok | `tdd green T6-07 P2` (#5) |

## 3. Definition of Done

- §2.1 Alcance: cumple. Solo el hueco `StatusActions` y los ficheros nuevos del reintento; sin selector de estado (DA-1) y sin dependencias nuevas.
- §2.2 Calidad: cumple. typecheck, lint y formato en verde (gates de §1).
- §2.3 Pruebas: cumple. Todas llevan AT-10, cubren error y rechazo; ninguna desactivada ni relajada.
- §2.4 Seguridad: cumple. El botón oculto no es la barrera: `retryClassification` exige `requireAdmin` antes de crear el cliente de sistema (T5-04); los avisos no llevan ids ni motivos internos.
- §2.5 Integración: cumple. Gates `build`, `audit` y `harness` en verde; ningún contrato C-xx cambia; `docs/` sin cambios (§5 de la especificación).
- §3.4 Interfaz: cumple. Botón con `disabled`, `aria-busy`, texto de estado y foco visible; el aviso de error es `role="alert"`.
- Validación manual: no aplica; el E2E cubre el recorrido.

## 4. Revisión de código

Veredicto: aprobado

Revisión con `code-reviewer`; ningún bloqueante.

- I1 (marcadores y título de este fichero): resuelto con este documento.
- I2 (el E2E de CA-6 no comprueba una señal positiva de la interfaz): aceptado. La prueba espera con `expect.poll` a que la base diga «classified» y comprueba después que el botón y el texto «Reintentando…» desaparecen. Se propone como trabajo nuevo reforzarlo con una señal visible del detalle (estado o responsable).
- I3 (el RED de P2 fue un error global de Playwright): el primer RED falló por el arranque del servidor de pruebas (faltaba `npm ci` en el worktree), no por la prueba. La prueba unitaria `ticket-status-actions.test.ts` se comprobó en rojo ejecutándola a mano antes del código (falló con «StatusActions pinta el reintento…»), pero el CLI no lo registró; la diferencia está anotada. El GREEN #5 pasa las 2 pruebas reales.
- M1 (foco tras reintentar): aceptado; con éxito el botón desaparece y tras un aviso el foco queda en la página. No bloquea el MVP.
- M2 (`canRetry` pide más campos de los que usa): aceptado, sin efecto.
- M3 (mock añadido tras el GREEN): ver §6.

## 5. Revisión de seguridad

No aplica: `security_review: not-required`; no toca RLS, funciones ni `src/server/**`, y la acción `retryClassification` no cambia.

## 6. Ficheros fuera del alcance del plan

- `tests/unit/components/ticket-detail-view.test.ts`: simula `@/server/actions/ingest`, que ahora importa el detalle a través de `StatusActions`; sin esa simulación la prueba de T6-06 falla al importar un módulo `server-only`. No relaja ninguna aserción.
- `changes/INDEX.md`: lo regenera el CLI.
- `changes/T6-07-reintentar-clasificacion/*`: documentos del propio cambio.
