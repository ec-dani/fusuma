# Verificación y revisión · T1-06 · Pipeline de CI

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T1-06`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 12.3 |
| lint | `npm run lint` | ok | 15 |
| format | `npm run format:check` | ok | 7.5 |
| unit | `npm run test:unit` | ok | 44.4 |
| db | `npm run test:db` | ok | 5.5 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 34.3 |
| audit | `npm audit --audit-level=high` | ok | 18.6 |
| harness | `node scripts/harness/cli.ts check --change T1-06` | ok | 5.1 |

Commit verificado: `b6e901ac2908` · Árbol limpio: sí · Fecha (UTC): 2026-12-21T17:18:43Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

Gates sobre el commit `b6e901ac2908` (tras P4; antes `6e03d9a925a8`). Run remoto de `quality` en GitHub: 50848841215 (rama empujada), con los pasos 4 a 10 en verde: instalar, tipos, lint, formato, pruebas unitarias, build y auditoría.

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | TP-02, TP-14, HT-29 | cumple | `ci-quality.test.ts`: la lista exacta de siete `run` en orden pasa sobre el fichero real. RED y GREEN de P1 en `06-tdd-log.md`. |
| CA-2 | TP-14, HT-29 | cumple | Defectos «sin test:unit», «sin build», «sin audit», «audit con nivel moderate» y «audit anulado» fallan en `checkQuality`; la prueba TP-14 comprueba el paso real. |
| CA-3 | TP-02, HT-29 | cumple | Sin `secrets.`, `AI_GATEWAY`, `ANTHROPIC`, `OPENAI`, `env:` ni `continue-on-error` en el fichero real; el defecto «bloque env» falla. |
| CA-4 | TP-02, HT-29 | cumple | `cache: npm`, Node 24, versiones iguales a `harness.yml`, `contents: read`, `persist-credentials: false`, job `quality`, `timeout-minutes: 15`, disparadores y grupo de `concurrency` con `github.event_name` (P4) comprobados sobre el fichero real. |
| CA-5 | TP-02, HT-29 | cumple | La tabla de defectos (sin `pull_request`, permisos amplios o extra, secreto, pasos desordenados, entre otros) falla en cada caso. |
| CA-6 | HT-29, TP-19 | cumple | La prueba conserva los jobs `harness-consistency` y `harness-ready`. Suite completa del harness: no terminada en Windows (cada prueba de `repo` y `flow` tarda unos 25 s); `units`, `suite` y `ci-quality` pasan en local y el run remoto del job `harness-consistency` (50848841225) pasa en Linux. |
| CA-7 | TP-02, HV-05 | cumple | Run 50848841215 en verde con los siete pasos; salida literal en `08-completion.md`. |
| CA-8 | VER-09, HV-04 | pendiente | Depende de que Dani marque `quality` en el ruleset de `main`; se anota en `08-completion.md` y no bloquea el PR. |

## 3. Definition of Done

DEFINITION_OF_DONE §2 y §3.7 (operación); el cambio no se despliega.

| Punto | Estado | Evidencia |
| --- | --- | --- |
| §2.1 Especificación | cumple | HARNESS_SPEC pasa a v1.10 (§10, HT-29 modificado y HV-05), listado en §7 de la especificación. |
| §2.2 Código | cumple | `typecheck`, `lint` y `format` en verde; sin dependencias nuevas. |
| §2.3 Pruebas | cumple | Casos de error del texto del workflow; ninguna prueba desactivada ni relajada (el timeout pasa de «cualquier número» a «15» y se añade la comprobación de `env:`). |
| §2.4 Seguridad | cumple | El workflow no usa secretos ni variables; permisos `contents: read`. |
| §2.5 CI y README | cumple | El README no cambia: no hay scripts ni variables nuevos. La CI es el propio cambio. |
| §3.7 Operación | cumple con pendiente | La auditoría puede dejar `quality` en rojo por un fallo del registro de npm (riesgo residual en `08-completion.md`); `quality` obligatorio en `main` depende de Dani (CA-8). |

## 4. Revisión de código

Veredicto: aprobado, sin bloqueantes.

- I1 (secciones de este fichero sin rellenar): resuelto con esta versión.
- I2 (un solo RED y un solo GREEN para P1): el RED fue la prueba del fichero real con la lista de siete pasos y el timeout; los casos de `env:`, de CA-2 y de CA-5 son de caracterización, como avisa el plan (§2, P1). P3 (prueba TP-14) es retroactiva por exigencia de HC-08.
- I3 (`npm audit` depende del registro de npm): riesgo residual aceptado, anotado en `08-completion.md`.
- Tras el review, P4 corrige un hallazgo de la fusión: el run de `push` y el de `pull_request` compartían grupo de concurrencia y uno quedaba `cancelled`, lo que bloquea la fusión con `quality` obligatorio. La corrección es de `quality.yml` y su prueba HT-29; el `code-reviewer` no la revisó y se anota para el PR.
- Menores M1 a M4 (límites de la comprobación por texto, TP-14 repetida con TP-02, T6-03 omitido en la frase de §10, cabecera larga de HARNESS_SPEC): aceptados; M3 queda como trabajo nuevo, porque HARNESS_SPEC no se edita en completion.

## 5. Revisión de seguridad

No aplica: `security_review: not-required` en `state.md`; el cambio no toca `supabase/**`, acciones, `proxy.ts` ni el clasificador. El workflow no usa secretos ni variables.

## 6. Ficheros fuera del alcance del plan

Ninguno. El diff solo toca `.github/workflows/quality.yml`, `scripts/harness/test/ci-quality.test.ts`, `docs/HARNESS_SPEC.md`, `changes/T1-06-ci-pipeline/` y `changes/INDEX.md`, que genera el CLI.
