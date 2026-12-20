# Verificación y revisión · CHG-001 · Alcance del MVP y ajustes del backlog

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify CHG-001`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 13 |
| lint | `npm run lint` | ok | 12.2 |
| format | `npm run format:check` | no disponible | 0 |
| unit | `npm run test:unit` | no disponible | 0 |
| db | `npm run test:db` | no aplica | 0 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 15.3 |
| audit | `npm audit --audit-level=high` | ok | 8.9 |
| harness | `node scripts/harness/cli.ts check --change CHG-001` | ok | 2.9 |

Commit verificado: `d3714c58eee3` · Árbol limpio: sí · Fecha (UTC): 2026-12-20T01:15:04Z
<!-- harness:gates:end -->

Hubo tres ejecuciones de `verify`. La primera, sobre `facdfae`, dio el build en rojo: el worktree anidado no tenía `node_modules` propio y Turbopack no resuelve paquetes fuera de su raíz («Could not find the Next.js package»). Se instaló con `npm ci`, sin tocar `package.json` ni el lockfile, como piden DEV_FLOW §8 y MVP_SCOPE §6.1. La segunda, sobre `0c28ae4`, salió en verde. La tercera, la de arriba, es sobre `d3714c5`, tras la corrección de `rev06.mjs` (§5, S2); después solo cambia este fichero, como admite HC-09. Los tres bloques están en el historial de este fichero.

### Salidas de REV-05 y REV-06 sobre `d3714c5`

`node changes/CHG-001-mvp-scope/tools/rev06.mjs` (exit 0). La salida en rojo, antes de P1, está en `rev06-antes.md`:

```text
OK    git status no lista .worktrees/
OK    git check-ignore reconoce la sonda
OK    npm run typecheck en verde con la sonda
OK    npm run lint en verde con la sonda
Sonda borrada (.worktrees/sonda-rev06).
```

`node changes/CHG-001-mvp-scope/tools/recount.mjs` (exit 0):

```text
Tareas: 85 (MVP 77, fuera 8: T3-04, T3-12, T6-13, T7-02, T7-03, T9-01, T9-02, T9-03)
Dependencias: 156
Criterios de aceptación: 299 (MVP 276)
Oleadas del MVP: 22; la más ancha, 10 tareas
Ruta crítica del MVP: 14,5 unidades, 22 tareas, esfuerzo 49
Sin las hechas: 14 unidades, 21 tareas, esfuerzo 47

Sin incoherencias.
```

`node changes/CHG-001-mvp-scope/tools/hashes.mjs --check` (exit 0):

```text
docs/MVP_SCOPE.md: igual que en la solicitud
docs/TASK_BREAKDOWN.md: igual que en la solicitud
docs/TRACEABILITY_MATRIX.md: igual que en la solicitud
```

## 2. Criterios de aceptación

Los criterios que un script no puede comprobar (si cada ajuste está aplicado con el sentido correcto) los revisó `code-reviewer` uno a uno (§4); su evidencia es esa revisión, por documento y sección.

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | REV-05 | Cumple | MVP_SCOPE v1.1, DM-01 a DM-10 aceptadas (DM-10, opción B), §4 con CHG-001, T3-12 y T6-13; cifras confirmadas por `recount.mjs` en `d3714c5`. Revisión de código, §4. |
| CA-2 | REV-05 | Cumple | `recount.mjs` en `d3714c5`: 85 tareas, 156 dependencias, 22 oleadas, sin incoherencias. |
| CA-3 | REV-05 | Cumple | Las 14 fichas con su ajuste; índice igual a las fichas (`recount.mjs`). Revisión de código, §4. |
| CA-4 | REV-05 | Cumple | T3-12 y T6-13 con criterios, pruebas y «Cubre»; TEST_PLAN §3.1 reparte AT-27 y AT-28 (`recount.mjs` lo cruza con las fichas). Revisión de código, §4. |
| CA-5 | REV-05 | Cumple | Las 8 fichas con **Fuera del MVP**, su DM y su puesto; T7-02 depende solo de T7-01. Revisión de código, §4. |
| CA-6 | REV-05 | Cumple | Fichas de T2-01 a T2-06, TASK_BREAKDOWN §1, DP-08, REV-01 y DEFINITION_OF_DONE §2.1 y §2.5. Matiz M1 en §4, como trabajo nuevo. |
| CA-7 | REV-05 | Cumple | IMPLEMENTATION_PLAN v1.3: H3, H6, H7, F8, F9, §4.2, C-09, §6.1 y §6.2 (comparadas por `recount.mjs`), §6.3 y §6.4. Revisión de código, §4. |
| CA-8 | REV-05 | Cumple | DEFINITION_OF_DONE v1.2: §1 (DM-08, rebase y HC-06), §3.2, §3.4 (axe desde T7-03), §6. Revisión de código, §4. |
| CA-9 | REV-05 | Cumple | TEST_PLAN §6 y §10 del MVP; TP-10, SEC-06 y SEC-15 con T3-12; DEPLOYMENT_PLAN §7 con DM-04 y la repetición del paso 2. Revisión de código, §4. |
| CA-10 | REV-05 | Cumple | `recount.mjs`: TRACEABILITY_MATRIX §2 a §4 iguales al «Cubre» y cifras de §1; §1.8 y la cobertura SEC del MVP, comprobadas por los dos revisores (§4 y §5). |
| CA-11 | REV-06 | Cumple | Rojo antes de P1 en `rev06-antes.md` (commit `5b6197b`); verde en la fila 1 de `06-tdd-log.md` y en la salida de §1 sobre `d3714c5`. |
| CA-12 | REV-05 | Cumple | DEV_FLOW §8, HARNESS_SPEC §3.5 y MVP_SCOPE §6.1 admiten las dos rutas y piden `npm ci`. El motivo de `npm ci` está incompleto (§4, I1), como trabajo nuevo. |
| CA-13 | REV-05 | Cumple | `hashes.mjs --check` en `d3714c5`: los tres documentos iguales a la tabla de `04-plan.md` §1. Se repite antes del PR. |
| CA-14 | REV-05 | Cumple | MVP_SCOPE §6.2 paso 4 y §9 paso 4 exigen el cambio `harness` de DA-7 antes de abrir L1 y L3; MR-02 lo recoge. Revisión de código, §4. |

## 3. Definition of Done

DEFINITION_OF_DONE v1.2, §2. De §3 no aplica ninguna sección: el cambio es de tipo `docs`, con una tarea de configuración, y no toca migraciones, Server Actions, servicios, interfaz, scripts de `scripts/`, prompt ni despliegue.

| Punto | Resultado | Evidencia o motivo |
| --- | --- | --- |
| §2.1 Criterios de aceptación | Cumple | §2: CA-1 a CA-14. |
| §2.1 Sin trabajo de otra tarea | Cumple | Diff limitado a P1, P2, artefactos del cambio y los 9 documentos de 03-spec.md §7 (§6 y revisión de código). Lo descubierto fuera va como trabajo nuevo (§4 y §5). |
| §2.1 Contratos | Cumple | C-09 añade T3-12 en IMPLEMENTATION_PLAN v1.3, que sube de versión. La tabla de `CLAUDE.md` queda para el cambio `harness` de DA-7. |
| §2.2 TypeScript estricto | Cumple | Gate typecheck en verde. No hay código TypeScript en el diff. |
| §2.2 Lint y formato | Cumple en lint; formato no disponible | Gate lint en verde; `format:check` no existe aún en `package.json` (gate «no disponible»). |
| §2.2 Código muerto, `console.log`, `TODO` | Cumple | Sin código de la aplicación. Los `console.log` de `tools/` son la salida de los scripts. |
| §2.2 Dependencias nuevas | Cumple | `package.json` y el lockfile sin diff. `npm ci` solo instala lo fijado. |
| §2.2 Idioma | Cumple | Documentación en español; sin identificadores nuevos de código. |
| §2.3 Pruebas de «Pruebas» | Cumple | REV-05 y REV-06 hechas (§1 y §2). No hay AT ni TP en este cambio. |
| §2.3 Camino de error | Cumple | `rev06.mjs` demuestra el fallo antes de P1; `recount.mjs` se probó con mutaciones (04-plan.md §1). |
| §2.3 Ninguna prueba relajada | Cumple | No se toca ninguna prueba existente (revisión de código, §4). |
| §2.3 Sin modelo real ni secretos | No aplica | No hay pruebas de CI nuevas. |
| §2.4 Secretos | Cumple | Revisión de seguridad, §5: sin claves, tokens ni `.env` en el diff; `.env*` sigue ignorado. |
| §2.4 Validación con Zod | No aplica | Sin entradas externas nuevas. |
| §2.4 Logs sin correos | No aplica | Sin logs nuevos en la aplicación. |
| §2.4 Errores genéricos | No aplica | Sin mensajes nuevos al usuario. |
| §2.5 PR con plantilla | Pendiente de completion | Se abre en completion con la confirmación de Dani. |
| §2.5 CI en verde | Pendiente de completion | Los mismos gates en verde aquí; CI corre al abrir el PR. |
| §2.5 Revisión por otro agente | Cumple | `code-reviewer` y `security-reviewer`, aprobados (§4 y §5). |
| §2.5 Título squash | Pendiente de completion | `docs(mvp): alcance del MVP y ajustes del backlog [CHG-001]`. |
| §2.5 README | No aplica | No cambian el arranque, los scripts ni las variables. «Qué he dejado fuera» lo escribe T8-08. |

## 4. Revisión de código

Subagente `code-reviewer`, contexto limpio, sobre `e586a1b`.

Veredicto: aprobado

Bloqueantes: ninguno.

Importantes:

- [x] I1. La nota de 22:57:26Z decía que un worktree sin `node_modules` usa el del checkout principal y que con eso basta; el build demostró que no. Resuelto: nota nueva en `state.md` y explicación en §1. El motivo incompleto en DEV_FLOW §8 y MVP_SCOPE §6.1 queda como trabajo nuevo (no se puede cambiar sin `reopen`; la instrucción `npm ci` es correcta).
- [x] I2. Faltaban en este fichero las salidas literales de REV-05 y REV-06, la revisión de seguridad y §6. Resuelto: §1, §5 y §6.

Menores:

- M1. «Una tarea del plan por cada tarea del backlog, con su TDD y su migración» no es exacto para T2-01 (sin migración) ni para T2-04 a T2-06 (exentas de pruebas propias, DEFINITION_OF_DONE §4.1). Trabajo nuevo: aclararlo en la especificación del cambio agrupado `T2-01` o en el siguiente cambio `docs`.
- M2. La salida en rojo (`rev06-antes.md`) se confirmó en el mismo commit que la configuración; las horas cuadran (aprobación 01:00:32Z, cierre de P1 01:01:26Z). Para la próxima tarea sin TDD con sonda, confirmar antes el rojo.

### Segunda revisión, sobre `c4f225e`, `d3714c5` y `08e9bd5`

Subagente `code-reviewer`, contexto limpio, solo sobre lo posterior a `e586a1b`: la corrección de `rev06.mjs` (S2), las notas de `state.md` y este fichero.

Veredicto: aprobado

Bloqueantes e importantes: ninguno. Menores:

- M1 y M2. En `rev06.mjs`, `realpathSync` no iguala mayúsculas en Windows (`realpathSync.native` sí) y el `catch` de `rmdirSync` no distingue `ENOTEMPTY` de otros errores. No se cambian: en el peor caso el script se niega a correr o deja una `.worktrees/` vacía, nunca borra de más, y es una herramienta de este cambio que no vuelve a usarse; tocarla obligaría a repetir `verify` y la revisión. Si se reutiliza, aplicar las dos mejoras.
- [x] M3 a M6. Precisiones de este fichero: evidencia por documento y sección, salida literal de la prueba desde `docs/`, DA-4 fuera del trabajo nuevo, commit de la tercera ejecución y esta segunda revisión. Aplicadas.

## 5. Revisión de seguridad

Subagente `security-reviewer`, contexto limpio, sobre `e586a1b` (`security_review: required`).

Veredicto: aprobado

Bloqueantes: ninguno. Los 19 controles de SECURITY_SPEC §10 conservan tarea y prueba dentro del MVP; T3-12 mantiene las exigencias de las Server Actions de T3-11; `.gitignore` y `eslint.config.mjs` no dejan de ignorar ni de comprobar nada de antes; sin secretos en el diff.

Importantes:

- S1. Con DM-04, T8-04 puede cargar en Vercel las variables de Production antes del hito H7, y la siguiente fusión en `main` publicaría la aplicación configurada antes de T8-05. Riesgo bajo (datos ficticios, CI obligatorio). No incumple nada aprobado: es una decisión de Dani para un cambio antes de T8-01. Opciones: (a) T8-04 deja las variables secretas para el paso 5; (b) T8-04 depende también de T7-01; (c) desactivar los despliegues automáticos de producción hasta T8-05; y una verificación manual nueva, VER-10.
- [x] S2. `rev06.mjs` borraba `.worktrees/` entera si no existía al empezar, incluido un worktree que otra sesión creara durante la prueba. Resuelto en `c4f225e`: solo la quita si está vacía y se niega a correr fuera de la raíz del repositorio. Desde `docs/`, `node ../changes/CHG-001-mvp-scope/tools/rev06.mjs` imprime «Ejecútalo desde la raíz del repositorio.», sale con 2 y no crea `.worktrees/`; desde la raíz, REV-06 en verde (§1).

Menores:

- S3. Ya existía antes del cambio: la ficha de T3-04 no pide probar `forbidden` para un responsable ni la parte de funciones de AT-32. Trabajo nuevo para cuando se abra T3-04.

## 6. Ficheros fuera del alcance del plan

Ninguno. Todos los ficheros del diff están en los «Ficheros» del plan (`.gitignore`, `eslint.config.mjs`, `docs/MVP_SCOPE.md`, `changes/CHG-001-mvp-scope/tools/**`), en la carpeta del cambio (incluido `rev06-antes.md`, que nombra 04-plan.md §1), en `changes/INDEX.md`, que escribe el CLI, o en la primera tabla de 03-spec.md §7 o los documentos de registro, que HC-17 exime.
