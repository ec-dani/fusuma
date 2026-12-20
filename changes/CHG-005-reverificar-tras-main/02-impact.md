# Impact analysis · CHG-005 · Reverificar un cambio en completion tras integrar main

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

- HARNESS_SPEC §3.2 (máquina de fases): hoy `back` solo admite `verification → implementation`. El cambio añade una transición de vuelta desde `completion` a `verification`. HR-03 se mantiene: la fase solo la cambia el CLI.
- HARNESS_SPEC §4.3 y HC-06: la aprobación no cambia; el cambio hace cumplible lo que §4.3 ya promete («no la invalidan un rebase o un merge de `main`… `back` tampoco la toca»).
- HC-09 (HARNESS_SPEC §5): su regla no se relaja. Solo cambia el texto de ayuda cuando falla en `completion`, para señalar el camino nuevo.
- HC-01: el historial de un cambio que vuelve de `completion` a `verification` debe seguir siendo válido.
- §6 (tabla de comandos): la fila de `back` cambia.
- §6.2 (`verify`): sin cambios; sigue ejecutándose solo en `verification`.
- §7 (hook de escritura, HT-24): en `verification` ya se permiten `07-verification.md` y `08-completion.md` (zona `change-close`), así que no hace falta tocar zonas. Los documentos de registro (TASK_BREAKDOWN, TRACEABILITY_MATRIX, README) se deniegan en `verification`, lo que es correcto: ya se escribieron en `completion` y no se tocan al reverificar.
- HR-08: las guardas siguen fallando en cerrado; no se añade ninguna excepción a HC-09.
- No aplica a RF, RNF, RN ni INV del producto: el cambio es del harness.

## Arquitectura

- Capas tocadas: `scripts/harness/lib/model.ts` (tabla `TRANSITIONS`), `scripts/harness/cli.ts` (`cmdBack`, texto de ayuda), `scripts/harness/lib/checks.ts` (mensajes de HC-09) y `scripts/harness/lib/status.ts` si la acción siguiente de `completion` debe mencionarlo. Pruebas en `scripts/harness/test/`.
- `08-completion.md` se conserva: `transition` solo crea el artefacto de la fase destino si no existe (`cli.ts`, función `transition`), así que al volver a `completion` no se sobrescribe.
- No aplica a ARCHITECTURE §4 ni a ninguna AD del producto.

## Modelo de datos

No aplica: no toca Supabase, migraciones ni RLS.

## Seguridad

No aplica a ningún SEC del producto. Dentro del harness, el riesgo es abrir un atajo que deje pasar un bloque de gates antiguo; el diseño lo evita obligando a `verify` sobre el `HEAD` integrado (HC-09 intacta). `security_review` no es obligatoria: no toca rutas de `SENSITIVE_GLOBS` ni un SEC crítico.

## Clasificador IA

No aplica: no toca el clasificador.

## Funcionalidades afectadas

- Comando `back <id>`: desde `completion` lleva a `verification`; desde `verification`, igual que hoy. Desde cualquier otra fase sigue fallando con HC-01.
- Mensajes de HC-09 en `completion`: indican `back <id>` y `verify <id>` en lugar de solo «vuelve a ejecutar `verify`», que hoy es imposible en esa fase.
- Pruebas existentes que deben seguir en verde: toda la suite TP-19 (HT-01 a HT-26), en especial HT-02 (recorrido de fases), HT-24 (escrituras por fase) y los casos de HC-09.
- Documentación para agentes que describe `back`: skill `dev-flow` (tabla «Después de la aprobación» y «Cambios de rumbo»), skill `verification` si la cita, `docs/process/DEV_FLOW.md` y `CLAUDE.md` si describen el rebase en `completion`. Se revisan con `grep` en la especificación y se alinean (HV-03).

## Dependencias y contratos

- Depende de CHG-004, ya fusionado en `main` (0a407ca).
- No usa ni cambia contratos C-01 a C-10.
- Desbloquea T2-01 y T3-01, en `completion` en sus worktrees. Para usarlo deberán integrar `main` con este cambio; eso es trabajo de sus propias sesiones.
- Posible choque: la rama `chg-003-docs-version-lanes` (no fusionada) también toca `docs/HARNESS_SPEC.md`. Si se fusiona antes, este cambio se rebasa y ajusta su versión en la línea `Estado`.

## Riesgos

- Nuevo: usar `back` desde `completion` para algo distinto de reverificar (por ejemplo, editar criterios). Mitigación: los criterios siguen protegidos por HC-06 y `reopen`; en `verification` las zonas de escritura son las de hoy.
- Nuevo: la revisión de `code-reviewer` queda sobre un diff anterior a la integración. Mitigación: decisión abierta en la especificación con propuesta.
- HR-44 (coste de las reglas): se resuelve con el menor cambio posible, una transición más en un comando existente.

## Skills aplicadas

- `dev-flow`: recorrido de fases, cambios de rumbo y límites de `back` y `reopen`.
- `sdd-workflow`: citar HARNESS_SPEC por sección e id; la especificación subirá la versión de HARNESS_SPEC por ser un cambio `harness`.
- No aplican `supabase-security` ni `ai-classification`.
