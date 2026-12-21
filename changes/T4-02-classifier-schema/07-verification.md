# Verificación y revisión · T4-02 · Esquema de salida y normalización

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T4-02`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 28.8 |
| lint | `npm run lint` | ok | 23 |
| format | `npm run format:check` | no disponible | 0 |
| unit | `npm run test:unit` | ok | 12.1 |
| db | `npm run test:db` | ok | 4.4 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 25 |
| audit | `npm audit --audit-level=high` | ok | 8.8 |
| harness | `node scripts/harness/cli.ts check --change T4-02` | ok | 2.2 |

Commit verificado: `1664bca095e1` · Árbol limpio: sí · Fecha (UTC): 2026-12-21T09:40:33Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

Todas las pruebas están en `tests/unit/classifier/` y corren en el gate `unit` de §1.

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | AT-08 `schema-shape.test.ts` (orden, obligatorios y `additionalProperties: false` en el JSON Schema) | Cumple | Gates `unit` y `typecheck` |
| CA-2 | AT-08 `schema-shape.test.ts` (enumerado igual a `CATEGORY_CODES`; rechaza `otros`, `Reservas`, vacío y `null`) | Cumple | Gate `unit` |
| CA-3 | AT-07 y AT-08 `schema-confidence.test.ts` (0,8234 → 0,823; 0,8236 → 0,824; 0,9996 → 1; rechaza `1.4`, `1.0004`, `-0.1`, `-0.0004`, `NaN`, `Infinity`, `"0.8"`, `null`) | Cumple | Gate `unit` |
| CA-4 | AT-07 y AT-08 `schema-reason.test.ts` (recorte antes de contar; 9, 10, 300 y 301 caracteres; vacío, espacios y `null`) | Cumple | Gate `unit` |
| CA-5 | AT-08 `schema-reason.test.ts` (campo ausente, propiedad extra, texto JSON, `null`, lista y número) | Cumple | Gate `unit` |
| CA-6 | AT-07 `schema-parse.test.ts` (nombres del contrato y tipo asignable a `ClassificationSuccess`) | Cumple | Gates `unit` y `typecheck` |
| CA-7 | AT-08 `schema-parse.test.ts` (`{ ok: false }` exacto con centinela; sin lanzar ante entradas realistas y, tras el hallazgo S1, ante un getter y un `Proxy` que lanzan) | Cumple | Gate `unit` |
| CA-8 | AT-08 `schema-purity.test.ts` (solo `zod` y `../../domain/categories`; sin `require(` ni `import(`) | Cumple | Gate `unit` |

## 3. Definition of Done

- §2 (común): pruebas con id en el título, camino de error cubierto (rangos, tipos, estructura y objeto hostil), ninguna prueba existente relajada, sin logs ni secretos: cumple (revisiones de §4 y §5). Especificación actualizada: AI_SPECIFICATION §4 con versión «pendiente» (§2.1, regla de carriles). README: no aplica.
- §3.3 (clasificador): sin `next/*` ni `server-only` (CA-8); respuesta inválida fuera del resultado (CA-7).
- §3.6 (prompt, esquema o modelo): no aplica, T4-02 crea el esquema inicial sin prompt ni modelo evaluados; AT-38 la hará T4-13 con este esquema.
- Dependencias: ninguna nueva (`zod` ya estaba). Contratos: C-04 y C-06 usados sin cambios.
- Plan: P5 (tipado de una prueba, `verify` falló en `typecheck` y `build`) y P6 (hallazgo S1 de seguridad) se añadieron al plan sin cambiar los criterios, por lo que la aprobación sigue valiendo.

## 4. Revisión de código

Veredicto: aprobado

Sin bloqueantes ni importantes. Menores:

- **M1:** `npm run lint` da 3 avisos (variables `_motivo`, `_categoria` y `_confianza` sin usar en `schema-reason.test.ts`). No son errores; quedan anotados para una limpieza de pruebas y no justifican reabrir una tarea hecha.
- **M2:** la prueba de tipo de CA-6 solo comprueba algo en `typecheck`; se añadió un comentario que lo dice.

## 5. Revisión de seguridad

Veredicto: aprobado

Sin bloqueantes. Cumplen RN-09 y SEC-13 (`{ ok: false }` exacto, sin `ZodError` ni valor recibido, sin logs) y SEC-10 (`z.strictObject`, enumerado, rango antes de redondear, longitud acotada).

- **S1 (importante, corregido):** `parseClassifierOutput` propagaba la excepción de un getter o un `Proxy` hostil, con su texto. No es alcanzable con la respuesta real del SDK (JSON ya parseado), pero se corrigió con `try/catch` en la tarea P6, con un RED con centinela.
- **S2 (corregido):** las pruebas de CA-7 incluyen ahora un getter y un `Proxy` que lanzan.

## 6. Ficheros fuera del alcance del plan

Ninguno. `docs/AI_SPECIFICATION.md` es el documento de la §7 de la especificación; `changes/INDEX.md` y los ficheros de `changes/T4-02-classifier-schema/` los escribe el CLI o son del cambio.
