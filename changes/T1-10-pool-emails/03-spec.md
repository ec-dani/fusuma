# Especificación · T1-10 · Fichero del pool y su esquema

> Nivel ligero (docs/HARNESS_SPEC.md §3.6): un solo fichero con lo que debe cumplir el cambio y las tareas para hacerlo. Lo que aprueba Dani son los criterios de la sección 2; las tareas se pueden ajustar después sin reaprobar. Cita las especificaciones de `docs/` por id; no las copies.

## 1. Objetivo

Dejar el pool de 50 correos (`data/emails.json`) protegido contra cambios accidentales y validado con un esquema Zod estricto, de modo que un fichero mal formado falle antes de tocar la base de datos. El fichero ya está en `main` desde T1-02, así que esta tarea no lo copia: fija su hash y añade el esquema y la carga estática que usarán la importación (T5-02, T5-03) y el seed. Referencias: ARCHITECTURE §4 y §5, RF-01, RF-04, DATA_MODEL §3.3, TP-07.

## 2. Criterios de aceptación

Las pruebas usan datos inventados; el pool real solo se lee en CA-1 y CA-2.

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado `data/emails.json`, cuando se calcula el SHA-256 de sus bytes, entonces coincide con el hash fijado en la prueba (`3d27c17c…a086b`, el de la copia original de T1-02). | TP-07 | U |
| CA-2 | Dada la función `loadEmailPool()` de `src/server/tickets/email-pool.ts`, cuando se llama, entonces devuelve los 50 correos validados, con ids `MAIL-001` a `MAIL-050` únicos, y el módulo importa el JSON de forma estática (sin `node:fs` ni lectura por ruta) y no importa `next` ni nada de la base de datos. | TP-07 | U |
| CA-3 | Dado un correo con los seis campos (`id`, `received_at`, `from_name`, `from_email`, `subject`, `body`), cuando se valida, entonces se acepta en los límites de DATA_MODEL §3.3 (`from_name` 1 a 120, `from_email` ≤ 254 con forma `x@y.z`, `subject` 1 a 200, `body` 1 a 10.000 caracteres) y se rechaza un carácter por encima o por debajo, nombrando el campo. | TP-07 | U |
| CA-4 | Dada una fecha `received_at`, cuando se valida, entonces solo se acepta ISO 8601 con zona (`Z` o `±hh:mm`): se rechazan una fecha sin zona, una fecha sin hora, un texto cualquiera y un día inexistente. | TP-07 | U |
| CA-5 | Dado un correo con un campo de más o de menos, o con un campo de otro tipo, cuando se valida, entonces falla con un `EmailPoolError` que nombra el campo y la posición, y no se devuelve ningún correo (todo o nada). | TP-07 | U |
| CA-6 | Dado un pool con dos correos con el mismo `id`, o un pool vacío, o algo que no es una lista, cuando se valida, entonces falla con `EmailPoolError`. | TP-07 | U |
| CA-7 | Dado cualquier fallo de validación, cuando se lee el mensaje de `EmailPoolError`, entonces nombra la posición, el campo y el motivo, y nunca incluye el valor recibido (los correos son contenido de clientes, DEFINITION_OF_DONE §2.4). | TP-07 | U |

## 3. Tareas

### P1 · Esquema estricto del pool

- **Depende de:** —
- **Ficheros:** `src/server/tickets/email-pool-schema.ts`, `tests/unit/email-pool/email-pool-schema.test.ts`
- **Pruebas:** TP-07
- **Comando:** `npm run test:unit -- tests/unit/email-pool/email-pool-schema.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** `parseEmailPool(raw)` y `EmailPoolError` cumplen CA-3 a CA-7, con una prueba por límite y por caso de error, y el módulo no importa `next` ni nada de la base de datos.

### P2 · Carga estática del pool real y su hash

- **Depende de:** P1
- **Ficheros:** `src/server/tickets/email-pool.ts`, `tests/unit/email-pool/email-pool.test.ts`
- **Pruebas:** TP-07
- **Comando:** `npm run test:unit -- tests/unit/email-pool/email-pool.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** `loadEmailPool()` importa `data/emails.json` de forma estática, lo valida con el esquema de P1 y devuelve los 50 correos (CA-2), y la prueba del hash de `data/emails.json` pasa (CA-1). El caso del hash caracteriza un fichero que ya existe, así que pasa desde el principio; el RED real es el del módulo `email-pool.ts`, que no existe.

## 4. Fuera de alcance

- **Copiar el fichero:** ya está en `data/emails.json` desde T1-02 (commit `650cff1`). No se toca ni un byte.
- **La importación a la base de datos, la idempotencia por `external_id` y el informe de importación (C-10):** T5-02 y T5-03. Aquí solo se garantiza que el fichero válido llega entero y que uno inválido no llega.
- **El seed local:** T2-07.
- **Los límites reales en la base de datos:** los fija DATA_MODEL §3.3 y T2-02; este esquema los repite en la entrada (AD-10, validación en tres capas).

## 5. Documentos de especificación afectados

Ninguno.

## 6. Decisiones abiertas

> **DA-1.** ¿Qué es «el original» del hash de CA-1? El enunciado no guarda el hash del fichero entregado; lo único que existe es la copia que T1-02 llevó a `data/emails.json` (REVISION_ARRANQUE la describe como «copia idéntica del pool de 50 correos»). **Propuesta:** fijar en la prueba el SHA-256 de esa copia (`3d27c17cc00197ef8eff8fb89edf0516ffa8df8c6c19e55809f472dd731a086b`, con finales de línea LF, que `.gitattributes` impone en Windows y Linux). Si has recibido el fichero original por otra vía y su hash es distinto, dímelo antes de aprobar. Alternativa: no fijar el hash y comprobar solo la forma, pero entonces nada protegería los 50 correos de un cambio accidental.

> **DA-2.** ¿Se exige en el esquema que el pool tenga exactamente 50 correos? **Propuesta:** no. El esquema acepta cualquier lista no vacía con ids únicos, porque otras pruebas (importación, idempotencia) necesitan pools más pequeños; que el pool real sean 50 lo comprueba CA-2 sobre `data/emails.json`. Alternativa: exigir 50 y que las demás pruebas construyan pools de 50.

> **DA-3.** ¿Qué forma tiene el `id`? **Propuesta:** `MAIL-` y tres dígitos (`^MAIL-\d{3}$`), como en los 50 correos y en DATA_MODEL §3.3 (`external_id`: `MAIL-001`…). Es estricto a propósito: un id con otra forma sería un fichero distinto del pool. Alternativa: cualquier texto de 1 a 64 caracteres, por si el fichero cambia de convención.

> **DA-4.** ¿Dónde viven los módulos? **Propuesta:** en `src/server/tickets/` (ARCHITECTURE §4), sin importar Next, para que los scripts (`seed`, `import-emails`) los usen directamente y no necesiten `server-only` (IR-05). Alternativa: `src/domain/`, pero los tipos de dominio los congela T3-01 (C-04) y esto es un formato de entrada, no una regla de dominio.
