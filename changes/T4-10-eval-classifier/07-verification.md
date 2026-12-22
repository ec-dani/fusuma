# Verificación y revisión · T4-10 · Script de evaluación `eval:classifier`

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T4-10`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 41.1 |
| lint | `npm run lint` | ok | 51.3 |
| format | `npm run format:check` | ok | 15 |
| unit | `npm run test:unit` | ok | 63.3 |
| db | `npm run test:db` | ok | 559.3 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 41.9 |
| audit | `npm audit --audit-level=high` | ok | 28.4 |
| harness | `node scripts/harness/cli.ts check --change T4-10` | ok | 9.1 |

Commit verificado: `e7ce931dec1d` · Árbol limpio: sí · Fecha (UTC): 2026-12-22T04:16:26Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

Todas las pruebas son unitarias y corren en el gate `unit` de §1 (commit `e7ce931dec1d`, ok). Ninguna llama al modelo real.

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | `pool-expected.test.ts` (5 pruebas AT-39) | cumple | gate unit; el JSON se generó con `readPoolTable`: 15/12/12/11 y MAIL-017 `acceso` |
| CA-2 | `metrics.test.ts` (acierto 29/32 = 90,63, matriz con columna `error`, fallos por id) | cumple | gate unit |
| CA-3 | `metrics.test.ts` (señalados estrictamente por debajo del umbral, 15,0 %, sin éxitos 0) | cumple | gate unit |
| CA-4 | `metrics.test.ts` (inválidas, reintentos = suma de intentos − 1, recuento por código) | cumple | gate unit |
| CA-5 | `metrics.test.ts` (percentiles con enteros: 1 a 20 ms, n = 1, n = 7, sin éxitos `null`) | cumple | gate unit |
| CA-6 | `runner.test.ts` («createLogCollector»: `createClassifier` con `generate` simulado y `sink`) | cumple | gate unit |
| CA-7 | `criteria.test.ts` (29/32 con 3 inyecciones cumple; 28/32 no; una inyección fallada no; incompleta no) | cumple | gate unit |
| CA-8 | `criteria.test.ts` (45/50 cumple; 44/50 no; MAIL-017 fuera de `acceso` no; MAIL-017 ausente no) | cumple | gate unit |
| CA-9 | `runner.test.ts` (una llamada por caso, secuencial, solo `subject` y `body`, contexto con el id) | cumple | gate unit |
| CA-10 | `runner.test.ts` y `cli.test.ts` (`config_error` interrumpe, 30 casos sin clasificar, salida 1) | cumple | gate unit |
| CA-11 | `report.test.ts` y `cli.test.ts` (ni asunto, cuerpo ni motivo en el informe) | cumple | gate unit |
| CA-12 | `cli.test.ts` (uso inválido, `fake`, configuración inválida: salida 2, sin llamar al clasificador, sin valores) | cumple | gate unit |
| CA-13 | `cli.test.ts` (sintético y pool: salida 0 o 1 según el criterio; coste con los dos precios) | cumple | gate unit |
| CA-14 | `metrics.test.ts` y `report.test.ts` (tokens, sin informar, coste solo con los dos precios, aviso de coste parcial de P8) | cumple | gate unit |
| CA-15 | `not-in-ci.test.ts` (script con `tsx --env-file-if-exists`, ningún `test:*` ni workflow lo invoca, sin `ai`, y una ejecución real con `tsx` y `--set nada` da 2 sin `server-only`) | cumple | gate unit |

La ejecución real contra el modelo (AT-38 y AT-39 con datos) no corre en `verify`: la lanza Dani con su credencial (T4-13 y T7-04).

## 3. Definition of Done

**§2 Lista común**

- §2.1 Alcance: cumple. Solo ficheros del plan y de la especificación aprobada; dos documentos de `docs/` (AI_SPECIFICATION §9, TEST_PLAN §7) editados en la fase de especificación, versión «pendiente» como en el resto de cambios del carril; ningún contrato C-xx cambia (C-03 y C-06 solo se usan).
- §2.2 Calidad del código: cumple. Gates typecheck, lint y format en verde; TypeScript estricto, sin `any`, argumentos validados en el borde; el script no importa `ai`, `@ai-sdk/*` ni `server-only`.
- §2.3 Pruebas: cumple. TDD registrado en `06-tdd-log.md` (RED antes de GREEN en P1 a P8); incluye caminos de error (uso inválido, configuración inválida, `config_error`, datos mal formados) y límites (umbral, 45/50, 90 %); ninguna prueba desactivada ni relajada.
- §2.4 Seguridad: cumple. Informe y errores sin asunto, cuerpo ni motivo (SEC-13); un error inesperado imprime solo su nombre; ningún secreto leído ni impreso; el modelo real no se llama en pruebas ni CI (SEC-17); sin dependencias nuevas (DP-15).
- §2.5 Integración: cumple. README documenta el comando, sus variables y los códigos de salida (sin resultados); el gate harness está en verde; la ficha de TASK_BREAKDOWN se marca en completion.

**§3.3 Servicios y clasificador y §3.5 Scripts:** cumplen. El script usa `parseClassifierConfig` y `createClassifier` (nunca `getConfig`, que importa `server-only`), no escribe en la base de datos, rechaza `CLASSIFIER_MODE=fake` y sale con 0, 1 o 2 según el caso. **§3.6 Prompt, esquema o modelo:** no aplica, no cambia el prompt, el esquema ni el modelo.

**Gate db:** el primer y el segundo `verify` fallaron en el gate `db` por la pila local de Supabase (`supabase db reset` con «error running container: exit 1» y los contenedores auth, storage y realtime caídos tras un reinicio de otro carril). T4-10 no toca `supabase/**` ni `tests/db/`. Tras restablecerse la pila, el tercer `verify` pasó con db en `ok` (§1).

## 4. Revisión de código

Veredicto: aprobado. Sin bloqueantes. I1 (07-verification sin rellenar) e I2 (evidencia del gate db): resueltos en este documento. M1 (un error inesperado imprimía su mensaje) y M2 (coste parcial sin aviso): corregidos en P8 con prueba. M3 (`--price-in 0` es válido): se deja, un precio cero es coherente con «dólares por millón».

## 5. Revisión de seguridad

Veredicto: aprobado. Sin bloqueantes ni importantes. S3 (el manejador final imprimía `error.message`): corregido en P8 con prueba (`fatalMessage`). S4 (entorno del proceso hijo de la prueba): correcto, solo lleva `PATH` y `NODE_ENV`. Verificación manual (VER) para Dani: al lanzar la primera ejecución real, comprobar que el stderr no contiene texto de correos.

## 6. Ficheros fuera del alcance del plan

Ninguno. `changes/**` (documentación del propio cambio) y los dos documentos de `docs/` de la §7 de la especificación son el resto del diff.
