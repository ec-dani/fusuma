# Verificación y revisión · T8-01 · Supabase de producción y migraciones (T8-01 y T8-02)

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T8-01`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 42.3 |
| lint | `npm run lint` | ok | 39.8 |
| format | `npm run format:check` | ok | 7.5 |
| unit | `npm run test:unit` | ok | 54.2 |
| db | `npm run test:db (sin pruebas relacionadas)` | no aplica | 0 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 27.6 |
| audit | `npm audit --audit-level=high` | ok | 4.5 |
| harness-tests | `node --test (sin pruebas afectadas)` | no aplica | 0 |
| harness | `node scripts/harness/cli.ts check --change T8-01` | ok | 1.8 |

Commit verificado: `c7415134f1fc` · Árbol limpio: sí · Fecha (UTC): 2026-12-23T09:14:08Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

Última ejecución: `verify` sobre `c7415134f1fc`, todos los gates aplicables en verde (db y e2e no aplican: el cambio solo toca `changes/` y `docs/`).

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | VER-08 | Cumple, con VER-08 literal pendiente | `evidencia-produccion.md` §1: cada criterio de T8-01 con el dato de Dani (región, Postgres 17.12, fecha de creación, registro y acceso anónimo desactivados, contraseña mínima 6, claves, contraseña en gestor, esquemas expuestos) |
| CA-2 | TP-04 | Cumple | `tp-04-produccion.md`: solo `select`, con resultado esperado; las nueve consultas se ejecutaron en local bajo candado (P1, `06-tdd-log.md`); se añadieron Q10 y Q11 |
| CA-3 | TP-04 (producción) | Cumple, diferencias tratadas | `evidencia-produccion.md` §3: Q1, Q2, Q3, Q5, Q7 y Q8 coinciden; Q4 y Q9 difieren por `rls_auto_enable` (plataforma, diferencia conocida); Q6 y Q10 difirieron y se corrigieron con CHG-015 (PR 51), con Q10 repetida en verde |
| CA-4 | VER-04, VER-08 | Parcial | VER-04 cumplido: `migration list --remote` literal con las nueve versiones iguales y `dry-run`/`push` de la décima en `evidencia-produccion.md` §2. VER-08: respuesta literal de `signUp` rechazado pendiente (§4 y §5 de ese fichero); la ficha de T8-02 queda pendiente de esa confirmación |
| CA-5 | VER-04, VER-08 | Cumple | búsqueda en la carpeta del cambio de `sb_publishable_`, `sb_secret_`, el ref del proyecto y correos reales: sin coincidencias (solo aparecen los prefijos citados como términos de búsqueda en `03-spec.md`) |
| CA-6 | VER-04 | Cumple | `docs/TASK_BREAKDOWN.md`: T8-01 con `**Estado:** hecha`; T8-02 con estado pendiente de dos confirmaciones, según DA-2 de la especificación; `changes/INDEX.md` regenerado |

## 3. Definition of Done

- §2.1 Alcance: cumple, salvo lo pendiente de CA-4 anotado; no incluye trabajo de otra tarea (T8-03 queda fuera).
- §2.2 Calidad: no aplica (sin código); typecheck, lint y format en verde en el gate. Sin dependencias nuevas.
- §2.3 Pruebas: no aplica; la evidencia son consultas TP-04 y salidas literales de la CLI, sin pruebas nuevas.
- §2.4 Seguridad: cumple; sin secretos, ref, correos reales ni contraseñas (CA-5).
- §2.5 Integración: PR en `completion`; revisión de código por subagente en §4; README: no aplica (la línea de región ya consta desde T8-04).

## 4. Revisión de código

<!-- RELLENAR -->

## 5. Revisión de seguridad

No aplica: el cambio no toca código, `supabase/**` ni configuración; solo registra evidencia y marca fichas. `state.md` dice `security_review: not-required`.

## 6. Ficheros fuera del alcance del plan

Ninguno.
