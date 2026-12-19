# TRACEABILITY_MATRIX: requisito → tarea → prueba

| | |
| --- | --- |
| Estado | Borrador v1.3, 19/12/2026 (T1-01: VER-09 y REV-04 en RNF-07. v1.2, T1-09: TP-19 y REV-03 en RNF-07; T1-09 deja de estar entre las tareas sin prueba propia. v1.1: inconsistencias resueltas). Generada a partir de [TASK_BREAKDOWN](TASK_BREAKDOWN.md); si cambia una tarea, se regenera. |
| Fuentes | [FUNCTIONAL_REQUIREMENTS](FUNCTIONAL_REQUIREMENTS.md) · [ACCEPTANCE_TESTS](ACCEPTANCE_TESTS.md) §9 · [SECURITY_SPEC](SECURITY_SPEC.md) §10 · [TEST_PLAN](TEST_PLAN.md) §3, §4 · [TASK_BREAKDOWN](TASK_BREAKDOWN.md) |
| Documentos relacionados | [IMPLEMENTATION_PLAN](IMPLEMENTATION_PLAN.md) · [DEFINITION_OF_DONE](DEFINITION_OF_DONE.md) |

El plan pasa las siete comprobaciones pedidas: todos los requisitos tienen tarea y prueba, todas las tareas tienen criterios de aceptación, las 145 dependencias son válidas, no hay ciclos, y los 11 controles de seguridad críticos tienen tarea y prueba. La sección 1 da el detalle; las secciones 2 a 4 son la matriz.

## 1. Verificaciones del plan

Las comprobaciones se hicieron sobre los datos de las 83 tareas (dependencias, pruebas y requisitos de cada una), no a ojo.

### 1.1 Cobertura de los requisitos funcionales

| Comprobación | Resultado |
| --- | --- |
| RF-01 a RF-40 (obligatorios y recomendados) con al menos una tarea | **40 de 40** |
| RF-01 a RF-40 con todas sus AT de ACCEPTANCE_TESTS §9 asignadas a una tarea que las escribe | **40 de 40** |
| Cada nivel de cada AT (U, DB, E2E, EVAL, SMOKE) asignado a una tarea | **43 de 43 AT**, todos los niveles |
| RF-41 a RF-43 (opcionales) | Con tarea en F9 (T9-01 a T9-03) y prueba propuesta (AT-44 a AT-46) |
| RF-44 (W) | Sin tarea, como corresponde |
| RNF-01 a RNF-14 con tarea y prueba o revisión | **14 de 14** |

### 1.2 Criterios de aceptación

Las 83 tareas tienen criterios de aceptación (282 en total, al menos uno por tarea), además de la [DEFINITION_OF_DONE](DEFINITION_OF_DONE.md), que aplica a todas.

12 tareas no escriben una prueba con id propio. Es intencionado y cada caso tiene otra forma de verificarse:

| Tareas | Por qué no tienen prueba propia | Cómo se verifican |
| --- | --- | --- |
| T1-04, T2-08, T4-04 | Son la infraestructura de pruebas y el clasificador falso. | Las usan todas las pruebas posteriores; un fallo suyo rompe la suite. |
| T2-04, T2-05, T2-06 | Excepción de [DEFINITION_OF_DONE](DEFINITION_OF_DONE.md) §4.1: el arnés DB aún no existe. | `db reset` en CI; sus pruebas llegan en T2-10, que bloquea F3. |
| T2-01 | Solo configura Supabase local. | AT-34 en T2-10. |
| T4-01 | Solo define tipos. | Typecheck y las pruebas de T4-02 a T4-08. |
| T1-11 | Documentación. | Revisión en el PR. |
| T1-08, T8-01, T8-03 | Configuración de cuentas. | Evidencia según [DEFINITION_OF_DONE](DEFINITION_OF_DONE.md) §3.7 y pasos de [DEPLOYMENT_PLAN](DEPLOYMENT_PLAN.md) §7. |

### 1.3 Dependencias

| Comprobación | Resultado |
| --- | --- |
| Toda dependencia apunta a una tarea que existe | **145 de 145** |
| Ninguna tarea depende de otra de una fase posterior | **Cumple** (2 casos detectados en la primera versión, T4-03 y T4-10 → fichero del pool; se resolvió moviendo esa tarea a F1 como T1-10) |
| Sin dependencias redundantes (implícitas por transitividad) | **Cumple** (las que aparecieron se eliminaron al depurar) |
| Toda tarea que usa un contrato depende, directa o transitivamente, de la tarea que lo crea ([IMPLEMENTATION_PLAN](IMPLEMENTATION_PLAN.md) §5) | **Cumple** |
| Toda tarea con una prueba E2E que necesita datos o sesión depende del arnés E2E (T6-03) | **Cumple** (corregido en T6-02, T6-04, T6-06, T6-09 y T6-12) |

### 1.4 Dependencias circulares

**No hay ninguna.** El orden topológico incluye las 83 tareas. Detalle relevante: el arnés E2E (T6-03) dependía inicialmente de la pantalla de login (T6-02), cuya prueba E2E necesita el arnés. Se rompió el ciclo haciendo que el arnés cree las sesiones por API.

### 1.5 Paralelismo

- **23 oleadas** para las 80 tareas del núcleo; la más ancha (oleada 10) tiene 11 tareas que pueden ejecutarse a la vez.
- **Ruta crítica de 23 tareas** (16 unidades frente a 51 de esfuerzo total): el paralelismo útil ronda 3 agentes simultáneos.
- **Oportunidades seguras:** el clasificador (carril B) avanza en paralelo a la base de datos desde la oleada 3; las 7 funciones de Postgres (T3-02 a T3-08) se reparten en la oleada 10; las pantallas T6-04, T6-06 y T6-09 en la oleada 12; T4-09 (casos sintéticos) y T4-12 (elección del modelo) en cualquier momento.
- **Paralelismo no seguro**, resuelto en el plan: lockfile (DP-15), migraciones (DP-02), páginas compartidas (huecos de componente en T6-06 y T6-09). Detalle en [IMPLEMENTATION_PLAN](IMPLEMENTATION_PLAN.md) §6.

### 1.6 Seguridad

- 19 controles (SEC-01 a SEC-19, [TEST_PLAN](TEST_PLAN.md) §4); **11 críticos**, todos con tarea y prueba.
- 10 de los 11 críticos tienen prueba automática en CI. SEC-09 (secretos solo en Production, escaneo de secretos) se verifica con evidencia manual (VER-01, VER-02) porque es configuración de Vercel y GitHub.
- Los requisitos con carga de seguridad están cubiertos en profundidad: RF-28 y RNF-08 (aislamiento) con AT-31, AT-32, AT-33, TP-04, TP-10 y TP-12; RF-11 (inyección) con AT-06, AT-11, AT-38, AT-39 y TP-13; RNF-05 (secretos) con AT-36 y TP-15.
- Cada control se prueba en la fase en que aparece su riesgo: TP-04 antes de la primera función (T2-10), AT-36 cuando entra la clave secreta (T2-14).

### 1.7 Tareas que faltaban y riesgos

Al cruzar el roadmap con las especificaciones aparecieron nueve tareas que el roadmap no nombraba: T1-09, T1-11, T2-08, T4-04, T4-09, T4-12, T6-03, T7-05 y T8-09, además de la copia de los datos dentro de T8-06. Están todas en el backlog.

También aparecieron seis inconsistencias entre especificaciones (IC-01 a IC-06) que habrían bloqueado o confundido la implementación; la más grave, IC-01, haría fallar `supabase db reset` en la primera migración de RLS. Las seis están resueltas: Dani aceptó las decisiones de [IMPLEMENTATION_PLAN](IMPLEMENTATION_PLAN.md) §9 y las especificaciones afectadas ya están corregidas (T1-11).

Los riesgos de implementación están en [IMPLEMENTATION_PLAN](IMPLEMENTATION_PLAN.md) §7. Los cinco que más vigilaría:

1. **IR-02:** la precisión no llega y se descubre tarde. Mitigado con la evaluación en F4.
2. **IR-01:** agentes trabajando sobre contratos que cambian. Mitigado con la congelación de contratos.
3. **IR-05 e IR-06:** `server-only` en los scripts y el clasificador falso en E2E. Ya están resueltos en el diseño (configuración en dos módulos en T1-05 y DP-04), pero fallarían en cuanto alguien se salte esas reglas.
4. **IR-10:** pausa de Supabase durante la evaluación (R-01).
5. **IR-04:** conflictos de lockfile y migraciones con varias ramas abiertas.

## 2. Requisitos funcionales

Cada fila se lee requisito → tareas que lo implementan → pruebas que lo verifican. Las pruebas `AT` salen de [ACCEPTANCE_TESTS](ACCEPTANCE_TESTS.md) §9; las `TP`, `VER` y `REV`, de [TEST_PLAN](TEST_PLAN.md) §3. Qué tarea escribe cada prueba está en [TEST_PLAN](TEST_PLAN.md) §3.1 y §3.2.

| Requisito | Qué es | Tareas | Pruebas |
| --- | --- | --- | --- |
| RF-01 | Pool de 50 correos a tickets vía LLM | T1-10, T3-06, T5-02, T6-11, T8-06 | AT-01, TP-07 |
| RF-02 | Importación desde admin o script | T5-03, T5-04, T6-11 | AT-04 |
| RF-03 | Importación idempotente | T3-06, T5-02 | AT-02, AT-03 |
| RF-04 | Correo original inmutable | T1-10, T2-04, T2-10, T3-06, T5-02 | AT-01, TP-07 |
| RF-05 | Origen del ticket | T3-05, T3-06, T5-02, T5-05, T6-12 | AT-01, AT-12 |
| RF-06 | Pool importado en el entorno entregado | T7-05, T8-06, T8-07 | AT-40 |
| RF-07 | LLM con asunto y cuerpo, sin remitente | T4-01, T4-03, T4-05 | AT-06 |
| RF-08 | Salida estructurada validada | T4-01, T4-02, T4-05, T4-11 | AT-07, AT-08, AT-42 |
| RF-09 | Clasificación guardada y visible | T3-07, T6-06 | AT-07, AT-22 |
| RF-10 | Fallo sin pérdida del ticket | T3-07, T4-06, T5-01 | AT-05, AT-09 |
| RF-11 | Resistencia a inyección | T4-03, T4-09, T4-13, T7-04, T7-05 | AT-11, AT-38, AT-39, TP-13 |
| RF-12 | Nadie elige la categoría al crear | T5-05, T6-12 | AT-12 |
| RF-13 | Categoría → responsable en BD | T2-03, T2-07, T3-07, T8-03 | AT-14 |
| RF-14 | Asignación automática en Nuevo | T3-07, T5-01, T5-02 | AT-01, AT-14 |
| RF-15 | Corrección reasigna y conserva propuesta | T3-03 | AT-15 |
| RF-16 | Tablero solo con sus tickets | T3-09, T6-04 | AT-19 |
| RF-17 | Cuatro columnas ordenadas | T3-01, T3-09, T6-04 | AT-19, TP-11 |
| RF-18 | Mover con arrastre o teclado, persistente | T3-02, T3-10, T6-05 | AT-20, AT-21 |
| RF-19 | Tarjeta y detalle | T6-04, T6-06 | AT-22 |
| RF-20 | Lista de administración | T3-09, T6-09 | AT-23 |
| RF-21 | Filtros combinables | T3-09, T6-09 | AT-24 |
| RF-22 | Resumen estado × responsable | T3-08, T6-10 | AT-25 |
| RF-23 | Alta manual | T3-05, T5-05, T6-12 | AT-12, AT-26 |
| RF-24 | Corregir categoría | T3-03, T3-11, T6-08 | AT-15 |
| RF-25 | Reintentar clasificación | T5-04, T6-07 | AT-10 |
| RF-26 | Cinco usuarios demo | T2-07, T6-02, T8-03 | AT-30 |
| RF-27 | Login sin registro público | T2-01, T2-10, T2-13, T6-02 | AT-30, AT-34, TP-18 |
| RF-28 | Aislamiento entre responsables | T2-06, T2-10, T2-11, T3-02, T6-03 | AT-31, AT-32, AT-33, TP-10, TP-12 |
| RF-29 | Historial de solo inserción | T2-05, T2-10, T3-02, T3-03, T3-04, T3-07 | AT-20, AT-35 |
| RF-30 | Confianza en [0, 1] | T2-04, T2-10, T3-07, T4-02 | AT-07, AT-13 |
| RF-31 | Señal de baja confianza | T3-01, T3-03, T3-04, T3-09, T3-11, T6-07, T6-09 | AT-28, TP-11 |
| RF-32 | Asignación manual de sin clasificar | T3-04, T3-11, T6-07 | AT-27 |
| RF-33 | Corrección conserva estado y se audita | T3-03, T3-11, T6-08 | AT-15, AT-17 |
| RF-34 | Modal al corregir un Resuelto | T3-03, T3-11, T6-08 | AT-16 |
| RF-35 | Admin mueve estados | T3-02, T3-10, T6-07 | AT-29 |
| RF-36 | Marca Reasignado | T3-02, T3-03, T3-10, T6-04, T6-06 | AT-18, TP-16 |
| RF-37 | Informe de importación | T5-02, T6-11 | AT-02, AT-05 |
| RF-38 | Reintentos automáticos | T4-06, T5-01 | AT-09 |
| RF-39 | Redirecciones por sesión y rol | T2-12, T2-13, T6-01, T6-02, T6-03 | AT-30, AT-33, TP-17, TP-18 |
| RF-40 | Historial en el detalle | T3-09, T6-06 | AT-22 |
| RF-41 | Aciertos del modelo (C) | T9-01 | AT-44 |
| RF-42 | Cambiar responsable de categoría (C) | T9-02 | AT-45 |
| RF-43 | Resumen de una línea (C) | T9-03 | AT-46 |

## 3. Requisitos no funcionales

| Requisito | Qué es | Tareas | Pruebas |
| --- | --- | --- | --- |
| RNF-01 | TypeScript strict | T1-02, T1-03, T1-06 | TP-01, TP-02 |
| RNF-02 | Migraciones y seed reproducibles | T2-02, T2-03, T2-04, T2-07, T2-09, T8-02 | AT-41, VER-04 |
| RNF-03 | AI SDK vía AI Gateway, modelo por variable | T1-05, T4-05, T4-08, T4-12, T8-04 | AT-06, AT-43 |
| RNF-04 | URL pública en Vercel | T1-08, T8-05, T8-07, T8-09 | AT-40 |
| RNF-05 | Secretos solo en servidor | T1-01, T1-05, T2-14, T8-04 | AT-36, TP-15 |
| RNF-06 | Planes gratuitos | T1-08, T8-01, T8-05, T8-07 | AT-40 |
| RNF-07 | Commits legibles | T1-01, T1-09, T8-08 | REV-01, TP-19, REV-03, VER-09, REV-04 |
| RNF-08 | Autorización en BD | T2-06, T2-10 | AT-31, AT-32 |
| RNF-09 | Kanban persistente | T6-05 | AT-20 |
| RNF-10 | Rendimiento | T5-01, T5-02, T6-05, T7-05, T8-06, T8-07 | AT-05, AT-20, AT-40, TP-06 |
| RNF-11 | Accesibilidad básica | T6-05, T7-03 | AT-21, TP-08 |
| RNF-12 | Español y Europe/Madrid | T1-02, T3-01, T6-01, T6-06 | AT-22, TP-11 |
| RNF-13 | Logs sin contenido | T4-07, T7-05, T8-06 | TP-05, REV-02 |
| RNF-14 | Navegadores de escritorio | T7-03, T8-07 | AT-40, TP-09 |

## 4. Controles de seguridad

La descripción, el origen y la criticidad de cada control están en [SECURITY_SPEC](SECURITY_SPEC.md) §10.

| Control | Criticidad | Tareas | Pruebas |
| --- | --- | --- | --- |
| SEC-01 | Crítico | T2-06, T2-10, T3-08, T7-02, T8-02, T8-07 | AT-31, TP-04 |
| SEC-02 | Crítico | T2-06, T2-10, T3-02, T3-03, T3-04, T3-05, T7-02, T8-02 | AT-32, TP-04 |
| SEC-03 | Crítico | T2-06, T2-10, T3-02, T3-06, T3-07, T7-02, T8-02 | TP-04, AT-32 |
| SEC-04 | Crítico | T2-05, T2-10 | AT-35 |
| SEC-05 | Crítico | T2-01, T2-10, T8-01, T8-02 | AT-34, VER-08 |
| SEC-06 | Crítico | T1-03, T2-11, T2-12, T3-10, T3-11, T7-02 | AT-33, TP-01, TP-10, TP-12 |
| SEC-07 | Crítico | T2-11, T5-04, T5-05, T6-11, T7-02 | AT-04, TP-10 |
| SEC-08 | Crítico | T1-01, T1-05, T2-14 | AT-36, TP-15 |
| SEC-09 | Crítico | T1-01, T8-04 | VER-01, VER-02 |
| SEC-10 | Crítico | T4-03, T4-05, T4-09, T4-13, T7-04 | AT-06, AT-11, AT-38, AT-39, TP-13 |
| SEC-11 | Crítico | T1-03, T6-06 | AT-37, TP-01 |
| SEC-12 | Alto o medio | T1-07, T8-05, T8-07 | TP-03, AT-40 |
| SEC-13 | Alto o medio | T4-07 | AT-08, TP-05 |
| SEC-14 | Alto o medio | T2-13, T3-10, T6-02 | AT-30, TP-18 |
| SEC-15 | Alto o medio | T3-05, T3-10, T3-11, T5-05 | AT-26, AT-13 |
| SEC-16 | Alto o medio | T1-01, T1-06, T7-02 | TP-14 |
| SEC-17 | Alto o medio | T4-12, T5-04, T8-04 | AT-04, VER-03 |
| SEC-18 | Alto o medio | T1-05 | AT-43 |
| SEC-19 | Alto o medio | T2-13, T6-01, T6-02 | AT-30 |
