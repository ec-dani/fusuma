# Verificación y revisión · T1-10 · Fichero del pool y su esquema

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T1-10`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 21 |
| lint | `npm run lint` | ok | 19.4 |
| format | `npm run format:check` | no disponible | 0 |
| unit | `npm run test:unit` | ok | 11.8 |
| db | `npm run test:db` | ok | 4.7 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 27.6 |
| audit | `npm audit --audit-level=high` | ok | 10.7 |
| harness | `node scripts/harness/cli.ts check --change T1-10` | ok | 2.7 |

Commit verificado: `5bf2abaee86e` · Árbol limpio: sí · Fecha (UTC): 2026-12-21T09:44:16Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

Gates sobre el commit `5bf2abaee86e` (tras integrar `main`; antes `d5fbf6b7f19b`). Las pruebas están en `tests/unit/email-pool/` (52 casos, todos con título `TP-07 …`) y pasan en el gate `unit`.

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | TP-07 | cumple | `email-pool.test.ts`: SHA-256 de `data/emails.json` igual a `3d27c17c…a086b`, el del original que subió Dani (DA-1, confirmado por el coordinador). |
| CA-2 | TP-07 | cumple | `email-pool.test.ts`: 50 correos con ids `MAIL-001` a `MAIL-050`, iguales al JSON original; el módulo importa el JSON de forma estática y no usa `node:fs`, `next` ni la base de datos. |
| CA-3 | TP-07 | cumple | `email-pool-schema.test.ts`: mínimo, máximo, vacío y un carácter de más de `from_name`, `subject`, `body`; 254 y 255 de `from_email`; formas inválidas de email e id. |
| CA-4 | TP-07 | cumple | Misma prueba: acepta `Z` y `±hh:mm`; rechaza sin zona, solo fecha, texto, 30 de febrero y mes 13. |
| CA-5 | TP-07 | cumple | Misma prueba: campo de más, cada campo ausente, tipo incorrecto y elemento que no es un objeto; todo o nada. |
| CA-6 | TP-07 | cumple | Misma prueba: id duplicado, pool vacío y no-lista. |
| CA-7 | TP-07 | cumple | Misma prueba: mensajes con posición, campo y motivo, sin el valor centinela en tipo incorrecto, campo de más ni duplicados. |

## 3. Definition of Done

DEFINITION_OF_DONE §2 y §3.3 (servicios), por analogía.

| Punto | Estado | Evidencia |
| --- | --- | --- |
| §2.1 Especificación | cumple | Ningún documento de `docs/` cambia; ARCHITECTURE §4 y §5 y DATA_MODEL §3.3 ya lo describen. |
| §2.2 Código | cumple | TypeScript estricto, sin `any`, lint en verde (gates). Sin dependencias nuevas. |
| §2.3 Pruebas | cumple | Camino de error y límites en 52 casos; ninguna prueba desactivada ni relajada. |
| §2.4 Sin contenido de correos en logs ni mensajes | cumple | `EmailPoolError` solo nombra posición, campo y motivo fijo; tres pruebas con valor centinela. |
| §2.5 CI y README | cumple | No cambian scripts, variables ni arranque, así que el README no cambia. |
| §3.3 Dependencias inyectadas | cumple | Funciones puras: `parseEmailPool(raw)` recibe el dato; `loadEmailPool()` solo une el JSON estático con ella. |

## 4. Revisión de código

Veredicto: aprobado.

Sin bloqueantes ni importantes. Cinco menores, sin aplicar (la tarea P1 ya está hecha y no se reabre por ellos):

- M1: `PoolEmail` se escribe a mano en lugar de derivarse del esquema con `z.infer`. Queda como mejora para quien toque el módulo (T5-02).
- M2 y M3: aserciones de los motivos y la posición, más precisas. Mejora de pruebas, sin riesgo.
- M4: Zod cuenta unidades UTF-16 y Postgres caracteres; un texto con emojis podría rechazarse con menos caracteres reales. Falla por el lado seguro y los 50 correos pasan.
- M5: el motivo «demasiado corto» sirve también para lista vacía.

## 5. Revisión de seguridad

No aplica: `security_review` es `not-required`. No toca Supabase, sesión, Server Actions, secretos ni clasificador, y los mensajes de error no llevan contenido de correos.

## 6. Ficheros fuera del alcance del plan

Ninguno. `changes/INDEX.md` lo genera el CLI.
