# Verificación y revisión · T6-03 · Arnés E2E y job de CI

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T6-03`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 37.4 |
| lint | `npm run lint` | ok | 39.5 |
| format | `npm run format:check` | ok | 18.5 |
| unit | `npm run test:unit` | ok | 70.1 |
| db | `npm run test:db` | ok | 801 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 24.5 |
| audit | `npm audit --audit-level=high` | ok | 7.6 |
| harness-tests | `node --test scripts/harness/test/ci-bundle.test.ts scripts/harness/test/ci-e2e.test.ts scripts/harness/test/ci-quality.test.ts scripts/harness/test/suite.test.ts scripts/harness/test/units.test.ts` | ok | 1.4 |
| harness | `node scripts/harness/cli.ts check --change T6-03` | ok | 5.4 |

Commit verificado: `77e207c24b7f` · Árbol limpio: sí · Fecha (UTC): 2026-12-22T13:30:49Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

Gates en el commit verificado `77e207c` (§1) y en CI en el push `0ed5971` (runs `e2e` 51052916089 y `bundle` 51052917478 en verde). Los tests del arnés se ejecutan en `harness-tests` y los unitarios en `unit`.

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | HT-34, TP-19 | cumple | `ci-e2e.test.ts` en `harness-tests` (ok); run `e2e` en verde con los pasos en el orden esperado |
| CA-2 | HT-34, TP-19 | cumple | ídem; permisos, concurrencia, `persist-credentials`, `ref` y versiones iguales a `db.yml` |
| CA-3 | HT-34, TP-19 | cumple | ídem; sin secretos, sin `env:`, sin `continue-on-error`; solo `upload-artifact@v4` ajena |
| CA-4 | HT-34, TP-19 | cumple | `ci-e2e.test.ts` rechaza cada defecto (casos defectuosos en `harness-tests`) |
| CA-5 | TP-20 | cumple | `tests/unit/playwright-config.test.ts` en `unit` (ok) |
| CA-6 | TP-20 | cumple | `tests/unit/playwright-db-config.test.ts` y `tests/unit/e2e-harness/supabase-env.test.ts` en `unit` (ok); P10 añade el rechazo de una URL no local |
| CA-7 | AT-33 (parcial) | cumple (parcial por DA-4) | `tests/e2e-db/auth-redirects.spec.ts`, 6 pruebas en verde (32.8 s) y en CI `test:e2e:db` 8 pruebas en 6.7 s; la parte de Server Action pasa a T3-10 |
| CA-8 | AT-33 | cumple | ídem: sesión de responsable y de administrador por API no acaban en `/login` |
| CA-9 | TP-20 | cumple | `tests/e2e-db/data-reset.spec.ts`, 2 pruebas en verde (P7 y CI) |
| CA-10 | HT-35, AT-36 | cumple | `ci-bundle.test.ts` en `harness-tests`; run `bundle` en verde |
| CA-11 | HT-35, AT-36 | cumple | ídem; centinelas con `openssl rand -hex 16` en `$GITHUB_ENV`, sin literales |
| CA-12 | AT-36 | cumple | `tests/unit/scripts/check-bundle-secrets.test.ts` en `unit` (ok); en CI «Ningún secreto llega al bundle del cliente.» |
| CA-13 | AT-36 | cumple | ídem; P10 ciñe la exención a `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` |
| CA-14 | AT-33, TP-19 | cumple | `git diff origin/main...HEAD --stat -- .github src supabase` solo muestra `e2e.yml` y `bundle.yml`; `harness.yml`, `quality.yml` y `db.yml` sin cambios; gate `e2e` de `verify` sin cambios (no aplica sin pantallas); `npm run test:e2e` pasa sin pila (5 pruebas, 30.8 s); suite completa del harness en CI |
| CA-15 | AT-33, HV-09 | cumple en parte | runs `bundle` (32 s) y `e2e` (2m28s) en verde en `0ed5971`; se repetirá tras el push de cierre. El fallo provocado que sube `test-results/` lo prueba Dani (HV-09) |
| CA-16 | VER-09, HV-09 | pendiente de Dani | marcar `e2e` y `bundle` como obligatorios en el ruleset de `main` |

## 3. Definition of Done

Lista común (§2) y scripts/operación (§3.5, §3.7) de un cambio `harness`.

- §2.1 Alcance: cumple; los 16 CA tienen su evidencia arriba (CA-16 es de Dani). Lo que queda fuera (parte de Server Action de AT-33, HTML de TP-20 sin `/login`) está anotado en 08-completion §6. Los docs que cambian (HARNESS_SPEC v1.14, TEST_PLAN v1.10) están en la §7 de la especificación.
- §2.2 Calidad: cumple; typecheck, lint y format en verde (§1), sin `any`, sin dependencias nuevas (solo un script en `package.json`), identificadores en inglés y textos en español.
- §2.3 Pruebas: cumple; pruebas con id al inicio del título, caminos de error cubiertos (defectos de HT-34 y HT-35, URL no local, bundle ausente, centinela ausente), ninguna prueba desactivada o relajada. Única excepción de TDD: P9 (AT-33) caracteriza el proxy de T2-11 sin código de producción nuevo y pasó al primer intento; las sesiones por API tuvieron su RED en P6 y queda como riesgo que `signInAs` solo lo cubre esa prueba E2E (revisión humana pendiente de Dani en el PR). En P10 se dio 30 s a las pruebas `run` del escáner porque crean un repositorio git y con la máquina saturada superaban los 5 s por defecto; no se cambió ninguna aserción.
- §2.4 Seguridad: cumple; ninguna clave en código, logs ni pruebas (valores `sb_*_test123` o concatenados, REV-04 y HC-18 en verde); los errores del arnés no llevan valores; el escáner nunca imprime valores.
- §2.5 Integración: README actualizado (scripts `test:e2e` y `test:e2e:db`, jobs `e2e` y `bundle`); revisión por dos subagentes (§4 y §5); PR y CI se completan en 08.
- §3.5 Scripts: `scripts/check-bundle-secrets.ts` no importa módulos con `server-only`, sale con 1 si falla y está documentado en el README.
- §3.7 Operación: `VER-09` y HV-09 quedan con evidencia de los runs en GitHub (arriba) y los pasos manuales de Dani (fallo provocado y ruleset). Deshacer: borrar `e2e.yml` y `bundle.yml` y quitar los checks del ruleset.

## 4. Revisión de código

Veredicto: aprobado

Subagente `code-reviewer` sobre el diff de la rama. Sin bloqueantes. Importantes: I1 (README decía que `test:e2e` usa la pila; reescrito para separar `test:e2e` sin pila y `test:e2e:db` con pila), I2 (este documento, relleno), I3 (la excepción de TDD de P9 queda documentada en §3). Menores resueltos: M1 (TP-19 cita HT-01 a HT-35), M2 (el escáner solo exime `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, P10), M5 (título de la última prueba de AT-33). M3 (un solo RED por P1 y P2 porque `node --test` se registra por código de salida) y M4 (trazas y vídeo de 7 días, riesgo aceptado DA-5) se aceptan sin cambio.

## 5. Revisión de seguridad

Veredicto: aprobado

Subagente `security-reviewer` (`security_review: required` por SEC-08). Sin bloqueantes. S1 (importante): con `NEXT_PUBLIC_SUPABASE_URL` definida en el shell, el E2E con base de datos podía sembrar un proyecto remoto; resuelto en P10 (`resolveStackEnv` rechaza cualquier URL que no sea `127.0.0.1`, `localhost` o `[::1]` sin imprimir el valor, con pruebas). S2: las acciones van por etiqueta y no por SHA, igual que `db.yml`, `quality.yml` y `harness.yml`; permisos `contents: read` y sin secretos; queda como decisión del proyecto (fijar por SHA sería un cambio harness aparte). S3: trazas y vídeo del artefacto llevan claves locales de una pila efímera, riesgo aceptado (DA-5, 7 días, solo en fallo). S4: el escáner solo detecta el valor del centinela en `.next/static`; una fuga solo en tiempo de ejecución la cubren SEC-06 y SEC-07. S5: los valores de relleno no son sensibles. Comprobaciones manuales sugeridas a Dani: acciones permitidas del repositorio y que los PR de forks no reciben secretos.

## 6. Ficheros fuera del alcance del plan

- `README.md`: documenta los scripts nuevos y los jobs (DoD §2.5); no está en los «Ficheros» de ninguna tarea del plan.
- `docs/HARNESS_SPEC.md` y `docs/TEST_PLAN.md`: documentos de la §7 de la especificación (v1.14 y v1.10), no listados en los «Ficheros» del plan.
- `tests/unit/playwright-db-config.test.ts`: prueba de `playwright.db.config.ts` (CA-6, TP-20), escrita en P5 junto a la configuración y no listada en sus «Ficheros».
