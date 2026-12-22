# Cierre · T5-03 · CLI `import:emails`

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

`npm run import:emails` ejecuta desde la línea de comandos el mismo servicio de importación que la acción del administrador, con su propio cliente de sistema y clasificador. Imprime primero `Destino: <origen>` (antes de escribir), después un informe de recuentos y la duración, y sale con 0, 1 (corte por `config_error`) o 2 (entorno inválido, argumentos de más o error del servicio). No imprime claves ni contenido de correos.

## 2. Documentación actualizada

Ningún documento de `docs/` cambia de versión. Se actualiza el README (sección «Importar los correos desde la línea de comandos») y `package.json` (script `import:emails`).

## 3. Trazabilidad

RF-02 (mitad de script) → T5-03 → AT-04 (CLI): `tests/unit/scripts/import-emails.test.ts` (CA-1 a CA-5 y P4), `tests/db/tickets/import-cli.test.ts` (CA-6) y `tests/unit/scripts/import-emails-docs.test.ts` (CA-7). TRACEABILITY_MATRIX ya recogía RF-02 → T5-03 → AT-04; sin filas nuevas.

## 4. Estado del proyecto

Ficha T5-03 de TASK_BREAKDOWN marcada como hecha con sus criterios. Contribuye al hito de la importación completa (RF-02) junto a T5-02 y T5-04; el hito de la pantalla queda para T6-11. `changes/INDEX.md` regenerado con `index`.

## 5. Desviaciones

Una: se añadió la tarea P4 tras la aprobación por el hallazgo S1/S3 de la revisión de seguridad (el destino se imprimía al terminar y podía incluir credenciales de la URL) y el menor M1 del revisor de código. No cambia criterios: aclara CA-1. La aprobación seguía válida. Se conserva el texto suelto de «Fuera de alcance» al inicio de §2 de la especificación porque forma parte del hash de la aprobación.

## 6. Trabajo nuevo propuesto

**DA-6 abierta (decide Dani):** guarda del script contra `CLASSIFIER_MODE=fake` con un destino que no sea local (hallazgo S2). Propuesta: rechazar `fake` si el origen no es `localhost` o `127.0.0.1`, con salida 2. Se haría como cambio propio o reabriendo este antes del PR. Referencias: SEC-18, DP-04, AD-05.

## 7. Pull request

[PR 40](https://github.com/ec-dani/fusuma/pull/40). Título: `feat(import): CLI import:emails con informe y códigos de salida [T5-03]`.
