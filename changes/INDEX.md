# Índice de cambios

> Generado por `node scripts/harness/cli.ts index` a partir de `changes/*/state.md` y de `docs/TASK_BREAKDOWN.md`. No se edita a mano: el CLI lo regenera en cada cambio de estado. Si choca al integrar `main`, se resuelve regenerándolo.

## Cambios abiertos

| Cambio | Título | Tipo | Fase | Tarea en curso | Bloqueo | Rama |
| --- | --- | --- | --- | --- | --- | --- |
| [CHG-004](CHG-004-harness-ligero/state.md) | Harness ligero: dos niveles de tarea y una sola aprobación | harness | completion | — | — | `chg-004-harness-ligero` |
| [CHG-007](CHG-007-consolidacion-harness-ligero/state.md) | Consolidar harness ligero: HR-47 y estado de carriles | docs | completion | — | — | `chg-007-consolidacion-harness-ligero` |
| [T8-08](T8-08-readme-final/state.md) | README final y entrega | docs | verification | — | — | `t8-08-readme-final` |

## Cambios cerrados

| Cambio | Título | Fase final | PR |
| --- | --- | --- | --- |
| [CHG-001](CHG-001-mvp-scope/state.md) | Alcance del MVP y ajustes del backlog | done | #3 |
| [CHG-002](CHG-002-worktree-mvp-alignment/state.md) | Alinear CLAUDE.md y skills con DM-08 y una sola convención de worktrees | done | #4 |
| [CHG-005](CHG-005-reverificar-tras-main/state.md) | Reverificar un cambio en completion tras integrar main | done | https://github.com/ec-dani/fusuma/pull/9 |
| [CHG-006](CHG-006-reverificar-desde-done/state.md) | Reverificar un cambio en done con el PR sin fusionar | done | https://github.com/ec-dani/fusuma/pull/12 |
| [CHG-008](CHG-008-ci-lint-format/state.md) | CI: lint, format:check y typecheck en cada push y PR | done | #19 |
| [CHG-009](CHG-009-verify-local-rapido/state.md) | Verificación local rápida: la suite completa del harness pasa a la CI | done | https://github.com/ec-dani/fusuma/pull/33 |
| [CHG-010](CHG-010-verify-db-de-la-tarea/state.md) | Verificación local: solo las pruebas de base de datos de la tarea, la suite completa en la CI | done | https://github.com/ec-dani/fusuma/pull/38 |
| [CHG-011](CHG-011-harness-concurrencia-eventos/state.md) | CI: la concurrencia del workflow harness distingue push y pull request | done | https://github.com/ec-dani/fusuma/pull/31 |
| [CHG-013](CHG-013-reparto-recortes-entrega/state.md) | Reparto para la entrega: recortes del MVP y dependencias de T8 | done | https://github.com/ec-dani/fusuma/pull/45 |
| [CHG-014](CHG-014-proveedor-openai-filtro/state.md) | Fijar OpenAI en el Gateway y tratar el filtro de contenido como refused | done | https://github.com/ec-dani/fusuma/pull/50 |
| [CHG-015](CHG-015-permisos-service-role-tablas/state.md) | Permisos mínimos de service_role sobre las tablas | done | https://github.com/ec-dani/fusuma/pull/51 |
| [CHG-016](CHG-016-rediseno-interfaz/state.md) | Rediseño de la interfaz y arrastre en el tablero | done | https://github.com/ec-dani/fusuma/pull/54 |
| [T1-01](T1-01-repo-safeguards/state.md) | Repositorio, salvaguardas y documentación base | done | #2 |
| [T1-03](T1-03-lint-arquitectura/state.md) | Lint, formato y reglas de arquitectura | done | https://github.com/ec-dani/fusuma/pull/17 |
| [T1-04](T1-04-test-infra/state.md) | Infraestructura de pruebas | done | #5 |
| [T1-05](T1-05-config-validada/state.md) | Configuración validada y `.env.example` | done | https://github.com/ec-dani/fusuma/pull/8 |
| [T1-06](T1-06-ci-pipeline/state.md) | Pipeline de CI | done | https://github.com/ec-dani/fusuma/pull/20 |
| [T1-07](T1-07-security-headers/state.md) | Cabeceras de seguridad | done | https://github.com/ec-dani/fusuma/pull/22 |
| [T1-09](T1-09-harness-kit/state.md) | Guía para agentes en el repositorio | done | #1 |
| [T1-10](T1-10-pool-emails/state.md) | Fichero del pool y su esquema | done | https://github.com/ec-dani/fusuma/pull/15 |
| [T2-01](T2-01-supabase-local-esquema-base/state.md) | Supabase local, tipos enumerados, profiles y categories | done | https://github.com/ec-dani/fusuma/pull/11 |
| [T2-04](T2-04-supabase-tablas-tickets-rls/state.md) | Tablas tickets y ticket_events, esquema private y RLS | done | #18 |
| [T2-07](T2-07-seed-arnes-pruebas-db/state.md) | Script de seed | done | https://github.com/ec-dani/fusuma/pull/23 |
| [T2-09](T2-09-ci-db-job/state.md) | Job de CI con base de datos | done | https://github.com/ec-dani/fusuma/pull/26 |
| [T2-11](T2-11-sesion-clientes-guardas/state.md) | Clientes de Supabase y guardas de sesión | done | https://github.com/ec-dani/fusuma/pull/29 |
| [T3-01](T3-01-domain-types/state.md) | Tipos y reglas puras del dominio | done | #10 |
| [T3-02](T3-02-funciones-usuario-mover-corregir-alta/state.md) | Funciones move_ticket, mark_ticket_seen, correct_ticket_category y create_manual_ticket | done | https://github.com/ec-dani/fusuma/pull/30 |
| [T3-06](T3-06-db-import-summary-categories/state.md) | Función de sistema `import_email_tickets` | done | https://github.com/ec-dani/fusuma/pull/27 |
| [T3-07](T3-07-funciones-sistema-clasificacion/state.md) | Funciones de sistema `apply_ticket_classification` y `record_classification_failure` | done | https://github.com/ec-dani/fusuma/pull/28 |
| [T3-09](T3-09-consultas-lectura/state.md) | Consultas de lectura | done | https://github.com/ec-dani/fusuma/pull/35 |
| [T3-10](T3-10-acciones-usuario-mover-corregir-alta/state.md) | Server Actions de mover y marcar como visto | done | https://github.com/ec-dani/fusuma/pull/34 |
| [T4-01](T4-01-classifier-contract/state.md) | Contrato del clasificador | done | https://github.com/ec-dani/fusuma/pull/13 |
| [T4-02](T4-02-classifier-schema/state.md) | Esquema de salida y normalización | done | https://github.com/ec-dani/fusuma/pull/16 |
| [T4-05](T4-05-classifier-real-logs-factory/state.md) | Clasificador real sobre AI SDK y traducción de errores | done | https://github.com/ec-dani/fusuma/pull/24 |
| [T4-06](T4-06-classifier-retry-fake-prompt/state.md) | Política de reintentos | done | https://github.com/ec-dani/fusuma/pull/21 |
| [T4-09](T4-09-classifier-synthetic-cases/state.md) | Conjunto sintético de 32 casos | done | https://github.com/ec-dani/fusuma/pull/25 |
| [T4-10](T4-10-eval-classifier/state.md) | Script de evaluación `eval:classifier` | done | https://github.com/ec-dani/fusuma/pull/32 |
| [T4-12](T4-12-modelo-gateway/state.md) | Elección del modelo (D-07) | done | https://github.com/ec-dani/fusuma/pull/42 |
| [T4-13](T4-13-validacion-sintetico/state.md) | Primera validación con el conjunto sintético | done | https://github.com/ec-dani/fusuma/pull/52 |
| [T5-02](T5-02-servicio-importacion-acciones/state.md) | Servicio de importación | done | https://github.com/ec-dani/fusuma/pull/37 |
| [T5-03](T5-03-import-emails-cli/state.md) | CLI `import:emails` | done | https://github.com/ec-dani/fusuma/pull/40 |
| [T5-06](T5-06-guarda-importacion-clasificador-falso/state.md) | El script de importación rechaza el clasificador falso fuera de local | done | https://github.com/ec-dani/fusuma/pull/49 |
| [T6-01](T6-01-layout-autenticado-y-login/state.md) | Layout autenticado y utilidades de presentación | done | https://github.com/ec-dani/fusuma/pull/39 |
| [T6-03](T6-03-ci-e2e-y-bundle/state.md) | Arnés E2E y job de CI | done | https://github.com/ec-dani/fusuma/pull/36 |
| [T6-04](T6-04-pantallas-lectura/state.md) | Tablero de solo lectura | done | https://github.com/ec-dani/fusuma/pull/41 |
| [T6-05](T6-05-mover-tarjetas-menu/state.md) | Mover tarjetas con arrastre, teclado y actualización optimista | done | https://github.com/ec-dani/fusuma/pull/47 |
| [T6-06](T6-06-detalle-ticket-y-correccion-categoria/state.md) | Detalle del ticket | done | https://github.com/ec-dani/fusuma/pull/43 |
| [T6-07](T6-07-reintentar-clasificacion/state.md) | Acciones del detalle: estado y reintentar | done | https://github.com/ec-dani/fusuma/pull/46 |
| [T6-12](T6-12-formulario-alta-manual/state.md) | Formulario de alta manual | done | https://github.com/ec-dani/fusuma/pull/44 |
| [T7-04](T7-04-validacion-pool-ensayo/state.md) | Validación con el pool (AT-39) | done | https://github.com/ec-dani/fusuma/pull/55 |
| [T8-01](T8-01-supabase-produccion-y-migraciones/state.md) | Supabase de producción y migraciones (T8-01 y T8-02) | done | https://github.com/ec-dani/fusuma/pull/53 |
| [T8-04](T8-04-region-vercel-produccion/state.md) | Configuración de Vercel para producción | done | — |
| [T8-05](T8-05-registro-produccion/state.md) | Despliegue de producción | done | https://github.com/ec-dani/fusuma/pull/56 |

## Progreso del backlog

| Fase | Tareas | Hechas | En curso |
| --- | --- | --- | --- |
| F1. Foundation & tooling | 11 | 11 (T1-01, T1-02, T1-03, T1-04, T1-05, T1-06, T1-07, T1-08, T1-09, T1-10, T1-11) | 0 |
| F2. Database & authentication | 14 | 14 (T2-01, T2-02, T2-03, T2-04, T2-05, T2-06, T2-07, T2-08, T2-09, T2-10, T2-11, T2-12, T2-13, T2-14) | 0 |
| F3. Ticket domain | 12 | 10 (T3-01, T3-02, T3-03, T3-05, T3-06, T3-07, T3-08, T3-09, T3-10, T3-11) | 0 |
| F4. AI classification | 13 | 13 (T4-01, T4-02, T4-03, T4-04, T4-05, T4-06, T4-07, T4-08, T4-09, T4-10, T4-11, T4-12, T4-13) | 0 |
| F5. Email import pipeline | 6 | 6 (T5-01, T5-02, T5-03, T5-04, T5-05, T5-06) | 0 |
| F6. Frontend | 13 | 11 (T6-01, T6-02, T6-03, T6-04, T6-05, T6-06, T6-07, T6-08, T6-09, T6-10, T6-12) | 0 |
| F7. Integration & quality | 5 | 2 (T7-04, T7-05) | 0 |
| F8. Production deployment | 9 | 7 (T8-01, T8-02, T8-03, T8-04, T8-05, T8-06, T8-07) | 1 (T8-08) |
| F9. Opcionales (C) | 3 | 0 | 0 |
