# Verificación y revisión · CHG-008 · CI: lint, format:check y typecheck en cada push y PR

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify CHG-008`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 9.8 |
| lint | `npm run lint` | ok | 9.9 |
| format | `npm run format:check` | ok | 2.8 |
| unit | `npm run test:unit` | ok | 17.1 |
| db | `npm run test:db` | ok | 3.4 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 14.3 |
| audit | `npm audit --audit-level=high` | ok | 4.5 |
| harness | `node scripts/harness/cli.ts check --change CHG-008` | ok | 1.4 |

Commit verificado: `e2359591e2aa` · Árbol limpio: sí · Fecha (UTC): 2026-12-21T15:16:50Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

Commit verificado `e2359591e2aa`. HT-29 es `scripts/harness/test/ci-quality.test.ts` (4 pruebas en verde dentro del gate `harness`).

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | TP-02, HT-29 | Cumplido | Gates `typecheck` y `harness` en verde; `checkQuality` exige `npm ci`, typecheck, lint y format:check en ese orden. |
| CA-2 | TP-02, HT-29 | Cumplido | `cache: npm`, Node 24 y `checkout`/`setup-node` en `@v7`, como `harness.yml`. |
| CA-3 | TP-02, HT-29 | Cumplido | `pull_request`, `push` con `branches-ignore: [main]`, `contents: read`, `timeout-minutes: 10`, sin `continue-on-error`. |
| CA-4 | TP-02, HT-29 | Cumplido | Sin `secrets.`, `AI_GATEWAY`, `ANTHROPIC` ni `OPENAI`. |
| CA-5 | TP-02, HT-29 | Cumplido | Trece textos defectuosos (incluidos job con otro nombre y credenciales persistentes) producen fallo. |
| CA-6 | TP-19, HT-29 | Cumplido | `harness.yml` conserva `harness-consistency` y `harness-ready`; suite del harness en verde. |
| CA-7 | TP-02, HT-29 | Cumplido | §10 de `docs/HARNESS_SPEC.md` cita `quality.yml` y `quality`. |
| CA-8 | VER-09, HV-04 | **PENDIENTE (parcial)** | Run remoto de `quality` en verde sobre la rama con T1-03 integrado: `gh run` 50828743469, `completed success`, 37 s. Rojo (formato, tipos) comprobado solo en local: `prettier --check` marca el fichero y `tsc` da TS2322. Faltan los PR de prueba remotos y confirmar `quality` en el ruleset de `main`; los decide Dani (DA-6). |

## 3. Definition of Done

- **§2 lista común:** alcance limitado al plan (§6 de este fichero); sin dependencias nuevas (DP-15); sin secretos ni llamadas al modelo; pruebas con id al inicio del título y sin `.only`, `.skip` ni `.todo`; gates de §1 en verde; rama integrada con `main` por merge y T1-03 ya incluida.
- **§3.7 operación:** el workflow no se despliega. Para deshacerlo basta borrar `.github/workflows/quality.yml`. La obligatoriedad en `main` la marca Dani (VER-09): **pendiente**, ver CA-8.
- Excepción declarada: CA-8 no está cerrado; el cambio no puede darse por completamente cerrado hasta que Dani resuelva DA-6.

## 4. Revisión de código

Subagente `code-reviewer`, dos pasadas.

Primera pasada, «cambios necesarios». B1: P2 rebajaba CA-8; se deja CA-8 como PENDIENTE sin rebajar el criterio, con la evidencia parcial a la vista y la decisión de Dani en DA-6. B2: DA-6 faltaba; añadida a la especificación. I1: P1 hizo un solo ciclo RED/GREEN para las siete pruebas del fichero y el RED fue por código de salida; anotado en la bitácora y aceptado porque el fichero no existía. I2: el título TP-02 se añadió tras el GREEN sin RED (renombrado exigido por HC-08); aceptado. I3: este fichero. I4: el texto de HV-04 se mantiene (sigue pidiendo PR de prueba); se alineará si Dani acepta la alternativa de DA-6. M1 y M2: hechos en P3 con RED y GREEN. M3 (acciones por tag y no por SHA, como `harness.yml`) y M4 (las comprobaciones de secretos leen todo el texto, un comentario con esas palabras daría falso fallo): riesgo residual aceptado.

Segunda pasada: **Veredicto: aprobado**, sin bloqueantes en código, plan ni especificación, con la condición de que §2 a §6 estén rellenos y CA-8 conste como pendiente.

## 5. Revisión de seguridad

No aplica: `security_review: not-required`. El workflow usa `pull_request` (no `_target`), `permissions: contents: read`, `persist-credentials: false`, sin secretos y sin interpolar expresiones en scripts `run`.

## 6. Ficheros fuera del alcance del plan

- `docs/HARNESS_SPEC.md`: cambio de la especificación aprobada (§7 de `03-spec.md`, v1.8 a v1.9, HT-29 y HV-04, §10).
- Todos los demás ficheros del diff están en los «Ficheros» de P1, P2 o P3 o son artefactos de `changes/`.
- `scripts/harness/test/ci-quality.test.ts` recibió el título TP-02 en P2 (renombrado), declarado en el plan.
