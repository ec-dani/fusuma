# Verificación y revisión · T6-04 · Tablero de solo lectura

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T6-04`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 16.6 |
| lint | `npm run lint` | ok | 14 |
| format | `npm run format:check` | ok | 6.5 |
| unit | `npm run test:unit` | ok | 55.4 |
| db | `npm run test:db (sin pruebas relacionadas)` | no aplica | 0 |
| e2e | `npm run test:e2e` | ok | 27.2 |
| build | `npm run build` | ok | 20.8 |
| audit | `npm audit --audit-level=high` | ok | 4.9 |
| harness-tests | `node --test (sin pruebas afectadas)` | no aplica | 0 |
| harness | `node scripts/harness/cli.ts check --change T6-04` | ok | 3.1 |

Commit verificado: `25884e0b6f83` · Árbol limpio: sí · Fecha (UTC): 2026-12-22T18:02:56Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

<!-- RELLENAR: cada CA de la especificación, la prueba que lo demuestra y su resultado en la última ejecución (gate y commit). -->

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | AT-19 `tests/unit/app/board/load-board.test.ts` (sin sesión, administrador, responsable, rol desconocido) | ok | gate unit, `25884e0b6f83` |
| CA-2 | AT-19 `tests/unit/components/board/board-view.test.ts` | ok | gate unit, `25884e0b6f83` |
| CA-3 | AT-22 `board-view.test.ts` (fecha de Madrid, escape) | ok | gate unit, `25884e0b6f83` |
| CA-4 | AT-18 `board-view.test.ts` (marca Reasignado) | ok | gate unit, `25884e0b6f83` |
| CA-5 | AT-23 `tests/unit/app/admin/load-admin.test.ts` (login, responsable a /board sin lecturas) | ok | gate unit, `25884e0b6f83` |
| CA-6 | AT-23 `tests/unit/components/admin/ticket-table.test.ts` | ok | gate unit, `25884e0b6f83` |
| CA-7 | AT-24 `tests/unit/components/admin/filter-form.test.ts` | ok | gate unit, `25884e0b6f83` |
| CA-8 | AT-24 `tests/unit/app/admin/parse-filters.test.ts` | ok | gate unit, `25884e0b6f83` |
| CA-9 | AT-24 `load-admin.test.ts` (filtros parseados, umbral, cliente de usuario) | ok | gate unit, `25884e0b6f83` |
| CA-10 | AT-24 `load-admin.test.ts` (Sin clasificar con otro filtro) | ok | gate unit, `25884e0b6f83` |
| CA-11 | AT-25 `tests/unit/components/admin/summary-table.test.ts` | ok | gate unit, `25884e0b6f83` |
| CA-12 | AT-19 `load-board.test.ts` y AT-23 `load-admin.test.ts` (ReadError propagada) | ok | gate unit, `25884e0b6f83` |
| CA-13 | AT-23 `load-admin.test.ts` (nodo de importación entre resumen y lista) | ok | gate unit, `25884e0b6f83` |
| CA-14 | AT-19, AT-22, AT-18 `tests/e2e-db/board.spec.ts` | ok: 4 passed (1.1 min) | `npm run test:e2e:db -- tests/e2e-db/board.spec.ts` con la pila local y el candado de la base, 22/12/2026 17:5x UTC; repetido en `task done P8` |
| CA-15 | AT-23 `tests/e2e-db/admin.spec.ts` (50 filas y responsable a /board) | ok | admin.spec.ts: 7 passed (48,3 s), 22/12/2026 18:0x UTC; repetido en `task done P9` |
| CA-16 | AT-24 `admin.spec.ts` (filtros combinados, URL, Limpiar, aviso) | ok | ídem |
| CA-17 | AT-25 y AT-28 `admin.spec.ts` (resumen contra consulta propia y umbral 0,69/0,70) | ok | ídem |
| CA-18 | AT-24 `load-admin.test.ts` (aviso de filtro ignorado) y `admin.spec.ts` | ok | gate unit y admin.spec.ts |

Los E2E con base de datos (`tests/e2e-db/`) no los ejecuta el gate `e2e` de `verify` (que usa valores de relleno): se ejecutaron a mano con la pila local. Anotado para Dani en `08-completion.md` (cómo entran en la CI).

## 3. Definition of Done

**§2 Lista común.** 2.1 Alcance: cumple los criterios de la ficha de T6-04, T6-09 y T6-10 (CA-1 a CA-18); no incluye trabajo de otra tarea; no cambia ningún contrato (C-08 se usa tal cual). 2.2 Calidad: typecheck, lint y format en verde (gate); sin `any` ni `@ts-ignore`; sin dependencias nuevas; identificadores en inglés y textos en español. 2.3 Pruebas: todas las del plan escritas con su id al inicio; hay camino de error (ReadError, filtros inválidos, redirecciones); ninguna prueba existente relajada (las dos correcciones de pruebas propias de P5 y P2 están anotadas en `state.md` sin quitar aserciones). 2.4 Seguridad: sin secretos; los filtros entran por Zod (`parseAdminFilters` sobre `parseFilters`); los textos del correo salen escapados; los errores de lectura llegan al límite de error genérico de T6-01. 2.5 Integración: PR con plantilla por abrir; README sin cambios porque no cambia arranque ni scripts.

**§3.4 Interfaz.** Textos en español y fechas en Europe/Madrid: cumple (`formatDateTime`; AT-22 y AT-23). Etiquetas en los campos: cumple (`label`/`htmlFor` en `FilterForm`, probado). Estados vacío y error: cumple («Sin tickets», «No hay tickets con estos filtros», límite de error de T6-01). Ningún HTML del usuario se interpreta: cumple, sin `dangerouslySetInnerHTML` y con pruebas de escape (AT-22, AT-23, AT-24). Acciones que el rol no puede usar: no aplica, no hay acciones en estas pantallas. Botón con petición en curso: no aplica (los filtros son un `form` GET y la importación es T6-11). **Operable con teclado, foco visible y contraste (RNF-11): verificado por inspección del marcado** (controles HTML nativos con etiqueta, `th scope`, `role="status"`, `caption`), **sin un recorrido manual con teclado ni un análisis de contraste**: las pantallas aún no tienen estilos propios más allá del layout de T6-01. Lo dejo anotado a Dani en `08-completion.md` como pendiente de la pasada de interfaz. Axe (TP-08): no aplica en el MVP (T7-03 fuera, DM-03). AT de nivel E2E en verde en CI: pasan en local; el proyecto `e2e-db` no corre aún en CI (ver `08-completion.md`).

## 4. Revisión de código

<!-- RELLENAR: veredicto del subagente code-reviewer (aprobado / cambios necesarios), hallazgos por severidad y cómo se resolvió cada bloqueante. Formato del veredicto: «Veredicto: aprobado». -->

## 5. Revisión de seguridad

<!-- RELLENAR: veredicto del subagente security-reviewer si state.md dice security_review: required. Si no, «No aplica: <motivo>». -->

## 6. Ficheros fuera del alcance del plan

- `tests/e2e-db/board.spec.ts` y `tests/e2e-db/admin.spec.ts`: el plan decía `tests/e2e/`; los E2E con base de datos de T6-03 viven en `tests/e2e-db/` (proyecto `e2e-db`). Plan ajustado y anotado en `state.md`.
- `changes/T6-04-pantallas-lectura/*`, `changes/INDEX.md`: documentos del propio cambio, que escribe el CLI.
- `docs/TEST_PLAN.md` y `docs/ARCHITECTURE.md`: cambios de especificación listados en la §7 de la especificación (filas AT-18 a AT-25 y la línea de `components/`).
- Integración de `main` (T6-01 y T6-02) en la rama: trae ficheros de otros cambios sin editarlos; solo se resolvieron a mano `changes/INDEX.md` (regenerado con el CLI) y la línea de `components/` de `docs/ARCHITECTURE.md`.
