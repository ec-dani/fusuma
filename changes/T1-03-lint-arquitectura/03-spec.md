# Especificación · T1-03 · Lint, formato y reglas de arquitectura

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

Que las violaciones de arquitectura y de seguridad más probables (HTML sin escapar, `auth.getSession`, AI SDK fuera del clasificador, Next o `server-only` en el dominio y los servicios) fallen en `npm run lint`, y que el formato sea comprobable con `npm run format:check`, ambos en verde sobre `main`. Contexto: [01-discovery.md](01-discovery.md).

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RNF-01 | TypeScript `strict`, lint y formato en verde | Existente | FUNCTIONAL_REQUIREMENTS §5 |
| SEC-06 | Identidad verificada con `getClaims`, nunca `getSession` | Existente | SECURITY_SPEC §2, §3.1 |
| SEC-11 | El cuerpo del correo se muestra como texto, sin HTML | Existente | SECURITY_SPEC §6 |

## 3. Criterios de aceptación

Las reglas se prueban con muestras de código (`tests/lint-fixtures/`) que `ESLint.lintText` analiza como si estuvieran en la ruta prohibida y en una permitida. El código real solo se lee en CA-1.

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado el repositorio en `main`, cuando se ejecutan `npm run lint` y `npm run format:check`, entonces los dos terminan con código 0: los scripts existen, `eslint` no da ningún error sobre `src/` y `prettier --check .` no encuentra ficheros sin formato. | TP-01 | U |
| CA-2 | Dado un componente con `dangerouslySetInnerHTML`, cuando se analiza en `src/`, entonces falla con `react/no-danger`. | TP-01 | U |
| CA-3 | Dado código con `auth.getSession()`, `supabase.auth.getSession()` o la desestructuración `const { getSession } = supabase.auth`, cuando se analiza en `src/`, entonces falla con `no-restricted-syntax`. | TP-01 | U |
| CA-4 | Dado un fichero que importa `ai`, `ai/*` o `@ai-sdk/*` (por `import`, `export … from`, `import()` o `require`), cuando se analiza en `src/` fuera de `src/server/classifier/`, entonces falla; y la misma muestra analizada en `src/server/classifier/` no da ningún error. | TP-01 | U |
| CA-5 | Dado un fichero que importa `next`, `next/*` o `server-only` (por las mismas cuatro vías), cuando se analiza en `src/domain/`, `src/server/tickets/` o `src/server/classifier/`, entonces falla; y la misma muestra analizada en `src/app/` o `src/server/config/` no da ningún error. | TP-01 | U |
| CA-6 | Dada la carpeta `tests/lint-fixtures/`, cuando se recorre, entonces hay al menos un fichero de muestra por regla, cada muestra falla exactamente con la regla que demuestra, ninguna queda sin usar en la prueba, y `npm run lint` no las analiza. | TP-01 | U |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Las fronteras se declaran con las reglas nativas `no-restricted-imports` y `no-restricted-syntax`, en tres bloques de rutas disjuntos: (a) `src/domain/**` y `src/server/tickets/**`, sin `ai`, Next ni `server-only`; (b) `src/server/classifier/**`, sin Next ni `server-only`; (c) el resto de `src/**`, sin `ai`. `react/no-danger` va en todo el código con JSX. | ESLint aplica una sola configuración por regla y fichero: con bloques solapados el último gana y borra la restricción del anterior. Sin dependencias nuevas (DP-15). | `eslint-plugin-boundaries`: dependencia nueva fuera de un cambio `deps`. |
| DD-2 | `getSession` se detecta con selectores de `no-restricted-syntax` sobre `auth.getSession` y la desestructuración de `auth`, en los tres bloques. | Cubre las dos formas que usa el código de `@supabase/ssr` sin depender de tipos. | Prohibir el nombre `getSession` en cualquier objeto: daría falsos positivos con otras librerías. |
| DD-3 | Las muestras son TypeScript válido y se analizan con `lintText` y una ruta virtual (`src/domain/muestra.ts`), no copiándolas a `src/`. | Una muestra por regla sin ensuciar `src/` ni romper `typecheck`; la misma muestra sirve para el caso prohibido y el permitido. | Muestras dentro de `src/`: el lint real las vería. |
| DD-4 | Prettier con los valores por defecto, sin `.prettierrc`. Scripts `format` (`prettier --write .`) y `format:check` (`prettier --check .`). | Es lo que ya cumple el código escrito hasta ahora; ninguna regla de estilo propia que mantener. | Un `.prettierrc` con estilo propio: sin motivo. |

## 5. Contratos

No usa ni cambia ningún contrato C-xx.

## 6. Fuera de alcance

- Ejecutar lint y formato en CI (`.github/workflows/` pertenece a un cambio `harness`): trabajo nuevo propuesto en el cierre.
- Reglas que dependen de tipos o de flujo (comprobación de rol en cada Server Action, uso de `getClaims`): AT-33 y las pruebas de T3-10 a T3-12.
- Imports que ESLint no puede ver (cadenas construidas en tiempo de ejecución): se aceptan; el lint se puede desactivar con un comentario y lo cubre la revisión de código.
- Aplicar las fronteras a `scripts/` o `tests/` (DA-3).

## 7. Documentos de especificación afectados

Ninguno. `README.md` recibe en el cierre los comandos `format` y `format:check` (zona «Registro del proyecto», HARNESS_SPEC §11); la ficha de T1-03 en TASK_BREAKDOWN se marca hecha también en el cierre.

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |

## 8. Decisiones abiertas

> **DA-1.** ¿Se reformatan en este cambio los 17 ficheros de código y pruebas de L1 y L2 que hoy no pasan `prettier --check`? Son `src/server/classifier/contract.ts` y `schema.ts`, nueve pruebas de `tests/unit/classifier/`, cuatro de `tests/unit/domain/` y tres de `tests/db/schema/`. **Propuesta:** sí, en un único commit mecánico (`prettier --write`) dentro de la tarea P2, porque sin eso `format:check` no puede estar en verde (criterio 1 de la ficha) y cada sesión futura heredaría el fallo. Riesgo: una rama abierta de L1 o L2 que toque esos ficheros tendrá un conflicto de formato al rebasar; aviso a Dani en el cierre para que lo coordine. Alternativa: añadir esos ficheros a `.prettierignore` hasta que su carril los toque, dejando el formato sin comprobar justo donde hay más código.

> **DA-2.** ¿Qué queda fuera de Prettier? **Propuesta:** `.claude/`, `CLAUDE.md`, `AGENTS.md` (tocarlos exige un cambio `harness`, CLAUDE.md «Prohibido»), y `README.md` y `REVISION_ARRANQUE.md` (documentación, como `docs/` y `analisis/`, que ya están excluidos «tal cual»). Con eso, 22 de los 39 ficheros que hoy fallan dejan de contar. Alternativa: formatear `README.md` y `REVISION_ARRANQUE.md` en lugar de excluirlos; no es posible mientras se verifica, porque el README solo se escribe en `completion`.

> **DA-3.** ¿Dónde se aplican las reglas de importación? **Propuesta:** solo en `src/**`, que es donde ARCHITECTURE §4 y AI_SPECIFICATION §1 las fijan. `scripts/` (seed, importación, evaluación) y `tests/` quedan libres, porque la evaluación (T4-10) y las pruebas necesitarán importar el clasificador y sus herramientas. Alternativa: aplicar también la regla de `ai` a `scripts/`, salvo `scripts/harness/`, y excluir `tests/`; endurece la frontera pero obliga a que T4-10 pase siempre por el contrato del clasificador.

> **DA-4.** ¿Se cubren también los imports dinámicos (`import("ai")`) y `require("ai")`? **Propuesta:** sí, con selectores de `no-restricted-syntax` sobre `ImportExpression` y `require` con cadena literal, porque `no-restricted-imports` solo ve los estáticos y una frontera con ese hueco es fácil de saltar sin querer. Alternativa: solo imports estáticos y `export … from`, sin los selectores, con una configuración más simple.
