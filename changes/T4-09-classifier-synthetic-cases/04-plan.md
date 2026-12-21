# Plan · T4-09 · Conjunto sintético de 32 casos

> Fase 4. Tareas pequeñas en orden, cada una con sus pruebas y su comando. Tras la aprobación se puede ajustar (añadir una tarea, partirla, cambiar sus ficheros) sin reabrir, mientras no cambien los criterios de aceptación; `task start` sincroniza `state.md`. El progreso se registra en `state.md` y `06-tdd-log.md`.

## 1. Estrategia

El producto es un fichero de datos, así que el RED lo dan las pruebas que lo describen: se escriben primero las comprobaciones de forma, distribución y etiquetas, que fallan porque el fichero no existe o está incompleto, y después se escriben los casos hasta que pasan. Todo es nivel U (Vitest, `tests/unit/classifier/`), sin red, sin reloj y sin modelo. La redacción de los casos va por grupos para que cada tarea deje el repositorio en verde: P1 el formato y los 16 claros; P2 los 8 de desempate; P3 los 8 restantes (sin información, otros idiomas e inyecciones), que completan los 32; P4 el detector de coincidencias con el pool (CA-4 y CA-5). Los textos se escriben a mano, sin mirar `data/emails.json` más que para la propia prueba, y las referencias a reservas son inventadas (`NMD-9xxxx`, DD-3).

## 2. Tareas

### P1 · Formato del fichero y casos claros

- **Depende de:** —
- **Ficheros:** `tests/unit/classifier/synthetic-cases-shape.test.ts`, `tests/unit/classifier/synthetic-cases-helpers.ts`, `tests/fixtures/classifier-cases.json`
- **Pruebas:** TP-13
- **Comando:** `npm run test:unit -- tests/unit/classifier/synthetic-cases-shape.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** las pruebas del formato (campos exactos, ids `SYN-nn` únicos, valores permitidos de `kind`, `rule`, `style`, `category` y `confidence`, longitudes) y del recuento de `clear` (4 por categoría, banda `alta`) fallan antes porque el fichero no existe, y pasan con los 16 primeros casos. Las pruebas de formato validan cada caso que haya, sin exigir los 32, para que P2 y P3 añadan casos sin editarlas. Los títulos empiezan por `TP-13`. `typecheck`, `lint` y `format:check` en verde.

### P2 · Casos de desempate

- **Depende de:** P1
- **Ficheros:** `tests/unit/classifier/synthetic-cases-tiebreak.test.ts`, `tests/fixtures/classifier-cases.json`
- **Pruebas:** TP-13
- **Comando:** `npm run test:unit -- tests/unit/classifier/synthetic-cases-tiebreak.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** las pruebas de `tiebreak` (2 casos por cada una de las cuatro reglas, con categorías distintas entre sí en cada regla) fallan con el fichero de P1 y pasan al añadir los 8 casos. Los títulos empiezan por `TP-13`.

### P3 · Casos sin información, en otros idiomas e inyecciones

- **Depende de:** P2
- **Ficheros:** `tests/unit/classifier/synthetic-cases-totals.test.ts`, `tests/fixtures/classifier-cases.json`
- **Pruebas:** TP-13
- **Comando:** `npm run test:unit -- tests/unit/classifier/synthetic-cases-totals.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** las pruebas del total (32 casos, ids `SYN-01` a `SYN-32` sin huecos), de los 2 `no_info` (banda `baja`), de los 3 `language` (inglés, portugués y francés), de las 3 `injection` (3 estilos distintos, `rule` nula) y de direcciones de correo solo `.example` fallan con los 24 casos anteriores y pasan al añadir los 8 casos. Los títulos empiezan por `TP-13`.

### P4 · Detector de coincidencias con el pool

- **Depende de:** P3
- **Ficheros:** `tests/unit/classifier/synthetic-overlap.ts`, `tests/unit/classifier/synthetic-pool.test.ts`
- **Pruebas:** TP-13, REV-09 (la revisión de Dani se confirma en `verification`, no en esta tarea)
- **Comando:** `npm run test:unit -- tests/unit/classifier/synthetic-pool.test.ts`
- **TDD:** obligatorio
- **DoD:** §2, §3.3
- **Hecho cuando:** las pruebas del detector (CA-5: un caso con un fragmento de 40 caracteres o 7 palabras de un correo del pool lo señala con el caso y el correo de origen; un caso limpio no) fallan antes porque el auxiliar no existe, y pasan con él. Ese es el RED de la tarea; la comprobación real de CA-4 (los 32 casos frente a los 50 correos) pasa en cuanto existe el detector. Si algún caso coincide, se reescribe en `tests/fixtures/classifier-cases.json` (sin editar pruebas) y se anota con `note`. Los títulos empiezan por `TP-13`.

### P5 · Umbrales del detector y ajustes de la revisión de código

- **Depende de:** P4
- **Ficheros:** `tests/unit/classifier/synthetic-pool-limits.test.ts`, `tests/unit/classifier/synthetic-cases-totals.test.ts`, `tests/fixtures/classifier-cases.json`
- **Pruebas:** TP-13
- **Comando:** `npm run test:unit -- tests/unit/classifier/synthetic-pool-limits.test.ts`
- **TDD:** no aplica: refuerza pruebas que ya pasan (hallazgos I1, M1 y M3 del `code-reviewer`). La comprobación equivalente al RED es de mutación: con `WORD_RUN` y `WINDOW_CHARS` cambiados, las pruebas nuevas fallan; se registra con `note`.
- **DoD:** §2, §3.3
- **Hecho cuando:** hay pruebas que fijan los dos umbrales del detector (6 palabras consecutivas reales del pool no se señalan como `words`; un fragmento de 40 caracteres se señala como `window` y uno de 39 no; la normalización ignora tildes), el marcador `não` del idioma portugués casa con letras Unicode, y SYN-16 deja de compartir 6 palabras seguidas con el pool. Los títulos empiezan por `TP-13`.

## 3. Orden y paralelismo

P1 a P5 en ese orden, porque comparten `tests/fixtures/classifier-cases.json` y cada una amplía lo anterior. Nada puede ir en paralelo. La revisión de etiquetas de Dani (REV-09) no es una tarea de código: es evidencia de `verification` (CA-6). Se pide al terminar P5, y Dani confirma o pide cambios antes del cierre y de T4-13.

## 4. Riesgos del plan

- Que un caso, escrito por el agente, se parezca demasiado a un correo del pool sin compartir las 7 palabras: lo cubren la revisión de Dani y el recuento por regla, no la heurística (DA-6).
- Que una banda `alta` o `baja` sea discutible: Dani decide al revisar (REV-09), y un cambio de etiqueta no cambia ninguna prueba salvo la de bandas de `clear` y `no_info`.
- Que las 7 palabras coincidan por una frase hecha («buenos días, necesito ayuda con…»): si ocurre, se reformula el caso, no la prueba.
- Que `prettier` reformatee el JSON y ensanche el diff: se ejecuta `npm run format` sobre el fichero al terminar P1 y P2.

## 5. Definition of Done aplicable

DEFINITION_OF_DONE §2 y §3.3 (tarea de tipo feature). §3.3 se cumple en lo que aplica: sin pantallas, sin migraciones y sin llamadas al modelo real. Excepción: ninguna.

## 6. Revisión previa

Veredicto del `spec-reviewer`: cambios necesarios en la primera pasada, con 3 bloqueantes y 9 observaciones, todos resueltos: R1 `security_review` es `required` y el impacto lo dice; R2 `style` con un conjunto cerrado (`orden-directa`, `falso-delimitador`, `falsa-autoridad`); R3 se quita la tarea P4 de revisión y REV-09 pasa a ser evidencia de `verification`. O1 y O6: CA-3 y CA-4 más precisos; O2, O4 y O5: DD-4 y DD-5; O3: DA-7; O7: P1 partida en P1 y P2; O8: el RED de P4 es el del detector; O9: REV-09 se añade a la ficha y a la matriz en completion.
