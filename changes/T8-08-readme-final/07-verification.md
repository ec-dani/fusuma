# Verificación y revisión · T8-08 · README final y entrega

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T8-08`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 13.2 |
| lint | `npm run lint` | ok | 24.1 |
| format | `npm run format:check` | ok | 11.7 |
| unit | `npm run test:unit` | ok | 70.3 |
| db | `npm run test:db (sin pruebas relacionadas)` | no aplica | 0 |
| e2e | `npm run test:e2e` | no aplica | 0 |
| build | `npm run build` | ok | 22.8 |
| audit | `npm audit --audit-level=high` | ok | 7.8 |
| harness-tests | `node --test (sin pruebas afectadas)` | no aplica | 0 |
| harness | `node scripts/harness/cli.ts check --change T8-08` | ok | 1.7 |

Commit verificado: `54bd17a28f52` · Árbol limpio: sí · Fecha (UTC): 2026-12-23T14:27:52Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

El README solo se puede escribir en `completion` (MVP_SCOPE §6.5), así que lo verificado aquí es el borrador `changes/T8-08-readme-final/borrador-readme.md`, que completion copia tal cual. La comprobación de que el README final coincide con el borrador se anota en `08-completion.md` §3.

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | REV-04 | Cumple en el borrador | El borrador trae las cinco secciones que hoy dicen «Pendiente (T8-08)»; las otras cuatro del entregable ya estaban en el README. Revisión de `code-reviewer` (§4) |
| CA-2 | REV-04 | Cumple | Sección «Tratamiento de la baja confianza»; umbral, señal y limpieza al corregir contrastados con el código por el revisor |
| CA-3 | REV-04 | Cumple | Tabla D-01 a D-07 y supuestos, contrastados con `analisis/03` y `analisis/04` |
| CA-4 | REV-04 | Cumple | «Qué se dejó fuera» frente a MVP_SCOPE §3 y DM-11 y frente al código en `main` (arrastre, administrador, importación web) |
| CA-5 | AT-38, AT-39 | Cumple | Cifras de T4-13 y T7-04 (ya en el README) y datos de `changes/T8-05-registro-produccion/evidencia-produccion.md`, ya en `main` (PR 56) |
| CA-6 | REV-04 | Cumple | Nota de la pausa de Supabase y texto del correo de entrega en el borrador (P3) |
| CA-7 | REV-01 | Cumple con salvedades | Historial revisado: 57 commits, uno sin id y seis cambios agrupados; lista de §10 con su evidencia en el borrador; marcarla es de completion |
| CA-8 | REV-04 | Cumple | Sin secretos ni correos del pool; lo desconocido va como pendiente. La URL pública (`https://fusuma-rho.vercel.app`) no consta en ningún fichero del repositorio: la facilitó Dani en el hilo el 23/12/2026 y debe confirmarla antes de entregar |

## 3. Definition of Done

Lista común (DoD §2) y de tipo `docs`:

- Criterios y pruebas: cumple; cada CA cita REV-04, REV-01, AT-38 o AT-39 (tabla de §2). No hay código, así que no hay pruebas automáticas nuevas: el cambio es documentación y va sin TDD (justificado en el plan).
- Pruebas no relajadas: cumple; no se toca ninguna prueba.
- Especificación y contratos: no aplica; no cambia `docs/` con contenido nuevo (solo se marcará la lista de ACCEPTANCE_TESTS §10, DA-5).
- Logs sin contenido de correos y secretos: cumple; el README y el borrador no contienen claves, contraseñas ni correos del pool.
- Gates: cumple; en verde o «no aplica» en §1 (commit `78c3e76183b9`).

## 4. Revisión de código

Veredicto: aprobado tras corregir los hallazgos

Primera pasada: «cambios necesarios», con dos bloqueantes sobre REV-01 (la base inicial sí lleva id, y faltaba el sexto cambio agrupado, T8-05) y cuatro importantes (las tareas no se citan en el cuerpo del PR sino en `changes/<id>/`; la URL pública no consta en el repositorio; «sin cambio del harness» era inexacto; tres frases de «Uso de asistentes de IA» eran demasiado absolutas). Todo corregido en el borrador, además de los menores (orden de §3.1, cita de CHG-016, nota de fuente obsoleta). El resto de afirmaciones (baja confianza, D-01 a D-07, «Qué se dejó fuera» frente al código, datos de producción, ausencia de secretos) se comprobó sin hallazgos. No se ha repetido la revisión tras las correcciones, que son de texto.

## 5. Revisión de seguridad

No aplica: cambio solo de documentación; `state.md` no exige `security_review`.

## 6. Ficheros fuera del alcance del plan

- `changes/T8-08-readme-final/borrador-readme.md`: el texto del README, escrito en un borrador porque el harness solo deja escribir `README.md` en completion (MVP_SCOPE §6.5). Ajustado en la tarea P1, sin cambiar los criterios.
- `changes/INDEX.md`, `state.md`, `05-approval.md`, `06-tdd-log.md`: los escribe el CLI.
