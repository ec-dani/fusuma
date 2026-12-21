# Discovery · CHG-009 · Verificación local rápida: la suite completa del harness pasa a la CI

> Fase 1. Qué se quiere cambiar, por qué y qué problema resuelve. Todavía sin solución.

## Qué se quiere cambiar

Que verificar un cambio en la máquina de Dani (Windows) sea rápido y se limite a lo relacionado con el cambio, y que la suite completa de pruebas del propio harness sea responsabilidad de la CI (Linux), sin que un cambio se dé por verificado hasta que la CI esté en verde en su PR.

## Por qué

La suite del harness (`node --test "scripts/harness/test/*.test.ts"`, TP-19, HT-01 a HT-29) crea repositorios temporales y lanza el CLI por cada caso. En Windows, `repo.test.ts` y `flow.test.ts` tardan del orden de 25 s por prueba y la suite no termina en un tiempo razonable (arranque de Node y Git, antivirus). El job `harness-consistency` de la CI (HARNESS_SPEC §10) ya ejecuta la suite entera en Linux en cada push y PR, así que repetirla en local no añade garantía y bloquea el trabajo. Referencias: TP-19 («pasa entera … en Windows y en CI»), HARNESS_SPEC §6.2 y §10, DEFINITION_OF_DONE §2.3 y §2.5, HT-17 (el tiempo en Windows ya es solo diagnóstico).

## Problema que resuelve

Quien lo nota es Dani y cada sesión que verifica un cambio de tipo `harness`: se espera sin límite a una suite que además se repetirá en CI, o se corta a mano sin que quede escrito qué se dejó de ejecutar. Hoy no hay una regla escrita que diga qué se ejecuta en local y qué en CI, ni que la verificación espera a la CI, ni cómo se itera si la CI falla. Dos consecuencias: tiempo perdido y pushes «a ciegas» que gastan minutos de CI para descubrir algo que un gate local rápido habría detectado.

Hallazgo de esta fase: `verify` (§6.2) no ejecuta hoy la suite del harness. Sus gates son typecheck (que ya incluye `tsc -p scripts/harness`), lint, format, unit, db, e2e, build, audit y `check --change`. La suite la ejecutan a mano las tareas de los cambios `harness` (campo `Comando` del plan) y la CI. Por tanto el cambio no «quita» un gate: define cuál es la parte local de las pruebas del harness, añade el gate de lo afectado y fija la regla CI-verde.

## Origen

Petición de Dani de 21/12/2026: «Abrelo pero sigue MANTENIENDO LOS PERMISOS DE PUSH, a no ser que se especifique lo contrario», en respuesta a «hace falta un cambio pequeño de harness que ajuste la verificación local y los permisos de push». Encargo del coordinador: en local, `verify` ejecuta solo lo rápido y lo relacionado con el cambio; la suite completa del harness es de la CI; si la CI falla se itera en la misma rama; una verificación no vale hasta que la CI esté en verde en el PR; evitar pushes a ciegas. Restricción explícita: los permisos de push no se tocan.

## Fuera de alcance

- Los permisos de push y de PR (HR-25, regla `ask` de `git push`, `pre-push`, HT-19): no cambian. Cada push sigue necesitando el permiso expreso de Dani. Pedir permiso antes de empujar o abrir el PR tampoco cambia.
- Recortar los gates `db`, `e2e`, `build` y `audit` en local: no están afectados por el problema (DA-2).
- Cambiar el contenido de la suite del harness o los workflows de CI: la CI ya ejecuta la suite entera y no se toca.
- Hacer que un hook o el CLI consulte GitHub para saber si la CI está en verde (DA-3).

## Preguntas abiertas

| # | Pregunta | Dónde se buscó | Qué pasa con ella |
| --- | --- | --- | --- |
| 1 | ¿Qué cuenta como «pruebas del harness afectadas»? | HARNESS_SPEC §6 y §12; imports de `scripts/harness/test/*.test.ts` | DA-1 de la especificación. |
| 2 | ¿Se recortan también otros gates en local? | HARNESS_SPEC §6.2 | DA-2. |
| 3 | ¿«CI en verde» se comprueba con una HC o solo con regla escrita? | HARNESS_SPEC §5 y §10 | DA-3. |
| 4 | ¿Cuánto tarda cada fichero de prueba del harness en Windows? | Medición en esta fase | Resultado en `02-impact.md`, Riesgos. |
