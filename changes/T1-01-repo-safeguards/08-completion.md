# Cierre · T1-01 · Repositorio, salvaguardas y documentación base

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

T1-01 queda cerrada en el backlog y en el harness. Sus cinco criterios ya se cumplían desde la base inicial (`650cff1`) y desde la configuración de GitHub que hizo Dani. Este cambio deja la evidencia literal en [07-verification.md](07-verification.md) §2, entre ella la de VER-02, que es la evidencia manual de SEC-09 que TEST_PLAN §4 asigna a T1-01. Ninguna salvaguarda ha cambiado.

## 2. Documentación actualizada

| Documento | Versión | Cambio |
| --- | --- | --- |
| `docs/TEST_PLAN.md` (normativo) | Borrador v1.4 | VER-09 y REV-04 en §3.2, y lista de entrega con VER-01 a VER-09 y REV-01 a REV-04 |
| `docs/TASK_BREAKDOWN.md` (registro) | Borrador v1.4 | Ficha de T1-01: `**Estado:**`, casillas marcadas y pruebas AT-36 (parte gitignore), VER-02, VER-09 y REV-04 |
| `docs/TRACEABILITY_MATRIX.md` (registro) | Borrador v1.3 | VER-09 y REV-04 en la fila de RNF-07 |

El README no cambia.

## 3. Trazabilidad

| Requisito | Tarea | Prueba | Evidencia |
| --- | --- | --- | --- |
| RNF-05, SEC-08 | T1-01 | AT-36 (parte gitignore) | 07-verification §2.1 |
| SEC-09, SEC-16 | T1-01 | VER-02 | 07-verification §2.2 |
| RNF-07 | T1-01 | VER-09 | 07-verification §2.3 |
| RNF-07 | T1-01 | REV-04 | 07-verification §2.4 y §2.5 |

En TRACEABILITY_MATRIX, la fila de RNF-07 suma VER-09 y REV-04. Las filas de SEC-08, SEC-09 y SEC-16 ya citaban T1-01 y sus pruebas, así que no cambian.

## 4. Estado del proyecto

- La ficha de T1-01 en TASK_BREAKDOWN dice `**Estado:** hecha el 19/12/2026`, con el número de PR.
- `changes/INDEX.md` se ha regenerado con `index`: F1 tiene ahora 4 tareas hechas (T1-01, T1-02, T1-09 y T1-11).
- **Hito H1** (IMPLEMENTATION_PLAN §3): T1-01 contribuye, pero H1 sigue sin cumplirse. Faltan el CI obligatorio y el esqueleto desplegado (T1-03 a T1-08 y T1-10).

## 5. Desviaciones

Ninguna respecto a lo aprobado. Hay una nota de proceso: el camino de error del comando de P1 no se repitió en verification. Se usa la ejecución de `spec-reviewer` en planning, porque el harness deniega editar ficheros `README.md`, incluso en el scratchpad, fuera de las fases de registro (HR-23). Está explicado en 07-verification §3.

## 6. Trabajo nuevo propuesto

| Propuesta | Motivo | Referencias | Quién |
| --- | --- | --- | --- |
| Limitar `allowed_merge_methods` del ruleset `main` a `["squash"]` | Hoy solo se puede fusionar con squash gracias a la configuración del repositorio. El ruleset declara los tres métodos, así que si se reactivara otro, la regla no lo impediría. | DP-08 · VER-09 · 07-verification §2.3 | Dani (configuración de GitHub, DP-16) |
| Activar `secret_scanning_non_provider_patterns` | Push protection no detecta secretos sin prefijo de proveedor, como `DEMO_PASSWORD`. Es gratis en un repositorio público. | SEC-09 · SECURITY_SPEC §4 (regla 5) · S4 de 07-verification §5 | Dani |
| Reglas de `.gitignore` para `*.key`, `*.p12`, `*.pfx`, `id_rsa*` y `service-account*.json` | Defensa adicional para ficheros de credenciales distintos de `.env*`. Hoy no hay ninguno en el historial. | SECURITY_SPEC §4 (regla 3) · S3 | Cambio `chore` (CHG) |
| Corregir las listas desfasadas de TEST_PLAN | La fila «Plataforma y no funcionales» de §5 dice «VER-01 a VER-07, REV-01, REV-02», y la lista de entrega dice «TP-01 a TP-18» aunque TP-19 existe desde T1-09. | DA-4 · TEST_PLAN §5, §7 | Cambio `docs` (CHG) |
| Que el guard HR-23 distinga los ficheros fuera del repositorio | Bloquea `sed README.md` aunque el directorio de trabajo sea una copia en el scratchpad. | HARNESS_SPEC §11 · HR-23 | Cambio `harness` (CHG) |

## 7. Pull request

[#2](https://github.com/ec-dani/fusuma/pull/2): `docs(repo): cierre de T1-01 con evidencia de salvaguardas [T1-01]`. Fusión squash; la hace Dani.
