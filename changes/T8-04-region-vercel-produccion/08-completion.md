# Cierre · T8-04 · Configuración de Vercel para producción

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

Las funciones de Vercel quedan fijadas en la región `fra1` (Frankfurt) con `vercel.json`, la más cercana a Supabase `eu-central-1`, y el README anota las regiones, el modelo `openai/gpt-5-mini` y el límite de gasto de 5 USD en AI Gateway.

## 2. Documentación actualizada

`README.md`: nueva sección «Despliegue: regiones y gasto» y el límite de gasto de la sección del modelo. `docs/TASK_BREAKDOWN.md`: ficha de T8-04. Ningún documento de especificación cambia de versión (§5 de la especificación: «Ninguno»).

## 3. Trazabilidad

CA-1 → P1 → VER-05 (`tests/unit/config/vercel-config.test.ts`); CA-2 → P2 y README → VER-05 y VER-03 (revisión). T8-04 ya figura en TRACEABILITY_MATRIX para RNF-03, RNF-05, SEC-09 y SEC-17; no hay filas nuevas.

## 4. Estado del proyecto

Ficha de T8-04 marcada como hecha en TASK_BREAKDOWN. Contribuye al despliegue de producción (F8); el hito H7 sigue pendiente de T8-02, T8-03 y T8-05. INDEX regenerado con `index`.

## 5. Desviaciones

P2 cambió de «escribir el README» a «comprobar la configuración» porque HR-22 solo permite editar el README en `completion`; el README se editó aquí. Los criterios de aceptación no cambiaron.

## 6. Trabajo nuevo propuesto

Ninguno.

## 7. Pull request

Pendiente: Dani confirma el push y el PR. Título: `chore(vercel): región fra1 de las funciones y notas de despliegue [T8-04]`.
