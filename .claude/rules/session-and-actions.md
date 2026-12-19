---
paths:
  - "src/server/actions/**"
  - "src/server/supabase/**"
  - "src/proxy.ts"
---

# Sesión, clientes de Supabase y Server Actions

Aplica las skills `supabase-security` y `coding-standards` (`nextjs-react.md`).

- Permisos con `supabase.auth.getClaims()`; `getSession()` prohibido en servidor. Rol desde `profiles` (SEC-06).
- Server Action: sesión → Zod → servicio o RPC con el cliente de usuario → errores del catálogo de T3-01 → `revalidatePath`. Un fichero por tarea.
- Clave secreta solo en módulos `server-only`, solo para importar, aplicar una clasificación o registrar un fallo, y siempre después de `requireAdmin` (AD-05, SEC-07).
- `proxy.ts` solo refresca la sesión y envía a `/login`; no decide por rol (DP-05).
- Mensajes al usuario genéricos; el detalle al log, sin contenido de correos (SEC-13, SEC-14).
