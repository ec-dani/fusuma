# Especificación · T5-06 · El script de importación rechaza el clasificador falso fuera de local

> Fase 3. Qué debe cumplir el cambio, de forma verificable. Cita las especificaciones de `docs/` por id; no las copies. Lo aprobado es este fichero, el plan y los documentos de §7, con sus hashes.

## 1. Objetivo

`npm run import:emails` termina con código 2, antes de crear el cliente de sistema y de leer el pool, si `CLASSIFIER_MODE=fake` y la URL de Supabase no es local ([01-discovery.md](01-discovery.md)).

## 2. Requisitos

| Id | Requisito | Existente, nuevo o modificado | Dónde se define |
| --- | --- | --- | --- |
| RF-02 | Importación desde admin o script | Existente (se protege) | FUNCTIONAL_REQUIREMENTS |
| RF-06 | Pool importado en el entorno entregado | Existente (se protege) | FUNCTIONAL_REQUIREMENTS |
| SEC-18 | El clasificador falso no puede arrancar en producción | Existente (caso del script por terminal) | SECURITY_SPEC |
| DM-11 | T5-06: el script no guarda clasificaciones falsas fuera de local | Existente | MVP_SCOPE §8 |

## 3. Criterios de aceptación

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado `CLASSIFIER_MODE=fake` y una URL cuyo host no es `localhost`, `127.0.0.1` ni `[::1]`, cuando se ejecuta el script, entonces sale con código 2, no crea el cliente de sistema, no lee el pool ni llama al servicio, y su mensaje por la salida de errores nombra solo las variables como nombres (`CLASSIFIER_MODE` y `NEXT_PUBLIC_SUPABASE_URL`, sin `=` ni valor); ni `stdout` ni `stderr` contienen `fake`, la URL, su host ni la clave, y `stdout` no contiene `Destino:`. | TP-24 | U |
| CA-2 | Dado `CLASSIFIER_MODE=fake` y una URL local (`localhost`, `127.0.0.1` o `[::1]`, con o sin puerto, con `http` o `https`), cuando se ejecuta el script, entonces se comporta como hasta ahora (código 0 con el informe). | TP-24 | U |
| CA-3 | Dado `CLASSIFIER_MODE=live` y una URL de cualquier host, cuando se ejecuta el script, entonces la guarda no interviene. | TP-24 | U |
| CA-4 | Dada una URL que parece local sin serlo (`localhost.evil.example`, `127.0.0.1.evil.example`, `localhost@evil.example`, `evil.example/localhost`, `127.0.0.2`, `0.0.0.0`) una cadena que no se puede interpretar (también `evil.example/localhost` sin esquema) o un host con punto final (`localhost.`), cuando el modo es `fake`, entonces se trata como no local (código 2); `http://[::1]:54321` y `HTTP://LOCALHOST` sí son locales. | TP-24 | U |
| CA-5 | Dado el README, cuando se lee la sección de `import:emails`, entonces explica la guarda, su código de salida 2 y que no hay forma de saltarla, y sustituye la frase actual «no lo hagas»; la cabecera de `scripts/import-emails.ts` describe el nuevo caso del código 2. | TP-24 (una prueba lee el README y la cabecera del script y comprueba que mencionan la guarda y el código 2; DEFINITION_OF_DONE §3.5) | U |
| CA-6 | Dada la prueba existente de T5-03 «AT-04 CLI: el destino se imprime antes de llamar al servicio y solo con su origen, sin credenciales de la URL», que usa una URL remota con `fake`, cuando se añade la guarda, entonces esa prueba pasa a `CLASSIFIER_MODE=live` (con `CLASSIFIER_MODEL` y `AI_GATEWAY_API_KEY` de prueba) y conserva sus aserciones: es la única prueba de otra tarea que cambia y su motivo es que la guarda hace imposible `fake` con esa URL. | AT-04 | U |

## 4. Decisiones de diseño

| Id | Decisión | Motivo | Alternativa descartada |
| --- | --- | --- | --- |
| DD-1 | Función pura `isLocalSupabaseUrl(url)` en `src/server/config/local-target.ts`, sin `server-only` ni `next/*`; el script la llama una vez justo después de leer la configuración y antes de imprimir `Destino:`. | Módulo propio y una sola llamada: CHG-014 edita el mismo script y el conflicto queda en una línea. | Editar la lógica dentro de `main()`. |
| DD-2 | Compara el `hostname` exacto de `new URL(url)` (en minúsculas) con `localhost`, `127.0.0.1` y `[::1]`; si la URL no se interpreta, no es local. | Sin subcadenas ni expresiones regulares sobre la cadena: `localhost.evil.example` y `localhost@evil.example` no pasan. | Comprobar con `startsWith` o `includes`. |
| DD-3 | Sin variable de entorno, opción ni argumento que salte la guarda. | Lo pide el coordinador de la tarea y evita el error que la guarda previene. | Un `--force`. |
| DD-4 | El mensaje se imprime antes de `Destino:` y no incluye la URL. | La ficha pide no imprimir valores. | Imprimir el destino rechazado. |

## 5. Contratos

Usa C-03 (esquema de configuración) solo en lectura: `config.classifier.mode` y `config.supabase.url`. No crea ni cambia ningún contrato.

## 6. Fuera de alcance

La acción de administrador `importEmails` y la guarda de SEC-18 por `VERCEL_ENV`; el ritmo de importación (CHG-014); evaluar si `127.0.0.2` u otras direcciones de bucle local deberían contar como locales (no lo son: la lista es cerrada).

## 7. Documentos de especificación afectados

Ninguno.

CHG-013 ya dejó la frase en ARCHITECTURE §5.1 y TP-24 en TEST_PLAN; el cambio actualiza el README, que no es un documento de `docs/`.

## 8. Decisiones abiertas

> **DA-1.** ¿El mensaje de rechazo debe repetir el origen no local para ayudar a depurar? **Propuesta:** no, solo los nombres de las variables (DD-4), porque el destino de una importación a producción es información que no hace falta en el registro. Alternativa: imprimir el origen como hace `Destino:`.

> **DA-2.** ¿Se exige revisión de seguridad (`security_review: required`) por SEC-18, de criticidad alta? **Propuesta:** no (`not-required`): el cambio no toca base de datos, sesión, acciones ni clasificador, y la revisión de código mira expresamente los saltos de la guarda (hosts parecidos, credenciales en la URL, mayúsculas, punto final). Alternativa: marcarlo `required` y pasar `security-reviewer`.
