-- T2-06 · Esquema private, privilegios y políticas de lectura (DATA_MODEL §6 y §8, SEC-01 a SEC-04).
-- Cierra el hallazgo S1 de la revisión de seguridad de T2-01: RLS sin políticas no cubre TRUNCATE,
-- REFERENCES, TRIGGER ni MAINTAIN, así que los privilegios se revocan explícitamente.

-- 1. Privilegios por defecto (DA-3 de T2-04): lo que cree esta migración o las siguientes nace sin
-- privilegios para anon y authenticated; cada migración concede lo que necesite. Supabase los concede
-- por defecto sobre public. El EXECUTE de PUBLIC sobre funciones nuevas es un valor global de
-- Postgres, que un ALTER DEFAULT PRIVILEGES ... IN SCHEMA no quita: va sin IN SCHEMA y afecta
-- también a las funciones futuras de private. Se pone antes de crear is_admin().
alter default privileges for role postgres revoke execute on functions from public;
alter default privileges for role postgres in schema public
  revoke all on tables from anon, authenticated;
alter default privileges for role postgres in schema public
  revoke all on sequences from anon, authenticated;
alter default privileges for role postgres in schema public
  revoke all on functions from anon, authenticated;

-- 2. Esquema private: fuera de la API de datos (supabase/config.toml no lo expone). authenticated
-- necesita USAGE para que sus políticas resuelvan private.is_admin(); no puede crear nada.
create schema private;
grant usage on schema private to authenticated;

-- ¿El usuario de la sesión es administrador? SECURITY DEFINER para leer profiles sin pasar por el RLS
-- de quien consulta (y sin recursión si profiles tuviera una política que la llamara). search_path
-- vacío y nombres cualificados (SECURITY_SPEC §3.4); STABLE y (select auth.uid()) en las políticas
-- para que Postgres la evalúe una vez por consulta.
create function private.is_admin() returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
     where id = (select auth.uid()) and role = 'admin'
  )
$$;

revoke execute on function private.is_admin() from public, anon;
grant execute on function private.is_admin() to authenticated;

-- 3. Privilegios de las tablas existentes (DATA_MODEL §6): anon nada; authenticated solo SELECT.
-- Las escrituras las hacen las funciones SECURITY DEFINER (T3) y el seed y la importación con la
-- clave secreta, que conserva sus privilegios.
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke all on all functions in schema public from anon, authenticated;

grant select on public.profiles, public.categories, public.tickets, public.ticket_events to authenticated;

-- 4. Políticas de lectura (DATA_MODEL §6, SEC-01): solo SELECT y solo authenticated; anon no tiene
-- ni privilegios. (select auth.uid()) hace que Postgres evalúe el usuario una vez por consulta.
create policy profiles_select_authenticated on public.profiles
  for select to authenticated using (true);

create policy categories_select_authenticated on public.categories
  for select to authenticated using (true);

-- El administrador ve todos los tickets; cada responsable, los asignados a él (RF-28, RNF-08).
create policy tickets_select_own_or_admin on public.tickets
  for select to authenticated
  using (private.is_admin() or assignee_id = (select auth.uid()));

-- Un evento se ve si se ve su ticket: la subconsulta aplica el RLS de quien consulta.
create policy ticket_events_select_via_ticket on public.ticket_events
  for select to authenticated
  using (exists (select 1 from public.tickets where tickets.id = ticket_events.ticket_id));
