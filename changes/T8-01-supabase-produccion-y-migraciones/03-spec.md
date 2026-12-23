# Especificación · T8-01 · Supabase de producción y migraciones (T8-01 y T8-02)

> Nivel ligero (docs/HARNESS_SPEC.md §3.6): un solo fichero con lo que debe cumplir el cambio y las tareas para hacerlo. Lo que aprueba Dani son los criterios de la sección 2; las tareas se pueden ajustar después sin reaprobar. Cita las especificaciones de `docs/` por id; no las copies.

## 1. Objetivo

Dejar en el repositorio el registro de dos tareas que Dani hizo a mano en producción: T8-01 (proyecto Supabase) y T8-02 (migraciones), sin claves, ref de la base ni correos. Crear un proyecto o aplicar migraciones a mano no deja rastro en `main`, y por eso las dos fichas aparecen sin cerrar. El cambio añade las consultas de solo lectura de TP-04 con su resultado esperado en local, las evidencias de producción que Dani pegue, y marca las dos fichas como hechas cuando cada criterio tenga su dato.

## 2. Criterios de aceptación

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado el registro de T8-01, cuando se lee, entonces cada criterio de la ficha tiene su dato aportado por Dani (región `eu-central-1`, Postgres 17, registro y acceso anónimo desactivados, política de contraseñas decidida, claves y contraseña guardadas sin su valor, fecha de creación 21/12/2026), o queda marcado como pendiente. | VER-08 | REV |
| CA-2 | Dado el documento de TP-04, cuando se lee, entonces contiene solo consultas `select`, cada una con su resultado esperado, sacadas de las pruebas del repositorio y ejecutadas en local con el mismo resultado. | TP-04 | DB |
| CA-3 | Dadas las salidas de las consultas de TP-04 ejecutadas por Dani en producción, cuando se comparan con las esperadas, entonces coinciden; si alguna difiere, el cambio se detiene y se anota. | TP-04 (producción) | REV |
| CA-4 | Dado el registro de T8-02, cuando se lee, entonces contiene el bloque literal de `migration list` de local y de producción con las nueve versiones iguales (VER-04) y la respuesta literal de `signUp` rechazado con la clave publicable (VER-08). | VER-04, VER-08 | REV |
| CA-5 | Dados los ficheros del cambio, cuando se buscan claves `sb_publishable_`, `sb_secret_`, el ref de la base, correos y la contraseña de la base, entonces no aparece ninguno. | VER-04, VER-08 | REV |
| CA-6 | Dado `docs/TASK_BREAKDOWN.md`, cuando CA-1 a CA-4 se cumplen, entonces las fichas de T8-01 y T8-02 llevan `**Estado:** hecha` con la fecha y la carpeta de este cambio, y `changes/INDEX.md` queda regenerado. | VER-04 | REV |

## 3. Tareas

### P1 · Consultas de TP-04 y su referencia local

- **Depende de:** —
- **Ficheros:** `changes/T8-01-supabase-produccion-y-migraciones/tp-04-produccion.md`
- **Pruebas:** TP-04
- **Comando:** `node scripts/harness/cli.ts check --change T8-01`
- **TDD:** no aplica: es documentación de una comprobación de catálogo; las consultas replican las pruebas TP-04 ya existentes y su referencia sale de ejecutarlas en la base local.
- **DoD:** §2.1
- **Hecho cuando:** el documento existe con las nueve consultas, su resultado esperado y los pasos para ejecutarlas; las nueve se ejecutaron en local bajo el candado de la base y los resultados coinciden con los esperados.

### P2 · Evidencia de producción de T8-01 y T8-02

- **Depende de:** P1
- **Ficheros:** `changes/T8-01-supabase-produccion-y-migraciones/evidencia-produccion.md`
- **Pruebas:** TP-04, VER-04, VER-08
- **Comando:** `node scripts/harness/cli.ts check --change T8-01`
- **TDD:** no aplica: es un registro de evidencia sin código.
- **DoD:** §2.1
- **Hecho cuando:** el fichero recoge cada criterio de T8-01 con el dato de Dani, los bloques literales de `dry-run`, `push` y `migration list` de VER-04, la respuesta de VER-08 con la corrección, la versión de Postgres y las salidas de las consultas de TP-04 de producción comparadas con las esperadas, todo sin claves, ref ni correos.

### P3 · Fichas y registro del proyecto

- **Depende de:** P2
- **Ficheros:** `docs/TASK_BREAKDOWN.md`, `changes/INDEX.md`
- **Pruebas:** —
- **Comando:** `node scripts/harness/cli.ts check --change T8-01`
- **TDD:** no aplica: solo marca de estado en la ficha.
- **DoD:** §2.1
- **Hecho cuando:** las fichas de T8-01 y T8-02 llevan la marca de hecha y el INDEX está regenerado. Los criterios de la ficha que no se cumplan no se marcan: se anotan como pendientes.

## 4. Fuera de alcance

- Ejecutar nada en producción: lo hace Dani (DP-16) y el agente no se conecta a producción.
- T8-03 (seed de producción) y T8-05 en adelante.
- Cambiar migraciones, `supabase/config.toml` o la configuración de Auth en producción.
- Un script del repositorio que ejecute TP-04 contra producción (se descartó la opción B).

## 5. Documentos de especificación afectados

Ninguno.

## 6. Decisiones abiertas

> **DA-1.** ¿Un solo cambio para T8-01 y T8-02? **Propuesta:** sí, un cambio agrupado `T8-01` con una PR, porque las dos son un mismo registro de operaciones manuales en el mismo proyecto y un cierre por separado duplicaría la evidencia. Alternativa: dos cambios.

> **DA-2.** ¿Qué hacer con los criterios de T8-01 que Dani no pueda confirmar (acceso anónimo y política de contraseñas)? **Propuesta:** no marcar la ficha como hecha hasta tener el dato; mientras tanto el cambio queda abierto en `implementation` con esos puntos como pendientes.

> **DA-3.** ¿Cómo comprobar que `private` no está expuesta en la API de datos de producción? **Propuesta:** Dani lo mira en el panel (Data API, esquemas expuestos) y anota la lista; no hay consulta de catálogo equivalente a `supabase/config.toml`.

> **DA-4.** ¿Se ejecuta en producción el bloque de privilegios por defecto de TP-04 que crea objetos de prueba? **Propuesta:** no, porque escribe aunque lo deshaga; se sustituye por las consultas Q4 y Q6, que solo leen.

> **DA-5.** Los criterios de registro no tienen una prueba propia en TEST_PLAN. **Propuesta:** citar el VER-04 o el VER-08 más cercano a cada uno, que es lo que pide la ficha («la verifican las tareas que dependen de ella»), y no añadir ids nuevos en este cambio. Alternativa: añadir un REV nuevo de registro de operaciones manuales en un cambio de documentación posterior.
