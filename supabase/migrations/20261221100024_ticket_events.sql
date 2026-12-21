-- T2-05 · Tabla ticket_events (DATA_MODEL §3.4, INV-09, SEC-04).
-- Historial de auditoría de solo inserción. RLS se activa al crear la tabla (DATA_MODEL §8, paso 2);
-- las políticas SELECT y los privilegios llegan con T2-06 (DATA_MODEL §6).

create table public.ticket_events (
  id bigint generated always as identity primary key,
  -- RESTRICT: un ticket con historial no se borra.
  ticket_id uuid not null references public.tickets (id) on delete restrict,
  type public.ticket_event_type not null,
  -- NULL = el sistema (clasificación automática).
  actor_id uuid references public.profiles (id),
  from_status public.ticket_status,
  to_status public.ticket_status,
  from_category_code text references public.categories (code),
  to_category_code text references public.categories (code),
  from_assignee_id uuid references public.profiles (id),
  to_assignee_id uuid references public.profiles (id),
  -- Datos propios del tipo: confianza, modelo, versión del prompt, código de error, intentos, opción del modal.
  details jsonb,
  created_at timestamptz not null default now()
);

alter table public.ticket_events enable row level security;

create index ticket_events_ticket_created_idx on public.ticket_events (ticket_id, created_at);

-- INV-09: los eventos no se modifican ni se borran, tampoco con la clave secreta. Función de trigger
-- endurecida (DD-9 de T2-04): search_path vacío, sin SECURITY DEFINER y sin EXECUTE para nadie.
create function public.ticket_events_append_only() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception using
    errcode = 'integrity_constraint_violation',
    message = 'ticket_events_append_only: ' || tg_op || ' no permitido';
end
$$;

revoke execute on function public.ticket_events_append_only() from public, anon, authenticated;

create trigger ticket_events_append_only
  before update or delete on public.ticket_events
  for each row execute function public.ticket_events_append_only();

-- TRUNCATE no dispara triggers de fila (DA-4 de T2-04): se retira a los roles de la API y a la clave
-- secreta. El superusuario lo conserva, para limpiar la base entre pruebas.
revoke truncate on public.ticket_events from anon, authenticated, service_role;
