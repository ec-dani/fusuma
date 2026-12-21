# Especificación · CHG-008 · CI: lint, format:check y typecheck en cada push y PR

> Fase 3.

## 1. Objetivo

Que cada push a una rama distinta de `main` y cada PR ejecuten en CI `typecheck`, `lint` y `format:check`, sin secretos, en un job propio. Ver [01-discovery.md](01-discovery.md).

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RNF-01 | TypeScript estricto, comprobado en CI | Existente | FUNCTIONAL_REQUIREMENTS |
| SEC-16 | CI sin secretos reales | Existente | SECURITY_SPEC §7 |
| HT-29 | El workflow de calidad ejecuta typecheck, lint y format:check sin secretos | Nuevo | HARNESS_SPEC §8 |

## 3. Criterios de aceptación

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado un push o PR, cuando se dispara `quality.yml`, entonces ejecuta `npm ci`, `npm run typecheck`, `npm run lint` y `npm run format:check`, en ese orden, con la caché de npm activa. | HT-29 | U |
| CA-2 | Dado `quality.yml`, cuando se lee, entonces tiene `permissions: contents: read`, no referencia `secrets.` ni variables del modelo, y se dispara en `pull_request` y en `push` a ramas distintas de `main`. | HT-29 | U |
| CA-3 | Dado un PR con una regla de lint, un fichero sin formatear o un error de tipos, cuando corre el job `quality`, entonces el check queda en rojo. | VER-09 | REV |
| CA-4 | Dado `harness.yml`, cuando termina este cambio, entonces sus jobs no cambian y las pruebas del harness siguen en verde. | TP-19 | U |
| CA-5 | Dado HARNESS_SPEC §10, cuando termina este cambio, entonces documenta `quality.yml` y su relación con T1-06. | REV-03 | REV |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Fichero nuevo `.github/workflows/quality.yml`, job `quality`. | DM-06 (un fichero por job) y evita editar `harness.yml` en paralelo con T1-06. | Añadir pasos a `harness.yml`: mezcla proceso y código. |
| DD-2 | Mismos disparadores, versiones de acciones y `concurrency` que `harness.yml`, con Node 24 y `cache: npm`. | Coherencia y menor superficie. | Versiones distintas. |
| DD-3 | Un solo job con los tres comandos en pasos separados. | Un único check para marcar obligatorio; pasos separados para ver cuál falla. | Tres jobs: más minutos y tres checks que proteger. |

## 5. Contratos

Ninguno.

## 6. Fuera de alcance

`test:unit`, build y `npm audit` (T1-06); protección de rama (Dani); reglas de lint (T1-03).

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/HARNESS_SPEC.md` | Borrador v1.8 | Borrador v1.9 | §10: describe `quality.yml` y que sus gates son una parte de los de T1-06; §8: HT-29. |

## 8. Decisiones abiertas

> **DA-1.** ¿Qué pasa con T1-06, que ya prevé este job (typecheck, lint, `test:unit`, build, audit)? **Propuesta:** CHG-008 crea `quality.yml` solo con typecheck, lint y format:check; T1-06 amplía **ese mismo fichero** con `test:unit`, build y audit en vez de crear otro, y se anota en su ficha. Alternativa: absorber esto en T1-06 y no hacer CHG-008 (más lento: T1-06 depende de T1-03 y T1-04).

> **DA-2.** ¿Se incluye typecheck? **Propuesta:** sí; `npm run typecheck` ya existe en `main` (`next typegen && tsc --noEmit && tsc -p scripts/harness`) y añade pocos segundos. Alternativa: solo lint y format.

> **DA-3.** ¿Cómo se secuencia con T1-03? **Propuesta:** se prepara y verifica ya, pero se **fusiona después de T1-03**; si en verificación `format:check` falla en `main`, se registra y se corrige en T1-03, no aquí. Alternativa: mover las dos mitades a un único PR.

> **DA-4.** ¿Quién marca `quality` como check obligatorio en `main`? **Propuesta:** Dani, a mano, tras la fusión (VER-09); queda en `08-completion.md`. Alternativa: nada, solo informativo.
