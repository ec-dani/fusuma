# Impact analysis · CHG-014 · Fijar OpenAI en el Gateway y tratar el filtro de contenido como refused

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

RF-11 y SEC-10: se refuerza que una inyección se clasifique por su contenido. Riesgo: sin el cambio, MAIL-017 puede bloquear el lote.

## Arquitectura

Sin cambios de arquitectura (AD-08, AD-11): `src/server/classifier/` (`provider-options.ts`, `live.ts`, `pacing.ts` nuevo y `factory.ts`) y los scripts `scripts/import-emails.ts` y `scripts/eval-classifier.ts`. Sin cambios en `parseAppConfig` (C-03).

## Modelo de datos

Ninguno: sin tablas ni migraciones. `record_classification_failure` ya guarda `refused`.

## Seguridad

SEC-10 (crítico) y SEC-13: la revisión de seguridad es obligatoria. No se loguea el mensaje del proveedor ni contenido de correos; el reconocimiento del filtro usa el texto del error solo en memoria. `disallowPromptTraining` se mantiene (R-16).

## Clasificador IA

Contrato C-06 sin cambios (el código `refused` ya existe). Cambia `providerOptions` (§3.1: `only`) y la regla 6 de traducción (§7: 400 de filtro de contenido → `refused`). Cambiar opciones del modelo obliga a repetir AT-38 (T4-13) y, tras T7-04, AT-39.

## Funcionalidades afectadas

Ninguna pantalla cambia. Un correo rechazado por el filtro queda «Sin clasificar» como cualquier fallo; AT-06 y AT-08 existentes deben seguir en verde.

## Dependencias y contratos

T4-12 y T4-10 fusionadas; T4-13 en pausa a la espera de este cambio. Usa C-06 y C-03 sin cambiarlos.

## Riesgos

R-16 (datos personales): `only: ['openai']` debe seguir siendo compatible con `disallowPromptTraining`; si no lo es, el Gateway responde 400 y se decide con Dani. Riesgo nuevo: con `only` no hay failover a otros proveedores, así que una caída de OpenAI da `provider_error`. 5 peticiones por minuto en el plan gratuito afectan a los tiempos de T7-05.

## Skills aplicadas

`ai-classification` (§1, §4 errores y reintentos, §6).

## Choques y tiempos

T5-06 (CHG-013, L4) también toca `scripts/import-emails.ts` y su test: propongo fusionar CHG-014 primero. Con 5 peticiones por minuto, la importación tarda unos 12,5 minutos; el umbral de 120 s y la importación de producción por terminal los resuelve CHG-013 (DA-4 y CA-3). Con ritmo, `latencyMs` incluye la espera (DA-6 de la especificación).
