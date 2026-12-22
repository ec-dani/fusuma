# Impact analysis · T3-06 · Importación de sistema, resumen y correspondencia de categorías

> Fase 2. Qué toca el cambio, con ids y secciones concretas.

## Requisitos

| Id | Cómo lo toca |
| --- | --- |
| RF-03 | Lo cumple: `ON CONFLICT (source, external_id) DO NOTHING`; AT-02 y AT-03 con el pool completo. |
| RF-01 · RF-04 · RF-05 | Lo cumple en la parte de base de datos: se guarda el correo original completo y entra como `pending`. |
| RF-22 | Lo cumple en la parte de datos: la vista `ticket_summary`. |
| RF-08 | Lo apoya: AT-42 compara el enumerado del esquema con `categories`. |
| SEC-01 · SEC-03 | La función de sistema no la puede ejecutar ningún JWT de usuario; la vista aplica el RLS de quien consulta. |
| INV-06 · INV-08 | Un evento `created` por ticket nuevo, en la misma sentencia; las omitidas no insertan evento. |

Ningún requisito cambia ni queda en riesgo.

## Arquitectura

- DATA_MODEL §8 paso 4 (operaciones de sistema) y paso 5 (vistas): dos migraciones nuevas, una por tarea (DP-02); ninguna migración fusionada se edita.
- ARCHITECTURE §7 (importación): `T->>DB: import_email_tickets(lote) [cliente de sistema]`; el cliente lo pone T5-02.
- Nada en `src/` salvo lo que lee la prueba AT-42.

## Modelo de datos

- **Función nueva** `public.import_email_tickets(p_emails jsonb)` (C-05, DATA_MODEL §5.2). Define la forma del lote y de la respuesta; el contrato lo congela este cambio (DA-1, DA-2).
- **Vista nueva** `public.ticket_summary` (DATA_MODEL §4), con `security_invoker = true`.
- Ninguna tabla, columna ni restricción cambia.

## Seguridad

- SECURITY DEFINER con `SET search_path = ''` y nombres cualificados; `EXECUTE` solo para `service_role`, revocado de `public`, `anon` y `authenticated` (SECURITY_SPEC §3.4, DoD §3.1). TP-04 audita el catálogo.
- La vista: `security_invoker = true`; `SELECT` solo para `authenticated`; nada para `anon`.
- La función no lee `auth.uid()`: el actor del evento `created` es nulo (sistema).
- El lote es un `jsonb` que viene de un fichero: se trata como dato, nunca se concatena en SQL dinámico (no hay `EXECUTE`).
- **Revisión de seguridad: obligatoria** (`supabase/**`).

## Clasificador IA

No aplica: T4-11 solo lee el esquema de salida (`classifierOutputSchema`) y no lo cambia.

## Funcionalidades afectadas

Ninguna pantalla. Consumidores: T5-02, T5-03, T5-04 (importación), T3-09, T6-10 (resumen). Contratos que crea: C-05 (forma de `import_email_tickets`) y la forma de `ticket_summary` para C-08.

## Dependencias y contratos

- **Dependencias en `main`:** T2-10 (arnés de pruebas DB y seed), T2-08 (factoría y clientes), T4-02 (esquema), T2-04 a T2-06 (tablas, RLS y privilegios).
- **Contratos que usa:** C-01, C-02, C-04. **Crea:** el de `import_email_tickets` dentro de C-05 y la forma de la vista (C-08).
- **Choques con otros carriles:** L1 hace T3-02 a T3-05 y T3-07 con migraciones propias: nombres con marca de tiempo distinta, sin tocar las mismas funciones. Cada migración es un fichero independiente.

## Riesgos

| Riesgo | Aplica | Mitigación |
| --- | --- | --- |
| Dos importaciones simultáneas del mismo lote se bloquean entre sí. | Sí | Un solo `INSERT … ON CONFLICT DO NOTHING` con el lote ordenado por `external_id`, así el orden de bloqueo es el mismo; AT-03 lo prueba. |
| Un correo mal formado hace fallar todo el lote. | Sí | Decisión DA-2: el lote es atómico; T5-02 valida el fichero antes de llamar (C-10). |
| El resumen revela filas ajenas. | Baja | `security_invoker = true`; AT-31 con Lucía. |
| Prueba AT-42 que pasa siempre. | Baja | Mutación manual registrada en `07-verification.md`. |

## Skills aplicadas

`dev-flow`; `supabase-security` (§1 a §5); `tdd-workflow`; `ai-classification`: no aplica.
