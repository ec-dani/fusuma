# Impact analysis · T6-06 · Detalle del ticket

> Fase 2. Qué toca el cambio, con ids y secciones concretas. Cada dimensión se responde o se marca «No aplica: <motivo>».

## Requisitos

Cumple RF-09, RF-19, RF-40 y RNF-12 (detalle con clasificación e historial en español y hora de Madrid), RF-36 (se quita «Reasignado» al abrir), RF-24, RF-33 y RF-34 (corrección de categoría y modal de Resuelto), SEC-11 (cuerpo como texto), RNF-11 (modal accesible, etiquetas y teclado). Pruebas: AT-22, AT-37, AT-18 (al abrir) y TP-16 en T6-06; AT-15 y AT-16 (interfaz) en T6-08.

## Arquitectura

`src/app/tickets/[id]/page.tsx` es un Server Component que lee con `getTicketDetail` (C-08) usando el cliente de usuario y llama a `notFound()` si devuelve `null`. Los componentes nuevos van en `src/components/` (ARCHITECTURE §4). Solo hay dos componentes de cliente, pequeños: marcar visto al montar y corregir categoría con su modal. Las escrituras pasan por las Server Actions de C-09 (`markTicketSeen`, `correctTicketCategory`), nunca por el cliente de Supabase del navegador (AD-04).

## Modelo de datos

No aplica: sin migraciones ni funciones nuevas. Se usan `mark_ticket_seen` y `correct_ticket_category` (T3-02) y las lecturas de T3-09 tal como están.

## Seguridad

SEC-11 (crítico): el asunto, el cuerpo, el nombre y el motivo del modelo se pintan como nodos de texto de React, sin `dangerouslySetInnerHTML` ni autolinks; el cuerpo conserva los saltos de línea con CSS. AT-37 lo prueba en E2E con `<img onerror>` y `<script>`. SEC-06: la visibilidad la decide RLS (un ticket ajeno y uno inexistente dan el mismo «no encontrado»); el selector de categoría solo se muestra al administrador, sabiendo que no es una barrera: `correctTicketCategory` ya exige `requireAdmin` y la función de Postgres comprueba el rol. SEC-14: los errores de las acciones llegan como mensaje genérico del catálogo. IR-07: la marca se quita desde el cliente al montar, nunca en el render, para que una precarga (`Next-Router-Prefetch`) no la quite. Revisión de seguridad obligatoria (un SEC crítico, HC-21).

## Clasificador IA

No aplica: solo se muestran los resultados guardados (categoría del modelo, confianza y motivo); no se llama al clasificador ni se toca el prompt.

## Funcionalidades afectadas

Nuevas: `/tickets/[id]` (detalle, historial, marca de visto, corrección de categoría con modal). Existentes: `src/app/tickets/layout.tsx` (T6-01) envuelve la página sin cambios. T6-04, T6-09 y T6-12 enlazan a esta ruta. Pruebas que deben seguir en verde: TP-11, AT-30, AT-33 (`/tickets/<id>` sin sesión va a `/login`), AT-15 y AT-16 de base de datos. Los E2E nuevos comparten base de datos y puerto con `auth-redirects.spec.ts` (AT-33); cada spec nueva reinicia los datos con `resetData()` en `beforeAll` y se ejecuta con el candado `.worktrees/.db-lock`.

## Dependencias y contratos

T3-09 (C-08), T3-10 y T3-11 (C-09), T6-01 y T6-03: todas en `main`. Se usan sin cambiarlos: `getTicketDetail`, `TicketDetailView`, `markTicketSeen`, `correctTicketCategory`, `ActionResult`, `USER_ROLE_LABELS`, las etiquetas de `src/domain/labels.ts`, `formatDateTime`, `getCurrentUser` y `Notice`. T6-07 (L1) añade sus acciones en un fichero propio gracias al hueco de componente de este cambio; T6-12 enlaza a la ruta.

## Riesgos

- R-07/SEC-11 (XSS en el cuerpo): se cubre con AT-37 y con una prueba unitaria que comprueba que ningún campo del correo se pinta como HTML.
- IR-07 (precarga marca como visto): TP-16 reproduce una precarga y comprueba que `reassigned_unseen` sigue en `true`.
- Riesgo nuevo: foco y accesibilidad del modal sin librería ni dependencia nueva (DP-15). Mitigación: elemento nativo `<dialog>` con `showModal()` (foco atrapado y devuelto por el navegador), probado en E2E con Playwright (AT-16).
- Riesgo nuevo: ruido por dos carriles tocando el detalle. Mitigación: T6-07 solo añade el fichero de su hueco.
- R-14: se lee la guía de Next 16 sobre `notFound`, `params` asíncrono y `dialog` en componentes de cliente antes de escribir páginas.

## Skills aplicadas

`sdd-workflow` (ids y trazabilidad), `coding-standards` (`nextjs-react.md`: Server Components por defecto, `use client` mínimo), `supabase-security` (lectura con cliente de usuario, RLS, `notFound` uniforme).
