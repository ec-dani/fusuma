# Verificación y revisión · T6-06 · Detalle del ticket

> Fase 7. Demostrar que el cambio está terminado. Cada afirmación con su evidencia.

## 1. Quality gates

Resultado de `node scripts/harness/cli.ts verify T6-06`. El bloque lo escribe el CLI.

<!-- harness:gates:start -->
| Gate | Comando | Resultado | Duración (s) |
| --- | --- | --- | --- |
| typecheck | `npm run typecheck` | ok | 15.5 |
| lint | `npm run lint` | ok | 18.5 |
| format | `npm run format:check` | ok | 5.9 |
| unit | `npm run test:unit` | ok | 47.3 |
| db | `npm run test:db (sin pruebas relacionadas)` | no aplica | 0 |
| e2e | `npm run test:e2e` | ok | 30.2 |
| build | `npm run build` | ok | 15.4 |
| audit | `npm audit --audit-level=high` | ok | 4.3 |
| harness-tests | `node --test (sin pruebas afectadas)` | no aplica | 0 |
| harness | `node scripts/harness/cli.ts check --change T6-06` | falla | 2.8 |

Commit verificado: `5c9299be76fd` · Árbol limpio: sí · Fecha (UTC): 2026-12-22T22:24:54Z
<!-- harness:gates:end -->

## 2. Criterios de aceptación

Todas las pruebas U corren en el gate `unit`; las E2E, con `npm run test:e2e:db -- <spec>` contra la base local (candado de la base), y su resultado queda en `note` de `06-tdd-log.md` (P8: 5 pasan; P9: 4 pasan). Commit de código: el que indica el bloque de §1.

| CA | Prueba | Resultado | Evidencia |
| --- | --- | --- | --- |
| CA-1 | AT-22 `ticket-detail-view.test.ts` | pasa | gate unit |
| CA-2 | AT-37 `ticket-detail-view.test.ts`, `ticket-history.test.ts`; AT-37 E2E `ticket-detail.spec.ts` | pasa | gate unit; E2E P8 |
| CA-3 | AT-22 `format.test.ts`, `ticket-detail-view.test.ts` | pasa | gate unit |
| CA-4 | AT-22 `ticket-history.test.ts`; AT-22 E2E | pasa | gate unit; E2E P8 |
| CA-5 | AT-22 `ticket-page.test.ts`; AT-22 E2E (404 uniforme: ajeno, inexistente y no UUID) | pasa | gate unit; E2E P8 |
| CA-6 | TP-16 `mark-seen.test.ts`, `ticket-detail-view.test.ts` | pasa | gate unit |
| CA-7 | TP-16 y AT-18 E2E `ticket-detail.spec.ts` (precarga no quita la marca, abrir sí con `expect.poll`; el administrador no la quita) | pasa | E2E P8 |
| CA-8 | AT-22 `ticket-actions.test.ts` | pasa | gate unit |
| CA-9 | AT-15 `category-correction-view.test.ts`, `ticket-actions.test.ts`; AT-16 (P10: cancelar con la petición en curso) | pasa | gate unit |
| CA-10 | AT-15 `category-correction-view.test.ts` (`runCorrection`, aviso `role="alert"`) | pasa | gate unit |
| CA-11 | AT-16 `category-correction-view.test.ts`; AT-16 E2E `category-correction.spec.ts` (teclado, Escape, foco, Cancelar, opciones) | pasa | gate unit; E2E P9 |
| CA-12 | AT-15 E2E `category-correction.spec.ts` (categoría, responsable y evento tras corregir) | pasa | E2E P9 |
| CA-13 | AT-22 `ticket-detail-view.test.ts` | pasa | gate unit |

## 3. Definition of Done

### §2 Lista común

- Alcance: cumple. Los 13 CA de `03-spec.md`; sin migraciones ni cambios en `src/server/**`. `docs/ARCHITECTURE.md` §4 (línea `components/`) listado en la §7 de la especificación con versión `pendiente`.
- Calidad: cumple. Typecheck, lint y formato en verde (§1); sin `any` ni `console`; sin dependencias nuevas; identificadores en inglés y textos en español.
- Pruebas: cumple. Cada prueba empieza por su id; hay caminos de error (404, fallos de acción, `read_failed`, cancelar en curso); ninguna prueba existente tocada; ninguna usa el modelo real ni secretos.
- Seguridad: cumple. Revisión de seguridad aprobada (§5); sin secretos ni logs con contenido de correos; los errores al usuario son los del catálogo.
- Integración: PR con la plantilla y CI en verde pendientes del cierre; el revisor es un subagente distinto del implementador (§4, §5).

### §3.4 Interfaz

- Textos en español y fechas en Europe/Madrid (`formatDateTime`): cumple (AT-22 U comprueba 13:00 y 14:00 en invierno y verano).
- Teclado, etiquetas, foco visible y contraste: cumple. Comprobado con E2E AT-16 (Enter abre el modal, Tab mantiene el foco dentro, Escape cierra y el foco vuelve al botón) y por revisión de código: `label` con `htmlFor`, `fieldset` con `legend`, `dialog` con `aria-labelledby`, clases `focus-visible:outline-2` en todos los controles, colores `blue-800` sobre blanco y `neutral-700` sobre blanco (contraste superior a 4,5:1). No se midió con una herramienta automática.
- axe (TP-08): no exigible en el MVP (T7-03 fuera, DM-03).
- Estados de carga, vacío y error: error de lectura a `error.tsx`, ticket ausente a 404, fallo de acción en un aviso `role="alert"`; el historial siempre tiene al menos el evento de creación. No hay `loading.tsx`: el detalle es una sola lectura del servidor.
- Sin HTML del usuario interpretado: cumple (AT-37 U y E2E; sin `dangerouslySetInnerHTML`).
- Acciones del rol: el selector solo se muestra al administrador y en tickets clasificados; no es barrera de seguridad, la acción exige `requireAdmin`.
- Botón deshabilitado en curso: cumple («Corregir categoría», «Confirmar» y, tras P10, «Cancelar»).
- AT E2E: AT-15, AT-16, AT-18, AT-22, AT-37 y TP-16 en `tests/e2e-db/` (P8 y P9).

## 4. Revisión de código

Veredicto de code-reviewer: aprobado, sin bloqueantes.

- I1 (importante, resuelto): Cancelar y Escape con la petición en curso volvían a habilitar el envío. Corregido con TDD en P10 (reductor y botón Cancelar deshabilitado con `pending`); RED #24 y GREEN #25 en `06-tdd-log.md`, y verify repetido sobre el código final.
- I2 (importante, aceptado): el mock de configuración de `ticket-page.test.ts` tenía una forma errónea (`lowConfidenceThreshold` suelto) y no detectó el fallo de tipos que sí encontró `typecheck`; corregido en 87392ef. La prueba comprueba el valor 0,7 pasado a `getTicketDetail`; la forma real de `AppConfig` la cubre el typecheck de la página. Anotado con `note`.
- O1 (rellenar 07): hecho. O2 (ficheros fuera del plan): ver §6. O3 (`note` de P8 y P9): hecho. O4 (`key={line}` en el historial): no cambia nada, las líneas de un evento son distintas.

## 5. Revisión de seguridad

Veredicto de security-reviewer: aprobado, sin bloqueantes ni importantes (`security_review: required`, SEC-11 crítico).

- Cuerpo, asunto, remitente, motivo e historial como texto de React; sin `dangerouslySetInnerHTML`; el único enlace tiene destino fijo.
- Lectura con el cliente de usuario y el mismo 404 para id inválido, ausente o ajeno (SEC-06).
- Marca de visto (IR-07) solo al montar en el navegador y solo para el responsable; la función SQL devuelve `false` al administrador.
- El selector es UX; la autorización real es `requireAdmin` más `private.is_admin()` en SQL.
- S1 (menor): comprobar a mano que `error.tsx` no muestra el mensaje interno en producción; no está en el diff (T6-01) y se anota como seguimiento.

## 6. Ficheros fuera del alcance del plan

- `changes/INDEX.md`, `changes/T6-06-detalle-ticket-y-correccion-categoria/*`: los escribe el CLI o son artefactos del cambio.
- `docs/ARCHITECTURE.md`: actualizado en §4 (línea `components/`), listado en la §7 de la especificación con versión `pendiente`.
- Ninguno más: todo `src/` y `tests/` coincide con los ficheros de P1 a P10.
