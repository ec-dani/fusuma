# Verificación y revisión · CHG-011 · CI: la concurrencia del workflow harness distingue push y pull request

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify CHG-011`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 55 |
| lint | `npm run lint` | ok | 55.6 |
| format | `npm run format:check` | ok | 17.3 |
| unit | `npm run test:unit` | ok | 70.9 |
| db | `npm run test:db` | ok | 239.7 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 32.2 |
| audit | `npm audit --audit-level=high` | ok | 14.9 |
| harness | `node scripts/harness/cli.ts check --change CHG-011` | ok | 3.3 |

Commit verificado: `9507504721a0` · Árbol limpio: sí · Fecha (UTC): 2026-12-22T04:30:08Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | TP-19, HT-31 (`harness.yml agrupa la concurrencia por evento y rama`) | Cumplido | gate `harness` y `unit` en verde sobre el commit verificado; la prueba falló en RED (#1) y pasó en GREEN (#2) |
| CA-2 | TP-19, HT-31 (`checkHarnessConcurrency detecta un grupo sin evento…`) | Cumplido | 4 mutaciones (sin evento, `false`, línea ausente, sin bloque) devuelven un fallo; el texto correcto devuelve vacío |
| CA-3 | TP-19, HT-31 (`se conservan los jobs…`) | Cumplido | `harness-consistency`, `harness-ready`, el comando `node --test` y el evento en `quality.yml` y `db.yml` |
| CA-4 | TP-19, HT-31 (`HARNESS_SPEC §10 contiene el grupo…`) | Cumplido | §10 contiene la cadena exacta del grupo y cita HT-31 |
| CA-5 | REV-03, HV-07 | Pendiente | Manual: tras el push y el PR, `gh run list --workflow harness --branch <rama>`; la salida literal se pega en el hilo (DA-1) |

Las cuatro pruebas HT-31 se ejecutan con `node --test --test-name-pattern="HT-31" scripts/harness/test/ci-quality.test.ts`: 4 de 4 en verde.

## 3. Definition of Done

- §2 común: criterios con prueba (CA-1 a CA-4; CA-5 es manual y queda para el PR); gates `typecheck`, `lint`, `format`, `unit`, `db`, `build`, `audit` y `harness` en verde; TDD registrado (P1 con RED y GREEN, P2 «no aplica» por ser un comentario); `docs/HARNESS_SPEC.md` con versión subida (v1.12); sin dependencias nuevas; sin `.only`, `.skip` ni `.todo`.
- §2.5 CI en verde: pendiente de abrir el PR; no se da por verificado hasta que `quality` y `harness-consistency` pasen y no haya runs cancelados (HV-07).
- §3 cambios `harness`: la guarda de push y de PR no se toca (`.claude/settings.json`, `.githooks/` y los hooks intactos).
- Nota de la ejecución: `verify` falló en pasadas anteriores sobre el mismo commit por causas de entorno (la pila local de Supabase reiniciándose y dos pruebas ajenas con el tiempo agotado por la carga de la máquina). La pasada definitiva, con el candado de la base de datos, salió en verde en todos los gates aplicables.

## 4. Revisión de código

Veredicto: aprobado

- Bloqueantes: ninguno.
- I1 (secciones 2 a 6 sin rellenar): resuelto con este documento.
- I2 (la nota de la bitácora sobre P2 ya no describe el plan): resuelto con una nota posterior (P2 se separó otra vez como tarea de solo comentario).
- M1 (CA-2 solo comprueba la longitud del fallo), M2 (HT-31 entre las HV por la colisión de ids con CHG-009, DA-4) y M3 (comentario largo en una sola línea): aceptados sin cambio; son opcionales y no afectan al comportamiento.

## 5. Revisión de seguridad

No aplica: `security_review: not-required`; el cambio solo toca la agrupación de concurrencia de un workflow de CI, sin permisos, secretos, base de datos, sesión ni clasificador.

## 6. Ficheros fuera del alcance del plan

Ninguno. `harness.yml`, `ci-quality.test.ts` y `docs/HARNESS_SPEC.md` están en el plan o en la §7 de la especificación; el resto son los registros del cambio y `changes/INDEX.md`.
