# Impact analysis · T3-01 · Tipos y reglas puras del dominio

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

| Id | Cómo lo toca |
| --- | --- |
| RF-17 | Lo cumple en parte: fija el orden de las columnas (`new`, `in_progress`, `waiting_customer`, `resolved`). El orden de los tickets dentro de la columna es de T3-09 (consulta). |
| RF-31 · INV-10 · RN-13 | Lo cumple en parte: predicado puro `isLowConfidence`. Leer el umbral de la configuración es de T1-05 y filtrar en la consulta es de T3-09 (DATA_MODEL §4 calcula la señal en SQL con la misma fórmula). |
| RNF-12 | Lo cumple en parte: etiquetas en español de todos los enumerados de DATA_MODEL §2. Las fechas en Europe/Madrid son de T6-01. |
| RN-01 | Lo apoya: los cuatro códigos de categoría cerrados de DOMAIN_MODEL §2 son la fuente del enumerado del esquema del LLM (AI_SPECIFICATION §4). |
| RN-06 · INV-01 | Lo respeta: «Sin clasificar» no es una columna; el orden de columnas solo contiene valores de `ticket_status`. |
| SECURITY_SPEC §6 | Lo apoya: catálogo de mensajes genéricos en español para los códigos de DATA_MODEL §5.1. |

Ningún requisito cambia ni queda en riesgo.

## Arquitectura

- Carpeta `src/domain/` (ARCHITECTURE §4): «Tipos, enumerados y reglas puras». Primera vez que se escribe en ella.
- Regla de importación de ARCHITECTURE §4 y `.claude/rules/domain-and-services.md`: nada de `next/*`, `server-only` ni E/S; lo importarán también los scripts (`scripts/import-emails.ts`, `scripts/eval-classifier.ts`).
- AD-08: el clasificador es independiente de Next; su contrato (T4-01) importará los códigos de categoría de aquí.
- ARCHITECTURE §10 (Observabilidad): «al usuario se le muestra un mensaje genérico». El catálogo es la pieza que lo hace posible. (En `01-discovery.md` se citó por error como §8; la sección correcta es §10.)
- Pruebas en `tests/unit/` (ARCHITECTURE §4: «reglas de dominio»), proyecto `unit` de Vitest (TEST_PLAN §2.1).

## Modelo de datos

No aplica: no hay migraciones, tablas ni funciones nuevas. El cambio **refleja** en TypeScript, sin modificarlos, los tipos enumerados de DATA_MODEL §2, los códigos de categoría de DOMAIN_MODEL §2 (claves de `categories.code`, DATA_MODEL §3.2) y los códigos de error de DATA_MODEL §5.1. Si alguno cambia en la base de datos, C-04 debe cambiar antes en un cambio aprobado (IMPLEMENTATION_PLAN §5).

## Seguridad

- SECURITY_SPEC §6 («Mensajes de error genéricos para el usuario»): el catálogo no incluye detalle interno; un código desconocido se traduce a un mensaje genérico. No hay control SEC con id propio que cambie.
- SECURITY_SPEC §3.4: `ticket_not_found` cubre «no existe» y «no tienes permiso»; su mensaje no debe distinguirlos.
- No entra ninguna clave, entrada externa ni superficie nueva: código puro sin E/S.
- **Revisión de seguridad: no obligatoria.** No toca `supabase/**`, sesión, Server Actions, secretos ni el clasificador (`security_review: not-required` en `state.md`).

## Clasificador IA

Lo toca solo de forma indirecta: los códigos de categoría exportados aquí serán la única fuente del enumerado `categoria` del esquema de salida (AI_SPECIFICATION §4, T4-02) y del contrato C-06 (T4-01). No cambia prompt, modelo, reintentos, logs ni evaluación. Los códigos de error del clasificador (AI_SPECIFICATION §7) pertenecen a C-06, no a C-04.

## Funcionalidades afectadas

Ninguna pantalla ni comando cambia todavía: no hay interfaz ni Server Actions. Lo usarán después el tablero (RF-17, T6-04), la lista de administración (RF-20, RF-21, RF-31) y los avisos de error de las acciones (T3-10, T3-11). No hay AT existentes en el repositorio que puedan romperse; las pruebas actuales de `tests/unit/` (configuración de Vitest y Playwright de T1-04) no dependen de este código.

## Dependencias y contratos

- **Dependencias:** T1-04 (Vitest, DM-05), fusionada en `main` con el PR #5 (`e820122`). La condición de inicio de DEFINITION_OF_DONE §1 se cumple ya.
- **Contratos que usa:** ninguno.
- **Contratos que crea y congela:** **C-04** (tipos de dominio, etiquetas y catálogo de errores; IMPLEMENTATION_PLAN §5, fuentes DOMAIN_MODEL §1, §2 y DATA_MODEL §2, §5.1). Consumidores: T3-09, T3-10, T3-11, T4-01, T4-02, T6-01 y siguientes.
- **Choques con otros carriles** (MVP_SCOPE §6.5): ninguno. L1 (T2-01 en curso) escribe en `supabase/` y `tests/db/`; L3 (T1-05 y siguientes) en `package.json`, configuración y `src/server/supabase/`. Este cambio solo crea ficheros nuevos en `src/domain/` y `tests/unit/`, y no toca `package.json` ni `package-lock.json`.
- **Relación con T2-07 (seed, L3):** el seed escribe `categories.name`; si el dominio también exporta los nombres, ambos deben coincidir (pregunta 3 de discovery, DA en la especificación).

## Riesgos

| Riesgo | Aplica | Mitigación |
| --- | --- | --- |
| IR-01 (contratos que cambian con agentes en paralelo) | Sí: C-04 es la base de F3, F4 y F6. | Incluir desde el principio todos los códigos de DATA_MODEL §5.1 (IMPLEMENTATION_PLAN §6.4) y todos los enumerados de §2, para no tener que reabrir el contrato. |
| Nuevo: deriva entre el enumerado TypeScript y el de Postgres | Media probabilidad, impacto medio | Una prueba unitaria fija los valores literales de DATA_MODEL §2 y §5.1; la correspondencia con la base de datos real la comprobará una prueba DB (AI_SPECIFICATION §4), fuera de este cambio. |
| Nuevo: comparación en coma flotante en el límite del umbral (0,70) | Baja | La confianza llega como `numeric(4,3)` y se compara con `<`; TP-11 prueba 0,69, 0,699 y 0,70 exactos. |

## Skills aplicadas

- `dev-flow` y su `phases.md`: fases, plantillas y puerta.
- `.claude/rules/domain-and-services.md` y `.claude/rules/tests.md`: pureza de `src/domain/`, ids en títulos de prueba.
- `supabase-security` y `ai-classification`: no aplican como skills de fase; se comprobó en DATA_MODEL §5 y AI_SPECIFICATION §4 y §7 qué parte de su terreno toca el cambio (solo la reflejada arriba).
