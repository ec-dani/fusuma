# Verificación y revisión · T1-03 · Lint, formato y reglas de arquitectura

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T1-03`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 6.9 |
| lint | `npm run lint` | ok | 7.5 |
| format | `npm run format:check` | ok | 3.1 |
| unit | `npm run test:unit` | ok | 13.2 |
| db | `npm run test:db` | ok | 2 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 13.2 |
| audit | `npm audit --audit-level=high` | ok | 3.8 |
| harness | `node scripts/harness/cli.ts check --change T1-03` | ok | 1.2 |

Commit verificado: `5674aeb81b59` · Árbol limpio: sí · Fecha (UTC): 2026-12-21T14:01:32Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

Gates sobre el commit `5674aeb81b59` (tras integrar `main` con T2-04; antes `29eb82e3cd84`). Las pruebas están en `tests/unit/lint/` (172 casos, todos con título `TP-01 CA-n …`) y pasan en el gate `unit`.

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | TP-01 | cumple | `format-config.test.ts` (scripts `format` y `format:check`, exclusiones de DA-2, `prettier --check .` sin avisos) y `architecture-rules.test.ts` (`eslint` sobre el repositorio sin errores). Gates `lint` y `format` en verde. |
| CA-2 | TP-01 | cumple | `no-danger.tsx` falla con `react/no-danger` en `src/app/` y `src/components/`; `text-render.tsx` no da errores. |
| CA-3 | TP-01 | cumple | Seis muestras de `getSession` (miembro, `?.`, desestructurada, alias, anidada, computada) fallan con `no-restricted-syntax` en las seis rutas de `src/`; `get-claims.ts` no da errores; hay también una muestra `.mjs`. |
| CA-4 | TP-01 | cumple | Siete formas de importar `ai` (`import`, subruta, `import type`, `@ai-sdk/*`, `export … from`, `import()`, `require`) fallan fuera de `src/server/classifier/` y pasan dentro; `ai-utils` no falla en ninguna ruta; muestras `.mjs`, `.cjs`, `.mts` y `.cts`. |
| CA-5 | TP-01 | cumple | Ocho formas de importar `next` o `server-only` fallan en `src/domain/`, `src/server/tickets/` y `src/server/classifier/` y pasan en `src/app/`, `src/server/config/` y `src/`; `nextra` no falla en ninguna ruta. |
| CA-6 | TP-01 | cumple | La prueba compara la tabla con la carpeta de muestras, exige `isPathIgnored` por muestra y que cada una falle solo con la regla de su fila; el gate `typecheck` acepta las muestras. |

## 3. Definition of Done

DEFINITION_OF_DONE §2; su §3 no tiene sección para herramientas de desarrollo.

| Punto | Estado | Evidencia |
| --- | --- | --- |
| §2.1 Especificación | cumple | Ningún documento de `docs/` cambia; ARCHITECTURE §4 y §6, AI_SPECIFICATION §1 y SECURITY_SPEC §6 ya fijan las fronteras. |
| §2.2 Código | cumple | `typecheck`, `lint` y `format` en verde; sin `any` ni dependencias nuevas; la configuración usa solo reglas nativas de ESLint (DD-1). |
| §2.3 Pruebas | cumple | 172 casos con id `TP-01 CA-n`, con caso prohibido, permitido y sin falso positivo por prefijo; ninguna prueba desactivada ni relajada; el reformateo de L1 y L2 no toca aserciones. |
| §2.4 Seguridad | cumple | Sin secretos en las muestras (comprobado por el security-reviewer); sin contenido de correos. |
| §2.5 CI y README | cumple con pendiente | Los scripts nuevos se documentan en el README en `completion`; la CI no ejecuta lint ni formato (trabajo nuevo, `08-completion.md` §6). |

## 4. Revisión de código

Veredicto: aprobado (segunda pasada).

- Primera pasada: «cambios necesarios». B1 (los títulos de CA-2 a CA-5 no llevaban `TP-01 CA-n`), I1 (CA-6 sin aserción de que el lint ignora las muestras), I2 (los bloques solo cubrían `.ts` y `.tsx`) y M1 (límites sin documentar). Resueltos en la tarea P5.
- Segunda pasada: sin bloqueantes ni importantes. Dos menores aceptados:
  - M1: una ejecución de `prettier --check .` dentro de la prueba falló una vez sin mostrar motivo y no se repitió (172 de 172 después y en el gate). La causa probable es el fichero temporal que el security-reviewer creó y borró en el repositorio durante esa ejecución. Si reaparece, hay que investigar y mostrar `stderr` en la aserción.
  - M2: `getSession` no se prueba con `.cjs`, `.mts` ni `.cts`; no es un hueco porque los tres bloques usan la misma constante de extensiones.

## 5. Revisión de seguridad

Veredicto: aprobado (segunda pasada).

- Primera pasada: «aprobado» con tres importantes. S1 (los bloques de `src/` solo cubrían `ts` y `tsx`) y S2 (el acceso computado `auth["getSession"]` no fallaba) se cerraron en P5 con sus pruebas. S3 (`React.createElement` con `dangerouslySetInnerHTML`, el spread de props e `innerHTML` por `ref` no se detectan) es un límite del plugin y queda documentado en DD-2 y §6 de la especificación; cerrarlo es trabajo nuevo.
- Segunda pasada: S1 y S2 cerrados y verificados con `lintText` en rutas virtuales; `getClaims` y `ai` en el clasificador siguen permitidos; sin secretos en las 38 muestras.

## 6. Ficheros fuera del alcance del plan

Ninguno. Los 18 ficheros reformateados de L1 y L2 y, tras integrar T2-04, los de `tests/db/schema/` (P6) y `contract-input.test.ts` están en los `Ficheros` de P3 y P4; `changes/INDEX.md` lo genera el CLI.
