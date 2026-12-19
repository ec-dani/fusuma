# Next.js 16 y React en Fusuma

Complementa a la skill `coding-standards`. Comprueba siempre la API en la documentación de la versión instalada.

## Rutas y componentes

- Server Components por defecto. `'use client'` solo en el componente que necesita estado, efectos o eventos del navegador, lo más abajo posible del árbol.
- Las lecturas se hacen en Server Components con las consultas de T3-09 (C-08) y el cliente de usuario, para que aplique RLS (AD-03). Nunca con el cliente de sistema.
- Datos que pasan de servidor a cliente: solo lo que el componente muestra, ya serializable. Nunca objetos de Supabase ni claves.
- Estados de carga, vacío y error previstos en cada pantalla (`loading.tsx`, `error.tsx` o su equivalente), con textos en español (DEFINITION_OF_DONE §3.4).

## `proxy.ts`

- Solo refresca la sesión con `@supabase/ssr` y envía a `/login` las rutas protegidas sin sesión (ARCHITECTURE §6, DP-05). No consulta `profiles` ni decide por rol.
- No es una barrera de seguridad: cada Server Action y cada lectura vuelven a comprobar.

## Server Actions

Patrón fijo (DEFINITION_OF_DONE §3.2, SECURITY_SPEC §3.3):

```text
'use server'
1. Sesión: requireUser() o requireAdmin() con getClaims()   → si falla, error genérico
2. Entrada: schema.safeParse(input)                          → si falla, invalid_input
3. Servicio o RPC con el cliente de usuario                  → la base de datos vuelve a comprobar
4. Errores de la base de datos → catálogo de T3-01
5. revalidatePath de las rutas afectadas
6. Resultado serializable y discriminado (ok / código)
```

- Un fichero de acciones por tarea (IMPLEMENTATION_PLAN §6.4).
- Nada de lógica de negocio en la acción: delega en el servicio o en la función de Postgres.
- La clave secreta solo en las acciones de importar y reintentar, después de `requireAdmin` (SEC-07).
- Las acciones largas (importación) declaran `maxDuration = 300` donde la especificación lo dice (T5-04).

## Formularios e interacción

- Formularios que funcionan con Server Actions; validación en cliente solo como ayuda, nunca en sustitución de la del servidor.
- Un botón que lanza una petición queda deshabilitado mientras su propia petición está en curso (DEFINITION_OF_DONE §3.4). No añadas retardos ni bloqueos que ignoren clics fuera de eso.
- Kanban: cambio optimista y reversión si el servidor rechaza (AD-09), con aviso accesible al usuario.
- Las acciones que el rol no puede usar no se muestran, sabiendo que eso no protege nada.

## Seguridad en la interfaz

- Prohibido `dangerouslySetInnerHTML` (lint, SEC-11). El cuerpo del correo se muestra como texto con los saltos de línea preservados (`white-space: pre-wrap`), sin convertir enlaces ni interpretar HTML o markdown.
- Ningún secreto en variables `NEXT_PUBLIC_`.

## Accesibilidad (RNF-11)

- HTML semántico: `button` para acciones, `a` para navegación, encabezados en orden.
- Cada campo con su `label`; errores asociados al campo (`aria-describedby`).
- Operable solo con teclado, foco visible, orden de tabulación lógico. El kanban ofrece mover por menú de teclado además de arrastrar (AT-21).
- Contraste suficiente; sin información transmitida solo por color.
- Sin infracciones serias ni críticas de axe en la pantalla (TP-08).

## Fechas y textos

- Fechas en Europe/Madrid al mostrarlas (RNF-12); en la base de datos, `timestamptz`.
- Etiquetas de categorías, estados y errores desde `src/domain/` (C-04), no escritas en cada componente.
