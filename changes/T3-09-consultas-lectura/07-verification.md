# Verificación y revisión · T3-09 · Consultas de lectura

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T3-09`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 23.2 |
| lint | `npm run lint` | ok | 21.1 |
| format | `npm run format:check` | ok | 8.7 |
| unit | `npm run test:unit` | ok | 41.2 |
| db | `npm run test:db` | ok | 438.3 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 77.5 |
| audit | `npm audit --audit-level=high` | ok | 27.5 |
| harness | `node scripts/harness/cli.ts check --change T3-09` | ok | 15.4 |

Commit verificado: `d9e8e6b7f8fd` · Árbol limpio: sí · Fecha (UTC): 2026-12-22T12:05:52Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

Todas las pruebas corrieron en el `verify` de `d9e8e6b7f8fd` (gates `unit` y `db` en verde, §1). Las pruebas DB (`tests/db/tickets/read-*.test.ts`) se escribieron antes del código y se vieron fallar por módulo inexistente; el CLI solo registra el comando unitario en `06-tdd-log.md`, así que los RED/GREEN DB quedan en el orden de los commits `test(lectura)` → `feat(lectura)`.

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | AT-19 `tests/db/tickets/read-board.test.ts` y `tests/unit/tickets/read/board.test.ts` | cumple | gates unit y db, `d9e8e6b7f8fd` |
| CA-2 | AT-19 tarjeta con los campos de C-08 (`read-board.test.ts`) | cumple | gate db |
| CA-3 | AT-24 `tests/db/tickets/read-list.test.ts` (sin filtros, administrador) | cumple | gate db |
| CA-4 | AT-24 combinaciones AND de estado, categoría y responsable (`read-list.test.ts`) | cumple | gate db |
| CA-5 | AT-24 «Sin clasificar» y combinaciones vacías (`read-list.test.ts`; `list.test.ts` unitaria) | cumple | gates unit y db |
| CA-6 | AT-28 umbral 0,70 (`read-list.test.ts`) | cumple | gate db |
| CA-7 | AT-28 umbral 0,8 y coherencia con `isLowConfidence` (`read-list.test.ts`) | cumple | gate db |
| CA-8 | AT-24 `it.each` con cliente espía en lista y detalle; `filters.test.ts` | cumple | gate unit |
| CA-9 | AT-22 `tests/db/tickets/read-detail.test.ts` (eventos desordenados y con empate) | cumple | gate db |
| CA-10 | AT-31 `read-detail.test.ts` (ajeno = inexistente = null, reasignación) | cumple | gate db |
| CA-11 | AT-25 `tests/db/tickets/read-summary.test.ts` (oráculo SQL celda a celda) | cumple | gate db |
| CA-12 | AT-31 `read-summary.test.ts` (responsable sin fila sin clasificar) | cumple | gate db |
| CA-13 | AT-24 errores por tabla en `board`, `list`, `detail`, `summary`, `options` unitarias | cumple | gate unit |
| CA-14 | `purity.test.ts` y comprobación de aridad en las pruebas unitarias | cumple | gate unit |
| CA-15 | AT-24 `tests/db/tickets/read-options.test.ts` | cumple | gate db |
| CA-16 | AT-31 con `anonClient` en las cuatro lecturas | cumple | gate db |

## 3. Definition of Done

- §2.1 Alcance: cumple. Solo `src/server/tickets/read/`, sus pruebas y los docs de la §7 de la especificación (`DATA_MODEL` §4, `TEST_PLAN`, `ARCHITECTURE` §4, con versión «pendiente» como en un cambio feature).
- §2.2 Calidad: cumple. typecheck, lint y format en verde (§1); sin dependencias nuevas; módulo sin imports de Next.
- §2.3 Pruebas: cumple. Camino de error (CA-13), límites (umbral 0,70, filtros inválidos) y RLS (CA-10, 12, 16); sin `.only`, `.skip` ni `.todo`; ninguna prueba existente tocada.
- §2.4 Seguridad: cumple. Cliente de sesión y RLS como única barrera; sin clave secreta en producción; errores genéricos sin mensaje del proveedor; sin logs. Revisión en §5.
- §2.5 Integración: cumple. Sin cambios de arranque, scripts ni variables, así que el README no cambia. Contrato C-08 definido en `DATA_MODEL` §4.
- §3.3 Servicios: cumple. Servicios con cliente inyectado, pruebas U con cliente simulado y DB con sesiones reales.

## 4. Revisión de código

Veredicto: aprobado

- Bloqueantes: ninguno.
- I1 (importante): §2 a §6 de este fichero sin rellenar. Resuelto con este commit.
- I2 (importante): ficheros fuera del plan. Resuelto en §6.
- M1 (menor): `summary.ts:2` cita RF-23 y debe ser RF-22. No se corrige aquí para no invalidar la verificación (HC-09 con cambio en `src/`); queda como trabajo nuevo anotado en `08-completion.md` §6.
- M2 (menor): si `ticket_summary` trajera un `assignee_id` sin perfil, `total` no sumaría igual que las filas. Inalcanzable con las claves ajenas y la lectura abierta de `profiles` (DATA_MODEL §6); anotado como trabajo nuevo.
- M3 (menor): `names.get(id) ?? ""` en `mappers.ts:91` es deliberado (el perfil de un actor puede no ser legible); anotado en el informe de cierre.
- M4: el registro TDD solo guarda el comando unitario; explicado en §2.

## 5. Revisión de seguridad

Veredicto: aprobado

- Bloqueantes e importantes: ninguno.
- S1: `getBoard` no filtra por usuario (DA-3), así que un administrador vería todos los clasificados; la ruta del tablero (T6) debe restringir quién llega. Anotado para T6.
- S2: la rama de error de eventos en el detalle no tiene prueba propia (mejora opcional; el mensaje ya es uniforme).
- S3: `details` de los eventos se pasa tal cual; hoy solo guarda metadatos (SEC-13). Considerar lista cerrada de claves si una función futura escribe texto libre.
- S4: la creación del cliente de usuario y la validación de sesión quedan para sus cambios (T2-11, T3-1x, T6).

## 6. Ficheros fuera del alcance del plan

- `src/server/tickets/read/names.ts`: carga de nombres de `profiles` (DA-2 de la especificación); evita repetir la lectura en lista y detalle.
- `tests/unit/tickets/read/fake-client.ts`: cliente de Supabase simulado compartido por las pruebas unitarias (CA-8 y CA-13).
- `tests/unit/tickets/read/options.test.ts`: parte unitaria de CA-13 y CA-15 para `options.ts`.
- `changes/**` y `changes/INDEX.md`: artefactos del harness.
