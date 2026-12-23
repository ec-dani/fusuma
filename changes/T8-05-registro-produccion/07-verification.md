# Verificación y revisión · T8-05 · Despliegue de producción

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T8-05`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 56.5 |
| lint | `npm run lint` | ok | 52 |
| format | `npm run format:check` | ok | 26.6 |
| unit | `npm run test:unit` | ok | 153.8 |
| db | `npm run test:db (sin pruebas relacionadas)` | no aplica | 0 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 115.2 |
| audit | `npm audit --audit-level=high` | ok | 24.2 |
| harness-tests | `node --test (sin pruebas afectadas)` | no aplica | 0 |
| harness | `node scripts/harness/cli.ts check --change T8-05` | ok | 4.1 |

Commit verificado: `536415795dc3` · Árbol limpio: sí · Fecha (UTC): 2026-12-23T13:37:43Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | VER-08 | Cumple | `evidencia-produccion.md` §2: respuesta literal `422` `signup_disabled` y la confirmación de Dani de que nada se creó desde el panel; ficha de T8-02 en `hecha`. |
| CA-2 | AT-40 | Cumple | §3: cuatro categorías con su responsable, cinco perfiles; los cinco usuarios entran (§4 y §6 paso 3). |
| CA-3 | TP-03 | Cumple | §4: salida literal de TP-03 contra la URL pública (4 de 4), incidente de `CLASSIFIER_MODEL` y primera clasificación real por OIDC. |
| CA-4 | VER-06 | Cumple | §5: informe literal (50, 50, 50, 0, 737 526 ms), consultas de comprobación, volcado de 81816 bytes fuera del repositorio y logs limpios (REV-02). |
| CA-5 | AT-40 | Cumple | §6: consta que fue manual, que no hay prueba automática y que automatizarla queda para después de la entrega; `TP-20`, 52 y 0, conteos y movimiento deshecho. |
| CA-6 | VER-01 | Cumple | §1: consta como declarado por Dani y no comprobado por el agente. |
| CA-7 | AT-40 | Cumple | DEPLOYMENT_PLAN §6 y los criterios de T7-04 y T8-06 de TASK_BREAKDOWN sin «< 120 s» como condición y con DA-4 de CHG-013; RNF-10 sin cambios (`docs/FUNCTIONAL_REQUIREMENTS.md` fuera del diff). |
| CA-8 | AT-40 | Cumple | ACCEPTANCE_TESTS v1.6: el informe de la importación real incluye la duración y se anota. |
| CA-9 | VER-01 | Cumple | Búsqueda de `sb_publishable_`, `sb_secret_`, `vck_`, `supabase.co`, `vercel.app` y de correos en los ficheros del cambio, sin coincidencias; la repitió el revisor de código. |
| CA-10 | AT-40 | Cumple | Las seis fichas llevan `**Estado:** hecha` con fecha y carpeta; T8-08 y T8-09 sin tocar; `changes/INDEX.md` regenerado; las desviaciones constan en la evidencia §7 y en el Estado de cada ficha. |

Gates de §1 sobre `536415795dc3`: typecheck, lint, format, unit, build, audit y harness en verde; db, e2e y harness-tests no aplican (el diff solo toca `changes/` y `docs/`). Después de esa ejecución se confirmaron solo cambios de `changes/` y de `docs/TASK_BREAKDOWN.md` (de registro), que no obligan a repetir la verificación (HC-09).

## 3. Definition of Done

- **§2 (lista común):** cumple en lo que aplica a un cambio de documentación. Especificación y versiones al día (DEPLOYMENT_PLAN v1.5 y ACCEPTANCE_TESTS v1.6, con su línea de cambio); ninguna prueba existente tocada, desactivada ni relajada; sin secretos ni contenido de correos en los ficheros (CA-9); revisión de un subagente distinto de quien implementó.
- **§3 (tipo docs):** cumple. La evidencia es texto con las salidas literales, no capturas, y las desviaciones constan en `evidencia-produccion.md` §7 y en el Estado de las fichas.
- **No aplica:** pruebas nuevas, TDD, migraciones y README (lo recoge T8-08, de otro carril, con la duración real y los 52 tickets).

## 4. Revisión de código

Veredicto: aprobado

Revisor: subagente `code-reviewer` con contexto limpio sobre la rama frente a `origin/main`. Sin bloqueantes.

- **I1 (importante)**: T8-03, primer criterio, marcado cumplido aunque las variables fueron solo de sesión y no un fichero. Resuelto: fila nueva en la evidencia §7 y nota en el Estado de la ficha.
- **I2 (importante)**: T8-06, «el destino impreso es el de producción», sin la línea `Destino:` conservada. Resuelto: fila en la evidencia §7 y nota en el Estado de la ficha («comprobado de forma indirecta»).
- **M1 (menor)**: T8-05, «CI en verde» sin dato de CI en la evidencia. Resuelto: fila en la evidencia §7 y nota en el Estado de la ficha.
- **M2 (menor)**: DEPLOYMENT_PLAN dice «unos 12,5 minutos» y lo medido es 12 min 18 s. No se cambia: es la estimación del ritmo (50 entre 4 por minuto) y el valor medido está en la evidencia; tocarlo después de la verificación obligaría a repetirla.
- **M3 (menor)**: la casilla de duración de T7-04 pasa a marcada y T7-04 no está entre las seis fichas del CA-10. Aceptado: la §5 de la especificación cubre los criterios de T7-04 y la ficha ya estaba hecha con 50 de 50.
- **M4 (menor)**: las secciones de este fichero seguían sin rellenar. Resuelto con este relleno.
- **M5 (menor)**: `PRODUCT_SPEC` e `IMPLEMENTATION_PLAN` (IC-04) conservan «< 2 minutos». Sin cambio: coherente con que RNF-10 no cambia.

## 5. Revisión de seguridad

No aplica: `security_review: not-required`. El cambio solo toca documentación y registro, sin código, migraciones, sesión, secretos ni clasificador, y la búsqueda de secretos de CA-9 no encontró ninguno.

## 6. Ficheros fuera del alcance del plan

Ficheros del diff que no están en los «Ficheros» de P1 a P3:

- `changes/T8-05-registro-produccion/03-spec.md`, `05-approval.md`, `07-verification.md` y `state.md`: artefactos del propio cambio que escriben el agente y el CLI del harness en sus fases.
- `docs/DEPLOYMENT_PLAN.md` y `docs/ACCEPTANCE_TESTS.md` se editaron en la fase de especificación (son los documentos de la §5), no en las tareas; constan en P2.
