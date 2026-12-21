# Especificación · CHG-007 · Consolidar harness ligero: HR-47 y estado de carriles

> Nivel ligero (docs/HARNESS_SPEC.md §3.6): un solo fichero con lo que debe cumplir el cambio y las tareas para hacerlo.

## 1. Objetivo

Dejar escrito en HARNESS_SPEC HR-47 el riesgo residual que Dani aceptó en CHG-004 (editar el plan tras la aprobación permite pasar una tarea a «TDD: no aplica» o cambiar su `Comando`), y fijar como DA-9 resuelta. Es lo único que este cambio toca; el resto del trabajo pendiente de CHG-004 va como trabajo nuevo.

## 2. Criterios de aceptación

| Id | Criterio | Prueba | Nivel |
| --- | --- | --- | --- |
| CA-1 | Dado HARNESS_SPEC, cuando se lee HR-47, entonces dice que editar el plan tras la aprobación puede cambiar el flag `TDD:` o el `Comando` de una tarea, que Dani lo aceptó como riesgo residual (CHG-004) y que lo compensan `code-reviewer`, la revisión de Dani en el PR y HC-08. | REV-03 | REV |
| CA-2 | Dada la línea `Estado` de HARNESS_SPEC, cuando se lee, entonces sube a v1.8 con la fecha y este cambio, y `check` no da HC-16. | `node scripts/harness/cli.ts check` | REV |

## 3. Tareas

### P1 · Anotar el riesgo residual en HR-47

- **Depende de:** —
- **Ficheros:** `docs/HARNESS_SPEC.md`
- **Pruebas:** REV-03
- **Comando:** `node scripts/harness/cli.ts check`
- **TDD:** no aplica — cambio solo de documentación normativa
- **DoD:** §2.1
- **Hecho cuando:** HR-47 recoge el riesgo, la versión sube a v1.8 y `check` pasa

## 4. Fuera de alcance

- Endurecer HC-01 para `level: full` y HC-21 si falta `SECURITY_SPEC.md`, y reconocer `node:test` en el registro TDD: son trabajo nuevo en un cambio `harness` aparte (CHG-004 `08-completion.md` §6).
- Unir las líneas `Estado` de los carriles T1-05, T2-01 y T3-01: se hace cuando cada carril se fusione.

## 5. Documentos de especificación afectados

| Documento | Versión anterior | Versión nueva | Cambio |
| --- | --- | --- | --- |
| `docs/HARNESS_SPEC.md` | v1.7 | v1.8 | HR-47 recoge el riesgo residual aceptado |

## 6. Decisiones abiertas

Ninguna.
