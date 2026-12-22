# Especificación · T5-03 · CLI `import:emails`

> Nivel ligero (docs/HARNESS_SPEC.md §3.6): un solo fichero con lo que debe cumplir el cambio y las tareas para hacerlo. Lo que aprueba Dani son los criterios de la sección 2; las tareas se pueden ajustar después sin reaprobar. Cita las especificaciones de `docs/` por id; no las copies.

## 1. Objetivo

`npm run import:emails` ejecuta desde la línea de comandos exactamente el mismo servicio de importación que la acción del administrador (`importEmails`, T5-02) con su propio cliente de sistema y su propio clasificador, imprime el informe y sale con un código que distingue el éxito, el corte por `config_error` y los errores de uso o de entorno. Cubre RF-02 (la mitad del script) y la parte CLI de AT-04.

## 2. Criterios de aceptación

- La pantalla de importación y el informe en la interfaz (T6-11).
- Cambios en `importEmails` o en las acciones (T5-02, T5-04, ya fusionadas).
- Opciones de línea de comandos (`--json`, `--dry-run`, otro fichero): el script no recibe argumentos.
- Importar contra producción: lo ejecuta Dani con sus credenciales (DP-16, T8-06).

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado un entorno completo y un servicio de importación que devuelve un informe, cuando se ejecuta el script, entonces construye su propio cliente de sistema con `NEXT_PUBLIC_SUPABASE_URL` y `SUPABASE_SECRET_KEY` del entorno recibido, llama una vez al servicio con el pool y el clasificador de la configuración, imprime el informe en stdout con todos sus recuentos y la duración, y sale con 0. El fichero del script no importa `server-only` ni `next/*`. | AT-04 | U |
| CA-2 | Dado un informe con `stoppedBy: "config_error"`, cuando termina, entonces imprime el informe, avisa por stderr de que la clasificación se cortó (los restantes siguen pendientes y se reintentan al volver a importar) y sale con 1. Con tickets fallidos pero sin corte sale con 0. | AT-04 | U |
| CA-3 | Dado un entorno al que le faltan variables o con valores inválidos, cuando se ejecuta, entonces nombra las variables afectadas sin imprimir ningún valor, no crea cliente ni clasificador y sale con 2. | AT-04 | U |
| CA-4 | Dado un error del servicio (`invalid_input` o `database_error`) o una excepción inesperada, cuando termina, entonces escribe un mensaje genérico sin detalle del error, sin asuntos ni cuerpos de correos, y sale con 2. | AT-04 | U |
| CA-5 | Dada una importación completa, cuando se imprime el informe y los registros, entonces ninguna línea contiene asuntos, cuerpos ni direcciones de los correos (SEC-13). | AT-04 | U |
| CA-6 | Dada una base vacía y el clasificador falso, cuando se ejecuta el script contra la base local, entonces deja los mismos tickets (mismos `external_id`, estado de clasificación, categoría y responsable) y el mismo informe de recuentos que el servicio usado por la acción del administrador, y los 50 correos del pool quedan clasificados. | AT-04 | DB |
| CA-7 | Dado el repositorio, entonces `package.json` define `import:emails` con `tsx --env-file-if-exists=.env.local scripts/import-emails.ts` y el README documenta su uso, las variables que necesita y los códigos de salida. | AT-04 | U |

## 3. Tareas

### P1 · Script `import-emails`: arranque, informe y códigos de salida

- **Depende de:** —
- **Ficheros:** `scripts/import-emails.ts`, `tests/unit/scripts/import-emails.test.ts`
- **Pruebas:** AT-04
- **Comando:** `npm run test:unit -- tests/unit/scripts/import-emails.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3, §3.5
- **Hecho cuando:** RED (el script no existe): «AT-04 CLI: construye su cliente de sistema, importa con el servicio y sale con 0», «AT-04 CLI: un config_error del servicio imprime el informe, avisa y sale con 1», «AT-04 CLI: un entorno incompleto nombra las variables sin valores y sale con 2», «AT-04 CLI: un error del servicio o una excepción dan un mensaje genérico y salen con 2», «AT-04 CLI: la salida no contiene asuntos, cuerpos ni direcciones de los correos». GREEN con `main(argv, env, deps)` exportado, ejecutable solo si es el punto de entrada (como `eval-classifier.ts`).

### P2 · El script deja lo mismo que la acción, contra la base real

- **Depende de:** P1
- **Ficheros:** `tests/db/tickets/import-cli.test.ts`
- **Pruebas:** AT-04
- **Comando:** `npm run test:db -- tests/db/tickets/import-cli.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** RED con la expectativa invertida a propósito, porque P1 ya cumple lo pedido: «AT-04 CLI con la base: sobre una base vacía deja los mismos tickets y el mismo informe de recuentos que el servicio de la acción». GREEN con la expectativa correcta; las dos ejecuciones usan el clasificador falso (`CLASSIFIER_MODE=fake`) y el entorno del arnés.

### P3 · Script de `package.json` y README

- **Depende de:** P1
- **Ficheros:** `package.json`, `README.md`, `tests/unit/scripts/import-emails-docs.test.ts`
- **Pruebas:** AT-04
- **Comando:** `npm run test:unit -- tests/unit/scripts/import-emails-docs.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** RED: «AT-04 CLI: package.json define import:emails y el README documenta su uso, variables y códigos de salida». GREEN con la línea del script en `package.json` y una sección en el README.

### P4 · Destino antes de escribir (hallazgo de la revisión de seguridad)

- **Depende de:** P1, P3
- **Ficheros:** `scripts/import-emails.ts`, `tests/unit/scripts/import-emails.test.ts`, `README.md`
- **Pruebas:** AT-04
- **Comando:** `npm run test:unit -- tests/unit/scripts/import-emails.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.5
- **Hecho cuando:** RED: «AT-04 CLI: el destino se imprime antes de llamar al servicio y solo con su origen, sin credenciales de la URL» y «AT-04 CLI: un argumento de más sale con 2». GREEN con `Destino: <origen>` impreso justo tras validar la configuración, antes de crear el cliente, y con el README corregido. No cambia ningún criterio: aclara CA-1 (revisión de seguridad S1 y S3; hallazgo del revisor de código M1).

## 4. Fuera de alcance

- La pantalla de importación y el informe en la interfaz (T6-11).
- Cambios en `importEmails` o en las acciones (T5-02 y T5-04, ya fusionadas).
- Opciones de línea de comandos (`--json`, `--dry-run`, otro fichero): el script no recibe argumentos.
- Importar contra producción: lo ejecuta Dani con sus credenciales (DP-16, T8-06).


## 5. Documentos de especificación afectados

Ninguno.

El README se actualiza dentro de P3; no es un documento de `docs/` y no lleva versión.

## 6. Decisiones abiertas

> **DA-1.** ¿Qué códigos de salida usa el script? **Propuesta:** 0 si se importó y no hubo corte (aunque haya tickets fallidos, que el informe lista y se reintentan); 1 si hubo `config_error` (lo que pide la ficha); 2 para uso, entorno inválido, error del servicio o excepción. Alternativa: salir con 1 también si hay tickets fallidos, más estricto pero rompería un `&&` en un ensayo con un fallo puntual del proveedor.

> **DA-2.** ¿Formato del informe? **Propuesta:** texto legible en español en stdout (un recuento por línea y la duración), sin opciones. Alternativa: un modo `--json` para scripts, que se añadiría si T7-05 o T8-06 lo piden.

> **DA-3.** El script añade una línea a `package.json`, fichero de L3 (MVP_SCOPE §6.3), y el script `scripts/import-emails.ts` es de L2. **Propuesta:** tocar solo esa línea y ese fichero; si la rama de L3 cambia `package.json` a la vez, se resuelve en el PR con una fusión trivial. Alternativa: pedir a L3 que añada la línea.

> **DA-4.** ¿Nivel ligero o completo? **Propuesta:** ligero: no toca `supabase/**`, `src/server/supabase/**`, `src/server/actions/**`, `src/proxy.ts` ni el clasificador, y no es una tarea `T2-xx` ni `T4-xx`. El script usa la clave secreta, pero AD-05 la permite en los scripts y la guarda no aplica. Si prefieres revisión de seguridad con `security-reviewer`, se promueve a completo.

> **DA-5.** ¿Quién lo hace, si L2 lo tenía previsto en su carril? **Propuesta:** el carril L1 lo prepara y lo implementa ahora porque depende solo de T5-02 y L2 está en T6-04; si L2 ya lo ha empezado, se cancela este cambio.

> **DA-6.** Con `CLASSIFIER_MODE=fake` y una URL que no es local, el script escribe clasificaciones falsas en esa base: la guarda de SEC-18 (`VERCEL_ENV`) no se activa en una máquina local (hallazgo S2 de la revisión de seguridad). **Propuesta:** no cambiarlo ahora, porque añadiría un criterio (un nuevo caso de salida 2) y reabriría la aprobación; con P4 el destino se ve antes de escribir y el README avisa. Si prefieres la guarda (rechazar `fake` si el origen no es `localhost`/`127.0.0.1`), se promueve a un cambio aparte o se reabre este.
