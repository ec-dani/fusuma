# Discovery · T3-01 · Tipos y reglas puras del dominio

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que todo el código de la aplicación (clasificador, servicios, Server Actions, consultas e interfaz) comparta una sola definición, sin dependencias de Next ni E/S, de los valores cerrados del dominio (categorías, roles, orígenes, estados y tipos de evento), de su etiqueta en español, de cuándo un ticket tiene baja confianza, del orden de las columnas del kanban y del mensaje que ve el usuario para cada error de las funciones de Postgres.

## Por qué

- [IMPLEMENTATION_PLAN](../../docs/IMPLEMENTATION_PLAN.md) §5 define el contrato **C-04** (tipos de dominio, etiquetas y catálogo de errores) y lo congela esta tarea; lo consumen F3, F4 y F6.
- La regla de la carpeta `src/domain/` (ARCHITECTURE §4): tipos, enumerados y reglas puras, únicos en todo el código.
- INV-10 y RF-31: la señal «Baja confianza» depende de origen, confianza, umbral y revisión; hoy no está escrita en ningún sitio ejecutable.
- RF-17: orden fijo de las cuatro columnas del tablero.
- RNF-12 y DATA_MODEL §2: identificadores en inglés y etiquetas de interfaz en español.
- SECURITY_SPEC §6 y ARCHITECTURE §8: los errores llegan al usuario como mensajes genéricos en español; el catálogo es la tabla que traduce los códigos de DATA_MODEL §5.1.
- AI_SPECIFICATION §4 (correspondencia): el enumerado de `categoria` del esquema del LLM sale de los códigos de categoría del dominio.

## Problema que resuelve

`src/domain/` está vacío. Sin este cambio, cada tarea que necesite una categoría, un estado o un mensaje de error tendría que redefinirlos, con el riesgo de que el esquema del LLM, las consultas y la interfaz diverjan. Quedan bloqueadas por dependencia directa: T4-01 (contrato del clasificador) y con él todo el carril L2 del clasificador (T4-02 en adelante), T3-09 (consultas de lectura), T3-10 (Server Actions de mover), T6-01 (layout y utilidades de presentación) y, en cadena, la interfaz.

## Origen

Ficha `T3-01 · Tipos y reglas puras del dominio` de [TASK_BREAKDOWN](../../docs/TASK_BREAKDOWN.md) (F3, tamaño S, depende de T1-04, fusionada en `main` con el PR #5). Primera tarea del carril L2 ([MVP_SCOPE](../../docs/MVP_SCOPE.md) §6.3). Alcance literal: «Enumerados, etiquetas en español, predicado de baja confianza, orden de columnas y catálogo de errores, sin dependencias de Next». Prueba: TP-11.

## Fuera de alcance

| Qué | Por qué o quién lo hace |
| --- | --- |
| Formato de fechas en Europe/Madrid (la parte de fechas de TP-11) | T6-01, cuyo criterio lo pide expresamente; TEST_PLAN reparte TP-11 entre T3-01 y T6-01. |
| Códigos de error del clasificador (AI_SPECIFICATION §7) y tipos de su resultado | T4-01 (contrato C-06). |
| Esquema Zod de salida del modelo | T4-02; aquí solo se exportan los códigos de categoría de los que se deriva. |
| Leer el umbral `LOW_CONFIDENCE_THRESHOLD` de la configuración | T1-05 (C-03). El predicado recibe el umbral como parámetro. |
| Esquemas Zod de entrada de las Server Actions | T3-10, T3-11, T5-04, T5-05 (C-09). |
| Prueba de correspondencia entre el enumerado de categorías y la tabla `categories` | Necesita base de datos (nivel DB); la propone AI_SPECIFICATION §4 y la hará una tarea de F4 o T2-10. Se anota como trabajo a revisar. |
| Tipos de filas de base de datos generados por Supabase | No los pide ninguna ficha del MVP; las consultas de T3-09 definen la forma de lectura (C-08). |

## Preguntas abiertas

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | ¿Qué texto en español ve el usuario para cada código de error de DATA_MODEL §5.1? Ningún documento lo fija. | DATA_MODEL §5.1, SECURITY_SPEC §6, ARCHITECTURE §8, ACCEPTANCE_TESTS, PRODUCT_SPEC | DA en la especificación, con los textos propuestos. |
| 2 | ¿Qué mensaje se da a un código que no está en el catálogo (error inesperado de Postgres o de red)? | SECURITY_SPEC §6, ARCHITECTURE §8 | DA en la especificación (propuesta: un mensaje genérico de respaldo). |
| 3 | Los nombres de las categorías están en DOMAIN_MODEL §2 y también en la columna `categories.name` que crea el seed (T2-07). ¿El dominio exporta también los nombres o solo los códigos? | DOMAIN_MODEL §2, DATA_MODEL §3.2, TASK_BREAKDOWN T2-07 | DA en la especificación. |
| 4 | `classification_status` tiene la etiqueta «Sin clasificar» para `pending` y `failed`, pero RN-14 habla de «Pendiente o Fallido». ¿El dominio distingue las dos en la interfaz? | DATA_MODEL §2, DOMAIN_MODEL §8 | DA en la especificación (propuesta: seguir DATA_MODEL §2). |
| 5 | ¿Qué forma de ticket recibe `isLowConfidence`? Aún no existe el tipo de lectura (C-08, T3-09). | TASK_BREAKDOWN T3-01 y T3-09, DATA_MODEL §3.3 | Decisión de diseño en la especificación: solo los tres campos que usa INV-10. |
