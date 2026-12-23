# Verificación y revisión · T6-05 · Mover tarjetas con arrastre, teclado y actualización optimista

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T6-05`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 17.8 |
| lint | `npm run lint` | ok | 23.2 |
| format | `npm run format:check` | ok | 9.7 |
| unit | `npm run test:unit` | ok | 72.8 |
| db | `npm run test:db (sin pruebas relacionadas)` | no aplica | 0 |
| e2e | `npm run test:e2e` | ok | 39 |
| build | `npm run build` | ok | 26.4 |
| audit | `npm audit --audit-level=high` | ok | 14.9 |
| harness-tests | `node --test (sin pruebas afectadas)` | no aplica | 0 |
| harness | `node scripts/harness/cli.ts check --change T6-05` | ok | 4.6 |

Commit verificado: `94db15f3a49a` · Árbol limpio: sí · Fecha (UTC): 2026-12-22T23:35:54Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | AT-21 `MoveMenuView` ofrece los otros tres estados, con `aria-expanded` y `aria-controls` | ok | gate unit, commit 94db15f |
| CA-2 | AT-20 `applyMove` mueve la tarjeta, actualiza recuentos y respeta el orden; `InteractiveBoard` | ok | gate unit, commit 94db15f |
| CA-3 | AT-20 `runMove` con rechazo y con excepción (mensaje genérico, sin ids) | ok | gate unit, commit 94db15f |
| CA-4 | AT-20 `runMove` no llama a la acción si ya está en esa columna | ok | gate unit, commit 94db15f |
| CA-5 | AT-20 E2E: mover con el menú, recargar y evento `status_changed` con Lucía | ok | `tdd green T6-05 P4` (#11): 3 pasan (playwright); gate e2e |
| CA-6 | AT-20 E2E: movimiento rechazado por el servidor, tarjeta de vuelta y aviso | ok | `tdd green T6-05 P4` (#11) |
| CA-7 | AT-21 E2E: teclado (Tab, Enter, Escape), foco visible y foco devuelto al botón | ok | `tdd green T6-05 P4` (#11) |
| CA-8 | AT-19 `BoardView` con acciones de tarjeta; el HTML sigue llevando el contenido | ok | gate unit, commit 94db15f |

## 3. Definition of Done

- §2.1 Alcance: cumple. Solo `src/app/board/page.tsx` y `src/components/board/**`; sin arrastre (DA-1) y sin dependencias nuevas.
- §2.2 Calidad: cumple. typecheck, lint y formato en verde (gates de §1).
- §2.3 Pruebas: cumple. Todas llevan su id (AT-19, AT-20, AT-21), cubren error y límite; ninguna desactivada ni relajada.
- §2.4 Seguridad: cumple. El aviso usa el mensaje del catálogo o el genérico, sin ids ni contenido de correos; la acción `moveTicket` ya valida en servidor.
- §2.5 Integración: cumple. Gates `build`, `audit` y `harness` en verde; no cambia ningún contrato C-xx; README sin cambios porque no cambian scripts ni variables.
- §3.4 Interfaz: cumple. Menú accesible por teclado (CA-7), `role="alert"` en el aviso, foco visible y foco devuelto tras mover.
- Validación manual: no aplica; el E2E cubre el recorrido.

## 4. Revisión de código

Veredicto: aprobado

Revisión adelantada (antes del E2E) y revisión final con `code-reviewer`; ningún bloqueante.

- Adelantada I1 (foco perdido tras mover): resuelta en 314c49e (`data-move-toggle` y efecto en `InteractiveBoard`); el E2E de teclado lo comprueba.
- Adelantada I2 (aviso ambiguo con el anunciador de rutas de Next): resuelta con `[role="alert"]:not(#__next-route-announcer__)`.
- Adelantada I3 (revertido optimista solo cubierto por E2E): cubierto por CA-6, que pasó en el GREEN de P4.
- Final I1 (marcadores de este fichero): resuelto con este documento.
- Final I2 (firma de `runMove` en la especificación): divergencia menor sin cambio de criterios; anotada con `note`, sin reabrir.
- Final M1 (sin aserción unitaria de `data-move-toggle`): aceptada; la cubre el E2E de teclado. Se propone añadirla como trabajo nuevo.
- Final M2 (trazabilidad del RED de P4): el primer RED fue un error de arranque del servidor de pruebas (faltaba `npm ci` en el worktree), no una prueba fallida; el GREEN #11 pasa las 3 pruebas reales. Anotado.
- Final M3 (foco acoplado a `pending`): vigilado por el E2E; sin cambio.
- Menor previa M2 (el menú no se cierra al pulsar fuera): aceptada; Escape y elegir opción lo cierran.

## 5. Revisión de seguridad

No aplica: `security_review: not-required`; no toca RLS, funciones, sesión ni la clave secreta, y la acción `moveTicket` no cambia.

## 6. Ficheros fuera del alcance del plan

- `changes/INDEX.md`: lo regenera el CLI.
- `changes/T6-05-mover-tarjetas-menu/*`: documentos del propio cambio.
