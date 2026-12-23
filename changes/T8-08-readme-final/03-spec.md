# Especificación · T8-08 · README final y entrega

> Nivel ligero (docs/HARNESS_SPEC.md §3.6): un solo fichero con lo que debe cumplir el cambio y las tareas para hacerlo. Lo que aprueba Dani son los criterios de la sección 2; las tareas se pueden ajustar después sin reaprobar. Cita las especificaciones de `docs/` por id; no las copies.

## 1. Objetivo

Completar el README con todo lo que pide el entregable 3 de PRODUCT_SPEC §10 y cerrar la lista de ACCEPTANCE_TESTS §10, para que quien evalúe el repositorio encuentre el arranque, las decisiones, los resultados del clasificador y lo que se dejó fuera sin leer `docs/`. Cubre RNF-07 (historial y README legibles) y la ficha T8-08 de TASK_BREAKDOWN.

Hoy el README tiene escritas las secciones de arranque, credenciales, modelo, despliegue y prompt; cuatro secciones dicen «Pendiente (T8-08)» y la cabecera aún describe la «base inicial». Los datos que no existen hasta T8-07 (resultados de AT-38 y AT-39 con el modelo final, URL pública) no se inventan: este cambio los anota cuando T8-07 esté fusionado.

## 2. Criterios de aceptación

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado el README al cerrar el cambio, cuando se compara con PRODUCT_SPEC §10 punto 3, entonces tiene una sección por cada punto (arranque local, credenciales demo, modelo y motivo, prompt y esquema, baja confianza, decisiones ante ambigüedades, uso de asistentes de IA, qué se dejó fuera, qué haría con más tiempo) y ninguna dice «Pendiente (T8-08)». | REV-04 | REV |
| CA-2 | Dado el apartado de baja confianza, cuando se lee, entonces explica el umbral (0,70, configurable), que todo ticket clasificado se asigna igual y queda señalado, cómo se filtra, y que en el MVP la señal solo desaparece al corregir la categoría porque «Confirmar» y la asignación manual de un «Sin clasificar» quedaron fuera (DM-02, MR-04) con «Reintentar» como recurso. | REV-04 | REV |
| CA-3 | Dado el apartado de decisiones, cuando se lee, entonces recoge D-01 a D-07 y los supuestos de [analisis/03](analisis/03-ambiguedades-y-supuestos.md) que afectan al comportamiento, cada uno con su decisión en una frase y un enlace a su origen. | REV-04 | REV |
| CA-4 | Dado «Qué se dejó fuera», cuando se compara con MVP_SCOPE §3 y DM-11, entonces lista cada tarea o requisito no entregado, con su motivo, y no lista nada que sí esté en `main`. | REV-04 | REV |
| CA-5 | Dado el README tras fusionar T8-07, cuando se lee, entonces anota el resultado de AT-38 y AT-39 con el modelo y el prompt finales, la URL pública, las regiones de Supabase y Vercel y lo que haría falta para un uso real (SECURITY_SPEC §5: acuerdo de tratamiento, región, retención). | AT-38, AT-39 | EVAL |
| CA-6 | Dado el README, cuando se busca la pausa de Supabase, entonces explica la pausa del plan Free tras 7 días sin actividad y qué hacer (R-01, DP-13), y `08-completion.md` deja el texto equivalente listo para el correo de entrega. | REV-04 | REV |
| CA-7 | Dado el repositorio al cerrar, cuando se revisa, entonces el historial tiene un commit por tarea con su id (salvo los dos agrupados de DM-10) y la lista de ACCEPTANCE_TESTS §10 está marcada, con lo no ejecutable por este cambio indicado como pendiente de Dani. | REV-01 | REV |
| CA-8 | Dado el README, cuando se revisa, entonces no contiene secretos, claves, contraseñas ni correos del pool, y todo dato aún desconocido aparece como «Pendiente» con su responsable, nunca inventado. | REV-04 | REV |

## 3. Tareas

### P1 · Secciones estables del README

- **Depende de:** —
- **Ficheros:** `changes/T8-08-readme-final/borrador-readme.md`
- **Pruebas:** REV-04
- **Comando:** `npm run format:check`
- **TDD:** no aplica: documentación sin código; la comprueba la revisión REV-04, no una prueba automática
- **DoD:** §2, §3
- **Hecho cuando:** las secciones de baja confianza, decisiones y supuestos, uso de asistentes de IA, qué se dejó fuera y qué haría con más tiempo están escritas según CA-2, CA-3 y CA-4, en `borrador-readme.md` (el harness solo deja escribir `README.md` en completion, MVP_SCOPE §6.5), y el formato pasa; completion las copia al README. No se editan los apartados que tocan CHG-014 ni T5-06.

### P2 · Datos de entrega

- **Depende de:** P1
- **Ficheros:** `README.md`
- **Pruebas:** AT-38, AT-39, REV-04
- **Comando:** `npm run format:check`
- **TDD:** no aplica: documentación sin código; los resultados los produce T8-07 y se copian con su fuente
- **DoD:** §2, §3
- **Hecho cuando:** T8-07 y T7-04 están fusionados y el README anota, con su fuente, los resultados de AT-38 y AT-39, el modelo final, la URL pública, las regiones, lo pendiente para un uso real y la nota de la pausa de Supabase (CA-5 y CA-6).

### P3 · Cierre de la entrega

- **Depende de:** P2
- **Ficheros:** `README.md`, `docs/ACCEPTANCE_TESTS.md`, `changes/T8-08-readme-final/08-completion.md`
- **Pruebas:** REV-01, REV-04
- **Comando:** `npm run format:check`
- **TDD:** no aplica: documentación sin código; el historial y la lista se revisan a mano (REV-01)
- **DoD:** §2, §3
- **Hecho cuando:** la cabecera del README describe el estado de entrega, la lista de ACCEPTANCE_TESTS §10 está marcada, el historial de commits está revisado y el texto del correo de entrega queda en `08-completion.md` (CA-6, CA-7 y CA-8).

## 4. Fuera de alcance

- Los apartados del README que tocan CHG-014 y T5-06.
- Enviar el correo de entrega, hacer el despliegue, importar el pool o ejecutar AT-38, AT-39 y AT-40: son de Dani y de T7-04, T8-06 y T8-07.
- Cambiar código, configuración o contratos; solo `README.md` y la lista de ACCEPTANCE_TESTS §10.
- Reordenar el resto de `docs/`.

## 5. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/ACCEPTANCE_TESTS.md` | v1.6 | v1.7 | Marcar la lista de §10 con su evidencia; sin cambiar ningún criterio |

## 6. Decisiones abiertas

> **DA-1.** T8-08 depende de T8-07, que aún no existe, y DEFINITION_OF_DONE §1 exige las dependencias fusionadas antes de implementar. **Propuesta:** aprobar ahora la especificación y empezar P1 en cuanto Dani lo permita, porque no usa nada de T8-07; P2 y P3 esperan a que T8-07 esté fusionado. Alternativa: esperar a T8-07 para todo.

> **DA-2.** La cabecera del README sigue diciendo «base inicial del repositorio». **Propuesta:** sustituirla en P3 por el estado de entrega (qué hay, enlace a la URL pública y al informe de AT-38/AT-39).

> **DA-3.** «Uso de asistentes de IA» describe un hecho del proceso. **Propuesta:** texto breve y factual (Claude Code con el harness de `CLAUDE.md`, especificación y plan aprobados por Dani, TDD, subagentes solo para revisar), que Dani revisa y corrige antes de aprobar P1.

> **DA-4.** El correo de entrega no es un fichero del repositorio. **Propuesta:** dejar su texto, con la nota de la pausa, en `08-completion.md` §2 para que Dani lo copie; el cambio no lo envía.

> **DA-5.** Marcar la lista de `docs/ACCEPTANCE_TESTS.md` §10 toca un documento de especificación sin cambiar sus criterios. **Propuesta:** hacerlo en P3 sin subir la versión, porque es estado y no contenido (como la marca «hecha» de TASK_BREAKDOWN); si el harness exige versión en ese momento, se sube con una línea de historial y se justifica en 07. Alternativa: dejar la lista sin marcar y registrar el cierre solo en `08-completion.md`.
