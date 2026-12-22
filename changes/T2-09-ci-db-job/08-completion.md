# Cierre · T2-09 · Job de CI con base de datos

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

Cada PR y cada push a una rama distinta de `main` ejecuta ahora el job `db` (`.github/workflows/db.yml`): instala la CLI de Supabase 3.7.0, levanta la pila local en el runner, recrea el esquema y corre `npm run test:db` (22 ficheros, 52 pruebas) en unos 2 minutos y medio, solo con las claves locales de la pila. La prueba HT-30 (`scripts/harness/test/ci-db.test.ts`) vigila el texto del workflow.

## 2. Documentación actualizada

`docs/HARNESS_SPEC.md` pasa a Borrador v1.11 (§10: `db.yml` y el ruleset con `quality` y `db`; §12: HT-30 y HV-06 nuevos). `docs/TASK_BREAKDOWN.md`: ficha T2-09. README no cambia (no cambian arranque, scripts ni variables).

## 3. Trazabilidad

RNF-02 → T2-09 → AT-41 (pruebas de `tests/db/`, ejecutadas por el job) y HT-30 (texto del workflow); validación manual HV-06 (run en GitHub) y VER-09 (ruleset). TRACEABILITY_MATRIX ya cita T2-09 en RNF-02 y no necesita filas nuevas.

## 4. Estado del proyecto

Ficha T2-09 marcada como hecha, con dos criterios cumplidos y el segundo (obligatorio para fusionar) pendiente de Dani. Aporta a la red de seguridad de F2 y desbloquea T6-03 y T2-14, que dependen de este job. `changes/INDEX.md` regenerado con `index`.

**Pendiente manual (CA-7, VER-09):** tras fusionar este PR (o ya, porque el check `db` existe desde el primer run), Dani añade `db` a los checks obligatorios del ruleset de `main` (29996193), junto a `quality`, `harness-consistency` y `harness-ready`. Confirmación de Dani: pendiente.

## 5. Desviaciones

Una tarea más que en el plan aprobado: P4 (endurecer `checkDb`: `pull_request_target`, acciones ajenas, permisos anidados), nacida del hallazgo I2 del code-reviewer. No cambia criterios de aceptación. P1 tuvo un solo RED en vez de uno por grupo (M1 del revisor).

## 6. Trabajo nuevo propuesto

- Fijar `supabase/setup-cli` por SHA de commit en lugar de por `@v3` (DA-3, M2): mejora de seguridad con mantenimiento manual; valorar en T7-02 (Dependabot de acciones).
- Si el job pasa de unos 6 minutos o se vuelve inestable, cachear imágenes de Supabase o excluir contenedores (DA-2). Hoy: 2m27s.
- T2-14 (E2E en CI) debe resolver aparte las variables de entorno de Supabase ficticias para la configuración de la app.

## 7. Pull request

https://github.com/ec-dani/fusuma/pull/26 · «feat(harness): job de CI con base de datos [T2-09]»
