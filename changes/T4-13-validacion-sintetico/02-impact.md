# Impact analysis · T4-13 · Primera validación con el conjunto sintético

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

RF-11 (clasificación con LLM) y SEC-10: se comprueba su objetivo de precisión; no se modifica ningún requisito. Pone en riesgo el plazo si AT-38 no llega al 90 %.

## Arquitectura

Sin cambios de arquitectura: usa el script `eval:classifier` de T4-10 por la interfaz del clasificador (AD-08). Solo toca documentación y, si hace falta, el prompt (versión nueva).

## Modelo de datos

Ninguno: no hay tablas, funciones ni migraciones. El script no escribe en la base de datos.

## Seguridad

SEC-17 (coste y credencial de Dani): el modelo real solo se llama con el visto bueno de Dani, con su `.env.local` copiado al worktree. Claude no lee `.env*`: el script lo carga con `--env-file-if-exists`. SEC-10 es crítico (SECURITY_SPEC §10, HC-21); revisión de seguridad obligatoria porque, si hay que corregir reglas, se toca `src/server/classifier/` (prompt). Los correos del conjunto son sintéticos; la primera llamada va con un correo inventado para comprobar `disallowPromptTraining`. Atención a los 429 del plan gratuito.

## Clasificador IA

Contrato C-06 sin cambios. Si AT-38 no llega al 90 %, se corrigen reglas generales del prompt (nunca casos del pool, IR-03), se sube `PROMPT_VERSION` y se repite, hasta 3 iteraciones; después se escala a Dani. Logs sin contenido (SEC-13). AT-11 EVAL se ejerce con el mismo script.

## Funcionalidades afectadas

Ninguna pantalla ni comando cambia. Las pruebas AT-06 y el resto de unitarias del clasificador deben seguir en verde si se toca el prompt.

## Dependencias y contratos

T4-10 fusionada; T4-12 en PR 42 (DM-08, no se puede implementar hasta su fusión). Usa C-06 y C-03 sin cambiarlos. Choca en tiempo con T7-04/T7-05, que se harán en una sola ejecución después.

## Riesgos

R-05 (precisión): mitigado por medirla pronto. R-16 (datos personales): comprobar la opción del Gateway. Nuevo: 429 del plan gratuito y la carga de la máquina; se mitiga con reintentos del clasificador y lanzando cuando esté libre. IR-14 coste: límite de 5 USD de Dani.

## Skills aplicadas

`ai-classification` (§1, §6: sin llamadas al modelo real sin que Dani lo pida; evidencia en README y `07-verification.md`), `sdd-workflow` y `dev-flow`.
