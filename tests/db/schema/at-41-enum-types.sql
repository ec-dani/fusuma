-- AT-41 (T2-02, CA-5): tipos enumerados del esquema public con sus valores en orden.
-- Una sola sentencia, porque `supabase db query` no admite varias; la prueba compara el resultado
-- con DATA_MODEL §2.
select coalesce(jsonb_object_agg(enum_type.typname, enum_type.labels), '{}'::jsonb) as enum_types
  from (
    select t.typname, jsonb_agg(e.enumlabel order by e.enumsortorder) as labels
      from pg_catalog.pg_type t
      join pg_catalog.pg_namespace n on n.oid = t.typnamespace
      join pg_catalog.pg_enum e on e.enumtypid = t.oid
     where n.nspname = 'public'
     group by t.typname
  ) as enum_type;
