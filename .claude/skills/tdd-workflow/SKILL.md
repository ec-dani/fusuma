---
name: tdd-workflow
description: Ciclo TDD RED → GREEN → REFACTOR de Fusuma con registro en el harness. Cómo partir un plan en tareas probables, escribir primero una prueba que falle por la razón correcta, el código mínimo para pasarla y refactorizar en verde, con pruebas U (Vitest), DB (Supabase local) y E2E (Playwright). Úsala al planificar un cambio (fase 4) y durante toda la implementación (fase 6), y siempre que vayas a escribir o modificar una prueba.
---

# tdd-workflow

Cada comportamiento entra en el código porque una prueba lo pidió. El harness lo comprueba: el código de producción de una tarea con TDD obligatorio solo se puede escribir después de un RED registrado (HARNESS_SPEC HR-06, §6.1), y CI comprueba que cada tarea tiene RED antes que GREEN (HC-08).

Referencias: TEST_PLAN §1, §2, §7, §9 · ACCEPTANCE_TESTS §1 · DEFINITION_OF_DONE §2.3, §4.1.

## 1. Planificar para TDD (fase 4)

- **Tareas por comportamiento, no por capa.** «`move_ticket` rechaza a un responsable que no es el suyo» es una tarea; «crear la función SQL» no lo es.
- **Una lista de pruebas por tarea**, de la más simple a la más compleja: caso base, caso de error, límites, concurrencia si aplica.
- **`Comando` que ejecuta solo las pruebas de la tarea:** `npm run test:unit -- tests/unit/classifier/schema.test.ts`, `npm run test:db -- tests/db/move-ticket.test.ts -t "AT-15"`. Debe tardar segundos.
- **`TDD: no aplica` solo con motivo:** andamiaje sin lógica, configuración que se comprueba con un comando (lint, build), documentación, o las migraciones de F2 que DEFINITION_OF_DONE §4.1 exime. Su `Comando` es la comprobación (`supabase db reset`, `npm run lint`).
- **Cada CA de la especificación** aparece en las `Pruebas` de una tarea (HC-04).

## 2. El ciclo de una tarea

```text
task start <id> <P>
  ┌─ RED       escribe una prueba → tdd red <id> <P>       → falla por la razón esperada
  ├─ GREEN     código mínimo      → tdd green <id> <P>     → pasa
  └─ REFACTOR  mejora el diseño   → tdd refactor <id> <P>  → todo sigue en verde
  (repite por cada caso de la lista)
task done <id> <P>
```

### RED

1. Escribe **una** prueba (o el grupo mínimo que describe un comportamiento). Título con el id: `AT-15 el responsable mueve su ticket a En curso`. Estructura *Dado / Cuando / Entonces* (ACCEPTANCE_TESTS §1).
2. Ejecuta `node scripts/harness/cli.ts tdd red <id> <P>`.
3. Lee el fallo. Debe fallar **por la razón esperada**: la aserción del comportamiento que falta, o que el módulo o la función aún no existen. Si falla por un error en la propia prueba (errata, import mal escrito, fixture rota), corrige la prueba y repite RED.
4. Commit `test(<ámbito>): <comportamiento> [<id>]`.

Una prueba que pasa a la primera no es RED: o el comportamiento ya existía (revisa el plan) o la prueba no prueba lo que crees.

### GREEN

1. Escribe el código **mínimo** para que pase esa prueba. Nada que la prueba no pida: ni parámetros «por si acaso», ni ramas para casos futuros.
2. `node scripts/harness/cli.ts tdd green <id> <P>`.
3. No toques la prueba para que pase. Si descubres que la prueba estaba mal, vuelve a RED con la prueba corregida y explica el motivo con `note`.
4. Commit `feat(<ámbito>): …` o `fix(<ámbito>): … [<id>]`.

### REFACTOR

1. Con todo en verde, mejora nombres, elimina duplicación, extrae funciones, aplica `coding-standards`. Sin cambiar comportamiento ni añadir pruebas nuevas.
2. `node scripts/harness/cli.ts tdd refactor <id> <P>` (ejecuta la prueba de la tarea, typecheck y lint).
3. Commit `refactor(<ámbito>): … [<id>]`. Si no había nada que mejorar, no hace falta commit, pero sí pensarlo.

## 3. Pruebas por nivel

| Nivel | Cuándo | Cómo |
| --- | --- | --- |
| **U** (Vitest) | Reglas puras de `src/domain/`, servicios con dependencias inyectadas, clasificador con modelo simulado, validaciones Zod, utilidades | Sin red ni base de datos. Reloj, aleatoriedad, cliente de Supabase y clasificador inyectados |
| **DB** (Vitest + Supabase local) | RLS, funciones, restricciones, triggers, servicios que escriben | `supabase db reset` + seed; factoría y clientes por usuario demo de T2-08 (C-02); sin dobles de Supabase: la base de datos es lo que se prueba |
| **E2E** (Playwright) | Que cada pantalla usa bien las reglas, flujos completos | `next build && next start` con Supabase local y clasificador falso (DP-04); sesiones creadas por API (T6-03); selectores por rol y etiqueta accesible |

La pirámide se respeta (TEST_PLAN §1, punto 5): una regla se prueba en U o DB con todas sus combinaciones; en E2E solo se comprueba que la pantalla la usa.

## 4. Qué hace buena a una prueba

- Prueba un comportamiento observable, no la implementación. Si un refactor la rompe sin cambiar el comportamiento, está mal planteada.
- Determinista: sin reloj real, sin red, sin orden implícito entre pruebas, sin `sleep`. En E2E, esperas por estado visible, nunca por tiempo.
- Independiente: crea sus datos con la factoría y no depende de lo que dejó otra prueba.
- Aserciones concretas sobre el resultado (valor, fila, evento, mensaje), no instantáneas enormes ni `toBeTruthy` sobre objetos.
- Incluye el camino de error y los límites (DEFINITION_OF_DONE §2.3).
- Datos de prueba sintéticos; nunca correos del pool en pruebas del prompt (TP-13), nunca secretos reales, nunca el modelo real en CI.

## 5. Prohibido

- Escribir código de producción antes de su RED (el hook lo deniega; no busques otra vía).
- `.only`, `.skip`, `.todo`, `xit`, `test.fixme`, `--passWithNoTests`, comentar aserciones o relajar una comprobación para que algo pase (HC-13).
- Cambiar una prueba existente de otra tarea para que tu cambio pase. Si su comportamiento debe cambiar, eso es parte de la especificación aprobada y tiene su CA.
- Reintentos automáticos que oculten una prueba inestable (IR-08). Una prueba inestable se arregla o se para el trabajo.

## 6. Si el CLI falla

No escribas `06-tdd-log.md` a mano. Si `tdd` o `task done` fallan por un error del propio harness (no por tus pruebas), para, anota el error con `note` y díselo a Dani: el arreglo es un cambio `harness` (HARNESS_SPEC §13, HR-43).
