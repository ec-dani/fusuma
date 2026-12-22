# Cierre · CHG-010 · Verificación local: solo las pruebas de base de datos de la tarea, la suite completa en la CI

> Fase 8. Documentación, trazabilidad y estado del proyecto al día.

## 1. Resumen

El gate `db` de `verify` ejecuta en local solo las pruebas de `tests/db/**` relacionadas con la rama (cierre hacia atrás por imports, con extensión opcional, `index.ts` y alias `@/`), con suite completa si se toca `supabase/**`, el arnés, el seed o la configuración, o con `--full-db`. `scripts/harness/**` ya no lo activa, `ci-db.test.ts` pasa a las pruebas ligeras del harness, y la suite completa de base de datos queda en el job `db` de la CI, obligatorio en `main`. Los permisos de `git push` y `gh pr create` no cambian.

## 2. Documentación actualizada

`docs/HARNESS_SPEC.md` v1.15 (§6, §6.2, §12 con HT-36, HT-37 y HV-10), `docs/TEST_PLAN.md` v1.11 (REV-03), `docs/DEFINITION_OF_DONE.md` v1.5 (§2.5), la skill `verification` y `CLAUDE.md`. Sin cambios en README.

## 3. Trazabilidad

CA-1 a CA-4 → P1 y P5 → HT-36 (`units.test.ts`). CA-5 a CA-7 → P2 y P3 → HT-37 (`flow.test.ts`). CA-8 → P3 → HT-37. CA-9 y CA-10 → P4 → REV-03 y HV-10 (manual en el PR). `docs/TRACEABILITY_MATRIX.md` no se toca: no hay RF, RN ni AT nuevos.

## 4. Estado del proyecto

No es una tarea de TASK_BREAKDOWN ni cierra un hito de IMPLEMENTATION_PLAN §3; `changes/INDEX.md` regenerado con `index`.

## 5. Desviaciones

Tres. (1) P3 pasó de «TDD obligatorio» a «no aplica»: el parseo de `--full-db` y la rama `fullDb` salieron en P2 al compartir `gateSpecs`, así que no había RED posible; sus pruebas confirman CA-7 y CA-8. (2) Se añadió P5 por un bloqueante del `code-reviewer` (los imports de directorio como `@/server/config` lanzaban EISDIR en el lector real); no cambia criterios. (3) La integración de `main` tuvo que ser posterior a la aprobación porque el hook de commit (HC-06) rechaza un merge con código de `main` antes de `implementation`; no cambió criterios. La prueba de integración de P5 en `flow.test.ts` que citaba el plan no se escribió (ver §6).

## 6. Trabajo nuevo propuesto

1) Cerrar los huecos del disparador del gate `db` (I1 de la revisión): `src/domain/**` y los ficheros de configuración no son disparadores y `--full-db` sin disparador no ejecuta nada; exige tocar CA-5 y la tabla de §6.2, así que es un cambio aparte si Dani lo quiere. 2) Prueba de integración en `flow.test.ts` de que `verify` usa `readFileIfFile` (M6). 3) HC-09 relajado (DA-4) e `INDEX.md` solo en `main` (DA-5), como cambios aparte. 4) Requisito de Dani: `db` ya es check obligatorio del ruleset (verificado el 22/12/2026); confirmar que `harness-consistency` también lo es tras CHG-009 (DA-8).

## 7. Pull request

Pendiente: se abre con permiso expreso de Dani. Título previsto: `ci(harness): verify local solo con las pruebas de base de datos de la tarea [CHG-010]`.
