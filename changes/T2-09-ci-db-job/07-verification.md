# Verificación y revisión · T2-09 · Job de CI con base de datos

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T2-09`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 21.4 |
| lint | `npm run lint` | ok | 22.1 |
| format | `npm run format:check` | ok | 6.6 |
| unit | `npm run test:unit` | ok | 43.3 |
| db | `npm run test:db` | ok | 214 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 104.9 |
| audit | `npm audit --audit-level=high` | ok | 16.3 |
| harness | `node scripts/harness/cli.ts check --change T2-09` | ok | 6.9 |

Commit verificado: `79600f1c5bfa` · Árbol limpio: sí · Fecha (UTC): 2026-12-22T00:03:04Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | AT-41, HT-30 | Cumple | `ci-db.test.ts` («HT-30 db.yml cumple…») en el gate harness y en `check`, commit `79600f1c5bfa`; CLI `supabase/setup-cli@v3` con `version: 3.7.0` antes de `npm ci`, `supabase start`, `supabase db reset` y `npm run test:db`. |
| CA-2 | AT-41, HT-30 | Cumple | Misma prueba; job `db`, `cache: npm`, Node 24, versiones iguales a `harness.yml`, `contents: read`, `persist-credentials: false`, `timeout-minutes: 20`, sin filtro de rutas, `ref` del checkout y `github.event_name` en la concurrencia. |
| CA-3 | AT-41, HT-30 | Cumple | «HT-30 db.yml no apunta a un proyecto remoto…» y la lista de prohibidos de `checkDb`; sin `env:`, secretos, `continue-on-error`, `supabase link`, `db push`, `--linked` ni `--db-url`. |
| CA-4 | AT-41, HT-30 | Cumple | «HT-30 checkDb acepta el ejemplo bueno y rechaza cada defecto»: unos 35 defectos; 18 de las comprobaciones de una línea se mutaron una a una y todas hacen fallar la prueba (los supervivientes iniciales se cerraron con casos nuevos en P2 y P4). |
| CA-5 | HT-30, TP-19 | Cumple | «HT-30 harness.yml conserva sus dos jobs y quality.yml su job quality»; `git diff --name-only origin/main...HEAD` (ver §6) no toca `tests/db/`, `supabase/`, `src/`, `harness.yml` ni `quality.yml`; gate harness en verde. |
| CA-6 | AT-41, HV-06 | Cumple | Run `db` 50929603683 en GitHub sobre `574db83`: verde, job 2m27s (run 2m45s); `supabase db reset` aplicó 5 migraciones; `test:db`: 22 ficheros y 52 pruebas en verde. `quality` y `harness` también en verde. En local, gate db en verde (214 s) en `79600f1c5bfa` con el candado de la base. El log de `supabase start` imprime la tabla de claves locales por defecto (DD-4); ningún otro paso las imprime. |
| CA-7 | VER-09, HV-06 | Pendiente de Dani | Tras el primer run en verde, Dani añade `db` al ruleset de `main`; su confirmación va a `08-completion.md`. |

## 3. Definition of Done

**§2 común:** pruebas escritas antes que el código y en verde (06-tdd-log, P1, P2 y P4 con RED y GREEN; P3 sin TDD por ser verificación remota) · camino de error: ~35 casos defectuosos · ninguna prueba existente tocada ni relajada (HC-13; sin `.only`, `.skip` ni `.todo`) · sin secretos ni modelo real en CI (CA-3) · documentación: HARNESS_SPEC v1.11 (§10, HT-30, HV-06); README no cambia, no cambian arranque, scripts ni variables · especificación con versión nueva por ser cambio `harness` · sin dependencias nuevas (DP-15).
**§3.7 operación:** el workflow corre en GitHub con evidencia (CA-6) · no se despliega nada · pendiente manual: marcar `db` como obligatorio (CA-7, VER-09) · riesgo conocido: `supabase/setup-cli@v3` es de terceros con etiqueta mutable (DA-3, acotado por permisos mínimos).

## 4. Revisión de código

Veredicto: aprobado. Sin bloqueantes. Importantes: I1 (secciones de este fichero sin rellenar; resuelto aquí) e I2 (`checkDb` no cerraba `pull_request_target`, acciones de terceros extra ni permisos anidados; resuelto con la tarea P4, con RED y GREEN, y las tres comprobaciones se mutaron una a una). Menores: M1 (P1 con un solo RED en vez de uno por grupo; los casos se escribieron juntos y la desviación es de proceso, sin efecto en el resultado), M2 (acción de terceros por etiqueta mutable, riesgo aceptado en DA-3, fijarla por SHA queda como mejora futura) y M3 (runs duplicados por `push` y `pull_request`, igual que `quality.yml`, aceptado). La revisión se hizo sobre el diff anterior a P4; P4 es el arreglo de su propio hallazgo I2 y pasó el gate completo.

## 5. Revisión de seguridad

No aplica: `security_review: not-required` (DA-6); la seguridad del workflow la revisó el code-reviewer (permisos, `pull_request` y no `pull_request_target`, sin secretos ni `env:`, checkout sin credenciales, sin interpolaciones en `run`, solo claves locales).

## 6. Ficheros fuera del alcance del plan

Ninguno.
