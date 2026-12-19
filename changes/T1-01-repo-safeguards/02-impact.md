# Impact analysis · T1-01 · Repositorio, salvaguardas y documentación base

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

- **RNF-05** (secretos solo en servidor): se verifica la parte que corresponde a T1-01, `.env*` ignorado desde el primer commit (SECURITY_SPEC §4, regla 3). El resto de RNF-05 (bundle y `NEXT_PUBLIC_`) es de T1-05 y T2-14.
- **RNF-07** (commits legibles): se verifica la plantilla de PR con «Tarea: T?-??» y la DoD §2, y que `main` solo admite fusiones por PR.
- No se crea ni modifica ningún requisito. Ningún RN ni INV afectado.

## Arquitectura

No aplica: no se toca código ni estructura de carpetas (ARCHITECTURE §4). Solo se leen `.gitignore`, `.github/pull_request_template.md`, `docs/` y `README.md`, y la configuración de GitHub.

## Modelo de datos

No aplica: ni tablas, ni funciones, ni RLS, ni migraciones.

## Seguridad

Controles que la ficha cubre (SECURITY_SPEC §10):

| Control | Criticidad | Qué se comprueba en T1-01 |
| --- | --- | --- |
| SEC-08 | Crítico | `.env*` ignorado salvo `.env.example` desde `650cff1` (§4, regla 3). El bundle es de T1-05 y T2-14. |
| SEC-09 | Crítico | Secret scanning y push protection activos en GitHub (§4, regla 5), evidencia VER-02. La parte de Vercel es de T8-04. |
| SEC-16 | Medio | Dependabot (alertas y actualizaciones de seguridad) activo (§7). `npm audit` es de T1-06. |

No entra ninguna clave, entrada externa ni superficie nueva: el cambio no modifica ningún control, solo deja la evidencia de que están activos. Aun así cita controles críticos, así que la **revisión de seguridad será obligatoria** (HARNESS_SPEC §3.3.1, `security_review`); su objeto será confirmar que la evidencia demuestra lo que dice y que no contiene ningún secreto.

Hallazgo de la comprobación previa: el ruleset `main` exige PR y prohíbe borrado y force-push, pero admite fusión con merge, squash y rebase, mientras DP-08 fija squash. No es criterio de T1-01; se anota como recomendación a Dani (fuera de alcance en 01-discovery.md).

## Clasificador IA

No aplica: no se toca el clasificador, el prompt ni el modelo.

## Funcionalidades afectadas

- Ninguna pantalla ni flujo de la aplicación.
- Cambia lo que muestran `node scripts/harness/cli.ts status`/`index` y `changes/INDEX.md`: F1 pasa de 3 a 4 tareas hechas.
- Cambia la ficha de T1-01 en TASK_BREAKDOWN (documento de registro, HARNESS_SPEC §3.3.8): casillas marcadas y línea `**Estado:**`.
- Ninguna prueba existente puede romperse; la suite del harness y CI siguen como están.

## Dependencias y contratos

- T1-01 no depende de ninguna tarea (TASK_BREAKDOWN). Condición de inicio de DEFINITION_OF_DONE §1 cumplida.
- No usa ni cambia contratos C-01 a C-10.
- Sin cambios abiertos en `changes/INDEX.md`, así que no hay choque con otra tarea en curso (IMPLEMENTATION_PLAN §6.4). Toca TASK_BREAKDOWN, que es el punto de choque habitual de los cierres; el riesgo es bajo mientras no haya otro cambio abierto.

## Riesgos

| Riesgo | Aplica | Mitigación |
| --- | --- | --- |
| R-02 (fuga de clave) | Es el riesgo que T1-01 mitiga con `.gitignore` y secret scanning | La evidencia se copia de comandos que solo devuelven estados (`enabled`/`disabled`), nunca valores; la revisa `security-reviewer`. |
| Nuevo: evidencia caducada | La configuración de GitHub puede cambiar después de registrarla | Se anota fecha y commit de cada comprobación; CI no la vuelve a comprobar (SEC-09 es manual, TEST_PLAN §4). |
| Nuevo: dar por hecha una tarea sin cumplir la DoD | El cierre se hace a posteriori de la base inicial | Cada criterio de la ficha se convierte en un CA con su comando y su salida literal en `07-verification.md`. |

## Skills aplicadas

- `dev-flow`: fases y puerta de aprobación; el cambio es de tipo `docs` porque solo registra evidencia y actualiza un documento de registro.
- `sdd-workflow`: localización de RNF-05, RNF-07, SEC-08, SEC-09, SEC-16, AT-36 y VER-02 por id en FUNCTIONAL_REQUIREMENTS, SECURITY_SPEC, ACCEPTANCE_TESTS, TEST_PLAN y TRACEABILITY_MATRIX.
- `supabase-security`: no aplica (no hay Supabase, sesión ni Server Actions); se considera solo para decidir que la revisión de seguridad sí es obligatoria por los SEC críticos.
