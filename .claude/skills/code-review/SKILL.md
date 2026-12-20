---
name: code-review
description: Revisión del diff de un cambio de Fusuma contra su especificación aprobada, el plan, la Definition of Done, la seguridad y las buenas prácticas, con subagentes de contexto limpio (code-reviewer y, cuando se exige, security-reviewer). Úsala en la fase 7 de dev-flow, después de verification y antes de pasar a completion, o cuando pidan revisar una rama o un PR del proyecto.
argument-hint: "[<id>]"
---

# code-review

Quien implementa no se revisa a sí mismo (DEFINITION_OF_DONE §2.5). La revisión la hace un subagente con contexto limpio, que no vio la implementación, y su veredicto queda escrito. Esto no sustituye la revisión de Dani en el PR: la prepara.

## 1. Lanzar las revisiones

1. Asegúrate de que la verificación está hecha y el árbol limpio.
2. Lanza el subagente `code-reviewer` con este encargo:
   > Revisa el cambio `<id>` de la rama actual frente a `origin/main`. Especificación: `changes/<carpeta>/03-spec.md`; plan: `04-plan.md`; registro TDD: `06-tdd-log.md`; verificación: `07-verification.md`. Devuelve el veredicto y los hallazgos con el formato de tus instrucciones.
3. Si `state.md` dice `security_review: required`, lanza también `security-reviewer` con el mismo encargo. Pueden ir en paralelo.
4. Si el cambio toca el clasificador, pide a `code-reviewer` que aplique además la skill `ai-classification`.
5. Si el cambio es del tipo `harness`, pide a `code-reviewer` que compruebe además: HR-04, HR-25, HARNESS_SPEC §4.2 y §8.2 intactos; HC-06 sigue fallando en cerrado; y que la compatibilidad con los cambios anteriores a la v1.5 (sin `level`, con `plan_sha256`) no abre ningún hueco. No hace falta `security-reviewer` si `state.md` no lo exige.

## 2. Qué revisa

| Dimensión | Pregunta |
| --- | --- |
| Conformidad | ¿El diff hace lo que dicen los CA, y nada más? ¿Cada CA tiene una prueba que de verdad lo comprueba? |
| Pruebas | ¿Prueban comportamiento y no implementación? ¿Cubren errores y límites? ¿Son deterministas? ¿El RED registrado era un fallo legítimo? |
| Diseño | ¿Respeta ARCHITECTURE §4 y los límites de `coding-standards`? ¿Hay complejidad que sobra? |
| Seguridad | ¿Algún riesgo de `supabase-security` o de SECURITY_SPEC? ¿Validación en el borde? ¿Secretos o contenido de correos en logs? |
| Contratos | ¿Cambia un C-xx sin cambiar su especificación? |
| Alcance | ¿Ficheros fuera del plan bien justificados? ¿Trabajo de otra tarea colado? |
| Legibilidad | ¿Nombres, estructura y comentarios según `coding-standards`? |
| Documentación | ¿`docs/` y README al día? ¿Versión subida solo en cambios `docs` y `harness` (en los demás, `pendiente` en la §7)? |
| Plan ajustado | ¿Las tareas que el plan ganó tras la aprobación (por ejemplo, por un hallazgo) caben en lo que prometían los criterios aprobados y tienen su RED/GREEN? (HR-47) |

## 3. Severidades

| Severidad | Significado | Qué se hace |
| --- | --- | --- |
| Bloqueante | Incumple un CA, la DoD, una regla de seguridad o un contrato; o una prueba no prueba lo que dice | Se corrige antes de avanzar: `back`, TDD, `verify` |
| Importante | Defecto real que no incumple nada aprobado (diseño, mantenimiento, caso límite) | Se corrige ahora o se propone como trabajo nuevo con motivo |
| Menor | Mejora de legibilidad o estilo | A criterio; si no se hace, se dice por qué |

## 4. Registrar

En `07-verification.md`:

- §4 «Revisión de código»: la línea `Veredicto: aprobado` o `Veredicto: cambios necesarios`, la lista de hallazgos con severidad y, para cada bloqueante, cómo se resolvió (commit) o por qué no aplica.
- §5 «Revisión de seguridad»: lo mismo con `security-reviewer`, o «No aplica: <motivo>» si no se exige.

Tras corregir bloqueantes, vuelve a `verify` y relanza el subagente sobre el diff nuevo hasta que el veredicto sea `aprobado`. HC-10 exige el veredicto aprobado y ningún bloqueante abierto.

## 5. Límites

- El subagente no puede editar: si propone código, lo aplicas tú siguiendo TDD.
- Si discrepas de un hallazgo bloqueante, no lo cierres tú: anota tu argumento y deja la decisión a Dani en el PR.
- La revisión no aprueba el cambio: lo aprueba Dani al fusionar.
