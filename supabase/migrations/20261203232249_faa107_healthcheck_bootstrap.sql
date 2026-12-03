-- The shared-project lockdown already creates this table when its legacy
-- prerequisites are present. FAA-only installs omit that historical migration.
do $bootstrap$
begin
  if to_regclass('public.faa107_healthcheck') is not null then
    return;
  end if;

  create table public.faa107_healthcheck (
    id smallint primary key check (id = 1),
    marker text not null check (marker = 'faa107-ok')
  );
  insert into public.faa107_healthcheck (id, marker) values (1, 'faa107-ok');
  alter table public.faa107_healthcheck enable row level security;
  revoke all privileges on table public.faa107_healthcheck from public, anon, authenticated;
  grant select on table public.faa107_healthcheck to anon, authenticated;
  create policy "Read non-sensitive FAA health marker"
  on public.faa107_healthcheck for select to anon, authenticated using (id = 1);
  comment on table public.faa107_healthcheck is 'Non-sensitive, read-only Data API health marker. No learner data.';
end
$bootstrap$;
