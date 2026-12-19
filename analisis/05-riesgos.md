# Riesgos técnicos

Ordenados por impacto. «Prob.» es la probabilidad de que ocurra si no se mitiga.

| ID | Riesgo | Prob. | Impacto | Mitigación |
| --- | --- | --- | --- | --- |
| R-01 | Supabase pausa el proyecto durante la evaluación y la URL deja de funcionar. Free pausa tras 7 días de baja actividad ([Supabase](https://supabase.com/docs/guides/platform/free-project-pausing)). | Media | Crítico | Sin tarea de desarrollo por D-06. En la fase de entrega: comprobar la URL justo antes de entregar y, si se quiere margen, una tarea programada diaria que consulte la BD. |
| R-02 | Fuga de la service role key o de la clave del LLM (prefijo `NEXT_PUBLIC_`, `.env` subido al repositorio). | Baja | Crítico | Módulo `server-only` para los clientes privilegiados, `.gitignore` desde el primer commit, revisar el bundle del cliente y activar el secret scanning de GitHub. |
| R-03 | Un responsable ve o mueve tickets de otro por un RLS incompleto. La anon key es pública, así que filtrar solo en la UI no protege nada. | Media | Alto | RLS en todas las tablas y políticas por rol. El responsable solo cambia el estado de sus tickets, mediante una función o acción de servidor que valida, no con un `UPDATE` abierto sobre toda la fila. Tests de RLS con cada usuario demo. |
| R-04 | Inyección de prompt en el pool: `MAIL-017` pide clasificarse como Facturación y marcarse como resuelto. | Confirmada | Alto | Instrucciones solo en el mensaje de sistema; el correo va en el mensaje de usuario, delimitado y declarado como dato. Salida con enumerado cerrado. Un test específico con correos de inyección sintéticos. |
| R-05 | Baja precisión en los casos ambiguos, que es la métrica principal de la evaluación. | Media | Alto | Definiciones de categoría y reglas de desempate explícitas en el prompt, anclas de confianza y un conjunto propio de ejemplos etiquetados para medir antes de entregar. |
| R-06 | Sobreajustar el prompt a los 50 correos evaluados, por ejemplo usándolos como ejemplos few-shot. Fusuma lo detectaría y resta credibilidad. | Media | Alto | Ejemplos sintéticos, nunca correos del pool. Contar en el README cómo se ha iterado el prompt. |
| R-07 | Inyección de HTML o scripts al mostrar el cuerpo del correo o un alta manual con marcado. | Baja | Alto | Mostrar siempre el cuerpo como texto plano con los saltos de línea preservados. Nunca `dangerouslySetInnerHTML` ni renderizado de markdown sin sanear. |
| R-08 | Duplicados por importaciones concurrentes (doble clic o dos ejecuciones a la vez). | Media | Medio | `UNIQUE` sobre el id de origen e `INSERT … ON CONFLICT DO NOTHING`. Persistir el ticket primero y clasificar después. |
| R-09 | Timeout o límite de peticiones al clasificar los 50 correos en una sola petición. En Vercel Hobby una función dura como máximo 300 s ([Vercel](https://vercel.com/docs/functions/configuring-functions/duration)). | Media | Medio | Concurrencia limitada (p. ej. 5 en paralelo), reintentos con espera creciente y proceso reanudable: lo que no termina queda «Sin clasificar» y se reintenta. |
| R-10 | Resultados distintos entre ejecuciones por el no determinismo del LLM. | Media | Medio | No se depende de la temperatura, que varios modelos actuales no admiten: el determinismo se busca con instrucciones y reglas explícitas y salida estructurada, y temperatura 0 solo si el modelo elegido la admite. Guardar en cada clasificación el modelo, la versión del prompt y la fecha. No reclasificar lo ya clasificado. |
| R-11 | Un ticket reasignado llega al nuevo responsable directamente en «En curso» o «Esperando al cliente» y pasa desapercibido, porque al corregir la categoría se conserva el estado o se reabre en «En curso» (D-04). | Media | Medio | Marca «Reasignado» en la tarjeta hasta que el nuevo responsable la abre o la mueve. |
| R-12 | Confianza autoevaluada mal calibrada: el modelo dice 0,95 y se equivoca. | Alta | Medio | Anclas explícitas en el prompt y umbral configurable (D-02), tratado como heurística. Documentarlo en el README y medirlo con la pantalla de aciertos. |
| R-13 | La señal de baja confianza no se limpia nunca y el administrador acaba ignorándola. | Media | Bajo | La señal desaparece al confirmar o corregir la categoría, con quién y cuándo registrado (D-02). |
| R-14 | Cambios de API en Vercel AI SDK entre versiones mayores; la salida estructurada recomendada hoy es `generateText` con `Output.object` ([AI SDK](https://ai-sdk.dev/docs/ai-sdk-core/generating-structured-data)). | Media | Bajo | Fijar la versión exacta en `package.json` y seguir la documentación de esa versión. |
| R-15 | Carrera entre el administrador y el responsable actuando a la vez sobre el mismo ticket: ahora ambos pueden moverlo de estado (D-05). | Baja | Bajo | Actualizaciones atómicas en una función de base de datos que comprueban el responsable y el estado esperado en la misma sentencia. |
| R-16 | Datos personales de clientes enviados a un proveedor de LLM. Aquí son ficticios, pero en producción no lo serían. | Baja | Bajo | Mencionarlo en el README: en producción haría falta un acuerdo de tratamiento de datos, región UE y minimizar lo que se envía. |

## Fuentes

Consultadas el 18/12/2026.

- [Supabase: Project Pausing](https://supabase.com/docs/guides/platform/free-project-pausing)
- [Vercel: Configuring Maximum Duration for Vercel Functions](https://vercel.com/docs/functions/configuring-functions/duration)
- [AI SDK: Generating Structured Data](https://ai-sdk.dev/docs/ai-sdk-core/generating-structured-data)
