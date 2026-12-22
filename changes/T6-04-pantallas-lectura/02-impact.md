# Impact analysis · T6-04 · Tablero de solo lectura

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

Cumple RF-16, RF-17, RF-19 (tarjeta), RF-20, RF-21, RF-22, RF-31 (marca con umbral configurable) y RF-36 (marca «Reasignado»; la parte de que desaparezca al abrir o mover es de T6-06 y T3-10). RNF-12: fechas en Europe/Madrid con `formatDateTime` de T6-01 y textos en español. RNF-11: tablas con cabeceras accesibles y filtros con etiquetas. Riesgo: que el administrador vea el tablero de todos (DA-3 de T3-09), que se resuelve en la ruta.

## Arquitectura

AD-03 (RLS decide; las pantallas no autorizan filtrando) y DP-05 (la ruta y no el proxy lleva a cada rol a su pantalla; DD-7 de T6-01: la comprobación de rol la hace la página, no el layout). Toca `src/app/board/`, `src/app/admin/` y `src/components/` (ARCHITECTURE §4); sin reglas de importación nuevas: las páginas importan `src/server/tickets/read` y las guardas de `src/server/supabase`, los componentes puros solo `src/domain/` y tipos.

## Modelo de datos

No aplica: sin migraciones ni cambios de políticas. Solo se leen `tickets`, `ticket_events`, `profiles`, `categories` y la vista `ticket_summary` a través de T3-09.

## Seguridad

SEC-14 (errores genéricos: una `ReadError` se muestra con el mensaje genérico, nunca el del proveedor) y SEC-19 (textos escapados: asunto, remitente y nombres se renderizan como texto, nunca como HTML). Autorización: `/board` solo responsables y `/admin` solo administrador con `getCurrentUser` de T6-01 en la función de carga de la página (falla cerrado ante cualquier error); el administrador que pida `/board` es redirigido antes de llamar a `getBoard`. No entra la clave secreta ni entrada externa nueva salvo `searchParams`, que se validan con la misma lista cerrada de T3-09. Revisión de seguridad: obligatoria por la guarda de rol (SEC-03 y SEC-14 críticos, HC-21), aunque la superficie sea de lectura.

## Clasificador IA

No aplica: no toca el clasificador. La marca «Baja confianza» sale de `lowConfidence` ya calculado por T3-09 con el umbral de configuración.

## Funcionalidades afectadas

Pantallas nuevas: `/board` (responsable) y `/admin` (administrador, con resumen y lista filtrable y huecos para importación y alta). AT que pasan a E2E: AT-18 (la marca), AT-19, AT-22 (tarjeta), AT-23, AT-24, AT-25 y AT-28 (umbral). Nada existente se rompe: son carpetas vacías hoy.

## Dependencias y contratos

T3-09 (fusionada), T2-11 a T2-13 y T3-10 (fusionadas). **T6-01** (layout autenticado, `getCurrentUser`, `formatDateTime`, aviso) y **T6-03** (arnés E2E) siguen en curso; la especificación y el plan se preparan con sus dependencias en PR (DM-08) y la primera tarea de implementación espera a que T6-01 esté fusionada, y las E2E a T6-03. Contratos usados, sin cambios: C-08 (T3-09), C-04 (tipos de dominio y etiquetas), C-03 (`LOW_CONFIDENCE_THRESHOLD`). Posibles choques: L4 toca `src/components/` y el layout (T6-01) y T6-06 el detalle; este cambio crea ficheros propios en subcarpetas `board/` y `admin/` y no edita los de T6-01.

## Riesgos

Que T6-01 cambie los nombres que se usan aquí (`getCurrentUser`, `formatDateTime`, `Notice`): se mitiga integrando `main` antes de implementar y ajustando el plan, que lo permite sin reabrir. Que el E2E de AT-19 dependa del orden de los datos: se usan fechas fijas de la factoría de T2-08. Que «Sin clasificar» + otro filtro parezca un fallo: aviso explícito en la pantalla (DA-4 de T3-09).

## Skills aplicadas

`sdd-workflow` (ids y trazabilidad), `supabase-security` (autorización por RLS y guardas) y `tdd-workflow` (niveles U y E2E del plan). Sin efecto en `ai-classification`: no aplica.
