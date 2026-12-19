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

No hay requisitos nuevos ni modificados.

## 3. Criterios de aceptación

Son los cinco de la ficha de T1-01, en el mismo orden, concretados con el comando que los demuestra. La evidencia es la salida literal de cada comando, con fecha y commit, en `07-verification.md` §2 (DA-2).

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado el repositorio en el commit verificado, cuando se ejecuta `git check-ignore -v .env.local` y `git check-ignore .env.example`, entonces el primero sale con código 0 citando la regla `.env*` de `.gitignore` y el segundo sale con código 1 (no ignorado); y `git log --diff-filter=A --format=%h -- .gitignore` devuelve `650cff1`, el primer commit del repositorio. | AT-36 (parte: gitignore) | REV |
| CA-2 | Dado el repositorio `ec-dani/fusuma`, cuando se consulta `gh api repos/ec-dani/fusuma --jq .security_and_analysis`, `gh api repos/ec-dani/fusuma/vulnerability-alerts` y `gh api repos/ec-dani/fusuma/automated-security-fixes`, entonces `secret_scanning`, `secret_scanning_push_protection` y `dependabot_security_updates` están `enabled`, las alertas de vulnerabilidades responden 204 y las actualizaciones de seguridad `"enabled": true`. | VER-02 | REV |
| CA-3 | Dado el repositorio `ec-dani/fusuma`, cuando se consultan sus rulesets, entonces hay uno activo sobre la rama por defecto con la regla `pull_request` (fusión solo por PR) y las reglas `non_fast_forward` y `deletion`. No se exige ningún check de CI (T1-06). | Sin id propio (DA-1) | REV |
| CA-4 | Dado `.github/pull_request_template.md`, cuando se lee, entonces contiene la línea `Tarea: T?-??` y una casilla por cada apartado de DEFINITION_OF_DONE §2 (§2.1 a §2.5). | Sin id propio (DA-1) | REV |
| CA-5 | Dado `docs/` y `README.md`, cuando se listan, entonces están las 8 especificaciones (PRODUCT_SPEC, FUNCTIONAL_REQUIREMENTS, DOMAIN_MODEL, ARCHITECTURE, DATA_MODEL, AI_SPECIFICATION, SECURITY_SPEC, ACCEPTANCE_TESTS) y los 6 documentos de planificación (IMPLEMENTATION_PLAN, TASK_BREAKDOWN, DEFINITION_OF_DONE, TEST_PLAN, DEPLOYMENT_PLAN, TRACEABILITY_MATRIX), y el README tiene una sección por cada punto del entregable 3 de PRODUCT_SPEC §10. | Sin id propio (DA-1) | REV |
| CA-6 | Dada la ficha de T1-01 en TASK_BREAKDOWN, cuando se cierra el cambio, entonces sus cinco casillas están marcadas, tiene `**Estado:** hecha el <fecha> (PR #<n>)` y `changes/INDEX.md` cuenta T1-01 entre las hechas de F1 (HC-11). | HC-11 | REV |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Cambio de tipo `docs`, sin código ni pruebas automáticas nuevas. | Las salvaguardas ya existen; lo que falta es la evidencia y el registro. | Tipo `chore` con una prueba de `git check-ignore`: duplicaría la parte de AT-36 que automatiza T2-14. |
| DD-2 | Los comandos `gh api` solo leen; ninguna configuración de GitHub se cambia desde este cambio. | DP-16: las operaciones remotas las hace Dani. | Ajustar el ruleset (método de fusión) desde aquí. |

## 5. Contratos

No usa ni cambia contratos (C-01 a C-10).

## 6. Fuera de alcance

Lo de [01-discovery.md](01-discovery.md) § «Fuera de alcance». En particular:

- Modificar `.gitignore`, la plantilla de PR, los `docs/` normativos o el README.
- Check de CI obligatorio en `main` (T1-06) y la prueba automática completa de AT-36 (T2-14).
- Restringir el método de fusión del ruleset a squash (DP-08): recomendación para Dani, se anota en `08-completion.md` §6.

## 7. Documentos de especificación afectados

Ninguno.

`docs/TASK_BREAKDOWN.md` (documento de registro, fuera del hash) pasa de Borrador v1.3 a v1.4: ficha de T1-01 con casillas marcadas y su línea `**Estado:**`.

## 8. Decisiones abiertas

> **DA-1.** La ficha solo cita AT-36 y VER-02 como pruebas; la protección de `main`, la plantilla de PR y `docs/` no tienen id de prueba. ¿Se crean ids nuevos en TEST_PLAN? **Propuesta:** no; se verifican con el comando de cada CA y su salida en `07-verification.md`, porque son comprobaciones de una sola vez sobre el arranque del repositorio y añadir ids obligaría a cambiar TEST_PLAN (documento normativo) solo para esto. Alternativa: VER-03 a VER-05 nuevos en TEST_PLAN §3.

> **DA-2.** ¿Dónde queda la evidencia manual de VER-02 y del resto de criterios? **Propuesta:** salida literal de cada comando en `07-verification.md` §2, con fecha UTC y commit (TEST_PLAN §4 la sitúa «en T1-01»), y referencia desde el PR. Alternativa: capturas de pantalla de GitHub adjuntas al PR.

> **DA-3.** AT-36 (parte gitignore) ¿necesita una prueba automática en T1-01? **Propuesta:** no; el criterio de la ficha dice «`git check-ignore .env.local` lo confirma» y la prueba U completa de AT-36 la escribe T2-14. Alternativa: prueba Vitest `AT-36 …` ya en T1-01.
