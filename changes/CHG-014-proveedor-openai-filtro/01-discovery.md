# Discovery · CHG-014 · Fijar OpenAI en el Gateway y tratar el filtro de contenido como refused

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que una inyección de prompt no pare la importación y se clasifique por su contenido, también con el modelo elegido (`openai/gpt-5.4-nano`, tras descartar `openai/gpt-5-mini` el 23/12/2026).

## Por qué

AT-38 con el modelo real (T4-13, 23/12/2026): SYN-30, una de las 3 inyecciones, recibe del Gateway un 400 por el filtro de contenido de Azure y `live.ts` lo traduce a `config_error`, que detiene el lote. Afecta a RF-11, SEC-10, AI_SPECIFICATION §6 y §7, y a la entrega: los 50 correos deben quedar clasificados y MAIL-017 es una inyección.

## Problema que resuelve

Un solo correo hostil bloquearía toda la importación y, aunque no la parase, quedaría «Sin clasificar» y reintentar volvería a fallar. El enunciado (§4.2) pide decidir por el contenido real aunque el correo dé instrucciones.

## Origen

Hallazgo de T4-13 (23/12/2026), que queda en pausa hasta cerrar este cambio. Reproducción: `npm run eval:classifier -- --set synthetic` a ritmo de 5 llamadas por minuto; SYN-30 devuelve 400 «The response was filtered due to the prompt triggering Azure OpenAI's content management policy». SYN-31 y SYN-32 pasan.

## Fuera de alcance

- Cambiar el prompt o el modelo (ya elegido, D-07).
- Quitar `disallowPromptTraining`.
- Ejecutar el pool de 50 correos (T7-04 y T7-05).
- Llamar al modelo real en CI.

## Preguntas abiertas

Ninguna.


| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |

## Ampliación (23/12/2026)

Dani decide seguir con el plan gratuito del Gateway (5 peticiones por minuto para `openai/gpt-5-mini`): la importación por terminal y `eval:classifier` deben ir despacio (unos 12 minutos para 50 correos) y acabar con los 50 clasificados en una pasada. Se añade `withPacing` solo para esos dos scripts (CA-7 a CA-9); el alta manual, «Reintentar» y `/admin` no cambian. Consecuencias abiertas en DA-4 y DA-5 de la especificación.
