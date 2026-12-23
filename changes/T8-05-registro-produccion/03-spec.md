# Especificación · T8-05 · Registro de producción: T1-08, T8-02, T8-03, T8-05, T8-06 y T8-07

> Nivel ligero (docs/HARNESS_SPEC.md §3.6): un solo fichero con lo que debe cumplir el cambio y las tareas para hacerlo. Lo que aprueba Dani son los criterios de la sección 2; las tareas se pueden ajustar después sin reaprobar. Cita las especificaciones de `docs/` por id; no las copies.

## 1. Objetivo

Dejar en el repositorio el registro de lo que Dani hizo a mano en producción el 23/12/2026 y que no deja rastro en `main`: el cierre de T8-02 (rechazo del registro público y nada creado desde el panel), el seed de producción (T8-03), el despliegue en Vercel con la primera clasificación real por OIDC (T8-05), la importación de los 50 correos con su volcado y la revisión de logs (T8-06) y las pruebas de humo hechas a mano (T8-07), más la evidencia del proyecto de Vercel (T1-08). Sin este registro las seis fichas siguen sin cerrar aunque producción funcione. El cambio también alinea los textos que fijan «menos de 120 s» para la importación con lo que pasó (12 min 18 s por el ritmo del plan gratuito), según la excepción ya aprobada con CHG-013 (DA-4). Todo sin claves, ref de la base ni correos reales.

## 2. Criterios de aceptación

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado el registro de T8-02, cuando se lee, entonces contiene la respuesta literal de `signUp` rechazado con la clave publicable (422, `signup_disabled`) y la confirmación de Dani de que nada se creó desde el panel, y la ficha de T8-02 pasa a `hecha` con fecha. | VER-08 | REV |
| CA-2 | Dado el registro de T8-03, cuando se lee, entonces recoge el seed ejecutado por Dani en producción, las cuatro categorías con su responsable y los cinco perfiles, y que los cinco usuarios inician sesión (comprobado en T8-05 y T8-07). | AT-40 | REV |
| CA-3 | Dado el registro de T8-05, cuando se lee, entonces contiene la salida literal de TP-03 contra la URL pública (4 de 4), la primera clasificación real por OIDC sin `AI_GATEWAY_API_KEY` (categoría, origen, confianza y evento) y el incidente del valor antiguo de `CLASSIFIER_MODEL` con su corrección. | TP-03 | REV |
| CA-4 | Dado el registro de T8-06, cuando se lee, entonces contiene el informe literal de la importación (50 leídos, 50 creados, 50 clasificados, 0 fallidos, duración real), las consultas de comprobación con su resultado, la existencia del volcado fuera del repositorio con su tamaño, y la revisión de logs sin contenido de correos. | VER-06 | REV |
| CA-5 | Dado el registro de T8-07, cuando se lee, entonces deja claro que AT-40 se hizo **a mano**, que no existe prueba automática de AT-40 y que automatizarla queda como mejora posterior a la entrega, e incluye `TP-20` contra la URL de Vercel, la consulta de 52 tickets y 0 sin clasificar, los conteos por usuario y el movimiento de un ticket de prueba que se deshace. | AT-40 | SMOKE |
| CA-6 | Dado el registro de T1-08, cuando se lee, entonces recoge lo que Dani confirmó (proyecto conectado al repositorio, despliegue del esqueleto en verde sin variables, secretas solo en Production y por tanto vistas previas sin secretos) como declarado por él, y no como comprobado por el agente. | VER-01 | REV |
| CA-7 | Dados `docs/DEPLOYMENT_PLAN.md` §6, la ficha de T8-06 y la de T7-04, cuando se leen, entonces ya no exigen «duración < 120 s» como condición, sino que la duración se anota y, si pasa de 120 s por el ritmo del plan gratuito, no bloquea (DA-4 de CHG-013); y `docs/FUNCTIONAL_REQUIREMENTS.md` RNF-10 no cambia. | AT-40 | REV |
| CA-8 | Dado `docs/ACCEPTANCE_TESTS.md` AT-40, cuando se lee, entonces el criterio de duración pide que el informe de la importación real la incluya y la anote, en lugar de exigir menos de 2 minutos. | AT-40 | REV |
| CA-9 | Dados los ficheros del cambio, cuando se buscan claves `sb_publishable_`, `sb_secret_`, claves del Gateway, el ref de la base, la contraseña de la base y correos reales, entonces no aparece ninguno. | VER-01 | REV |
| CA-10 | Dado `docs/TASK_BREAKDOWN.md`, cuando CA-1 a CA-6 se cumplen, entonces las fichas de T1-08, T8-02, T8-03, T8-05, T8-06 y T8-07 llevan `**Estado:** hecha` con la fecha y la carpeta de este cambio, las de T8-08 y T8-09 quedan sin tocar, y `changes/INDEX.md` queda regenerado. | AT-40 | REV |

## 3. Tareas

### P1 · Evidencia de producción

- **Depende de:** —
- **Ficheros:** `changes/T8-05-registro-produccion/evidencia-produccion.md`
- **Pruebas:** VER-08, TP-03, VER-06, AT-40, VER-01
- **Comando:** `node scripts/harness/cli.ts check --change T8-05`
- **TDD:** no aplica: es un registro de evidencia sin código.
- **DoD:** §2.1
- **Hecho cuando:** el fichero recoge, por tarea (T1-08, T8-02, T8-03, T8-05, T8-06, T8-07), los datos y las salidas literales que Dani pegó en el hilo, cada criterio de su ficha con su dato o marcado pendiente, sin claves, ref, contraseñas ni correos reales, y con la nota de que AT-40 fue manual.

### P2 · Alinear el umbral de 120 s

- **Depende de:** P1
- **Ficheros:** `docs/DEPLOYMENT_PLAN.md`, `docs/ACCEPTANCE_TESTS.md`, `docs/TASK_BREAKDOWN.md`
- **Pruebas:** —
- **Comando:** `node scripts/harness/cli.ts check --change T8-05`
- **TDD:** no aplica: solo texto de especificación.
- **DoD:** §2.1
- **Hecho cuando:** DEPLOYMENT_PLAN §6, AT-40 y los criterios de T7-04 y T8-06 de TASK_BREAKDOWN dicen lo de CA-7 y CA-8, DEPLOYMENT_PLAN y ACCEPTANCE_TESTS suben su versión con su línea de cambio, y RNF-10 queda igual.

### P3 · Fichas y registro del proyecto

- **Depende de:** P2
- **Ficheros:** `docs/TASK_BREAKDOWN.md`, `changes/INDEX.md`
- **Pruebas:** —
- **Comando:** `node scripts/harness/cli.ts check --change T8-05`
- **TDD:** no aplica: solo marca de estado en las fichas.
- **DoD:** §2.1
- **Hecho cuando:** las seis fichas llevan la marca de hecha con su fecha y su carpeta, los criterios que no se cumplan (la duración de T8-06 y la prueba automática de T8-07) quedan anotados como desviación y no como cumplidos, y el INDEX está regenerado.

## 4. Fuera de alcance

- Ejecutar nada en producción: lo hace Dani (DP-16) y el agente no se conecta a producción.
- T8-08 (README final, de otro carril) y T8-09 (comprobación del día de entrega). El README debe recoger la duración real (12 min 18 s) y los 52 tickets; se avisa al carril de T8-08.
- Escribir la prueba automática de AT-40: mejora posterior a la entrega.
- Añadir el código HTTP del Gateway a la traza `classifier.call` (habría ahorrado un paso en el incidente de T8-05): trabajo nuevo, no se hace aquí.
- Cambiar RNF-10, migraciones, código o configuración de Vercel o Supabase.

## 5. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/DEPLOYMENT_PLAN.md` | v1.4 | v1.5 | §6, fila del pool de 50 correos: la duración se anota y no bloquea por el ritmo del plan gratuito (DA-4 de CHG-013). |
| `docs/ACCEPTANCE_TESTS.md` | v1.5 | v1.6 | AT-40: el informe de la importación real incluye la duración, que se anota; ya no se exige menos de 2 minutos. |

`docs/TASK_BREAKDOWN.md` también cambia (criterios de T7-04 y T8-06 sin «< 120 s» y marca de estado de las seis fichas), pero es de registro: no sube versión ni entra en el hash.

## 6. Decisiones abiertas

> **DA-1.** ¿Un solo cambio para T1-08, T8-02, T8-03, T8-05, T8-06 y T8-07? **Propuesta:** sí, un cambio agrupado `T8-05` con una PR y una aprobación, porque son el mismo registro de operaciones manuales en producción y así se fusiona una vez. Alternativa: un cambio por tarea.

> **DA-2.** La importación de producción tardó 12 min 18 s (737 526 ms) con `CLASSIFIER_RATE_PER_MINUTE=4`, y RNF-10 y AT-40 piden menos de 2 minutos. DA-4 de CHG-013 ya dijo que pasar de 120 s por los límites del plan gratuito no bloquea y que RNF-10 no cambia. **Propuesta:** dejar RNF-10 como está, alinear DEPLOYMENT_PLAN §6, AT-40 y las fichas de T7-04 y T8-06 con esa excepción, y registrar el incumplimiento como desviación; no se afirma que RNF-10 se cumpla con la importación del administrador, porque con este modelo no se ha medido. Alternativa: dejar AT-40 y las fichas literales y registrarlas como no cumplidas.

> **DA-3.** No existe una prueba automática de AT-40 en `tests/smoke/` (solo `TP-20`) y ninguna tarea la escribe. **Propuesta:** hacer AT-40 a mano con los mismos criterios, registrarlo en texto y dejar la automatización como mejora posterior a la entrega, porque un spec que inicie sesión con cinco usuarios y mueva tarjetas en producción es un cambio de código aparte. Alternativa: cambio ligero en `tests/smoke` antes de la entrega.

> **DA-4.** Producción tiene 52 tickets, no 50: los 50 de correo y los 2 manuales de prueba («prueba» y «No puedo acceder a mi cuenta»), y el segundo lleva dos eventos del movimiento de AT-40. **Propuesta:** dejarlos y anotarlo (AT-40 dice «50 tickets»), porque borrarlos obligaría a tocar eventos inmutables (INV-09). Alternativa: que Dani los quite a mano desde el panel antes de la entrega, sabiendo que habría que tratar sus eventos.

> **DA-5.** Los datos de T1-08 (despliegue del esqueleto en verde sin variables y secretas solo en Production) son lo que Dani dijo en el hilo, sin captura ni salida que el agente pueda comprobar. **Propuesta:** marcar T1-08 como hecha registrando que es declarado por Dani. Alternativa: dejar T1-08 sin marcar hasta tener una captura del panel en texto.
