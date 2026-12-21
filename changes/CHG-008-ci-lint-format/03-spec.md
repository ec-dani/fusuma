# Especificación · CHG-008 · CI: lint, format:check y typecheck en cada push y PR

> Fase 3.

## 1. Objetivo

Que cada push a una rama distinta de `main` y cada PR ejecuten en CI `typecheck`, `lint` y `format:check`, sin secretos, en un job propio. Ver [01-discovery.md](01-discovery.md).

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RNF-01 | TypeScript estricto, comprobado en CI | Existente | FUNCTIONAL_REQUIREMENTS |
| SEC-16 | CI sin secretos reales | Existente | SECURITY_SPEC §7 |
| HT-29 | El workflow de calidad ejecuta typecheck, lint y format:check sin secretos | Nuevo | HARNESS_SPEC §12 |
| HV-04 | El check `quality` falla con formato, lint o tipos rotos y es obligatorio en `main` | Nuevo | HARNESS_SPEC §12 |

## 3. Criterios de aceptación

HT-29 es `scripts/harness/test/ci-quality.test.ts`: lee el texto de `quality.yml` (sin añadir dependencias, DP-15) con una función `checkQuality(texto)` que devuelve los fallos, y la prueba con el fichero real y con textos de ejemplo defectuosos.

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado `quality.yml`, cuando se lee, entonces los pasos `run` son, en este orden, `npm ci`, `npm run typecheck`, `npm run lint` y `npm run format:check`. | TP-02, HT-29 | U |
| CA-2 | Dado `quality.yml`, cuando se lee, entonces `actions/setup-node` lleva `cache: npm` y `node-version: 24`, y `actions/checkout` y `actions/setup-node` usan las mismas versiones que `harness.yml`. | TP-02, HT-29 | U |
| CA-3 | Dado `quality.yml`, cuando se lee, entonces se dispara en `pull_request` y en `push` con `branches-ignore: [main]`, tiene `permissions` con solo `contents: read`, define `timeout-minutes` y no usa `continue-on-error`. | TP-02, HT-29 | U |
| CA-4 | Dado `quality.yml`, cuando se lee, entonces no contiene `secrets.`, ni `AI_GATEWAY`, `ANTHROPIC` u `OPENAI`. | TP-02, HT-29 | U |
| CA-5 | Dado un texto de workflow sin `pull_request`, con permisos más amplios, con `secrets.`, con `continue-on-error` o con los pasos desordenados, cuando se evalúa, entonces `checkQuality` devuelve un fallo para cada defecto. | TP-02, HT-29 | U |
| CA-6 | Dado `harness.yml`, cuando termina este cambio, entonces conserva sus jobs `harness-consistency` y `harness-ready`; y la suite completa del harness pasa. | HT-29, TP-19 | U |
| CA-7 | Dado HARNESS_SPEC §10, cuando termina este cambio, entonces menciona `quality.yml` y el job `quality`. | TP-02, HT-29 | U |
| CA-8 | Dado un PR con un fichero sin formatear, un error de lint o un error de tipos, cuando corre `quality`, entonces el check queda en rojo, y `quality` figura en el ruleset de `main`. | VER-09, HV-04 | REV |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Fichero nuevo `.github/workflows/quality.yml`, job `quality`. | DM-06 (un fichero por job) y evita editar `harness.yml` en paralelo con T1-06. | Añadir pasos a `harness.yml`: mezcla proceso y código. |
| DD-2 | Mismos disparadores y versiones de acciones que `harness.yml`, más un `concurrency` por rama como él, con Node 24 y `cache: npm`. | Coherencia y menor superficie. | Versiones distintas. |
| DD-3 | Un solo job con los tres comandos en pasos separados. | Un único check para marcar obligatorio; pasos separados para ver cuál falla. | Tres jobs: más minutos y tres checks que proteger. |

## 5. Contratos

Ninguno.

## 6. Fuera de alcance

`test:unit`, build y `npm audit` (T1-06); protección de rama (Dani); reglas de lint (T1-03).

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/HARNESS_SPEC.md` | Borrador v1.8 | Borrador v1.9 | §10: describe `quality.yml` y que sus gates son una parte de los de T1-06; §12: HT-29 y HV-04. |

## 8. Decisiones abiertas

> **DA-1.** ¿Qué pasa con T1-06, que ya prevé este job (typecheck, lint, `test:unit`, build, audit)? **Propuesta:** CHG-008 crea `quality.yml` solo con typecheck, lint y format:check; T1-06 amplía **ese mismo fichero** con `test:unit`, build y audit en vez de crear otro, y se anota en `08-completion.md` y en la bitácora, sin tocar su ficha en este cambio (T1-06 sigue pendiente y completa). VER-09 lo marca Dani una sola vez y T1-06 no lo repite. Alternativa: absorber esto en T1-06 y no hacer CHG-008 (más lento: T1-06 depende de T1-03 y T1-04).

> **DA-2.** ¿Se incluye typecheck? **Propuesta:** sí; `npm run typecheck` ya existe en `main` (`next typegen && tsc --noEmit && tsc -p scripts/harness`) y añade pocos segundos. Alternativa: solo lint y format.

> **DA-3.** ¿Cómo se secuencia con T1-03? **Propuesta:** se prepara y verifica ya, pero se **fusiona después de T1-03**; si en verificación `format:check` falla en `main`, se registra y se corrige en T1-03, no aquí. Alternativa: mover las dos mitades a un único PR.

> **DA-4.** ¿Quién marca `quality` como check obligatorio en `main`? **Propuesta:** Dani, a mano, tras la fusión (VER-09, HV-04); queda en `08-completion.md`. Alternativa: nada, solo informativo.

> **DA-5.** Si `format:check` falla en `main` por `changes/` o `docs/`, ¿se corrige aquí o en T1-03? **Propuesta:** en T1-03 (su `.prettierignore`), porque es suyo el script; CHG-008 no se fusiona hasta que `format:check` pase en `main`. Alternativa: ignorar esas rutas en este cambio. Además, TEST_PLAN TP-19 (rango «HT-01 a HT-21») queda desactualizado y no se toca aquí.

> **DA-6.** ¿Se hacen PR de prueba remotos (formato, lint y tipos rotos) para cerrar CA-8 y HV-04, y quién marca `quality` en el ruleset de `main`? **Propuesta:** sí, tras fusionar CHG-008, con ramas desechables que Dani autoriza una a una y salida literal en `08-completion.md`; Dani marca el ruleset. Mientras tanto CA-8 consta como **pendiente**, con evidencia parcial (run verde remoto, rojo en local). Alternativa: aceptar la evidencia parcial y rebajar CA-8 (`reopen`).
