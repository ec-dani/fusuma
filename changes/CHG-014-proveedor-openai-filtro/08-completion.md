# Cierre · CHG-014 · Fijar OpenAI en el Gateway y tratar el filtro de contenido como refused

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

El clasificador pasa a `openai/gpt-5.4-nano` servido solo por OpenAI directo (`gateway.only: ["openai"]` junto con `disallowPromptTraining`), porque `openai/gpt-5-mini` ya solo existe en Azure y su filtro de contenido rechazaba las inyecciones. Un 400 con «content management policy» ahora es `refused` y no detiene el lote. `import:emails` y `eval:classifier` aceptan `CLASSIFIER_RATE_PER_MINUTE` (1 a 60) para ir despacio con el plan gratuito. SYN-30 y MAIL-017 salen `acceso` con el código final.

## 2. Documentación actualizada

`docs/AI_SPECIFICATION.md` (§2 modelo, §3, §3.1, «Forma en código», §7 regla 6 y «Ritmo opcional»), `docs/PRODUCT_SPEC.md` (D-07), `docs/ARCHITECTURE.md` (AD-11 y tabla de variables), `docs/FUNCTIONAL_REQUIREMENTS.md` (RNF-03), `docs/DEPLOYMENT_PLAN.md` y `docs/TEST_PLAN.md` (AT-04, AT-06, AT-09, AT-38). Versiones nuevas: pendientes (cambio de tipo `fix`, las asigna la fusión). `README.md`: modelo, `CLASSIFIER_RATE_PER_MINUTE` y tabla de despliegue.

## 3. Trazabilidad

RF-11 y SEC-10 sin cambios. CA-1 y CA-2 → P1 → AT-06; CA-3 a CA-5 → P2 → AT-09 y TP-05; CA-7 y CA-8 → P3 → AT-06; CA-9 y CA-10 → P4 → AT-04 y AT-38; CA-6 → P5 → AT-38 (EVAL). `docs/TRACEABILITY_MATRIX.md` no cambia: no hay ids nuevos.

## 4. Estado del proyecto

CHG-014 no es una ficha de TASK_BREAKDOWN: no hay que marcar nada como hecho. Contribuye al hito de la validación con el modelo real (T4-13, T7-04 y T7-05), que sigue abierto. `changes/INDEX.md` regenerado.

## 5. Desviaciones

- El modelo elegido cambia respecto al plan original (`gpt-5-mini` → `gpt-5.4-nano`) por decisión de Dani (23/12/2026), tras comprobar que el Gateway no ofrece OpenAI directo para gpt-5-mini; el cambio de criterios se reabrió y se aprobó de nuevo.
- Se añadió el ritmo opcional por decisión de Dani (seguir con el plan gratuito); ver DA-4 y DA-5, que resolvió CHG-013.

## 6. Trabajo nuevo propuesto

- Repetir AT-38 con el modelo nuevo y medir su límite por minuto en el plan gratuito: lo hace T4-13 al reanudarse.
- Aserción de `retryAfterMs: null` en los casos `refused` de `live-errors.test.ts` (observación M2 del revisor): menor, para una pasada posterior.

## 7. Pull request

https://github.com/ec-dani/fusuma/pull/50 · «fix(clasificador): fijar OpenAI en el Gateway y tratar el filtro de contenido como refused [CHG-014]».
