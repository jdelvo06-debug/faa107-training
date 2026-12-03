-- Verify independently of the legacy shared-project tables.
begin;
do $verify$
declare
  reader name;
begin
  if not (select relrowsecurity from pg_class where oid = 'public.faa107_healthcheck'::regclass) then
    raise exception 'Health marker RLS must be enabled';
  end if;

  foreach reader in array array['anon', 'authenticated']::name[] loop
    if has_table_privilege(reader, 'public.faa107_healthcheck', 'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
      or has_any_column_privilege(reader, 'public.faa107_healthcheck', 'INSERT,UPDATE,REFERENCES') then
      raise exception '% has unexpected health marker privileges', reader;
    end if;

    execute format('set local role %I', reader);
    if (select count(*) from public.faa107_healthcheck) <> 1
      or not exists (select from public.faa107_healthcheck where id = 1 and marker = 'faa107-ok') then
      raise exception '% cannot read the expected health marker', reader;
    end if;
    reset role;
  end loop;
end
$verify$;
rollback;
