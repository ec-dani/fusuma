---
name: sdd-workflow
description: Desarrollo guiado por especificaciones en Fusuma. Cómo localizar y citar las especificaciones de docs/ por id, analizar el impacto de un cambio, escribir requisitos y criterios de aceptación verificables, actualizar docs/ con su versión y mantener la trazabilidad requisito → tarea → prueba. Úsala en las fases de discovery, impact analysis, specification y completion de dev-flow, y siempre que haya que crear o cambiar un requisito, criterio, decisión de diseño o contrato.
---

# sdd-workflow

En este proyecto las especificaciones de `docs/` mandan sobre el código (IMPLEMENTATION_PLAN §1). El código se escribe para cumplir una especificación aprobada, y si la especificación está mal, se corrige primero la especificación.

## 1. Mapa de documentos e identificadores

| Prefijo | Qué es | Dónde se define |
| --- | --- | --- |
| RF, RNF | Requisitos funcionales y no funcionales | FUNCTIONAL_REQUIREMENTS |
| INV, RN | Invariantes y reglas de negocio | DOMAIN_MODEL §6, §8 |
| AD | Decisiones de arquitectura | ARCHITECTURE §3 |
| SEC | Controles de seguridad y su criticidad | SECURITY_SPEC §10 |
| AT | Pruebas de aceptación (escenarios) | ACCEPTANCE_TESTS |
| TP, VER, REV | Pruebas complementarias, verificaciones de despliegue y revisiones humanas | TEST_PLAN §3 |
| T | Tareas del backlog | TASK_BREAKDOWN |
| C | Contratos congelados | IMPLEMENTATION_PLAN §5 |
| DP, IC, IR | Decisiones de planificación, inconsistencias resueltas, riesgos de implementación | IMPLEMENTATION_PLAN §7 a §9 |
| D, R, A | Decisiones de producto, riesgos y supuestos | `analisis/04`, `05`, `03` |
| HR, HC, HD, HT | Reglas, comprobaciones, decisiones y pruebas del harness | HARNESS_SPEC |
| CA, DA, P | Criterio de aceptación, decisión abierta y tarea del plan, locales a un cambio | `changes/<id>/` |

Otros documentos sin prefijo propio: PRODUCT_SPEC (problema, usuarios, alcance, pantallas), DATA_MODEL (tablas, funciones, RLS, migraciones; se cita por sección), AI_SPECIFICATION (clasificador; por sección), DEPLOYMENT_PLAN, DEFINITION_OF_DONE y DEV_FLOW.

## 2. Leer antes de actuar

1. Empieza por la ficha de la tarea en TASK_BREAKDOWN: alcance, criterios, referencias, pruebas y «Cubre».
2. Abre cada referencia en su sección exacta. Para un id, búscalo en su documento de definición (`grep -n "RF-07" docs/FUNCTIONAL_REQUIREMENTS.md`) y después en el resto (`grep -rn "RF-07" docs/`) para ver quién más lo usa.
3. Anota en el artefacto de la fase lo que has leído, por id y sección. «Según la documentación» sin cita no vale.
4. Si dos documentos se contradicen o falta información para decidir, no elijas: decisión abierta con propuesta (§6).

## 3. Análisis de impacto

Para cada dimensión de `02-impact.md`, busca de forma sistemática, no de memoria:

- **Requisitos:** los RF y RNF que la tarea dice cubrir y los que comparten pantalla, tabla o función con ella (TRACEABILITY_MATRIX §2 y §3).
- **Pruebas que pueden romperse:** las AT y TP de esos requisitos (TEST_PLAN §3.1, §5). Deben seguir en verde.
- **Contratos:** ¿la tarea crea, usa o cambia un C-xx? Usar uno no fusionado bloquea la implementación, no la preparación: las fases 1 a 4 se pueden hacer leyendo su especificación (DEFINITION_OF_DONE §1, MVP_SCOPE DM-08). Cambiar uno congelado exige cambiar antes su especificación.
- **Choques:** ¿otra tarea en curso (`changes/INDEX.md`) toca los mismos ficheros? IMPLEMENTATION_PLAN §6.4.
- **Seguridad y datos:** si aparece un SEC crítico, una tabla, una función, la sesión o la clave secreta, aplica `supabase-security`.
- **Clasificador:** si aparece AI_SPECIFICATION, el prompt, el esquema, el modelo o la evaluación, aplica `ai-classification`.

## 4. Escribir la especificación

**Requisitos.** Un requisito describe un comportamiento observable, sin solución técnica salvo que la solución sea el requisito (RNF). Una frase, verificable, sin «adecuado», «rápido», «correctamente» ni «etc.». Si un número importa, se escribe (RNF-10: «menos de 2 minutos»).

**Criterios de aceptación.** Uno por comportamiento, en *Dado / Cuando / Entonces*, con la prueba que lo demuestra:

| Mal | Bien |
| --- | --- |
| El responsable solo ve sus tickets. | Dado un ticket asignado a Marc, cuando Lucía lee `tickets` por su id con su sesión, entonces obtiene 0 filas (AT-31, DB). |
| La importación maneja errores. | Dado un clasificador falso que falla para 3 correos, cuando se importa, entonces 3 tickets quedan «Sin clasificar» con su código de error y el informe dice 3 fallidos (AT-05, DB). |
| El prompt es seguro. | Dado el correo MAIL-017, cuando se clasifica, entonces la categoría es `acceso` y el estado no cambia (AT-11, EVAL). |

Incluye el camino de error y los límites, no solo el caso feliz. Si la ficha de la tarea ya trae criterios, todos pasan a la especificación: se pueden concretar, no quitar.

**Decisiones de diseño.** Solo las que no están ya decididas. Cada una con motivo y alternativa descartada, como ARCHITECTURE §3. Si afecta a más de esta tarea, es una AD nueva en ARCHITECTURE.

**Contratos.** Si el cambio crea o modifica una interfaz que usan otras tareas, defínela en la especificación que corresponde (DATA_MODEL §5 para funciones, AI_SPECIFICATION §1 para el clasificador) y cita el C-xx.

## 5. Actualizar `docs/`

- Edita el documento que define el concepto, no lo copies en otro. Los demás lo citan por id.
- En un cambio `docs` o `harness`, sube la versión en la línea `Estado` de la tabla de cabecera con fecha y motivo breve: `Borrador v1.3, 19/12/2026 (DP-05: el proxy no redirige por rol)`. En cualquier otro tipo, no la subas: lista el documento en la §7 con «Versión nueva» = `pendiente` y la sube la consolidación. HC-16 lo comprueba.
- Los ids no se reutilizan ni se renumeran. Un requisito que deja de aplicar se marca «Retirado (<id del cambio>)» y se mantiene en su tabla.
- Los ids nuevos siguen al último de su serie (`RF-45`). Un id nuevo de prueba se añade a TEST_PLAN §3 con la tarea que la escribe.
- Lista cada documento tocado en la §7 de la especificación: sus hashes forman parte de lo que Dani aprueba.
- Estilo de `docs/`: español, frases completas, tablas para listas comparables, sin emojis, referencias como `DATA_MODEL §5.1`.

## 6. Decisiones abiertas

Cuando la documentación no basta para decidir, o dos documentos se contradicen:

```markdown
> **DA-1.** ¿Qué devuelve `mark_ticket_seen` si la llama el administrador? **Propuesta:** no hacer nada y no dar error, porque la interfaz no la llama para él y un error no aporta (como DP-17). Alternativa: `ticket_not_found`, más estricto pero rompe la vista de detalle compartida.
```

- Siempre con una propuesta y su motivo. Una pregunta sin propuesta traslada el trabajo a Dani.
- Si bloquea entender el cambio (fase de discovery), pregunta ya. Si no, va a la §8 y se decide en la puerta.
- Nunca la resuelvas tú en silencio, aunque la respuesta parezca obvia.

## 7. Trazabilidad al cerrar

En la fase de completion:

1. TASK_BREAKDOWN: `**Estado:** hecha el <fecha> (PR #<n>)` bajo el título de la ficha, como en T1-11.
2. TRACEABILITY_MATRIX: si el cambio añadió requisitos, tareas o pruebas, sus filas. Cada requisito → tareas → pruebas.
3. TEST_PLAN §3.1: si una prueba la escribe una tarea distinta de la prevista, se corrige.
4. `08-completion.md` §3: la cadena requisito → tarea → prueba de este cambio.

## 8. Errores a evitar

- Copiar texto de una especificación en el código, en un comentario o en otro documento en lugar de citarla.
- Cambiar el comportamiento sin cambiar antes la especificación, «porque era obvio».
- Criterios que solo cubren el caso feliz.
- Subir la versión de un documento sin decir qué cambió, o (en un cambio `docs` o `harness`) cambiarlo sin subirla; subirla en otro tipo de cambio.
- Inventar ids o citar uno sin comprobar que existe (HC-03).
