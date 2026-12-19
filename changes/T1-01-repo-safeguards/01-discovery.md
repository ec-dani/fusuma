# Discovery · T1-01 · Repositorio, salvaguardas y documentación base

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que el backlog y el harness reflejen que T1-01 está terminada, con evidencia trazable de cada uno de sus criterios de aceptación, de forma que quien lea `changes/INDEX.md` o TASK_BREAKDOWN vea el estado real del repositorio y de sus protecciones en GitHub.

## Por qué

- **Ficha T1-01** (TASK_BREAKDOWN): repositorio con las protecciones previas al primer secreto, plantilla de PR con la DoD y especificaciones en `docs/`. Cubre RNF-05, RNF-07, SEC-08, SEC-09 y SEC-16.
- **SEC-09** es el único control crítico que solo se comprueba de forma manual (TEST_PLAN §4, VER-02): «la evidencia queda en T1-01 y T8-04». Hoy esa evidencia no está escrita en ningún sitio.
- **REVISION_ARRANQUE.md** (BI-01, BI-02): la base inicial (`650cff1`) ya incluyó `.gitignore`, plantilla de PR, `docs/` y README; las protecciones de GitHub quedaron pendientes en T1-01, a cargo de Dani (§4, paso 3).

## Problema que resuelve

Comprobado el 19/12/2026 desde `main` (`c1f3827`), Windows 11:

1. **El backlog dice que T1-01 está pendiente.** `changes/INDEX.md` cuenta 3 tareas hechas en F1 (T1-02, T1-09, T1-11); T1-01 no tiene carpeta en `changes/` y su ficha en TASK_BREAKDOWN no tiene `**Estado:**` ni casillas marcadas. Quien planifique por el índice creerá que T1-01 bloquea T1-02, T1-09, T1-11, T2-01 y el resto de la oleada 2 (IMPLEMENTATION_PLAN §6.1), y que es el primer eslabón pendiente de la ruta crítica (§6.2).
2. **Sin evidencia de VER-02 ni de la protección de `main`.** Las protecciones están activas en GitHub (`ec-dani/fusuma`), pero no queda constancia en el repositorio; SEC-09 se quedaría sin la evidencia que TEST_PLAN le asigna.
3. **Lo que entró en la base inicial no está verificado contra la ficha.** `.gitignore`, `.github/pull_request_template.md`, `docs/` y `README.md` existen desde `650cff1`, pero nadie los ha contrastado criterio a criterio (AT-36 parte gitignore, DEFINITION_OF_DONE §2 en la plantilla, PRODUCT_SPEC §10 en el README).

## Origen

- Ficha **T1-01** de TASK_BREAKDOWN v1.3 (Fase F1, tamaño S, responsable Dani + agente).
- Petición de Dani del 19/12/2026: «Prepara para que el harness lo cuente como cerrado», tras una comprobación en la que los cinco criterios se cumplían.
- REVISION_ARRANQUE.md §4 (protecciones de GitHub a cargo de Dani en T1-01).

## Fuera de alcance

| Qué | Por qué / quién |
| --- | --- |
| Cambiar `.gitignore`, la plantilla de PR, `docs/` normativos o el README | Ya cumplen; este cambio solo verifica y registra |
| Marcar obligatorio el check de CI en `main` | T1-06, según la propia ficha |
| Prueba automática AT-36 (bundle sin secretos, `NEXT_PUBLIC_`, gitignore) | T2-14; T1-01 solo cubre la parte del gitignore con evidencia de comando |
| Restringir el método de fusión del ruleset a squash (hoy admite merge, squash y rebase) | No es criterio de T1-01; es configuración de GitHub que hace Dani (DP-16). Se anota como recomendación |
| Variables secretas en Vercel solo en Production (SEC-09, VER-01) | T8-04 |
| Borrar o actualizar `REVISION_ARRANQUE.md` | No lo necesita este cambio |

## Preguntas abiertas

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | ¿La parte de gitignore de AT-36 exige una prueba automática en T1-01 o basta la salida de `git check-ignore`? | TASK_BREAKDOWN T1-01 y T2-14, ACCEPTANCE_TESTS AT-36, TEST_PLAN §3 | Decisión abierta con propuesta: basta la evidencia del comando, como dice el criterio; la prueba automática completa de AT-36 es de T2-14. |
| 2 | ¿Dónde se guarda la evidencia de VER-02 y de la protección de `main`? | TEST_PLAN §4 (SEC-09), DEFINITION_OF_DONE §3.7 | Propuesta: salida literal de los comandos en `07-verification.md` del cambio, con fecha y commit. |
| 3 | La ficha cita «las 8 especificaciones y los 6 documentos de planificación». ¿Cuáles son exactamente, si `docs/` también tiene HARNESS_SPEC y `docs/process/`? | IMPLEMENTATION_PLAN, PRODUCT_SPEC, TASK_BREAKDOWN | Se concreta en la especificación con la lista de ficheros. |
