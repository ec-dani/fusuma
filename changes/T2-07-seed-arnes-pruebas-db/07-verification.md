# Verificación y revisión · T2-07 · Script de seed

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T2-07`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 59.2 |
| lint | `npm run lint` | ok | 62.6 |
| format | `npm run format:check` | ok | 15.6 |
| unit | `npm run test:unit` | ok | 68.7 |
| db | `npm run test:db` | ok | 423.8 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 59.9 |
| audit | `npm audit --audit-level=high` | ok | 22.7 |
| harness | `node scripts/harness/cli.ts check --change T2-07` | ok | 14.2 |

Commit verificado: `38f44a3bc8fb` · Árbol limpio: sí · Fecha (UTC): 2026-12-21T20:21:47Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | `AT-41 tras el seed hay 5 usuarios, 5 perfiles y 4 categorías…` (tests/db/seed.test.ts) | Pasa | gate `db` de §1, commit 38f44a3 |
| CA-2 | `AT-41 una segunda ejecución con otra contraseña no duplica nada…` (tests/db/seed.test.ts) | Pasa | gate `db` de §1, commit 38f44a3 |
| CA-3 | `AT-30 los cinco usuarios inician sesión con la contraseña demo…` (tests/db/seed.test.ts) | Pasa | gate `db` de §1, commit 38f44a3 |
| CA-4 | `AT-41 el script carga sin server-only ni next y exige sus variables…` (tests/unit/seed/seed-script.test.ts) | Pasa | gate `unit` de §1 |
| CA-5 | Script `seed` en `package.json` hecho; el README (usuarios demo, origen de la contraseña) se edita en completion (DA-6) | Pendiente hasta completion | gate `db` de §1, commit 38f44a3 |
| CA-6 | `TP-20 el arnés recrea la base y expone el entorno local…` y `TP-20 tras el arranque están los cinco usuarios demo` (harness.test.ts) | Pasa | gate `db` de §1, commit 38f44a3 |
| CA-7 | `TP-20 cada cliente actúa con su rol` (harness.test.ts) | Pasa | gate `db` de §1, commit 38f44a3 |
| CA-8 | `TP-20 la factoría crea un ticket en cada estado con sus eventos` (factory.test.ts) | Pasa | gate `db` de §1, commit 38f44a3 |
| CA-9 | `TP-20 dos ejecuciones seguidas no colisionan` y `TP-20 el arnés no usa TRUNCATE ni DELETE sobre ticket_events` (factory.test.ts) | Pasa | gate `db` de §1, commit 38f44a3 |
| CA-10 | Pruebas de `tests/db/schema/` en el proyecto `db` sin exclusión; `tests/unit/vitest-config.test.ts`. Títulos con id: los 32 de partida más REV-04 ampliado (rev-04-secrets.test.ts) | Pasa | gate `db` de §1, commit 38f44a3 |
| CA-11 | `AT-31 cliente real: cada responsable ve solo sus tickets y eventos` | Pasa | gate `db` de §1, commit 38f44a3 |
| CA-12 | `AT-32 cliente real: INSERT, UPDATE y DELETE directos reciben 42501` | Pasa | gate `db` de §1, commit 38f44a3 |
| CA-13 | `AT-35 cliente real: el historial rechaza UPDATE, DELETE y TRUNCATE con la clave secreta` | Pasa | gate `db` de §1, commit 38f44a3 |
| CA-14 | `AT-13 cliente real: la clave secreta no cambia una columna inmutable` | Pasa | gate `db` de §1, commit 38f44a3 |
| CA-15 | `AT-41 cada CHECK de tickets tiene su fila válida e inválida` (incluye 23514 y nombre, P10) | Pasa | gate `db` de §1, commit 38f44a3 |
| CA-16 | `TP-04 auditoría: el catálogo real de public y private cumple CA-16 y CA-17` (tablas) | Pasa | gate `db` de §1, commit 38f44a3 |
| CA-17 | `TP-04 auditoría: …` tres pruebas en tp-04-catalog.test.ts (funciones, con RED de filas defectuosas) | Pasa | gate `db` de §1, commit 38f44a3 |
| CA-18 | REV-04 en tests/db/schema/rev-04-secrets.test.ts | Pasa | gate `db` de §1, commit 38f44a3 |
| CA-19 | AT-34 migrado sin cambiar aserciones (tests/db/schema/at-34-local-auth.test.ts) | Pasa | gate `db` de §1, commit 38f44a3 |

Los gates de §1 son del commit 38f44a3, que ya incluye P10.

## 3. Definition of Done

DEFINITION_OF_DONE §2 y §3.5, punto por punto:

- §2.1 Alcance: cumple; solo T2-07, T2-08 y T2-10. TEST_PLAN editado (TP-20, REV-04).
- §2.2 Calidad: typecheck, lint y format en verde (§1); `stack.ts` borrado.
- §2.3 Pruebas: RED y GREEN de P1 a P10 en `06-tdd-log.md`; errores cubiertos (42501, 23000, 23514); sin `.only`, `.skip` ni `.todo` (HC-13 en verde).
- §2.4 Seguridad: REV-04 sin secretos versionados; claves solo en `process.env`; revisión en §5.
- §2.5 Integración: revisión de código en §4. README pendiente: se actualiza en completion (DA-6).
- §3.5: pendiente de confirmar al cerrar; el arnés queda descrito en TEST_PLAN TP-20.

## 4. Revisión de código

Veredicto: aprobado (segunda pasada sobre 38f44a3, sin bloqueantes). La primera pasada había dado «cambios necesarios».

- B1 (bloqueante) `tests/db/schema/stack.ts` seguía como reenvío: borrado en P10.
- B2 (bloqueante) secciones 2 a 6 sin rellenar: se rellenan con este documento.
- I1 (importante) `EMPTY_BASE` de `sql.ts` y dos recuentos acotados en los `.sql` de AT-35 y AT-41: justificados en §6 (anotados con `note`).
- I2 (importante) ajuste del escáner TP-20 sin tarea: anotado con `note`; el código 23514 sí tuvo su tarea P10.
- I3 revisión de seguridad: ver §5.
- M1 REV-04 original y ampliado coexisten (anotado en CA-10). M2 resuelto en P10. M3 (firma de `runSeed`) y M4 (eventos de Irene y Dani): sin cambios; se anotará M3 como desviación en `08-completion.md`.

## 5. Revisión de seguridad

Veredicto: aprobado

security-reviewer, sin bloqueantes; revisó el commit 3b4fe4e, anterior a P10 (el cambio posterior no toca seguridad).

- S1 (importante) `npm run seed` acepta cualquier URL y `updateUserById` pisa contraseñas: aceptado en `02-impact.md` (el seed también se ejecuta en producción en T8-03). Trabajo derivado: T8-03 exige DEMO_PASSWORD fuerte, confirmación de Dani (DP-16) y un VER-xx.
- S2 (importante) `DEMO_PASSWORD` sin longitud mínima: se trata junto con S1 en T8-03.
- Menor: pasar `--local` a `supabase db reset` y `supabase db query`: trabajo derivado.

## 6. Ficheros fuera del alcance del plan

- `docs/TEST_PLAN.md`: listado en la §7 de la especificación (TP-20, REV-04).
- `package.json`: script `seed` (CA-5).
- `tests/db/schema/stack.ts`: borrado; su contenido está en `tests/db/harness/sql.ts` (DA-3). Ninguna prueba lo importa.
- `tests/db/schema/*.test.ts` y `tests/db/schema/rev-04-secrets.test.ts` (REV-04 ampliado, CA-18): migración a Vitest (P5 y P6); solo cambian ejecutor e imports.
- `tests/db/schema/at-35-events-append-only.sql` y `at-41-ticket-events.sql`: un recuento de `ticket_events` cada uno se acota a su ticket (`where ticket_id = t_main`), porque la factoría deja eventos ajenos en la base compartida.
- `tests/db/harness/sql.ts` (`EMPTY_BASE`, que vacía tickets, categorías y perfiles dentro de la transacción revertida de cada bloque SQL) y el escáner de `factory.test.ts` (solo sentencias sobre `ticket_events`): dentro del plan (P2 y P4), ajustes necesarios por el seed y la factoría.
- `tests/unit/seed/seed-script.test.ts`, `tests/unit/vitest-config.test.ts`, `vitest.config.ts`: proyecto `db` con `globalSetup`, `testTimeout` y sin la exclusión de `tests/db/schema/**` (P1 y P6).
