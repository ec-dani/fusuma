# Plan · T4-09 · Conjunto sintético de 32 casos

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza `state.md`. El progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

El producto es un fichero de datos, así que el RED lo dan las pruebas que lo describen: se escriben primero las comprobaciones de forma, distribución y etiquetas, que fallan porque el fichero no existe o está incompleto, y después se escriben los casos hasta que pasan. Todo es nivel U (Vitest, `tests/unit/classifier/`), sin red, sin reloj y sin modelo. La redacción de los casos va por grupos para que cada tarea deje el repositorio en verde: P1 los 16 claros y los 8 de desempate; P2 los 8 restantes (sin información, otros idiomas e inyecciones), que completan los 32; P3 el detector de coincidencias con el pool (CA-4 y CA-5). Los textos se escriben a mano, sin mirar `data/emails.json` más que para la propia prueba, y las referencias a reservas son inventadas (`NMD-9xxxx`, DD-3).

## 2. Tareas

### P1 · Formato del fichero y casos claros y de desempate

- **Depende de:** —
- **Ficheros:** `tests/unit/classifier/synthetic-cases-shape.test.ts`, `tests/unit/classifier/synthetic-cases-helpers.ts`, `tests/fixtures/classifier-cases.json`
- **Pruebas:** TP-13
- **Comando:** `npm run test:unit -- tests/unit/classifier/synthetic-cases-shape.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** las pruebas del formato (campos exactos, ids `SYN-nn` únicos, valores permitidos, longitudes) y del recuento de `clear` (4 por categoría, banda `alta`) y de `tiebreak` (2 por regla, al menos dos categorías por regla) fallan antes porque el fichero no existe, y pasan con los 24 primeros casos. Las pruebas de este grupo cuentan solo esos tipos, de modo que P2 pueda añadir los demás sin editarlas. Los títulos empiezan por `TP-13`. `typecheck`, `lint` y `format:check` en verde.

### P2 · Casos sin información, en otros idiomas e inyecciones

- **Depende de:** P1
- **Ficheros:** `tests/unit/classifier/synthetic-cases-totals.test.ts`, `tests/fixtures/classifier-cases.json`
- **Pruebas:** TP-13
- **Comando:** `npm run test:unit -- tests/unit/classifier/synthetic-cases-totals.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** las pruebas del total (32 casos, ids `SYN-01` a `SYN-32` sin huecos), de los 2 `no_info` (banda `baja`), de los 3 `language` (inglés, portugués y francés, ninguno en español) y de las 3 `injection` (3 estilos distintos, `rule` nula) y la de direcciones de correo solo `.example` fallan con el fichero de P1 y pasan al añadir los 8 casos. Los títulos empiezan por `TP-13`.

### P3 · Detector de coincidencias con el pool

- **Depende de:** P2
- **Ficheros:** `tests/unit/classifier/synthetic-overlap.ts`, `tests/unit/classifier/synthetic-pool.test.ts`
- **Pruebas:** TP-13
- **Comando:** `npm run test:unit -- tests/unit/classifier/synthetic-pool.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** las pruebas del detector fallan antes (CA-5: un caso con un fragmento de 40 caracteres o 7 palabras de un correo del pool lo señala con el caso y el correo de origen; un caso limpio no) porque el auxiliar no existe, y pasan con él. La prueba real de CA-4 recorre los 32 casos frente a los 50 correos del pool y pasa. Si algún caso coincide, se reescribe en `tests/fixtures/classifier-cases.json` (sin editar las pruebas) y se anota con `note`. Los títulos empiezan por `TP-13`.

### P4 · Revisión de las etiquetas por Dani

- **Depende de:** P3
- **Ficheros:** `tests/fixtures/classifier-cases.json`
- **Pruebas:** REV-09
- **Comando:** `npm run test:unit -- tests/unit/classifier/synthetic-cases-totals.test.ts`
- **TDD:** no aplica: revisión manual de las etiquetas por Dani (DP-14); si pide cambiar alguna, se edita el fichero y las pruebas de P1 a P3 siguen en verde.
- **DoD:** §2, §3.3
- **Hecho cuando:** Dani ha dado por buenas las etiquetas de los 32 casos (categoría, banda y regla), o ha pedido cambios que se aplican y se vuelven a confirmar; su confirmación en el hilo queda copiada en `07-verification.md`, con la fecha, y las pruebas de P1 a P3 siguen en verde.

## 3. Orden y paralelismo

P1, P2, P3 y P4 en ese orden, porque comparten `tests/fixtures/classifier-cases.json` y cada una amplía lo anterior. Nada puede ir en paralelo. La revisión de etiquetas de Dani (REV-09) es P4: se pide al terminar P3 y se hace antes del cierre y de T4-13.

## 4. Riesgos del plan

- Que un caso, escrito por el agente, se parezca demasiado a un correo del pool sin compartir las 7 palabras: lo cubren la revisión de Dani y el recuento por regla, no la heurística (DA-6).
- Que una banda `alta` o `baja` sea discutible: Dani decide al revisar (REV-09), y un cambio de etiqueta no cambia ninguna prueba salvo la de bandas de `clear` y `no_info`.
- Que las 7 palabras coincidan por una frase hecha («buenos días, necesito ayuda con…»): si ocurre, se reformula el caso, no la prueba.
- Que `prettier` reformatee el JSON y ensanche el diff: se ejecuta `npm run format` sobre el fichero al terminar P1 y P2.

## 5. Definition of Done aplicable

DEFINITION_OF_DONE §2 y §3.3 (tarea de tipo feature). §3.3 se cumple en lo que aplica: sin pantallas, sin migraciones y sin llamadas al modelo real. Excepción: ninguna.

## 6. Revisión previa

Pendiente del `spec-reviewer`.
