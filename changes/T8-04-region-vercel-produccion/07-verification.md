# Verificación y revisión · T8-04 · Configuración de Vercel para producción

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T8-04`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 45 |
| lint | `npm run lint` | ok | 46.8 |
| format | `npm run format:check` | ok | 20.3 |
| unit | `npm run test:unit` | ok | 107.1 |
| db | `npm run test:db (sin pruebas relacionadas)` | no aplica | 0 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 41.3 |
| audit | `npm audit --audit-level=high` | ok | 7.2 |
| harness-tests | `node --test (sin pruebas afectadas)` | no aplica | 0 |
| harness | `node scripts/harness/cli.ts check --change T8-04` | ok | 4.9 |

Commit verificado: `4b6ab65782b4` · Árbol limpio: sí · Fecha (UTC): 2026-12-23T00:06:36Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | VER-05 (U) | Cumplido | `tests/unit/config/vercel-config.test.ts`: RED (exit 1, #1) → GREEN (exit 0, #2) en `06-tdd-log.md`; gate `unit` ok en `4b6ab65782b4`. |
| CA-2 | VER-05, VER-03 (REV) | Pendiente de `completion` | El README solo se edita en `completion` (HR-22). Se comprueba por revisión en `08-completion.md` con `format:check`; el revisor lo anotó como no bloqueante. |

## 3. Definition of Done

- **§2 común:** cumplido. Gates `typecheck`, `lint`, `format`, `unit`, `build`, `audit` y `harness` en verde sobre `4b6ab65782b4`; sin pruebas desactivadas ni relajadas; commits con el formato `tipo(ámbito): … [T8-04]`.
- **Sección del tipo `chore` (§3):** cumplido en lo que aplica: configuración mínima, sin dependencias nuevas ni secretos.
- **Base de datos y E2E:** no aplican, porque el cambio no toca `supabase/**` ni la interfaz.

## 4. Revisión de código

Veredicto: aprobado

Sin bloqueantes ni importantes. Menores: M1, la prueba no comprueba explícitamente que el JSON sea válido, aunque `JSON.parse` falla si no lo es (aceptado); M2, nota de que CA-2 sigue pendiente para `completion` (recogida arriba).

## 5. Revisión de seguridad

No aplica: el cambio no toca Supabase, la sesión, las Server Actions, secretos ni el clasificador (`security_review` no es `required`).

## 6. Ficheros fuera del alcance del plan

Ninguno.
