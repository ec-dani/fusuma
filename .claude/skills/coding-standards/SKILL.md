---
name: coding-standards
description: Buenas prácticas de código de Fusuma para TypeScript estricto, Next.js 16 (App Router, Server Components, Server Actions, proxy.ts), React, Zod, Supabase, SQL y scripts. Límites de arquitectura, validación, manejo de errores, nombres, estructura, comentarios, logs y accesibilidad. Úsala al escribir o refactorizar cualquier código (GREEN y REFACTOR de la fase 6) y al revisarlo (fase 7).
---

# coding-standards

Código pequeño, explícito y aburrido. Si algo necesita un comentario para entenderse, primero intenta que el nombre o la estructura lo expliquen. Las reglas de esta skill que se pueden comprobar con lint ya están en T1-03; el resto las comprueba la revisión.

Detalle por tecnología: [nextjs-react.md](nextjs-react.md) · [data-and-sql.md](data-and-sql.md).

## 1. Antes de escribir

- Mira cómo está resuelto algo parecido en el repositorio y sigue ese patrón. Si crees que el patrón está mal, es un hallazgo para `note`, no un cambio de paso.
- Para APIs de Next.js 16, AI SDK 7, Zod 4 o `@supabase/ssr`, consulta la documentación de la versión fijada en `package.json`. Han cambiado respecto a versiones anteriores (R-14, IR-12); no escribas de memoria una API de la que no estés seguro.
- No añadas dependencias (DP-15). Si crees que hace falta una, es un cambio de tipo `deps`.

## 2. Límites de arquitectura (ARCHITECTURE §4)

| Carpeta | Puede importar | No puede importar |
| --- | --- | --- |
| `src/domain/` | Nada del proyecto salvo otros módulos de `domain/`; Zod | `next/*`, `server-only`, Supabase, `ai` |
| `src/server/tickets/`, `src/server/classifier/` | `domain/`, sus dependencias inyectadas | `next/*`, `server-only`; `ai` y `@ai-sdk/*` solo dentro de `classifier/` |
| `src/server/supabase/` | `@supabase/*`, configuración | Componentes de UI |
| `src/server/actions/` | Servicios, clientes de Supabase, `domain/`, `next/cache` | Lógica de negocio propia: delegan |
| `src/app/`, `src/components/` | Server Actions, consultas de lectura, `domain/` (tipos y etiquetas) | Clientes de sistema, módulos de servidor con secretos |
| `scripts/` | Servicios y `domain/`; su propio cliente de sistema | Módulos con `server-only` (IR-05) |

Las dependencias (cliente de Supabase, clasificador, reloj, logger) se inyectan como parámetros o en una factoría, nunca se importan como singletons en los servicios. Es lo que permite probar sin red (DEFINITION_OF_DONE §3.3).

## 3. TypeScript

- `strict` sin excepciones. Sin `any` explícito; sin `@ts-ignore` ni `@ts-expect-error` sin un comentario que diga por qué y qué tarea lo quitará.
- Tipos de dominio desde `src/domain/` (C-04). No redefinas `TicketStatus` ni categorías en otro sitio; deriva los tipos de los esquemas Zod con `z.infer` cuando el esquema es la fuente.
- Uniones discriminadas para estados y resultados (`{ ok: true, … } | { ok: false, code }`), con `switch` exhaustivo que falle en compilación si falta un caso (`satisfies never`).
- `unknown` en los bordes (JSON, respuestas externas) y validación con Zod antes de usarlo.
- `readonly` y objetos inmutables en el dominio. Sin mutar parámetros.
- Sin `enum` de TypeScript: uniones de literales o `as const`.
- Funciones con parámetros nombrados (objeto) cuando tienen más de dos o hay dos del mismo tipo.
- Sin `!` (non-null assertion) salvo justificado en comentario.

## 4. Validación y errores

- Toda entrada externa se valida con Zod en el borde: Server Actions, ficheros importados, variables de entorno, salida del LLM (AD-10, SEC-15). Dentro del dominio, los datos ya son válidos por tipo.
- Errores esperados (precondición incumplida, permiso, validación) con los códigos del catálogo de T3-01 (C-04), siguiendo el mecanismo que fije T3-01, sin mezclar excepciones y resultados para el mismo caso.
- Errores inesperados: se dejan propagar hasta el borde, que los registra en el log del servidor y devuelve un mensaje genérico (SEC-14).
- Nunca `catch` vacío ni `catch` que convierta un error en un valor por defecto silencioso.
- Mensajes al usuario en español, genéricos y accionables; el detalle técnico solo en el log.

## 5. Nombres y estructura

- Identificadores en inglés; textos de interfaz en español (DATA_MODEL §2, RNF-12). Nombres del dominio iguales en código, base de datos y documentos (`ticket`, `assignee`, `reassigned_unseen`).
- Ficheros en kebab-case (`move-ticket.ts`); componentes React en PascalCase dentro de su fichero kebab-case o según el patrón ya establecido por T1-02.
- Funciones cortas que hacen una cosa; si necesitas «y» para describirla, son dos.
- Un módulo, una responsabilidad. Exporta lo mínimo.
- Sin código muerto, sin código comentado, sin `TODO` sin tarea asociada (DEFINITION_OF_DONE §2.2).

## 6. Comentarios y documentación

- Comenta el porqué, no el qué: restricciones externas, decisiones con su id (`// DP-04: VERCEL_ENV, no NODE_ENV`), invariantes que el código protege (`// INV-08`).
- Sin copiar especificaciones en comentarios: cítalas por id.
- JSDoc solo en interfaces públicas de un contrato (C-xx).

## 7. Logs

- Estructurados (objeto con campos), con id del ticket, operación y resultado (AI_SPECIFICATION §10, RNF-13).
- Nunca asunto, cuerpo, remitente, respuesta del modelo, tokens de sesión ni claves (SEC-13). Un log de prueba lo comprueba (AT-08, TP-05).
- Sin `console.log` de depuración en el código entregado.

## 8. Rendimiento y simplicidad

- Primero correcto y claro. Optimiza solo con una medida que lo justifique (RNF-10 fija los objetivos).
- Concurrencia limitada donde la especificación lo dice (AD-07: 5 clasificaciones en paralelo); nada de paralelismo sin límite.
- Sin abstracciones para un único uso ni configuración para casos que nadie ha pedido.

## 9. Lista rápida antes de GREEN → REFACTOR

- [ ] ¿El nombre de cada función dice lo que hace?
- [ ] ¿Hay duplicación que la prueba ya cubre y puedo quitar?
- [ ] ¿Respeta los límites de §2?
- [ ] ¿Valida en el borde y en ningún otro sitio?
- [ ] ¿Los errores siguen el catálogo?
- [ ] ¿Algo de esto lo haría más simple quitar código en vez de añadirlo?
