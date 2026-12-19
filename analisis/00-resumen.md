# Análisis de la prueba técnica Fusuma: mesa de soporte

Análisis del enunciado `Prueba técnica Fusuma.pdf` (Fusuma Advisory, 5 páginas), hecho el 18/12/2026. Solo análisis: todavía no hay diseño ni código.

## Qué hay que construir

Una herramienta interna para Nomadia Travel, desplegada en Vercel, que convierte 50 correos de soporte en tickets. Cada ticket se clasifica con un LLM en una de cuatro categorías, se asigna al responsable de esa categoría y se trabaja en un kanban por responsable. Un administrador lo supervisa todo, da de alta tickets a mano y corrige clasificaciones.

| Dato | Valor |
| --- | --- |
| Correos a importar | 50 (`emails.json`) |
| Categorías | 4, cerradas, con un responsable cada una |
| Usuarios demo | 5 (1 administrador + 4 responsables) |
| Estados del kanban | 4: Nuevo, En curso, Esperando al cliente, Resuelto |
| Stack obligatorio | Next.js + TypeScript estricto, Supabase, Vercel AI SDK, Vercel |
| Requisitos | 35 funcionales (6 de ellos por decisión propia), 9 técnicos, 16 reglas de negocio |
| Ambigüedades | 27: 1 resuelta con los datos, 7 con decisión propia y 19 con supuestos |
| Decisiones propias | 7 (D-01 a D-07; D-07 abierta hasta elegir el modelo) |
| Riesgos | 16 |
| Pool revisado (mi clasificación esperada) | 15 Reservas, 12 Facturación, 12 Incidencias, 11 Acceso |

## Lo que más pesa en la evaluación

Esto es mi lectura del enunciado, no algo que diga literalmente.

1. **Precisión de la clasificación.** Es el único criterio cuantitativo: Fusuma tiene la clasificación de referencia y la usará para medir el resultado. El prompt es la pieza con más peso.
2. **Robustez.** Salida validada contra esquema, fallos del LLM sin pérdida de tickets, resistencia a inyección de prompt e importación idempotente.
3. **Seguridad.** El aislamiento entre responsables debe imponerse en la base de datos con RLS, no solo en la interfaz, y los secretos no pueden salir del servidor.
4. **Criterio y comunicación.** README con decisiones justificadas, ambigüedades anotadas e historial de commits legible.

## Lo que dice el pool de correos

- Datos limpios: 50 correos completos, sin duplicados, con identificadores únicos que sirven como clave de idempotencia.
- Contiene lo que anuncia el enunciado: 1 intento de inyección (`MAIL-017`), 5 correos en inglés o portugués, 1 correo de una línea, 7 casos de doble categoría y 12 trampas léxicas.
- El caso de más riesgo es `MAIL-041`: el hotel no tiene la reserva, pero el viaje empieza mañana. Por la frontera temporal del enunciado es Reservas, no Incidencias.

## Decisiones propias

No se pregunta a Fusuma. Las ambigüedades de más impacto se resuelven con seis decisiones, y una séptima deja abierto el modelo del clasificador. Todas irán al README (`04-decisiones.md`):

- **D-02:** la confianza es un decimal en [0, 1]; todo ticket se asigna y los de baja confianza quedan señalados.
- **D-03:** el administrador puede asignar a mano la categoría de un ticket «Sin clasificar».
- **D-04:** corregir la categoría conserva el estado; en «Resuelto» un modal permite mantenerlo o reabrirlo en «En curso» o «Nuevo».
- **D-05:** el administrador puede mover estados y corregir categorías.
- **D-01 y D-06:** la forma de medir de Fusuma y la ventana de evaluación no condicionan el desarrollo.
- **D-07:** Vercel AI SDK a través de Vercel AI Gateway; el modelo se elegirá después según disponibilidad, sin comparar modelos.

Las concreciones que cierran sus huecos también están aceptadas: umbral de 0,70, la señal se quita al confirmar o corregir, y marca «Reasignado» en la tarjeta.

## Archivos

| Archivo | Contenido |
| --- | --- |
| [01-requisitos.md](01-requisitos.md) | Requisitos funcionales (RF) y técnicos (RNF) con trazabilidad al enunciado, entregables, opcionales priorizados y fuera de alcance. |
| [02-reglas-de-negocio-y-restricciones.md](02-reglas-de-negocio-y-restricciones.md) | Categorías, reglas de negocio (RN), casos frontera entre categorías y restricciones. |
| [03-ambiguedades-y-supuestos.md](03-ambiguedades-y-supuestos.md) | 27 ambigüedades con impacto y cómo se resuelve cada una. |
| [04-decisiones.md](04-decisiones.md) | Registro de decisiones propias, con sus concreciones, la matriz de permisos y el impacto en el modelo de datos. |
| [05-riesgos.md](05-riesgos.md) | Riesgos técnicos con probabilidad, impacto y mitigación. |
| [06-revision-emails.md](06-revision-emails.md) | Calidad de `emails.json`, casos especiales, clasificación esperada de los 50 correos y reglas de desempate para el prompt. |

## Próximos pasos

1. Cerrar el diseño con las decisiones de `04` y los supuestos de `03`: modelo de datos, políticas RLS, flujo de clasificación con reintentos y esquema de salida del LLM.
2. Escribir el prompt a partir de las reglas de desempate de `06` y probarlo con un conjunto sintético antes de medirlo contra el pool.
