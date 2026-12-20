# Verificación y revisión · CHG-004 · Harness ligero: dos niveles de tarea y una sola aprobación

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify CHG-004`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 14.2 |
| lint | `npm run lint` | ok | 20.2 |
| format | `npm run format:check` | no disponible | 0 |
| unit | `npm run test:unit` | ok | 5.9 |
| db | `npm run test:db` | ok | 6.4 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 19.6 |
| audit | `npm audit --audit-level=high` | ok | 10.5 |
| harness | `node scripts/harness/cli.ts check --change CHG-004` | ok | 2.9 |

Commit verificado: `b8fe33799d6c` · Árbol limpio: sí · Fecha (UTC): 2026-12-20T21:12:14Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

Última ejecución: gate `unit` y `harness` del bloque de §1 sobre `071dad86e712` (`node --test scripts/harness/test/*.test.ts` en verde en el gate `harness` y `check` sin incidencias; ninguna `.only`, `.skip` ni `.todo`).

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | TP-19 (HT-22) | Cumple | `flow.test.ts` «new fija el nivel…»; `units.test.ts` «nivel por defecto…» y «level opcional…» |
| CA-2 | TP-19 (HT-22) | Cumple | `flow.test.ts` «un cambio ligero llega a implementación…», `units.test.ts` «plantilla ligera», «especificación ligera», «loadPlan» y «historial» |
| CA-3 | TP-19 (HT-22) | Cumple | `flow.test.ts` «HC-21…», «promote pasa un ligero a completo…», «promote falla si ya se pidió…» |
| CA-4 | TP-19 (HT-02 a HT-05) | Cumple | El flujo completo de T3-04 (`flow.test.ts`) sigue en verde con `--level full`; `repo.test.ts` sin cambios de expectativa |
| CA-5 | TP-19 (HT-23, HT-26) | Cumple | `flow.test.ts` «el hash cubre solo los criterios de aceptación», «reopen, advance y una nueva aprobación…», `units.test.ts` «criteriaHash» |
| CA-6 | TP-19 (HT-25) | Cumple | `units.test.ts` «matriz zona × fase» y «NEXT_ACTION…»; `repo.test.ts` «SessionStart y status muestran el nivel» |
| CA-7 | TP-19 (HT-24) | Cumple | `flow.test.ts` «task start sincroniza…» y «quita del estado las pendientes…»; `units.test.ts` «syncTasksWithPlan». Además, este cambio dogfoodó el ajuste del plan solo en la versión nueva, que aún no corre (ver §6) |
| CA-8 | TP-19 (HT-13) | Cumple | `repo.test.ts` «HC-16: la versión sube en docs y harness…» |
| CA-9 | TP-19 (HT-26) | Cumple | `flow.test.ts` tres pruebas «HT-26» con aprobación y solicitud en formato v1.4 |
| CA-10 | TP-19 (HT-03, HT-04, HT-05, HT-19) | Cumple | Esas pruebas conservan sus expectativas; `code-reviewer` confirma HR-04, HR-25, §4.2 y §8.2 intactos |
| CA-11 | REV-03 | Cumple | Salida literal abajo y revisión de `code-reviewer` |

Evidencia de CA-11 (frases que dicen que cualquier cambio invalida la aprobación):

```text
$ git grep -n -i -E "cualquier cambio.*invalida|deja de valer|invalida la (aprobaci|solicitud)" -- CLAUDE.md .claude changes/README.md .github scripts/harness/lib
CLAUDE.md:12:- Una sola aprobación por cambio, ligada a sus criterios de aceptación (HARNESS_SPEC §4.3). Si cambian los criterios, la aprobación deja de valer: `reopen` y vuelve a pedirla. ...
```

La única coincidencia es la regla nueva (solo los criterios invalidan).

## 3. Definition of Done

Cambio de tipo `harness`, DoD §2 completo.

- §2.1 Especificación: HARNESS_SPEC v1.5, DEFINITION_OF_DONE v1.3 y DEV_FLOW v1.4 con versión subida (tipo `harness`) y listados en la §7. Cumple.
- §2.3 Pruebas: una o más por CA, TDD registrado (RED y GREEN de P1 a P9; P10 sin TDD por ser Markdown, con su motivo). Ninguna prueba relajada; las modificadas (HT-06 y `new … --level full`) siguen la especificación nueva. Cumple.
- §2.4 Seguridad: sin secretos ni logs con contenido. Cumple.
- §2.5 Documentación y revisión: instrucciones de agentes al día (P10) y revisión por un subagente distinto. Cumple.
- Sin dependencias nuevas, sin migraciones, sin contratos C-xx cambiados. No aplica (motivo: cambio solo de harness y documentación).

## 4. Revisión de código

Veredicto: aprobado

Segunda revisión del subagente `code-reviewer`, hecha tras la decisión de Dani sobre B1 (sin bloqueantes; importantes I1 e I2 registrados abajo como trabajo nuevo; antes de fusionar, anotar el riesgo residual de B1 en HR-47 en el cambio `docs` de consolidación).

Primera revisión del mismo subagente: cambios necesarios (1 bloqueante, 2 importantes, 3 menores). Verificó sin hallazgos HR-04, HR-25, §4.2, §8.2, HC-06 en cerrado, compatibilidad con cambios anteriores a la v1.5, HC-21, `promote`, HR-47 y conformidad con el plan.

- **B1 (bloqueante): el plan editable permite pasar una tarea a «TDD: no aplica» sin RED.** Dani lo evaluó en el hilo y respondió que no lo ve como un riesgo. Queda aceptado por Dani como riesgo residual, sin reabrir, igual que HR-47 y DA-9. Se propone dejarlo escrito en HR-47 en el cambio `docs` de consolidación.
- **I1 (importante): `historyErrors` admite `specification → awaiting-approval` con `level: full`.** Trabajo nuevo propuesto: pasar el nivel a `historyErrors` y exigir el salto solo con `light`, con su prueba. Motivo para no hacerlo aquí: el harness en vigor no permite editar código sin tarea en curso y ampliar el plan obligaría a reabrir y volver a pedir la aprobación.
- **I2 (importante): `criticalSecIds` devuelve vacío si falta `docs/SECURITY_SPEC.md` y HC-21 deja pasar.** Mismo tratamiento: trabajo nuevo. Mitigación: el fichero existe en el repositorio y HC-21 también comprueba tipo y rutas sensibles.
- **I3:** resuelto con este fichero.
- **M1:** §4.2 de HARNESS_SPEC cambia solo en su texto sobre el hash; el comportamiento de los canales no cambia (constancia en §6).
- **M2:** los RED y GREEN se registraron por código de salida (ejecutor `node:test` no reconocido por el registro); se revisó el diff de las pruebas y los RED de P2, P4 y P6 fallaron por un export o función inexistente (la prueba importa lo que aún no existe) y los de P1, P3, P5, P7, P8 y P9 por aserciones de comportamiento.
- **M3:** una aprobación antigua sobre una especificación sin la sección de criterios falla en cerrado; el mensaje se puede mejorar (trabajo nuevo, no abre hueco).

## 5. Revisión de seguridad

No aplica: `state.md` dice `security_review: not-required` y DA-6 (aprobada por Dani con la especificación) dispensa `security-reviewer` en este cambio; `code-reviewer` aplicó la lista de la puerta (HR-04, HR-25, §4.2, §8.2, HC-06 en cerrado y compatibilidad con cambios anteriores).

## 6. Ficheros fuera del alcance del plan

- `changes/CHG-004-harness-ligero/**` y `changes/INDEX.md`: registro del propio cambio (exentos de HC-17).
- `scripts/harness/lib/artifacts.ts`, `scripts/harness/lib/state.ts`: contienen `sensitiveTaskFiles` y `level`; el plan los trataba dentro de «lib» y `checks.ts`. Mismo alcance.
- `scripts/harness/test/helpers.ts`: fixtures de pruebas (`lightSpec`, `toLegacyFormat`, `--level full`).
- `scripts/harness/cli.ts`: además de P5 y P6, `--level` como flag con valor y la retirada de un import sin usar que `verify` detectó en el typecheck; la corrección la hizo Dani a mano porque el harness en vigor congela el plan tras la aprobación (la versión nueva lo permitirá).
- `docs/HARNESS_SPEC.md` §4.2: texto del hash; sin cambio de comportamiento.
- `.claude/skills/dev-flow/templates/state.md`, `.claude/skills/dev-flow/templates/03-spec-light.md`, `.claude/skills/dev-flow/phases.md`: plantillas e instrucciones de P4 y P10.
