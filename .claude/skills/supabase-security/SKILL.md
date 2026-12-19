---
name: supabase-security
description: Seguridad de Supabase y de la sesión en Fusuma. RLS, funciones de Postgres endurecidas (SECURITY DEFINER, search_path vacío, auth.uid(), EXECUTE mínimo, esquema private), migraciones, clave secreta, getClaims, rol desde profiles, secretos y pruebas DB de seguridad. Úsala en el análisis de impacto y al implementar o revisar cualquier cambio en supabase/, en los clientes de Supabase, en proxy.ts, en las Server Actions, en el seed o en los scripts que usan la clave secreta, y siempre que aparezca un control SEC crítico.
---

# supabase-security

La base de datos es la barrera de seguridad principal (SECURITY_SPEC §3.3, AD-03, AD-04). Todo lo que esta skill pide se prueba a nivel DB contra Supabase local, con un cliente autenticado por usuario demo, nunca con dobles (TEST_PLAN §1).

Referencias: SECURITY_SPEC §2 a §10 · DATA_MODEL §3, §5, §6, §8 · DEFINITION_OF_DONE §3.1, §3.2 · controles SEC-01 a SEC-09, SEC-13 a SEC-15, SEC-18, SEC-19.

## 1. Análisis de impacto: preguntas obligatorias

Responde en `02-impact.md` § Seguridad y § Modelo de datos:

1. ¿Crea o cambia una tabla, columna, función, vista, política o privilegio? ¿En qué migración nueva?
2. ¿Quién puede leer cada fila nueva y por qué política? ¿Un responsable puede llegar a ver algo de otro (SEC-01)?
3. ¿Hay alguna escritura que no pase por una función con comprobación de rol y precondiciones (SEC-02)?
4. ¿La función nueva cumple las reglas de §2 (SEC-03)? ¿Inserta su evento en la misma transacción (INV-08)?
5. ¿Entra la clave secreta en algún camino nuevo? ¿Se comprueba antes que el usuario es administrador (SEC-07)?
6. ¿Se decide algún permiso en servidor? ¿Con `getClaims` y rol desde `profiles` (SEC-06)?
7. ¿Hay entrada externa nueva? ¿Validación Zod en la acción y `CHECK` en la base de datos (SEC-15)?
8. ¿Algún log, error o mensaje puede incluir contenido de correo, una respuesta del modelo o un detalle interno (SEC-13, SEC-14)?

Si la respuesta a 1, 4, 5 o 6 es sí, `security_review: required` y el subagente `security-reviewer` revisa en la fase 7.

## 2. Funciones de Postgres

Cada función nueva o modificada (SECURITY_SPEC §3.4, DATA_MODEL §5, DEFINITION_OF_DONE §3.1):

- `SECURITY DEFINER` y `SET search_path = ''`; todo nombre cualificado (`public.tickets`, `auth.uid()`, `private.is_admin()`).
- El actor es `auth.uid()`. Ningún parámetro identifica al usuario que actúa.
- Rol leído con `private.is_admin()` desde `profiles`, nunca de `auth.jwt()` ni de `user_metadata`.
- `SELECT … FOR UPDATE` sobre el ticket antes de comprobar precondiciones.
- Ticket inexistente y ticket que el usuario no puede ver devuelven el mismo `ticket_not_found`.
- Errores con los códigos de DATA_MODEL §5.1 y del catálogo de T3-01 (`forbidden`, `ticket_not_classified`, `invalid_input`…), nunca el texto de una excepción interna.
- Exactamente un evento por cambio efectivo, en la misma transacción; una operación sin efecto no inserta evento (INV-08).
- `REVOKE EXECUTE … FROM public, anon` (y de `authenticated` en las de sistema); `GRANT EXECUTE` solo al rol previsto: `authenticated` para comandos de usuario, `service_role` para operaciones de sistema.
- Auxiliares en el esquema `private`, que la API de datos no expone.

## 3. Tablas, RLS y privilegios

- RLS activado en toda tabla nueva en la misma migración que la crea o en la de RLS del orden lógico (DATA_MODEL §8).
- Solo políticas `SELECT`; sin políticas de `INSERT`, `UPDATE` ni `DELETE`, y esos privilegios revocados de `anon` y `authenticated` (DATA_MODEL §6).
- En las políticas, `(select auth.uid())` en lugar de `auth.uid()` para que Postgres lo evalúe una vez por consulta.
- `anon` no tiene acceso a nada.
- Vistas con `security_invoker = true`, para que apliquen el RLS de quien consulta.
- `ticket_events` no se modifica ni se borra (SEC-04, INV-09): trigger que lo impide también para `service_role`.

## 4. Migraciones

- Siempre con `supabase migration new <nombre>`; un fichero por tarea (DP-02). Nunca se edita una migración ya en `main`: un error se corrige con otra nueva (HC-14 lo bloquea).
- Respeta el orden lógico de DATA_MODEL §8: tipos → tablas → `private` y RLS → funciones → vistas.
- Antes de cada commit de migración: `supabase db reset` y `npm run seed` en verde (AT-41).
- Nada se crea a mano en el panel de Supabase. `supabase db push` y `supabase link` contra producción los hace Dani (DP-16); están denegados para Claude.

## 5. Sesión y servidor

- Clientes: uno de usuario (clave publicable y JWT de la sesión) y uno de sistema (clave secreta) en módulos con `import 'server-only'`. Los scripts construyen su propio cliente de sistema y no importan módulos con `server-only` (ARCHITECTURE §4, IR-05).
- Toda decisión de permisos en servidor: `supabase.auth.getClaims()`. `getSession()` está prohibido en `src/` (lo bloquea el lint de T1-03).
- Orden en cada Server Action: sesión (`requireUser`/`requireAdmin`) → validación Zod → servicio → traducción de errores → revalidación (DEFINITION_OF_DONE §3.2). Que la ruta esté protegida por `proxy.ts` no exime: las Server Actions se invocan por POST directo.
- La clave secreta solo después de comprobar que el usuario es administrador, y solo para importar, aplicar una clasificación o registrar un fallo (AD-05, SEC-07).
- Errores al usuario genéricos; el detalle al log del servidor sin contenido de correos (SEC-13, SEC-14). El login no distingue usuario inexistente de contraseña incorrecta.

## 6. Secretos

- Ninguna variable secreta con prefijo `NEXT_PUBLIC_` (SECURITY_SPEC §4, regla 1).
- Solo `.env.example` en el repositorio, con nombres y sin valores. No leas `.env*`; los permisos lo deniegan.
- Ningún secreto en código, pruebas, fixtures, logs, commits ni mensajes. Las pruebas DB usan las claves locales que imprime `supabase status`, leídas por la configuración de pruebas, nunca copiadas en un fichero versionado.
- Si sospechas que un secreto se ha filtrado, para y avisa a Dani: hay que rotarlo (SECURITY_SPEC §4, regla 7). Borrar el commit no basta.

## 7. Pruebas de seguridad

Escríbelas en RED antes del SQL o del código (skill `tdd-workflow`):

| Qué | Cómo | Prueba |
| --- | --- | --- |
| Aislamiento de lectura | Cliente de cada responsable: solo ve lo suyo; por id, 0 filas de lo ajeno; eventos ajenos invisibles | AT-31 |
| Sin escritura directa | `insert`/`update`/`delete` sobre cada tabla con `anon` y `authenticated` fallan | AT-32 |
| Función endurecida | Auditoría de catálogo: `prosecdef`, `proconfig` con `search_path=""`, `EXECUTE` solo al rol previsto | TP-04 |
| Precondiciones y rol | Llamar como rol no permitido → `forbidden` o `ticket_not_found`; precondición incumplida → su código | AT de la función |
| Error uniforme | Ticket inexistente y ticket ajeno devuelven lo mismo | AT de la función |
| Auditoría | Un evento por cambio; ninguno sin cambio; evento inmutable | AT-35 |
| Secretos en el bundle | El build del cliente no contiene la clave secreta ni su nombre | AT-36 |

La lista de comprobación para revisar está en [checklist.md](checklist.md).
