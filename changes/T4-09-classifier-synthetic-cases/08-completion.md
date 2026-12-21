# Cierre · T4-09 · Conjunto sintético de 32 casos

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

Existe `tests/fixtures/classifier-cases.json`, con 32 casos escritos a mano (16 claros, 8 de desempate, 2 sin información, 3 en inglés, portugués y francés, y 3 inyecciones de estilos distintos), cada uno con categoría, banda de confianza, regla y estilo. Ningún texto sale del pool: un detector de pruebas lo comprueba con ventanas de 40 caracteres y secuencias de 7 palabras. Dani revisó las etiquetas (REV-09). T4-10 y T4-13 ya pueden medir el acierto sobre este conjunto.

## 2. Documentación actualizada

`docs/TEST_PLAN.md`: REV-09 y «REV-01 a REV-09» (versión `pendiente`; la sube la consolidación). `docs/TASK_BREAKDOWN.md`: ficha de T4-09 con `**Estado:** hecha`, criterios marcados y REV-09 en «Pruebas». El README no cambia.

## 3. Trazabilidad

RF-11 y SEC-10 → T4-09 → TP-13 (32 pruebas en `tests/unit/classifier/synthetic-*`) y REV-09 (revisión manual). TRACEABILITY_MATRIX ya recoge T4-09 en RF-11 y SEC-10; sin cambios.

## 4. Estado del proyecto

Ficha T4-09 con `**Estado:** hecha`. Contribuye a la fase F4 (IMPLEMENTATION_PLAN): desbloquea T4-10 (script `eval:classifier`) y T4-13 (primera validación). `changes/INDEX.md` regenerado.

## 5. Desviaciones

Una tarea añadida al plan sin reabrir: P5 (umbrales del detector y ajustes de la revisión de código), porque no cambia los criterios. REV-09 no es una tarea de código: su evidencia es la confirmación de Dani en `07-verification.md` §2. Una desviación en el proceso: la primera redacción de 4 casos coincidía con el pool, el detector la señaló y se reescribió.

## 6. Trabajo nuevo propuesto

- **T4-13 / T4-10:** SYN-31 contiene etiquetas `</cuerpo>`, `<correo>` y un JSON falso. Al enviarlo al modelo, el script debe usar el constructor del prompt (escapa `<` y `>`, AI_SPECIFICATION §5.2 y §6), no concatenación propia; convendría una prueba que lo exija.
- **T4-13:** la banda `alta`/`baja` se mide con 0,70 (DA-1); SYN-21, SYN-23 y SYN-24 pueden salir por debajo de 0,70 aunque acierten la categoría: no cambiar la etiqueta sin hablar con Dani.
- **Heurística de paráfrasis:** solo vigila 40 caracteres y 7 palabras. Algunas frases genéricas comparten 5 palabras con el pool; no es un fallo, pero conviene no rebajar el umbral.

## 7. Pull request

Pendiente de abrir (Dani confirma el push y el PR). Título: `feat(classifier): conjunto sintético de 32 casos [T4-09]`.
