-- T2-04 · Tabla tickets (DATA_MODEL §3.3, INV-01 a INV-06, INV-11).
-- RLS se activa al crear la tabla (DATA_MODEL §8, paso 2): sin políticas, la API de datos no
-- devuelve ni acepta nada para anon y authenticated. Las políticas SELECT y los privilegios
-- llegan con T2-06 (DATA_MODEL §6). Los triggers de inmutabilidad y de updated_at, más abajo.

create table public.tickets (
  id uuid primary key default gen_random_uuid(),
  source public.ticket_source not null,
  external_id text,
  from_name text not null,
  from_email text not null,
  subject text not null,
  body text not null,
  received_at timestamptz not null,
  created_by uuid references public.profiles (id),
  classification_status public.classification_status not null default 'pending',
  classification_source public.classification_source,
  category_code text references public.categories (code),
  assignee_id uuid references public.profiles (id),
  status public.ticket_status,
  model_category_code text references public.categories (code),
  model_confidence numeric(4, 3),
  model_reason text,
  model_id text,
  prompt_version text,
  classified_at timestamptz,
  classification_attempts smallint not null default 0,
  last_classification_error text,
  reviewed_by uuid references public.profiles (id),
  reviewed_at timestamptz,
  reassigned_unseen boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- Un mismo correo no entra dos veces; varios tickets manuales sin external_id sí caben (NULL).
  unique (source, external_id),

  -- Límites de columna (DD-3 de T2-04). char_length cuenta caracteres, no bytes.
  constraint tickets_from_name_length check (char_length(from_name) between 1 and 120),
  constraint tickets_from_email_format check (
    char_length(from_email) <= 254 and from_email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  ),
  constraint tickets_subject_length check (char_length(subject) between 1 and 200),
  constraint tickets_body_length check (char_length(body) between 1 and 10000),
  constraint tickets_model_reason_length check (char_length(model_reason) between 1 and 500),
  constraint tickets_last_classification_error_length check (char_length(last_classification_error) <= 500),
  constraint tickets_classification_attempts_nonneg check (classification_attempts >= 0),

  -- Invariantes de fila de DATA_MODEL §3.3.
  constraint tickets_email_external_id check (source <> 'email' or external_id is not null),
  constraint tickets_manual_entry_created_by check (source <> 'manual_entry' or created_by is not null),
  constraint tickets_classified_complete check (
    classification_status <> 'classified'
    or (category_code is not null and assignee_id is not null and status is not null
        and classification_source is not null)
  ),
  constraint tickets_unclassified_empty check (
    classification_status = 'classified'
    or (category_code is null and assignee_id is null and status is null
        and classification_source is null and model_category_code is null
        and model_confidence is null and model_reason is null and reviewed_at is null
        and reassigned_unseen = false)
  ),
  constraint tickets_llm_complete check (
    classification_source is distinct from 'llm'
    or (model_category_code is not null and model_confidence is not null and model_reason is not null
        and model_id is not null and prompt_version is not null and classified_at is not null)
  ),
  constraint tickets_manual_assignment_no_model check (
    classification_source is distinct from 'manual_assignment'
    or (model_category_code is null and model_confidence is null and model_reason is null)
  ),
  constraint tickets_confidence_range check (model_confidence between 0 and 1),
  constraint tickets_review_pair check ((reviewed_by is null) = (reviewed_at is null))
);

alter table public.tickets enable row level security;

-- El tablero filtra por responsable y estado; la bandeja ordena por llegada.
create index tickets_board_idx on public.tickets (assignee_id, status);
create index tickets_received_idx on public.tickets (received_at desc);

-- Triggers (DATA_MODEL §3.3). Funciones de trigger endurecidas (DD-9 de T2-04): search_path vacío,
-- sin SECURITY DEFINER (corren con los privilegios de quien escribe y solo comparan OLD y NEW) y sin
-- EXECUTE para nadie: Postgres no lo exige para disparar un trigger, solo al crearlo.

-- Defensa adicional: los usuarios no hacen UPDATE directo (T2-06), pero la clave secreta sí podría.
-- IS DISTINCT FROM trata los nulos como valores: pasar de nulo a valor también es un cambio.
create function public.tickets_guard_immutable() returns trigger
language plpgsql
set search_path = ''
as $$
declare
  changed text;
begin
  select column_name into changed
    from (values
      ('source', old.source is distinct from new.source),
      ('external_id', old.external_id is distinct from new.external_id),
      ('from_name', old.from_name is distinct from new.from_name),
      ('from_email', old.from_email is distinct from new.from_email),
      ('subject', old.subject is distinct from new.subject),
      ('body', old.body is distinct from new.body),
      ('received_at', old.received_at is distinct from new.received_at),
      ('created_by', old.created_by is distinct from new.created_by),
      -- INV-03: la propuesta del modelo no cambia una vez fijada, ni siquiera a nulo.
      ('model_category_code',
       old.model_category_code is not null and old.model_category_code is distinct from new.model_category_code)
    ) as columns_changed(column_name, was_changed)
   where was_changed
   limit 1;
  if changed is not null then
    raise exception using
      errcode = 'integrity_constraint_violation',
      message = 'tickets_immutable_column: ' || changed;
  end if;
  return new;
end
$$;

revoke execute on function public.tickets_guard_immutable() from public, anon, authenticated;

create trigger tickets_guard_immutable
  before update on public.tickets
  for each row execute function public.tickets_guard_immutable();

-- updated_at lo mantiene la base, no quien escribe (DD-6): un valor enviado a mano se ignora.
create function public.tickets_set_updated_at() returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end
$$;

revoke execute on function public.tickets_set_updated_at() from public, anon, authenticated;

create trigger tickets_set_updated_at
  before update on public.tickets
  for each row execute function public.tickets_set_updated_at();
