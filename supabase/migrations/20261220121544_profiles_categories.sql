-- T2-03 · Tablas profiles y categories (DATA_MODEL §3.1 y §3.2, RN-02).
-- RLS se activa al crear cada tabla (DATA_MODEL §8, paso 2): sin políticas, la API de datos no
-- devuelve ni acepta nada para anon y authenticated. Las políticas SELECT y los privilegios
-- llegan con T2-06 (DATA_MODEL §6).

-- Un perfil por usuario de Supabase Auth. El rol vive aquí y no en user_metadata, que el usuario
-- puede editar (SECURITY_SPEC §3.1).
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  role public.user_role not null,
  created_at timestamptz not null default now(),
  constraint profiles_full_name_length check (char_length(full_name) between 1 and 120)
);

alter table public.profiles enable row level security;

-- Cada categoría tiene un único responsable (RN-02). Que owner_id apunte a un perfil con rol
-- owner lo garantizan el seed y set_category_owner: un CHECK no puede consultar otra tabla.
create table public.categories (
  code text primary key,
  name text not null unique,
  owner_id uuid not null references public.profiles (id) on delete restrict,
  sort_order smallint not null unique,
  constraint categories_code_format check (code ~ '^[a-z_]+$')
);

alter table public.categories enable row level security;
