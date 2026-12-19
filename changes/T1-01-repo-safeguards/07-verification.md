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

No hay ningún check de CI obligatorio: llega con T1-06. El ruleset admite fusión con merge, squash y rebase, frente a DP-08, que fija squash; queda como recomendación en `08-completion.md` §6.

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

Cada una de las líneas 38 a 42 termina en su apartado, de (§2.1) a (§2.5). P1 lo comprueba de forma literal.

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
- [x] El camino de error está cubierto: el comando de P1 sale con 1 si falta una sección, un documento o una casilla, como comprobó `spec-reviewer` en una copia sin «## Credenciales demo».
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

<!-- RELLENAR: veredicto del subagente code-reviewer (aprobado / cambios necesarios), hallazgos por severidad y cómo se resolvió cada bloqueante. Formato del veredicto: «Veredicto: aprobado». -->

## 5. Revisión de seguridad

<!-- RELLENAR: veredicto del subagente security-reviewer si state.md dice security_review: required. Si no, «No aplica: <motivo>». -->

## 6. Ficheros fuera del alcance del plan

Ninguno.

`docs/TEST_PLAN.md` está en la §7 de la especificación y entra en lo aprobado. Los ficheros de `changes/` son los artefactos del cambio. TASK_BREAKDOWN y TRACEABILITY_MATRIX se cambian en completion como documentos de registro.
