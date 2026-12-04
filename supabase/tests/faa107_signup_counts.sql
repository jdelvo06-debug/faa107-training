-- Run only in a disposable test database. Every fixture is rolled back.
begin;

create function pg_temp.register_test_intent(test_method text, test_intent text, binding text)
returns boolean
language sql
as $$
  select public.register_faa107_signup_intent(
    test_method, test_intent, binding, extract(epoch from now())::bigint,
    encode(extensions.hmac(concat_ws('|', 'faa107.signup.v1',
      test_method, test_intent, binding, extract(epoch from now())::bigint),
      repeat('a', 64), 'sha256'), 'hex')
  );
$$;

do $$
declare
  email_user uuid := gen_random_uuid();
  google_user uuid := gen_random_uuid();
  other_user uuid := gen_random_uuid();
  cross_flow uuid := gen_random_uuid();
  google_flow uuid := gen_random_uuid();
  returning_flow uuid := gen_random_uuid();
  foreign_flow uuid := gen_random_uuid();
  email_intent text := gen_random_uuid()::text;
  email_binding text := encode(extensions.digest('faa-count-email@example.test', 'sha256'), 'hex');
  google_intent text := repeat('g', 43);
  today_utc date := timezone('UTC', transaction_timestamp())::date;
begin
  if pg_temp.register_test_intent('email', email_intent, email_binding) then
    raise exception 'An unconfigured project should decline attribution';
  end if;
  insert into private.faa107_signup_attribution_config values (true, repeat('a', 64));

  if public.register_faa107_signup_intent('email', email_intent, email_binding,
      extract(epoch from now())::bigint, repeat('b', 64)) then
    raise exception 'An invalid server signature registered an intent';
  end if;
  if not pg_temp.register_test_intent('email', email_intent, email_binding) then
    raise exception 'A valid email intent was rejected';
  end if;

  insert into auth.users (id, email, raw_app_meta_data, raw_user_meta_data) values
    (gen_random_uuid(), 'other-app@example.test', '{"provider":"email"}',
      jsonb_build_object('faa107_signup_intent', email_intent)),
    (email_user, 'faa-count-email@example.test', '{"provider":"email"}',
      jsonb_build_object('faa107_signup_intent', email_intent)),
    (gen_random_uuid(), 'unlabelled@example.test', '{"provider":"email"}', '{}');
  update auth.users set raw_user_meta_data = jsonb_build_object('faa107_signup_intent', email_intent)
    where email = 'unlabelled@example.test';
  insert into auth.users (id, email, raw_app_meta_data, raw_user_meta_data) values
    (email_user, 'faa-count-email@example.test', '{"provider":"email"}',
      jsonb_build_object('faa107_signup_intent', email_intent))
    on conflict (id) do nothing;

  if not pg_temp.register_test_intent('google', google_intent, '') then
    raise exception 'A valid Google intent was rejected';
  end if;
  insert into auth.flow_state (id, provider_type, authentication_method, referrer, code_challenge, code_challenge_method) values
    (google_flow, 'google', 'oauth', 'https://faa107training.org/auth/callback', google_intent, 's256'),
    (returning_flow, 'google', 'oauth', 'https://faa107training.org/auth/callback', google_intent, 's256'),
    (foreign_flow, 'google', 'oauth', 'https://example.test/auth/callback', google_intent, 's256'),
    (cross_flow, 'google', 'oauth', 'https://faa107training.org/auth/callback', repeat('z', 43), 's256');

  insert into auth.users (id, email, raw_app_meta_data) values
    (other_user, 'other-app-google@example.test', '{"provider":"google"}');
  update auth.flow_state set user_id = other_user where id = foreign_flow;
  update auth.flow_state set user_id = other_user where id = cross_flow;
  insert into auth.users (id, email, raw_app_meta_data) values
    (google_user, 'faa-count-google@example.test', '{"provider":"google"}');
  update auth.flow_state set user_id = google_user where id = google_flow;
  update auth.flow_state set user_id = google_user where id = returning_flow;

  if exists (
    select from public.faa107_user_progress where user_id in (email_user, google_user)
  ) then
    raise exception 'Signup metrics should never write learner progress';
  end if;
  delete from auth.users where id = email_user;

  if (select count(*) from private.faa107_signup_events
        where day_utc = today_utc and method = 'email') <> 1 then
    raise exception 'Expected one production email account with a matching intent';
  end if;
  if (select count(*) from private.faa107_signup_events
        where day_utc = today_utc and method = 'google') <> 1 then
    raise exception 'Expected one new production Google account with a matching intent';
  end if;
  if has_table_privilege('anon', 'private.faa107_signup_events', 'SELECT, INSERT, UPDATE, DELETE')
    or has_table_privilege('authenticated', 'private.faa107_signup_events', 'SELECT, INSERT, UPDATE, DELETE')
    or has_table_privilege('anon', 'private.faa107_signup_attribution_config', 'SELECT')
    or has_table_privilege('authenticated', 'private.faa107_signup_attribution_config', 'SELECT') then
    raise exception 'Signup reporting and secrets must be private';
  end if;

  -- A reporting failure must leave account creation available.
  email_intent := gen_random_uuid()::text;
  perform pg_temp.register_test_intent('email', email_intent, email_binding);
  alter table private.faa107_signup_events rename to faa107_signup_events_unavailable;
  insert into auth.users (id, email, raw_app_meta_data, raw_user_meta_data) values
    (email_user, 'faa-count-email@example.test', '{"provider":"email"}',
      jsonb_build_object('faa107_signup_intent', email_intent));
  if not exists (select from auth.users where id = email_user) then
    raise exception 'Metrics failure blocked email signup';
  end if;

  google_user := gen_random_uuid();
  google_flow := gen_random_uuid();
  google_intent := repeat('n', 43);
  perform pg_temp.register_test_intent('google', google_intent, '');
  insert into auth.flow_state (id, provider_type, authentication_method, referrer, code_challenge, code_challenge_method)
  values (google_flow, 'google', 'oauth', 'https://faa107training.org/auth/callback', google_intent, 's256');
  insert into auth.users (id, email, raw_app_meta_data)
    values (google_user, 'faa-count-google-failure@example.test', '{"provider":"google"}');
  update auth.flow_state set user_id = google_user where id = google_flow;
  if not exists (select from auth.flow_state where id = google_flow and user_id = google_user) then
    raise exception 'Metrics failure blocked the Google callback';
  end if;
end;
$$;

rollback;
