# Especificación · T1-03 · Lint, formato y reglas de arquitectura

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Que las violaciones de arquitectura y de seguridad más probables (HTML sin escapar, `auth.getSession`, AI SDK fuera del clasificador, Next o `server-only` en el dominio y los servicios) fallen en `npm run lint`, y que el formato sea comprobable con `npm run format:check`, ambos en verde sobre `main`. Contexto: [01-discovery.md](01-discovery.md). Origen normativo: ARCHITECTURE §4 y §6, AI_SPECIFICATION §1, SECURITY_SPEC §6.

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RNF-01 | TypeScript `strict`, lint y formato en verde | Existente | FUNCTIONAL_REQUIREMENTS §5 |
| SEC-06 | Identidad verificada con `getClaims`, nunca `getSession` | Existente | SECURITY_SPEC §2, §3.1 |
| SEC-11 | El cuerpo del correo se muestra como texto, sin HTML | Existente | SECURITY_SPEC §6 |

## 3. Criterios de aceptación

Las reglas se prueban con muestras de código (`tests/lint-fixtures/`) que `ESLint.lintText` analiza como si estuvieran en una ruta prohibida y en una permitida de `src/`. La prueba mantiene una tabla `{ muestra, regla esperada, ruta prohibida, ruta permitida }`: es la única asociación entre muestras, reglas y rutas. El título de cada caso de prueba empieza por `TP-01` y el id del criterio (`TP-01 CA-2 …`). Un análisis que devuelva cero resultados o un aviso de fichero ignorado hace fallar la prueba, para no dar falsos verdes.

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado el repositorio en `main`, cuando se ejecutan `npm run lint` y `npm run format:check`, entonces los dos terminan con código 0: los scripts existen, `eslint` sobre el repositorio (como lo lanza `npm run lint`) no da ningún error y `prettier --check .` no encuentra ficheros sin formato. Los avisos (`warning`) no hacen fallar el lint (DA-5). | TP-01 | U |
| CA-2 | Dado un componente `.tsx` con `dangerouslySetInnerHTML`, cuando se analiza en `src/`, entonces falla con `react/no-danger`; el mismo componente sin esa propiedad no da ningún error. | TP-01 | U |
| CA-3 | Dado código con `auth.getSession()`, `supabase.auth.getSession()`, `auth?.getSession()`, la desestructuración `const { getSession } = supabase.auth`, con alias `const { getSession: gs } = supabase.auth`, o anidada `const { auth: { getSession } } = supabase`, cuando se analiza en cualquier carpeta de `src/` (incluidas `src/domain/`, `src/server/tickets/` y `src/server/classifier/`), entonces falla con `no-restricted-syntax`; `auth.getClaims()` no da ningún error. | TP-01 | U |
| CA-4 | Dado un fichero que importa `ai`, `ai/*` o `@ai-sdk/*` (por `import`, `import type`, `export … from`, `import()` o `require`), cuando se analiza en `src/` fuera de `src/server/classifier/`, entonces falla; la misma muestra analizada en `src/server/classifier/` no da ningún error; y un import de `ai-utils` o `@ai-sdk-ext/x` no falla en ninguna ruta (sin falsos positivos por prefijo). | TP-01 | U |
| CA-5 | Dado un fichero que importa `next`, `next/*` o `server-only` (por las mismas cinco vías), cuando se analiza en `src/domain/`, `src/server/tickets/` o `src/server/classifier/`, entonces falla; la misma muestra analizada en `src/app/`, `src/server/config/` y directamente en `src/` no da ningún error; y un import de `nextra` o `next-intl` no falla en ninguna ruta. | TP-01 | U |
| CA-6 | Dada la carpeta `tests/lint-fixtures/`, cuando se recorre, entonces cada fichero de muestra aparece en la tabla de la prueba y cada fila de la tabla tiene su fichero (ninguna sobra ni falta), cada muestra falla exactamente con la regla de su fila, `npm run typecheck` la acepta sin errores y `npm run lint` no la analiza. | TP-01 | U |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Las fronteras se declaran con las reglas nativas `no-restricted-imports` y `no-restricted-syntax`, en tres bloques de ficheros disjuntos: (a) `files: ["src/domain/**", "src/server/tickets/**"]`, sin `ai`, Next ni `server-only`; (b) `files: ["src/server/classifier/**"]`, sin Next ni `server-only`; (c) `files: ["src/**"]` con `ignores` de las rutas de (a) y (b), sin `ai`, que cubre `src/app`, `src/server/config`, `src/server/supabase`, `src/server/actions` y los ficheros sueltos de `src/`. `react/no-danger` se activa de forma explícita (`error`) en todo el código. | ESLint aplica una sola configuración por regla y fichero: con bloques solapados el último gana y borra la restricción del anterior. `eslint-config-next` no define ninguna `no-restricted-*` y no activa `react/no-danger`, así que no hay choque pero sí hay que activarla. Sin dependencias nuevas (DP-15). | `eslint-plugin-boundaries`: dependencia nueva fuera de un cambio `deps`. |
| DD-2 | `getSession` se detecta en los tres bloques con selectores de `no-restricted-syntax`: acceso `x.auth.getSession` o `auth.getSession` (con o sin encadenado opcional), y desestructuración de `getSession` desde `auth`, directa, con alias o anidada. Los imports dinámicos y `require` con cadena literal se detectan con selectores sobre `ImportExpression` y `CallExpression` (DA-4). | Cubre las formas habituales del código de `@supabase/ssr` sin depender de tipos. También se detecta el acceso computado `auth["getSession"]`. Límite aceptado: una variable intermedia con otro nombre (`const a = supabase.auth; a.getSession()`) no se detecta; lo cubre la revisión de código. | Prohibir el nombre `getSession` en cualquier objeto: falsos positivos con otras librerías. |
| DD-3 | Las muestras son TypeScript válido para `tsc`: declaran lo que usan (`declare const supabase: …`) e importan solo paquetes instalados (`ai`, `@ai-sdk/gateway`, `next/server`, `server-only`); solo la de `react/no-danger` es `.tsx`, el resto `.ts`. Se analizan con `lintText` y una ruta virtual de `src/` (por ejemplo `src/domain/muestra.ts`), con `cwd` en la raíz del repositorio, sin copiarlas a `src/`. | `tsconfig.json` incluye `**/*.ts` y `**/*.tsx`, así que `typecheck` las ve; una muestra rota rompería `typecheck`. La misma muestra sirve para el caso prohibido y el permitido. | Excluir `tests/lint-fixtures` del `tsconfig`: es configuración que no hace falta tocar. |
| DD-4 | Prettier con los valores por defecto, sin `.prettierrc`. Scripts `format` (`prettier --write .`) y `format:check` (`prettier --check .`). | Es lo que ya cumple el código escrito hasta ahora; ninguna regla de estilo propia que mantener. | Un `.prettierrc` con estilo propio: sin motivo. |
| DD-5 | El formato se comprueba también en una prueba unitaria (`format-config.test.ts`), además del gate `format` de `verify`. | Es lo que hace la ficha (TP-01 y criterio 1) y falla pronto, en la propia rama. Acoplamiento aceptado: la prueba falla en cualquier rama que deje un fichero sin formatear, incluidas las de L1 y L2 tras fusionar este cambio. | Dejar el formato solo en `verify`: se detectaría tarde. |

## 5. Contratos

No cambia ningún contrato C-xx. El reformateo de `src/server/classifier/contract.ts` y `schema.ts` (C-06, congelado por T4-01) es solo de formato y no altera su semántica; `npm run test:unit` completo lo comprueba.

## 6. Fuera de alcance

- Ejecutar lint y formato en CI (`.github/workflows/` pertenece a un cambio `harness`): trabajo nuevo propuesto en el cierre.
- Reglas que dependen de tipos o de flujo (comprobación de rol en cada Server Action, uso de `getClaims`): AT-33 y las pruebas de T3-10 a T3-12.
- Los huecos que ESLint no puede ver (cadenas construidas en tiempo de ejecución, alias de `auth` en una variable, `require` con plantilla, `import x = require("ai")`, `React.createElement` con `dangerouslySetInnerHTML`, el spread de propiedades y `innerHTML` por `ref`): se aceptan; el lint se puede desactivar con un comentario y lo cubre la revisión de código. Cerrar `innerHTML` y `createElement` sería trabajo nuevo.
- Aplicar las fronteras a `scripts/` o `tests/` (DA-3).

## 7. Documentos de especificación afectados

Ninguno.

## 8. Decisiones abiertas

> **DA-1.** ¿Se reformatan en este cambio los 18 ficheros de código y pruebas de L1 y L2 que hoy no pasan `prettier --check`? Son `src/server/classifier/contract.ts` y `schema.ts`, nueve pruebas de `tests/unit/classifier/`, cuatro ficheros de `tests/unit/domain/` (incluido `forbidden-imports.ts`) y tres pruebas de `tests/db/schema/`. **Propuesta:** sí, en un único commit mecánico (`prettier --write`) dentro de la tarea P3, porque sin eso `format:check` no puede estar en verde (criterio 1 de la ficha) y cada sesión futura heredaría el fallo. Riesgos: una rama abierta de L1 o L2 que toque esos ficheros tendrá un conflicto de formato al rebasar, y, por DD-5, `format-config.test.ts` fallará en cualquier rama que deje ficheros sin formatear; aviso a Dani en el cierre para coordinarlo con los carriles. Alternativa: añadir esos ficheros a `.prettierignore` hasta que su carril los toque, dejando el formato sin comprobar justo donde hay más código. Depende de DA-2, que reduce lo que se reformatea.

> **DA-2.** ¿Qué queda fuera de Prettier? **Propuesta:** `.claude/`, `CLAUDE.md` y `AGENTS.md` (tocarlos exige un cambio `harness`, CLAUDE.md «Prohibido»), y `README.md` y `REVISION_ARRANQUE.md` (documentación, como `docs/` y `analisis/`, que ya están excluidos «tal cual»). Hoy fallan 39 ficheros: 18 de código y pruebas (DA-1) y 21 de documentación y harness (`CLAUDE.md`, `README.md`, `REVISION_ARRANQUE.md` y 18 de `.claude/`), que esta exclusión deja fuera. Alternativa: formatear `README.md` y `REVISION_ARRANQUE.md` en lugar de excluirlos; no es posible mientras se verifica, porque el README solo se escribe en `completion`.

> **DA-3.** ¿Dónde se aplican las reglas de importación? **Propuesta:** solo en `src/**`, que es donde ARCHITECTURE §4 y AI_SPECIFICATION §1 las fijan. `scripts/` (seed, importación, evaluación) y `tests/` quedan libres, porque la evaluación (T4-10) y las pruebas necesitarán importar el clasificador y sus herramientas. Alternativa: aplicar también la regla de `ai` a `scripts/`, salvo `scripts/harness/`, y excluir `tests/`; endurece la frontera pero obliga a que T4-10 pase siempre por el contrato del clasificador. Afecta a CA-4 y CA-5: si Dani elige la alternativa, cambian los criterios y hay que reabrir.

> **DA-4.** ¿Se cubren también los imports dinámicos (`import("ai")`) y `require("ai")`? **Propuesta:** sí, con selectores de `no-restricted-syntax` sobre `ImportExpression` y `require` con cadena literal, porque `no-restricted-imports` solo ve los estáticos y una frontera con ese hueco es fácil de saltar sin querer. Alternativa: solo imports estáticos y `export … from`, con una configuración más simple. Afecta a CA-4 y CA-5.

> **DA-5.** ¿`npm run lint` falla con avisos (`--max-warnings 0`)? **Propuesta:** no. Hoy hay 3 avisos (`@typescript-eslint/no-unused-vars` en pruebas de otros carriles) y la ficha pide «en verde», que `eslint` cumple con código de salida 0; los avisos los ve quien revisa. Alternativa: `--max-warnings 0`, que obliga a arreglar esos tres avisos en ficheros de L2 dentro de este cambio. Afecta a CA-1.
