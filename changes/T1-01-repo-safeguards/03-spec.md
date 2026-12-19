# Especificación · T1-01 · Repositorio, salvaguardas y documentación base

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Cerrar T1-01 en el backlog y en el harness con evidencia de que sus cinco criterios se cumplen hoy en el repositorio y en GitHub (`ec-dani/fusuma`), sin cambiar ninguna de las salvaguardas. Contexto y problema: [01-discovery.md](01-discovery.md); impacto: [02-impact.md](02-impact.md).

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RNF-05 | Secretos solo en servidor (parte de T1-01: `.env*` ignorado desde el primer commit) | Existente | FUNCTIONAL_REQUIREMENTS |
| RNF-07 | Commits legibles (parte de T1-01: plantilla de PR y fusión solo por PR) | Existente | FUNCTIONAL_REQUIREMENTS |
| SEC-08 | Secretos fuera del repositorio (§4, regla 3) | Existente | SECURITY_SPEC §10 |
| SEC-09 | Escaneo de secretos y push protection (§4, regla 5) | Existente | SECURITY_SPEC §10 |
| SEC-16 | Dependabot (§7) | Existente | SECURITY_SPEC §10 |

No hay requisitos nuevos ni modificados. Hay dos pruebas nuevas en TEST_PLAN §3.2, VER-09 y REV-04 (DA-1).

## 3. Criterios de aceptación

Son los cinco de la ficha de T1-01, en el mismo orden, concretados con el comando que los demuestra. La evidencia es la salida literal de cada comando, con fecha UTC y commit, en `07-verification.md` §2 (DA-2). `gh` se invoca con su ruta completa si no está en el `PATH` del shell.

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado el repositorio en el commit verificado, cuando se ejecutan `git check-ignore -v .env.local` y `git check-ignore .env.example`, entonces el primero sale con código 0 y cita la regla `.env*` de `.gitignore`, y el segundo sale con código 1, porque no se ignora. Además, `git log --diff-filter=A --format=%h -- .gitignore` devuelve `650cff1`, que es la raíz del repositorio (`git rev-list --max-parents=0 HEAD`). El nivel es REV y no U: la parte del gitignore se demuestra por comando, y la prueba U completa de AT-36 la escribe T2-14 (DA-3). | AT-36 | REV |
| CA-2 | Dado el repositorio `ec-dani/fusuma`, cuando se ejecutan `gh api repos/ec-dani/fusuma --jq .security_and_analysis`, `gh api -i repos/ec-dani/fusuma/vulnerability-alerts` y `gh api repos/ec-dani/fusuma/automated-security-fixes`, entonces `secret_scanning`, `secret_scanning_push_protection` y `dependabot_security_updates` están en `enabled`, la segunda llamada devuelve `HTTP/2.0 204` (si las alertas estuvieran desactivadas, sería 404) y la tercera devuelve `"enabled":true`. | VER-02 | REV |
| CA-3 | Dado el repositorio `ec-dani/fusuma`, cuando se ejecutan `gh api repos/ec-dani/fusuma/rules/branches/main --jq '.[].type'` y `gh api repos/ec-dani/fusuma/rulesets --jq '.[] \| {name, enforcement}'`, entonces la rama `main` tiene las reglas `pull_request` (solo se fusiona por PR), `non_fast_forward` y `deletion`, y el ruleset que las aplica está en `enforcement: active`. No se exige ningún check de CI, que llega con T1-06. | VER-09 | REV |
| CA-4 | Dado `.github/pull_request_template.md`, cuando se lee, entonces contiene la línea `Tarea: T?-??` y una casilla por cada apartado de DEFINITION_OF_DONE §2, de §2.1 a §2.5. | REV-04 | REV |
| CA-5 | Dados `docs/` y `README.md`, cuando se listan, entonces están las 8 especificaciones (PRODUCT_SPEC, FUNCTIONAL_REQUIREMENTS, DOMAIN_MODEL, ARCHITECTURE, DATA_MODEL, AI_SPECIFICATION, SECURITY_SPEC y ACCEPTANCE_TESTS) y los 6 documentos de planificación (IMPLEMENTATION_PLAN, TASK_BREAKDOWN, DEFINITION_OF_DONE, TEST_PLAN, DEPLOYMENT_PLAN y TRACEABILITY_MATRIX), y el README tiene una sección `##` por cada punto del entregable 3 de PRODUCT_SPEC §10. | REV-04 | REV |

El cierre (casillas de la ficha, `**Estado:** hecha …` e índice) no es un criterio de la ficha. Lo exige HC-11 al salir de completion, y el plan lo trata en su estrategia.

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Cambio de tipo `docs`, sin código ni pruebas automáticas nuevas en `tests/`. | Las salvaguardas ya existen. Lo que falta es la evidencia y el registro. | Tipo `chore` con una prueba Vitest de `git check-ignore`: duplicaría la parte de AT-36 que automatiza T2-14. |
| DD-2 | Los comandos `gh api` solo leen; desde este cambio no se modifica ninguna configuración de GitHub. | DP-16: las operaciones remotas las hace Dani. | Ajustar el ruleset (método de fusión) desde aquí. |

## 5. Contratos

No usa ni cambia contratos (C-01 a C-10).

## 6. Fuera de alcance

Lo de [01-discovery.md](01-discovery.md) § «Fuera de alcance». En particular:

- Modificar `.gitignore`, la plantilla de PR, el README o los `docs/` normativos distintos de TEST_PLAN.
- El check de CI obligatorio en `main` (T1-06) y la prueba automática completa de AT-36 (T2-14).
- Las otras listas desfasadas de TEST_PLAN (DA-4).
- Restringir el método de fusión del ruleset a squash (DP-08), que hoy admite merge, squash y rebase: queda como recomendación para Dani en `08-completion.md` §6.

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/TEST_PLAN.md` | Borrador v1.3 | Borrador v1.4 | §3.2: VER-09 (`main` protegida por ruleset; RNF-07) y REV-04 (plantilla de PR, `docs/` y README; RNF-07, PRODUCT_SPEC §10), las dos de T1-01. La lista de la entrega dice «VER-01 a VER-09» y «REV-01 a REV-04», y así recoge también REV-03, que T1-09 añadió sin incluirla en esa lista. |

En completion cambian además estos documentos de registro, que no entran en el hash:

- `docs/TASK_BREAKDOWN.md` pasa de v1.3 a v1.4. En la ficha de T1-01 se marcan las casillas, las pruebas pasan a «AT-36 (parte: gitignore), VER-02, VER-09, REV-04» y se añade su línea `**Estado:**`.
- `docs/TRACEABILITY_MATRIX.md` pasa de v1.2 a v1.3. Añade VER-09 y REV-04 a la fila de RNF-07.

## 8. Decisiones abiertas

> **DA-1.** La ficha solo cita AT-36 y VER-02 como pruebas. La protección de `main`, la plantilla de PR y `docs/` no tienen id de prueba, y HC-04 exige uno en cada criterio. **Propuesta:** dos ids nuevos en TEST_PLAN §3.2, VER-09 (`main` protegida) y REV-04 (plantilla, `docs/` y README), asignados a T1-01, que convierten este cambio en uno que toca un documento normativo (§7). Alternativa: un solo REV-04 que cubra los tres criterios, más simple pero mezclando configuración de GitHub con contenido del repositorio.

> **DA-2.** ¿Dónde queda la evidencia manual de VER-02, VER-09 y REV-04? **Propuesta:** la salida literal de cada comando en `07-verification.md` §2, con fecha UTC y commit (TEST_PLAN §4 sitúa la de SEC-09 «en T1-01»), y una referencia desde el PR. Alternativa: capturas de pantalla de GitHub adjuntas al PR.

> **DA-3.** ¿La parte gitignore de AT-36 necesita una prueba automática en T1-01? **Propuesta:** no. El criterio de la ficha dice «`git check-ignore .env.local` lo confirma», y la prueba U completa de AT-36 la escribe T2-14. Alternativa: una prueba Vitest `AT-36 …` ya en T1-01.

> **DA-4.** TEST_PLAN arrastra listas desfasadas de antes de este cambio: la fila «Plataforma y no funcionales» de la tabla de §5 (pruebas por funcionalidad) dice «VER-01 a VER-07, REV-01, REV-02», y la lista de la entrega dice «TP-01 a TP-18» aunque TP-19 existe desde T1-09. ¿Se corrigen aquí? **Propuesta:** no. Se anotan como trabajo nuevo en `08-completion.md` §6, para no ampliar el alcance de T1-01. Solo se corrige la parte de la lista de entrega que nombra VER y REV, porque VER-09 y REV-04 las tocan. Alternativa: corregirlas todas en este cambio.
