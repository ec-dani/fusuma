# Especificación · T1-06 · Pipeline de CI

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Que el job `quality` de `.github/workflows/quality.yml` ejecute también `npm run test:unit`, `npm run build` y `npm audit --audit-level=high`, sin secretos, sin variables de entorno y sin llamar al modelo real, y que ese check sea obligatorio para fusionar en `main`. Ver [01-discovery.md](01-discovery.md).

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RNF-01 | TypeScript estricto, comprobado en CI | Existente | FUNCTIONAL_REQUIREMENTS |
| SEC-16 | Dependencias vigiladas: `npm audit` en CI y CI sin secretos | Existente | SECURITY_SPEC §7 |
| HT-29 | `quality.yml` ejecuta en orden `npm ci`, typecheck, lint, `format:check`, `test:unit`, build y `npm audit --audit-level=high`, sin secretos ni variables | Modificado | HARNESS_SPEC §12 |
| HV-05 | El run remoto de `quality` en el PR de T1-06 pasa con los siete pasos | Nuevo | HARNESS_SPEC §12 |
| HV-04 | El check `quality` es obligatorio en `main` y se pone en rojo con un PR roto | Existente (CHG-008) | HARNESS_SPEC §12 |

## 3. Criterios de aceptación

HT-29 es `scripts/harness/test/ci-quality.test.ts`: lee el texto de `quality.yml` (sin dependencias nuevas, DP-15) con la función `checkQuality(texto, referencia)` y la prueba con el fichero real y con textos de ejemplo defectuosos. Los criterios de la ficha de TASK_BREAKDOWN (job con los seis comandos; check obligatorio; sin secretos ni modelo real y con caché) son CA-1 a CA-4 y CA-8.

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado `quality.yml`, cuando se lee, entonces los pasos `run` son, en este orden, `npm ci`, `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run test:unit`, `npm run build` y `npm audit --audit-level=high`. | TP-02, TP-14, HT-29 | U |
| CA-2 | Dado un `quality.yml` cuyo paso de auditoría baja el nivel (`moderate`), lo anula (`\|\| true`) o se omite, o que omite `test:unit` o `build`, cuando se evalúa, entonces `checkQuality` devuelve un fallo para cada defecto. | TP-14, HT-29 | U |
| CA-3 | Dado `quality.yml`, cuando se lee, entonces no contiene `secrets.`, `AI_GATEWAY`, `ANTHROPIC` ni `OPENAI`, ni un bloque `env:` en ningún paso o job, y no usa `continue-on-error`. | TP-02, HT-29 | U |
| CA-4 | Dado `quality.yml`, cuando se lee, entonces `actions/setup-node` lleva `cache: npm` y `node-version: 24`, las versiones de `actions/checkout` y `actions/setup-node` son las de `harness.yml`, `permissions` es solo `contents: read`, el checkout lleva `persist-credentials: false`, el job se llama `quality`, hay `timeout-minutes` y se dispara en `pull_request` y en `push` con `branches-ignore: [main]`. | TP-02, HT-29 | U |
| CA-5 | Dado un texto de workflow con `env:`, con un secreto, sin `pull_request`, con permisos más amplios o con los pasos desordenados, cuando se evalúa, entonces `checkQuality` devuelve un fallo para cada defecto. | TP-02, HT-29 | U |
| CA-6 | Dado `harness.yml`, cuando termina este cambio, entonces conserva sus jobs `harness-consistency` y `harness-ready`, y la suite completa del harness pasa. | HT-29, TP-19 | U |
| CA-7 | Dado un PR de este cambio en GitHub, cuando corre `quality`, entonces el check termina en verde con los siete pasos. | HV-05 | REV |
| CA-8 | Dado el repositorio, cuando termina este cambio, entonces el check `quality` figura como obligatorio en el ruleset de `main`. | VER-09, HV-04 | REV |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Se amplía el job `quality` de `quality.yml`; no se crea un fichero ni un job nuevos. | DA-1 de CHG-008, aprobada por Dani; un solo check que proteger en `main`. DM-06 (un fichero por job) sigue vigente para los gates de T2-09, T2-14 y T6-03, que usan sus propios ficheros. | Un fichero por gate: tres checks que marcar y más minutos. |
| DD-2 | Los siete pasos van en un solo job y en este orden: instalación, comprobaciones estáticas, pruebas, build y auditoría. | El fallo más barato primero; la auditoría al final para que una vulnerabilidad ajena no tape un fallo del PR. | Auditoría la primera: oculta fallos propios. |
| DD-3 | Ningún paso lleva `env:`. El build y las pruebas unitarias corren sin variables. | SEC-16 y la regla de no usar secretos en CI; `build` compila sin variables (README). | Variables ficticias: ocultaría un build que depende de ellas. |
| DD-4 | `npm audit --audit-level=high` es bloqueante y no se pone `\|\| true`. | TP-14. Una alta bloquea los PR hasta que un cambio `deps` la resuelva. | Informativo: no protegería. |
| DD-5 | `timeout-minutes` pasa de 10 a 15. | `test:unit` incluye pruebas que lanzan ESLint y Prettier sobre el repositorio y el build en frío tarda más. | Dejar 10: riesgo de cortes en runners lentos. |

## 5. Contratos

Ninguno.

## 6. Fuera de alcance

Marcar `quality` obligatorio en GitHub (lo hace Dani, DP-16; CA-8 recoge su evidencia), Dependabot (T7-02), `test:db` y `test:e2e` (T2-09, T2-14) y el despliegue (T1-08).

## 7. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/HARNESS_SPEC.md` | Borrador v1.9 | Borrador v1.10 | §10: `quality.yml` con los siete pasos; §12: HT-29 modificado y HV-05 nuevo. |

## 8. Decisiones abiertas

> **DA-1.** ¿Un solo job con los siete pasos o jobs separados para pruebas, build y auditoría? **Propuesta:** un solo job, como en CHG-008 (DD-1 y DD-3 de aquella especificación): un único check obligatorio y pasos separados para ver cuál falla. Alternativa: tres jobs en paralelo, que ahorran tiempo de reloj pero cuestan más minutos y tres checks que proteger.

> **DA-2.** Si en el primer run remoto `npm audit --audit-level=high` falla por una vulnerabilidad existente en `main`, ¿se corrige aquí? **Propuesta:** no; se anota y se resuelve con un cambio `deps` aparte (DP-15), y el PR espera a que esté resuelto antes de fusionarse. Alternativa: bajar el nivel temporalmente, que debilita TP-14.
