# Cierre · T1-09 · Guía para agentes en el repositorio

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

El harness que entró en `main` con la base inicial queda validado y alineado con su especificación:
- La suite del harness pasa entera en Windows (32/32).
- La guarda MCP de Vercel es una lista blanca de 12 nombres exactos, sin herramientas que puedan devolver secretos.
- La regla de PR de HR-25 solo se aplica a GitHub.
- `.gitattributes` está protegido como fichero del harness.
- HC-08 reconoce las pruebas del harness en los cambios de tipo `harness`.
- HT-17 solo informa del tiempo en Windows.

`CLAUDE.md` explica cómo localizar una tarea y leer sus referencias, lista los contratos C-01 a C-10, enlaza la Definition of Done y la convención de commits, y remite a la documentación de Next instalada.

## 2. Documentación actualizada

| Documento | Versión | Cambio |
| --- | --- | --- |
| `docs/HARNESS_SPEC.md` | v1.1 → v1.2 | §1 y §4.4 con el arranque real (BI-01); HD-03 superada; HR-25 con lista blanca MCP (Vercel por nombre exacto) y regla de PR solo para GitHub; `.gitattributes` y `changes/README.md` en la zona harness; HV en el catálogo; HC-08; HT-09, HT-17, HT-20 y HT-21; HV-03; formato de HD-01 |
| `docs/TEST_PLAN.md` | v1.2 → v1.3 | TP-19 (suite del harness) y REV-03 (validación manual) |
| `docs/TASK_BREAKDOWN.md` | v1.2 → v1.3 | T1-02 hecha; ficha de T1-09 con la validación del kit y `**Estado:** hecha` |
| `docs/TRACEABILITY_MATRIX.md` | v1.1 → v1.2 | RNF-07 con TP-19 y REV-03; T1-09 deja de estar entre las tareas sin prueba propia |
| `CLAUDE.md` | — | Contratos C-01 a C-10, cómo localizar la tarea, enlaces a la Definition of Done y a DP-08, documentación de Next |
| `REVISION_ARRANQUE.md` | — | Estado: decisiones BI-01 a BI-09 aceptadas por Dani y aplicadas en T1-09 |

README: no cambia (ni el arranque, ni los scripts, ni las variables).

## 3. Trazabilidad

| Requisito o regla | Tarea | Pruebas |
| --- | --- | --- |
| RNF-07 | T1-09 | REV-01 (al cierre del proyecto), TP-19, REV-03 |
| HR-25 (DP-16, SEC-08, SEC-09) | T1-09 P2, P10, P12 | TP-19 (HT-19, HT-20) |
| HR-22 y HR-09 (§11) | T1-09 P3 | TP-19 (HT-07, HT-09) |
| HR-23 | T1-09 P1 | TP-19 (HT-09, HT-19) |
| HC-08 | T1-09 P8, P9, P11 | TP-19 (HT-21) y la prueba «TP-19 …» de `suite.test.ts` |
| Rendimiento del hook (HT-17) | T1-09 P4 | TP-19 (HT-17) |
| Guía para agentes y arranque | T1-09 P5, P6 | REV-03 (HV-01, HV-02, HV-03) |

Filas añadidas o modificadas en TRACEABILITY_MATRIX: RNF-07, y la tabla de tareas sin prueba propia.

## 4. Estado del proyecto

- La ficha de T1-09 en TASK_BREAKDOWN dice `**Estado:** hecha`. T1-02 también se marcó como hecha (BI-02).
- Contribuye al hito **H1** (IMPLEMENTATION_PLAN §3), que todavía no se cumple: le faltan CI obligatorio y el esqueleto desplegado (T1-04 a T1-08).
- `changes/INDEX.md` regenerado con `index`.

## 5. Desviaciones

- **Evidencia de HV-01 y HV-02 en texto, no en capturas.** Por indicación de Dani; está en `07-verification.md` §2.1 y §2.2.
- **Siete reaperturas**, cada una con su motivo en `04-plan.md` §6:
  - Comentarios de Dani en la puerta: HT-17 y la lista blanca por nombres exactos.
  - Huecos del harness: HC-08 solo miraba `tests/`, y tras `back` no se puede reabrir una tarea hecha.
  - Un error de tipos mío en P8.
  - Hallazgos de `security-reviewer`.
- **HC-04 sigue sin aceptar HT ni HV.** Por eso se crearon TP-19 y REV-03 (DA-5).
- **Sin tercera pasada de revisión tras P12,** que solo quita cuatro nombres de la lista blanca.

## 6. Trabajo nuevo propuesto

Todos son cambios de tipo `harness`, salvo donde se indica otra cosa.

| Propuesta | Motivo | Referencias |
| --- | --- | --- |
| HC-04 acepta HT y HV en cambios `harness` | Un cambio `harness` no puede citar sus propias pruebas sin crear ids TP o REV | DA-5 de T1-09, `artifacts.ts` |
| Reabrir una tarea `done` tras `back`, con motivo | Hoy corregir un fallo de verificación obliga a añadir una tarea y volver a aprobar | Bitácora de T1-09, P9 |
| Lista blanca MCP de Supabase por nombres exactos | Mismo criterio que Vercel: los prefijos son una lista negra disfrazada | HR-25, DD-1 |
| Denegar nombres de PR en servidores MCP que no sean GitHub | Al limitar la regla a GitHub, un servidor de PR distinto pasaría sin puerta | Segunda pasada de `security-reviewer` |
| Detectar los servidores de Vercel y Supabase por algo más que el nombre del servidor | Uno registrado sin `vercel` ni `supabase` en el nombre se salta la guarda | Primera pasada de `security-reviewer`, S4 |
| Límite de reaperturas por cambio | A partir de la tercera, lo que no sea un bloqueante de seguridad o de corrección va a una tarea aparte | Conversación de la puerta de T1-09; DEV_FLOW, HARNESS_SPEC |
| `hc08` lee el corpus de pruebas una sola vez | Hoy lo relee por cada id | `code-reviewer`, segunda pasada |
| Detector de opciones de TP-19 con objetos anidados | Posibles falsos positivos y negativos con `\{[^}]*?` | `code-reviewer`, segunda pasada |
| Corpus ampliado de HC-08 limitado a ids del harness | En un cambio `harness`, una prueba de `scripts/harness/test/` también cuenta para un id de la aplicación | `security-reviewer`, primera pasada, menor |
| `.gitattributes` en subdirectorios | La zona harness solo protege el de la raíz | `security-reviewer`, primera pasada, menor |
| HR-45: falsos positivos de la guarda de Bash | Comandos con `cli.ts` y «hook» o «approve» en el texto se deniegan | HARNESS_SPEC §13 |
| Tokens de Supabase Auth en los logs de ejecución | `get_runtime_logs` podría mostrar `token_hash` o `code` en la URL | Para la tarea que añada esos enlaces (F2 o F6), no es un cambio `harness`; `security-reviewer`, segunda pasada |

## 7. Pull request

[PR #1](https://github.com/ec-dani/fusuma/pull/1), abierto por Dani el 19/12/2026 con el cuerpo de la plantilla. Título de la fusión squash según DP-08: `chore(harness): validación del kit del harness y guía para agentes [T1-09]`.
