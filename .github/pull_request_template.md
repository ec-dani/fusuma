<!--
Título del PR: tipo(ámbito): descripción [T?-??]   (DP-08; CHG-??? para cambios fuera del backlog)
Fusión: squash. La fusiona Dani.
-->

## Tarea

Tarea: T?-??
Carpeta del cambio: `changes/<id>-<slug>/`
Aprobación: `05-approval.md` · decisión `approved` · canal `prompt | cli` · fecha

## Resumen

<!-- Qué cambia y por qué, en dos o tres frases. Enlaza 01-discovery.md si hace falta más. -->

## Referencias

<!-- Ids y secciones de docs/ que implementa (RF, SEC, AT, DATA_MODEL §…). -->

## Pruebas añadidas

<!-- Ids de las pruebas (AT-xx, TP-xx) y nivel. El registro RED → GREEN está en 06-tdd-log.md. -->

## Desviaciones de la especificación

<!-- Las de 08-completion.md §5, o «Ninguna». -->

## Evidencia

- Quality gates: `07-verification.md` §1, commit `<sha>`
- Criterios de aceptación: `07-verification.md` §2
- Revisión de código: veredicto de `code-reviewer`
- Revisión de seguridad: veredicto de `security-reviewer` o «No aplica»
- Verificaciones manuales (VER-xx, EVAL): enlace o captura

## Definition of Done (§2)

- [ ] Criterios de aceptación de la tarea cumplidos; nada de otra tarea; contrato cambiado con su especificación actualizada (versión nueva solo en cambios `docs` y `harness`; en los demás, `pendiente` en la §7, §2.1)
- [ ] TypeScript estricto sin errores ni `any`; lint y formato en verde; sin código muerto ni `console.log`; sin dependencias nuevas; identificadores en inglés y UI en español (§2.2)
- [ ] Pruebas de la tarea escritas con su id y en verde, incluido el camino de error; ninguna prueba desactivada ni relajada; ninguna prueba de CI con el modelo real ni secretos (§2.3)
- [ ] Sin secretos; entrada validada con Zod y en la base de datos; logs sin contenido de correos; errores genéricos al usuario (§2.4)
- [ ] CI en verde, incluidos `harness-consistency` y `harness-ready`; revisión por un segundo agente con comentarios resueltos; README actualizado si hacía falta (§2.5)
- [ ] Condiciones de DEFINITION_OF_DONE §3 de su tipo: §3.__
