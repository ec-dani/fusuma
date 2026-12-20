# Verificación y revisión · T3-01 · Tipos y reglas puras del dominio

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T3-01`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 10.7 |
| lint | `npm run lint` | ok | 30.7 |
| format | `npm run format:check` | no disponible | 0 |
| unit | `npm run test:unit` | ok | 13.4 |
| db | `npm run test:db` | no aplica | 0 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 37.5 |
| audit | `npm audit --audit-level=high` | ok | 8.3 |
| harness | `node scripts/harness/cli.ts check --change T3-01` | ok | 2.1 |

Commit verificado: `2181dad54635` · Árbol limpio: sí · Fecha (UTC): 2026-12-20T23:02:52Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | TP-11 · `tests/unit/domain/enums.test.ts` (7 pruebas, valores con `expect` y tipos con `expectTypeOf`) | Pasa | gate `unit`, commit `2181dad`; parte de tipos: gate `typecheck` ok en el mismo commit |
| CA-2 | TP-11 · `tests/unit/domain/labels.test.ts` (8 pruebas, incluida la que recorre las siete tuplas) | Pasa | gate `unit`, commit `2181dad`; `Record` exhaustivo: gate `typecheck` ok |
| CA-3 | TP-11 · `tests/unit/domain/categories.test.ts` (3 pruebas: códigos, `z.enum` con `otros` rechazado, nombres) | Pasa | gate `unit`, commit `2181dad` |
| CA-4 | TP-11 · `tests/unit/domain/board.test.ts` (2 pruebas) | Pasa | gate `unit`, commit `2181dad` |
| CA-5 | TP-11 · `tests/unit/domain/low-confidence.test.ts` (9 pruebas: 0,69, 0,699, 0,70, 0,95, revisado, `manual_assignment`, sin origen, confianza nula y umbral 0,80) | Pasa | gate `unit`, commit `2181dad` |
| CA-6 | TP-11 · `tests/unit/domain/errors.test.ts` (códigos exactos, mensajes de DA-1, ningún mensaje con el código, `ticket_not_found` sin «permiso») | Pasa | gate `unit`, commit `2181dad` |
| CA-7 | TP-11 · `tests/unit/domain/errors.test.ts` (`XX000`, cadena vacía, `__proto__`, `toString`, `constructor` → mensaje genérico; guarda de tipo) | Pasa | gate `unit`, commit `2181dad` |
| CA-8 | TP-11 · `tests/unit/domain/purity.test.ts` (utilidad probada con ejemplos en línea y recorrido de `src/domain/`) | Pasa | gate `unit`, commit `2181dad`; RED real registrado en `06-tdd-log.md` (#21) |

## 3. Definition of Done

### §2.1 Alcance

- Criterios de la ficha de TASK_BREAKDOWN: cumple. Las cuatro casillas están cubiertas por CA-1 a CA-8 (tabla de §2).
- Sin trabajo de otra tarea: cumple. Solo `src/domain/` y `tests/unit/domain/`; las fechas (T6-01), el esquema Zod (T4-02) y el umbral de configuración (T1-05) no se tocan.
- Contrato y especificación: cumple. El cambio crea C-04 sin modificar sus fuentes (DOMAIN_MODEL, DATA_MODEL); los textos nuevos quedan en `03-spec.md` (DA-1, DA-5). `03-spec.md` §7: «Ninguno»; el gate `harness` (HC-16) en verde.

### §2.2 Calidad del código

- TypeScript `strict` sin errores, sin `any` ni `@ts-ignore`: cumple (gate `typecheck`; `grep` sin coincidencias en `src/domain` y `tests/unit/domain`).
- Lint y formato: lint cumple (gate `lint`). Formato: «no disponible» hasta T1-03; las reglas de arquitectura de T1-03 tampoco existen aún y CA-8 cubre la pureza mientras tanto.
- Sin código muerto, `console.log` ni `TODO`: cumple (`grep` sin coincidencias).
- Sin dependencias nuevas: cumple. `package.json` y `package-lock.json` no cambian (lista de §6).
- Identificadores en inglés y textos en español: cumple.

### §2.3 Pruebas

- TP-11 escrita y en verde, con el id al principio de cada título: cumple (gate `unit`).
- Camino de error: cumple. Códigos desconocidos y propiedades heredadas (CA-7), confianza nula, ticket sin clasificar y revisado (CA-5), importaciones prohibidas (CA-8), `otros` en `z.enum` (CA-3).
- Ninguna prueba existente desactivada o relajada: cumple. No se toca ninguna prueba previa; gate `harness` (HC-13) en verde.
- Sin modelo real ni secretos: cumple. Código puro, sin red.

### §2.4 Seguridad

- Sin secretos: cumple.
- Validación de entrada externa: no aplica. No hay entradas externas; `domainErrorMessage` acepta cualquier texto y lo trata como desconocido si no está en el catálogo.
- Logs sin contenido de correos: no aplica. No hay logs.
- Mensajes de error genéricos: cumple. Es el objeto del catálogo (CA-6, CA-7, SEC-14).

### §2.5 Integración

- PR con plantilla, CI en verde y fusión squash: se cumplen en completion; Dani confirma el PR y fusiona.
- Revisión por un segundo agente: ver §4.
- README: no aplica. No cambian arranque, scripts ni variables.

### §3.3 Servicios y clasificador

- Sin imports de `next/*` ni `server-only` en `src/domain/`: cumple (CA-8).
- Dependencias inyectadas y «al clasificador solo llegan asunto y cuerpo»: no aplica. No hay servicios ni clasificador en este cambio.

## 4. Revisión de código

Subagente `code-reviewer`, 20/12/2026, sobre el commit `89da38b`.

Veredicto: aprobado

- **Bloqueantes:** ninguno.
- **I1 (importante):** la guarda de pureza no recorre subcarpetas, ignora `.tsx` y `.mts` y acepta rutas que empiezan por `./` pero salen de la carpeta (`./../server/x`). Con los seis ficheros actuales CA-8 se cumple. Corregirlo cambia lo que CA-8 aprobado dice («rutas relativas `./`») y el harness no permite reabrir una tarea hecha sin reabrir el plan, así que no se corrige aquí: se propone como trabajo nuevo para T1-03 (regla `no-restricted-imports` sobre `src/domain/`) en `08-completion.md` §6 y consta en la bitácora.
- **M1:** `BOARD_COLUMNS` sin `as const`. No afecta a ningún consumidor; queda anotado.
- **M2:** dos líneas superan el ancho de Prettier; el gate `format` está «no disponible» hasta T1-03, que formateará el repositorio.
- **M3:** marcadores de plantilla pendientes en esta verificación: corregido.
- **M4:** importaciones internas sin extensión; hoy son todas `import type`. Se anota para T2-07 y T5-02 en `08-completion.md` §6.
- Riesgos para consumidores de C-04 (T3-09, T3-10, T3-11, T4-01, T4-02, T6-01, T2-07): se trasladan a `08-completion.md` §6.

## 5. Revisión de seguridad

No aplica: `state.md` dice `security_review: not-required`. El cambio no toca `supabase/`, la sesión, las Server Actions, secretos ni el clasificador (`02-impact.md` § Seguridad).

## 6. Ficheros fuera del alcance del plan

Ninguno. Todos los ficheros fuera de `changes/` están en los «Ficheros» de P1 a P6; `changes/INDEX.md` y la carpeta del cambio son el registro del harness.
