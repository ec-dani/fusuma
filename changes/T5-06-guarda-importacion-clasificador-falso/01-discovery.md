# Discovery · T5-06 · El script de importación rechaza el clasificador falso fuera de local

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que `npm run import:emails` se niegue a escribir cuando el clasificador es el falso (`CLASSIFIER_MODE=fake`) y la base de datos de destino no es local.

## Por qué

La importación de producción se hace por terminal (DM-11, T8-06), donde `VERCEL_ENV` no está definida, así que la guarda de SEC-18 no se activa. Un `fake` olvidado en el fichero de entorno llenaría la base entregada de clasificaciones falsas que la importación no vuelve a clasificar (RF-02, RF-06). Es el hallazgo S2 de la revisión de seguridad de T5-03 y su decisión abierta DA-6.

## Problema que resuelve

Quien importa a producción (Dani) no tiene hoy nada que le impida un error de configuración irreversible en la práctica: el script solo imprime `Destino:` y confía en que se interrumpa a mano. T8-06 (importación del pool en producción) depende de esta tarea.

## Origen

Ficha T5-06 de `docs/TASK_BREAKDOWN.md` (CHG-013, DM-11, aceptada por dani el 22/12/2026) y DA-6 de `changes/T5-03-import-emails-cli/03-spec.md`. Petición del coordinador: lo más pequeño posible, sin tocar la acción del administrador, y «local» es `localhost`, `127.0.0.1` o `[::1]` sin forma de saltarse el bloqueo.

## Fuera de alcance

- La acción de administrador `importEmails` (la guarda de SEC-18 por `VERCEL_ENV` ya la cubre).
- El ritmo de importación y `CLASSIFIER_RATE_PER_MINUTE` (CHG-014, de L2, que también toca `scripts/import-emails.ts`; esta tarea deja su guarda en un módulo propio con una sola llamada desde el script para no chocar).
- Ninguna variable ni opción para saltarse el bloqueo.

## Preguntas abiertas

Ninguna.

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
