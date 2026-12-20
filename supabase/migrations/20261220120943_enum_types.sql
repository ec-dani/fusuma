-- T2-02 · Tipos enumerados (DATA_MODEL §2). Identificadores en inglés; las etiquetas en
-- español viven en la aplicación. El orden de los valores es el de DATA_MODEL §2.

create type public.user_role as enum ('admin', 'owner');

create type public.ticket_source as enum ('email', 'manual_entry');

create type public.classification_status as enum ('pending', 'classified', 'failed');

create type public.classification_source as enum ('llm', 'manual_assignment');

create type public.ticket_status as enum ('new', 'in_progress', 'waiting_customer', 'resolved');

create type public.ticket_event_type as enum (
  'created',
  'classified',
  'classification_failed',
  'category_assigned',
  'category_corrected',
  'classification_confirmed',
  'status_changed'
);

create type public.resolved_correction_action as enum (
  'keep_resolved',
  'reopen_in_progress',
  'reopen_new'
);
