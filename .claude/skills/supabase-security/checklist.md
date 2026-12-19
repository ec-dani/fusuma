# Lista de revisión de seguridad (Supabase, sesión y secretos)

La usa el subagente `security-reviewer` en la fase 7 y quien implementa antes de pedir la revisión. Cada punto: cumple, no aplica (con motivo) o hallazgo con severidad.

## Migraciones

- [ ] Fichero nuevo creado con `supabase migration new`; ninguna migración de `main` modificada (DP-02, HC-14).
- [ ] Orden lógico de DATA_MODEL §8 respetado.
- [ ] `supabase db reset` y seed en verde desde cero (AT-41).

## Tablas y RLS (SEC-01, SEC-02)

- [ ] RLS activado en toda tabla nueva.
- [ ] Solo políticas `SELECT`; `INSERT`, `UPDATE` y `DELETE` revocados de `anon` y `authenticated`.
- [ ] La condición de cada política no deja ver filas de otro responsable; `(select auth.uid())` en las políticas.
- [ ] Vistas con `security_invoker = true`.
- [ ] `ticket_events` inmutable también para `service_role` (SEC-04).

## Funciones (SEC-03)

- [ ] `SECURITY DEFINER` y `SET search_path = ''`, nombres cualificados.
- [ ] Actor `auth.uid()`; ningún parámetro de usuario actor.
- [ ] Rol desde `profiles` vía `private.is_admin()`.
- [ ] `SELECT … FOR UPDATE` antes de las precondiciones.
- [ ] `ticket_not_found` idéntico para inexistente y no visible.
- [ ] Un evento por cambio efectivo en la misma transacción; ninguno si no hay efecto (INV-08).
- [ ] `EXECUTE` revocado de `public` y `anon`; concedido solo al rol previsto. TP-04 en verde.

## Servidor y sesión (SEC-06, SEC-07, SEC-14, SEC-15)

- [ ] Permisos decididos con `getClaims()`; ningún `getSession()` en `src/`.
- [ ] Orden en la Server Action: sesión → Zod → servicio → errores → revalidación.
- [ ] La clave secreta solo tras comprobar administrador y solo en operaciones de sistema.
- [ ] Módulos con clave secreta marcados `server-only`; los scripts no los importan.
- [ ] Mensajes al usuario genéricos; el detalle solo en el log del servidor.

## Secretos y datos (SEC-08, SEC-13)

- [ ] Ninguna variable secreta con `NEXT_PUBLIC_`.
- [ ] Ningún secreto en código, pruebas, fixtures, logs ni commits; `.env.example` sin valores.
- [ ] Ningún log con asunto, cuerpo o respuesta del modelo.

## Pruebas

- [ ] Cada regla nueva tiene su prueba DB escrita antes del SQL, con su id en el título.
- [ ] Se prueba con el cliente de cada rol afectado, como `anon` y con la clave secreta cuando aplica.
- [ ] Hay pruebas del camino de error, no solo del permitido.
