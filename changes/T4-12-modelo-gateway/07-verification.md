# Verificación y revisión · T4-12 · Elección del modelo (D-07)

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T4-12`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 41.1 |
| lint | `npm run lint` | ok | 52.9 |
| format | `npm run format:check` | ok | 25.6 |
| unit | `npm run test:unit` | ok | 96.6 |
| db | `npm run test:db -- tests/db/tickets/import-cli.test.ts` | ok | 79.2 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 29.9 |
| audit | `npm audit --audit-level=high` | ok | 12.4 |
| harness-tests | `node --test (sin pruebas afectadas)` | no aplica | 0 |
| harness | `node scripts/harness/cli.ts check --change T4-12` | ok | 4.3 |

Commit verificado: `09a88f0cafbd` · Árbol limpio: sí · Fecha (UTC): 2026-12-22T21:16:20Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | AT-06 `tests/unit/classifier/live-purity.test.ts` («provider-options.ts no importa nada y fija gateway.disallowPromptTraining a true») | ok | RED #1 y GREEN #2 en `06-tdd-log.md`; gate unit sobre `09a88f0cafbd` |
| CA-2 | AT-06 `tests/unit/classifier/live-call.test.ts` («cada llamada … lleva gateway.disallowPromptTraining a true y ningún parámetro de muestreo») | ok | ídem |

AT-38 y AT-39 con el modelo real quedan aplazados a T4-13 (DA-2 aprobada): no se lanzan sin que Dani lo pida.

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |

## 3. Definition of Done

**§2 Lista común.** Alcance: CA-1 y CA-2; ningún contrato cambia. Calidad: typecheck, lint, format y build en verde (gate), sin dependencias nuevas. Pruebas: id AT-06 al inicio del título; el camino de error del 400 ya lo cubre `live-errors.test.ts` (fila `400` → `config_error`); la única prueba existente que cambia es «vacío por defecto», exigido por CA-1, sin relajar nada. Seguridad: sin secretos, sin logs nuevos, `.env.example` intacto. Integración: PR con plantilla por abrir; README actualizado con el modelo elegido.

**§3.3 Servicios y clasificador y §3.6 Prompt, esquema o modelo.** La opción se envía en cada llamada y no hay variable que la apague (cumple). **Excepción DA-2, aprobada por Dani:** la repetición de AT-38 con el modelo real y su resultado en el README se aplazan a T4-13 (necesita la clave del Gateway de Dani); el modelo queda elegido pero no validado, y la ficha de T4-12 sigue «parcial» (DA-1) hasta que Dani confirme el acceso y el límite de gasto (VER-03).

## 4. Revisión de código

Subagente `code-reviewer` (contexto limpio), 22/12/2026.

Veredicto: aprobado

Sin bloqueantes. Importante I1 (`docs/AI_SPECIFICATION.md` decía «vacío por defecto» en «Forma en código»): corregido. Menores: M1 `toEqual` en lugar de identidad del objeto, aceptable porque lo que importa es el valor enviado; M2 la ficha de T4-05 dice «módulo vacío por defecto», se anota en `08-completion.md`; M3 «encaja con el plan gratuito» pasa a «pendiente de comprobar en T4-13» en el README; M4 este fichero, rellenado.

## 5. Revisión de seguridad

Subagente `security-reviewer` (contexto limpio), 22/12/2026.

Veredicto: aprobado

Sin bloqueantes ni importantes. La opción se envía siempre (único `generateText` en `live.ts:171`, sin entorno ni ruta que la omita), sin logs de contenido ni secretos nuevos, prompt y esquema sin cambios, y la documentación no afirma como comprobado lo que depende de T4-13. Verificación manual pendiente de Dani: límite de gasto del Gateway (VER-03) y `CLASSIFIER_MODEL` en Vercel; en T4-13, confirmar que «ningún proveedor cumple» devuelve 400.

## 6. Ficheros fuera del alcance del plan

`docs/AI_SPECIFICATION.md`, `docs/TEST_PLAN.md`, `docs/DEPLOYMENT_PLAN.md`, `docs/FUNCTIONAL_REQUIREMENTS.md`, `docs/PRODUCT_SPEC.md`, `docs/ARCHITECTURE.md` y `README.md`: documentación de la §7 de la especificación (modelo elegido y opción del Gateway), sin subir versión. `changes/T4-12-modelo-gateway/*` y `changes/INDEX.md`: los escribe el CLI.
