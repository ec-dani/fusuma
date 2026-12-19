# Verificación y revisión · T1-01 · Repositorio, salvaguardas y documentación base

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T1-01`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 4.5 |
| lint | `npm run lint` | ok | 9.1 |
| format | `npm run format:check` | no disponible | 0 |
| unit | `npm run test:unit` | no disponible | 0 |
| db | `npm run test:db` | no aplica | 0 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 9 |
| audit | `npm audit --audit-level=high` | ok | 2.9 |
| harness | `node scripts/harness/cli.ts check --change T1-01` | ok | 0.9 |

Commit verificado: `e699f8c66acb` · Árbol limpio: sí · Fecha (UTC): 2026-12-19T22:12:56Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

La evidencia se recogió el 2026-12-19T22:13:29Z sobre el commit `e699f8c66acb`, el mismo que verificó `verify`, desde Git Bash en Windows 11 y con `gh` 2.108.0 invocado por su ruta completa (`C:\Program Files\GitHub CLI\gh.exe`), porque no está en el `PATH` de Git Bash. Todos los comandos solo leen. La salida de cada uno se copia literal (DA-2).

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | AT-36 (parte gitignore) | cumplido | §2.1 y P1 (`06-tdd-log.md` #1, exit 0) |
| CA-2 | VER-02 | cumplido | §2.2 |
| CA-3 | VER-09 | cumplido | §2.3 |
| CA-4 | REV-04 | cumplido | §2.4 y P1 |
| CA-5 | REV-04 | cumplido | §2.5 y P1 |

### 2.1 CA-1 · `.env*` ignorado desde el primer commit

```text
$ git check-ignore -v .env.local
.gitignore:34:.env*	.env.local
exit 0
$ git check-ignore .env.example
exit 1
$ git log --diff-filter=A --format=%h -- .gitignore
650cff1
$ git rev-list --max-parents=0 HEAD | cut -c1-7
650cff1
```

Ampliación tras S2 de `security-reviewer` (2026-12-19T22:15:24Z, `be0df46e7f73`). La regla ya estaba en el primer commit, y nunca se ha versionado un `.env*` que no sea `.env.example`, en ninguna rama:

```text
$ git show 650cff1:.gitignore | grep -n env
33:# env files: ningún secreto en git (T1-01, SEC-08). Solo se versiona la plantilla.
34:.env*
35:!.env.example
55:next-env.d.ts
$ git log --all --format= --name-only -- '.env*' ':!.env.example' | sort -u
(salida vacía)
```

### 2.2 CA-2 · Secret scanning, push protection y Dependabot (VER-02)

```text
$ gh api repos/ec-dani/fusuma --jq .security_and_analysis
{"dependabot_security_updates":{"status":"enabled"},"secret_scanning":{"status":"enabled"},"secret_scanning_non_provider_patterns":{"status":"disabled"},"secret_scanning_push_protection":{"status":"enabled"},"secret_scanning_validity_checks":{"status":"disabled"}}
$ gh api -i repos/ec-dani/fusuma/vulnerability-alerts | head -1
HTTP/2.0 204 No Content
$ gh api repos/ec-dani/fusuma/automated-security-fixes
{"enabled":true,"paused":false}
```

`secret_scanning_non_provider_patterns` y `secret_scanning_validity_checks` están desactivados. No los exigen SECURITY_SPEC §4, regla 5, ni VER-02.

### 2.3 CA-3 · `main` solo se fusiona por PR (VER-09)

```text
$ gh api repos/ec-dani/fusuma/rules/branches/main --jq '.[].type'
deletion
non_fast_forward
required_linear_history
pull_request
$ gh api repos/ec-dani/fusuma/rulesets --jq '.[] | {name, enforcement}'
{"enforcement":"active","name":"main"}
```

`required_linear_history` es una regla de más que CA-3 no exige y refuerza DP-08. No hay ningún check de CI obligatorio: llega con T1-06.

Método de fusión, tras I1 de `code-reviewer` y S1 de `security-reviewer` (2026-12-19T22:15:24Z):

```text
$ gh api repos/ec-dani/fusuma --jq '{allow_merge_commit,allow_squash_merge,allow_rebase_merge}'
{"allow_merge_commit":false,"allow_rebase_merge":false,"allow_squash_merge":true}
$ gh api repos/ec-dani/fusuma/rulesets/29996193 --jq '{bypass_actors, merge: (.rules[]|select(.type=="pull_request").parameters.allowed_merge_methods)}'
{"bypass_actors":[],"merge":["merge","squash","rebase"]}
```

El repositorio solo permite squash, así que DP-08 se cumple hoy. El ruleset declara los tres métodos, de modo que si se reactivara otro método en el repositorio, la regla no lo impediría. La recomendación de `08-completion.md` §6 es limitar `allowed_merge_methods` del ruleset a `["squash"]`. `bypass_actors` está vacío: ni el administrador se salta la regla. `required_approving_review_count: 0` tiene sentido con un solo desarrollador.

### 2.4 CA-4 · Plantilla de PR (REV-04)

```text
$ grep -n "Tarea: T?-??\|(§2\.[1-5])" .github/pull_request_template.md | cut -c1-90
8:Tarea: T?-??
38:- [ ] Criterios de aceptación de la tarea cumplidos; nada de otra tarea; contrato camb
39:- [ ] TypeScript estricto sin errores ni `any`; lint y formato en verde; sin código mu
40:- [ ] Pruebas de la tarea escritas con su id y en verde, incluido el camino de error; n
41:- [ ] Sin secretos; entrada validada con Zod y en la base de datos; logs sin contenido
42:- [ ] CI en verde, incluidos `harness-consistency` y `harness-ready`; revisión por un
```

Tras M1 de `code-reviewer`, esta es la casilla de cada apartado, con su línea y el sufijo, sin recortar:

```text
$ grep -n "^- \[ \] .*(§2\.[1-5])$" .github/pull_request_template.md | sed -E 's/^([0-9]+):.*(\(§2\.[1-5]\))$/\1: … \2/'
38: … (§2.1)
39: … (§2.2)
40: … (§2.3)
41: … (§2.4)
42: … (§2.5)
```

P1 comprueba que cada sufijo aparece en la plantilla. Este `grep` comprueba además que cada uno cierra una casilla `- [ ]`.

### 2.5 CA-5 · `docs/` y README (REV-04)

```text
$ ls docs/*.md
ACCEPTANCE_TESTS.md AI_SPECIFICATION.md ARCHITECTURE.md DATA_MODEL.md DEFINITION_OF_DONE.md DEPLOYMENT_PLAN.md DOMAIN_MODEL.md FUNCTIONAL_REQUIREMENTS.md HARNESS_SPEC.md IMPLEMENTATION_PLAN.md PRODUCT_SPEC.md SECURITY_SPEC.md TASK_BREAKDOWN.md TEST_PLAN.md TRACEABILITY_MATRIX.md
$ grep -n "^## " README.md
7:## Documentación
19:## Cómo se trabaja
29:## Arranque local
49:## Credenciales demo
53:## Modelo elegido y motivo
57:## Diseño del prompt y del esquema
61:## Tratamiento de la baja confianza
65:## Decisiones ante ambigüedades
69:## Uso de asistentes de IA
73:## Qué se dejó fuera
77:## Qué haría con más tiempo
```

Están las 8 especificaciones y los 6 documentos de planificación. HARNESS_SPEC sobra respecto a la ficha y no afecta. Las líneas 29 a 77 del README cubren los 9 puntos del entregable 3 de PRODUCT_SPEC §10.

## 3. Definition of Done

**§2.1 Alcance**

- [x] Criterios de la ficha cumplidos: CA-1 a CA-5 (§2).
- [x] No incluye trabajo de otra tarea. El check de CI, AT-36 completa, el método de fusión y las listas desfasadas de TEST_PLAN quedan fuera de alcance (spec §6, DA-4).
- [x] No cambia contratos. El único documento normativo que cambia es TEST_PLAN, que sube a v1.4 (spec §7, HC-16 en verde).

**§2.2 Calidad del código.** No hay código. `typecheck`, `lint` y `build` están en verde (§1). No entra ninguna dependencia: `package.json` y `package-lock.json` no cambian. `format` sale como «no disponible» hasta T1-03.

**§2.3 Pruebas**

- [x] Las pruebas de la ficha están hechas: AT-36 (parte gitignore), VER-02, VER-09 y REV-04. Son manuales o por comando (DA-1, DA-3), con evidencia en §2.
- [x] El camino de error está cubierto: el comando de P1 sale con 1 si falta una sección, un documento o una casilla. `spec-reviewer` lo comprobó en planning, en una copia del repositorio en el scratchpad sin «## Credenciales demo» en el README. Esta es la salida que comunicó, literal: `T1-01 incumplida { ign: false, docs: [], secs: [ '## Credenciales demo' ], dod: [] }`, exit 1. No la he repetido en verification porque el harness deniega editar ficheros llamados `README.md` fuera de las fases de registro (HR-23), aunque estén en el scratchpad. Queda anotada en la bitácora (M2).
- [x] Ninguna prueba desactivada ni relajada.
- No aplica: ninguna prueba de CI usa el modelo ni secretos.

**§2.4 Seguridad**

- [x] Ningún secreto en el diff ni en la evidencia: los comandos solo devuelven estados y nombres de reglas.
- No aplica: no hay entradas externas, logs ni mensajes al usuario.

**§2.5 Integración.** El PR con la plantilla y la CI en verde quedan para completion. La revisión por otro agente está en §4 y §5. La fusión squash la hace Dani. El README no cambia.

**§3.7 Despliegue y operación**, por analogía (plan §5):

- [x] Evidencia de cada verificación con la salida del comando (§2).
- [x] Ningún secreto pegado.
- [x] Cómo deshacer: el cambio no modifica ninguna configuración, así que basta con revertir el PR.
- No aplica: no hay pasos de DEPLOYMENT_PLAN.

## 4. Revisión de código

`code-reviewer`, 19/12/2026, sobre `be0df46`. No hay bloqueantes.

- **I1 (importante).** La frase sobre el método de fusión solo describía el ruleset. Resuelto en §2.3 con la configuración del repositorio, que solo permite squash. La recomendación de completion pasa a ser alinear el ruleset.
- **M1.** `cut` recortaba el sufijo `(§2.x)`. Resuelto en §2.4 con la salida sin recortar.
- **M2.** El camino de error de P1 no estaba en ningún fichero. Resuelto en §3 (§2.3) y en la bitácora.
- **M3.** Faltaba explicar `required_linear_history`. Resuelto en §2.3.
- Comprobado sin hallazgos: los hashes de la especificación y del plan coinciden con `05-approval.md`, el alcance, TEST_PLAN v1.4, la evidencia de CA-1 a CA-5, el TDD y la DoD.

Veredicto: aprobado

## 5. Revisión de seguridad

`security-reviewer`, 19/12/2026, sobre `be0df46` (`security_review: required` por SEC-08 y SEC-09). No hay bloqueantes. El diff y la evidencia no contienen secretos: buscó `sb_secret`, `sb_publishable`, JWT, `ghp_`, `github_pat_` y `vck_`. No leyó ningún `.env*` salvo `.env.example`.

- **S1 (importante).** Es el mismo punto que I1: el repositorio solo permite squash. Resuelto en §2.3, donde además se anotan `bypass_actors: []` y `required_approving_review_count: 0`.
- **S2 (importante).** La evidencia no demostraba que `.env*` estuviera en el primer commit ni que nunca se hubiera versionado un `.env*`. Resuelto en §2.1 con `git show 650cff1:.gitignore` y `git log --all` (salida vacía).
- **S3 (menor).** `.env*` cubre todas las variantes probadas, también en subcarpetas. Faltan reglas para otros ficheros de credenciales (`*.key`, `*.p12`, `*.pfx`, `id_rsa*`, `service-account*.json`). Queda fuera de alcance y pasa a trabajo nuevo en `08-completion.md` §6.
- **S4 (menor).** `secret_scanning_non_provider_patterns` está desactivado. Push protection no detecta secretos sin prefijo de proveedor, como `DEMO_PASSWORD`. VER-02 no lo exige. Se recomienda a Dani activarlo en `08-completion.md` §6.
- **S5 (informativo).** El repositorio es público, tiene 0 alertas de secret scanning y de Dependabot, y la protección de `main` vive en el ruleset, por eso `branches/main/protection` devuelve 404. Sin acción.

Veredicto: aprobado

## 6. Ficheros fuera del alcance del plan

Ninguno.

`docs/TEST_PLAN.md` está en la §7 de la especificación y entra en lo aprobado. Los ficheros de `changes/` son los artefactos del cambio. TASK_BREAKDOWN y TRACEABILITY_MATRIX se cambian en completion como documentos de registro.
