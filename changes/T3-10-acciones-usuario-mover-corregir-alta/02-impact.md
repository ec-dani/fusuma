# Impact analysis · T3-10 · Server Actions de usuario: mover, marcar visto, corregir categoría y alta manual

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

- **Cumple:** RF-18 (mover), RF-35 (el administrador mueve cualquier ticket), RF-36 (marca «Reasignado» que quita quien actúa), RF-24, RF-33 y RF-34 (corregir con opción de Resuelto), RF-05, RF-12 y RF-23 (alta manual sin categoría y con límites), SEC-06, SEC-07, SEC-14 y SEC-15.
- **Pone en riesgo:** RF-12 si la acción aceptara un campo de categoría; RN/INV de la base de datos si una acción usara la clave secreta para saltarse la función. Se mitigan con Zod estricto (sin campos extra) en `moveTicket`, `markTicketSeen` y `correctTicketCategory`, con un esquema del alta que toma solo sus cuatro campos (ignora `category` y los `$ACTION_*` de Next), y con el cliente de usuario en las tres acciones de comando.
- **No cambia** ningún requisito ni criterio: implementa tres fichas ya aprobadas.

## Arquitectura

- **AD aplicadas:** ARCHITECTURE §5.3 y §5.4 (la acción llama a la función con el cliente de usuario) y §6 (cada acción vuelve a comprobar sesión y rol); AD-06 y AD-07 para la clasificación del alta (servicio de T5-01 con clasificador inyectado).
- **Carpetas (§4):** `src/server/actions/` (un fichero por tarea, IMPLEMENTATION_PLAN §6.4), sin Next en `src/domain/` ni `src/server/tickets/`. Las acciones son la capa que importa Next (`next/cache`).
- **Reglas de importación:** las acciones usan `requireUser` y `requireAdmin` de `src/server/supabase/session.ts`; el tipo de resultado compartido y la traducción de errores usan `src/domain/errors.ts` (C-04).

## Modelo de datos

No aplica: no hay tablas, columnas, políticas ni migraciones nuevas. Solo se llaman `move_ticket`, `mark_ticket_seen`, `correct_ticket_category` y `create_manual_ticket` (C-05, DATA_MODEL §5.1) con el cliente de usuario.

## Seguridad

- **Controles:** SEC-06 (crítico; sesión con `getClaims` y rol de `profiles` antes de nada), SEC-07 (crítico; el alta usa el cliente de sistema solo después de `requireAdmin`, para clasificar), SEC-14 (errores genéricos, detalle al log), SEC-15 (validación con Zod en la acción y en la base de datos), SEC-13 (el log no lleva asunto ni cuerpo del alta).
- **Superficie nueva:** sí, las Server Actions son entradas externas (POST). Entra la clave secreta en T5-05 (clasificar tras crear). **Revisión de seguridad obligatoria** (`security_review: required`): HC-21 y SEC críticos.

## Clasificador IA

El alta manual encadena el servicio de T5-01 con el clasificador. Se usa el contrato C-06 sin cambiarlo y el clasificador falso en pruebas (C-07); ninguna prueba llama al modelo real ni usa secretos reales. No cambian prompt, esquema, modelo ni logs del clasificador. Skill `ai-classification` consultada para el punto de integración.

## Funcionalidades afectadas

- Ninguna pantalla cambia todavía. Se habilitan los flujos de mover (T6-05), detalle (T6-06), corrección (T6-08) y alta (T6-12).
- AT que deben seguir en verde: AT-12, AT-15, AT-16, AT-17, AT-18, AT-20, AT-29 y AT-32 (funciones de T3-02, T3-03 y T3-05, sin cambios).
- AT y TP nuevos o ampliados: AT-33 (parte acción), AT-26 (U), AT-12 (parte acción) y TP-10 (sin sesión y rol, antes de tocar la base de datos o el modelo).

## Dependencias y contratos

- **Fusionadas en `main`:** T2-11 (guardas), T3-01 (dominio y catálogo de errores), T3-02, T3-03 y T3-05 (funciones), T5-01 (servicio de clasificación), T4-05 y T4-06 (fábrica y clasificador falso). Se puede implementar.
- **Contratos:** usa C-04, C-05, C-06, C-07 (congelados). **Define parte de C-09** (firmas de las acciones), que queda congelado al fusionar; por eso va a la puerta de aprobación como DA.
- **Choques (§6.4):** T5-04 (L1) crea su propio fichero de acciones; no se comparte fichero. Si ambos definen un tipo de resultado, habría choque: el tipo común va en `src/domain/` y lo crea este cambio; L1 deberá usarlo. Se avisa al coordinador.

## Riesgos

- **Contrato de resultado (C-09)** definido aquí y consumido por T5-04, T3-12 y las pantallas: mitigación, DA explícita y tipo único en `src/domain/`.
- **Revalidación sin pantallas:** `revalidatePath` se prueba con una dependencia inyectada o un doble de `next/cache`; mitigación, DA.
- **Alta con fallo de clasificación (R-xx de reintento):** el ticket queda «Sin clasificar» y reintentable; la acción lo informa sin perder el alta.
- **Fuga de existencia:** una acción no debe distinguir ticket ajeno de inexistente; la traducción del catálogo ya lo unifica (`ticket_not_found`).

## Skills aplicadas

`dev-flow` (grupo y fases), `sdd-workflow` (ids y referencias), `supabase-security` (acciones con el cliente de usuario, nunca la clave secreta para comandos), `ai-classification` (punto de integración del alta), `coding-standards` (Zod, errores, capas).
