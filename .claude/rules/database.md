---
paths:
  - "supabase/**"
  - "tests/db/**"
---

# Base de datos (Supabase)

Aplica la skill `supabase-security` y su lista `checklist.md`.

- Migración nueva con `supabase migration new` en cada tarea; nunca se edita una migración que ya está en `main` (DP-02, HC-14).
- Orden lógico de DATA_MODEL §8: tipos → tablas → `private` y RLS → funciones → vistas.
- Funciones: `SECURITY DEFINER`, `SET search_path = ''`, nombres cualificados, actor `auth.uid()`, `FOR UPDATE` antes de las precondiciones, `ticket_not_found` uniforme, un evento por cambio en la misma transacción, `EXECUTE` solo al rol previsto (SECURITY_SPEC §3.4).
- Tablas: RLS activado, solo políticas `SELECT`, escritura directa revocada (DATA_MODEL §6).
- Prueba DB en RED antes del SQL, con el cliente de cada rol afectado y su id en el título.
- Después de cada migración: `supabase db reset` y `npm run seed` en verde.
- `supabase db push` y `supabase link` no son para ti (DP-16).
