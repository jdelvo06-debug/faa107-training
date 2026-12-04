create table private.faa107_signup_events (
  id bigint generated always as identity primary key,
  day_utc date not null default (timezone('UTC', transaction_timestamp())::date),
  method text not null check (method in ('email', 'google'))
);

create table private.faa107_signup_attribution_config (
  singleton boolean primary key check (singleton),
  secret text not null check (secret ~ '^[a-f0-9]{64}$')
);

create table private.faa107_signup_intents (
  method text not null check (method in ('email', 'google')),
  intent text not null,
  email_binding text not null,
  expires_at timestamptz not null,
  primary key (method, intent)
);
create index faa107_signup_intents_expiry on private.faa107_signup_intents (expires_at);

alter table private.faa107_signup_events enable row level security;
alter table private.faa107_signup_attribution_config enable row level security;
alter table private.faa107_signup_intents enable row level security;
revoke all on private.faa107_signup_events, private.faa107_signup_attribution_config,
  private.faa107_signup_intents from public, anon, authenticated;

create function public.register_faa107_signup_intent(
  signup_method text, intent_id text, email_binding text, issued_at bigint, signature text
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  shared_secret text;
  signature_message text;
  expected_signature bytea;
  current_epoch bigint := extract(epoch from now())::bigint;
begin
  if signup_method is null or intent_id is null or email_binding is null or issued_at is null
      or signature is null or abs(current_epoch::numeric - issued_at) > 120
      or signature !~ '^[a-f0-9]{64}$' or not (
        (signup_method = 'email' and intent_id ~ '^[a-f0-9-]{36}$' and email_binding ~ '^[a-f0-9]{64}$')
        or (signup_method = 'google' and intent_id ~ '^[A-Za-z0-9_-]{43}$' and email_binding = '')
      ) then
    return false;
  end if;

  select secret into shared_secret from private.faa107_signup_attribution_config where singleton;
  if shared_secret is null then
    return false;
  end if;

  signature_message := concat_ws('|', 'faa107.signup.v1', signup_method, intent_id, email_binding, issued_at);
  expected_signature := extensions.hmac(signature_message, shared_secret, 'sha256');
  -- Hash both operands with the key before comparing submitted and expected signatures.
  if extensions.hmac(decode(signature, 'hex'), convert_to(shared_secret, 'UTF8'), 'sha256')
        <> extensions.hmac(expected_signature, convert_to(shared_secret, 'UTF8'), 'sha256') then
    return false;
  end if;

  delete from private.faa107_signup_intents where expires_at <= now();
  -- Bound temporary storage for the public kickoff route. This lock is only
  -- used when issuing intents, never inside a Supabase Auth transaction.
  perform pg_advisory_xact_lock(107, 20261204);
  if (select count(*) from private.faa107_signup_intents) >= 2048 then
    return false;
  end if;
  insert into private.faa107_signup_intents (method, intent, email_binding, expires_at)
  values (signup_method, intent_id, email_binding,
    now() + case when signup_method = 'google' then interval '30 minutes' else interval '5 minutes' end)
  on conflict do nothing;
  return true;
end;
$$;

create function private.faa107_record_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if coalesce(new.is_anonymous, false) then
    return new;
  end if;

  if new.raw_app_meta_data ->> 'provider' = 'email' then
    delete from private.faa107_signup_intents
    where method = 'email'
      and intent = new.raw_user_meta_data ->> 'faa107_signup_intent'
      and email_binding = encode(extensions.digest(lower(btrim(new.email)), 'sha256'), 'hex')
      and expires_at > now();
    if found then
      insert into private.faa107_signup_events (method) values ('email');
    end if;
  elsif new.raw_app_meta_data ->> 'provider' = 'google' then
    -- Supabase Auth creates one user and binds its PKCE flow in the same OAuth
    -- callback transaction. The marker only lives inside that transaction.
    perform set_config('faa107.new_google_user', new.id::text, true);
  end if;

  return new;
exception when others then
  raise warning 'FAA 107 email signup accounting failed (%).', sqlstate;
  return new;
end;
$$;

create function private.faa107_record_google_signup()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if current_setting('faa107.new_google_user', true) = new.user_id::text then
    perform set_config('faa107.new_google_user', '', true);
    if new.referrer in (
      'https://faa107training.org/auth/callback',
      'https://faa107-training.vercel.app/auth/callback'
    ) and new.code_challenge_method = 's256' then
      delete from private.faa107_signup_intents
      where method = 'google' and intent = new.code_challenge and expires_at > now();
      if found then
        insert into private.faa107_signup_events (method) values ('google');
      end if;
    end if;
  end if;

  return new;
exception when others then
  raise warning 'FAA 107 Google signup accounting failed (%).', sqlstate;
  return new;
end;
$$;

revoke all on function public.register_faa107_signup_intent(text, text, text, bigint, text)
  from public, anon, authenticated;
grant execute on function public.register_faa107_signup_intent(text, text, text, bigint, text)
  to anon, authenticated;
revoke all on function private.faa107_record_new_auth_user() from public, anon, authenticated;
revoke all on function private.faa107_record_google_signup() from public, anon, authenticated;

create trigger faa107_record_new_auth_user
after insert on auth.users
for each row execute function private.faa107_record_new_auth_user();

create trigger faa107_record_google_signup
after update of user_id on auth.flow_state
for each row
when (old.user_id is null and new.user_id is not null
  and new.provider_type = 'google' and new.authentication_method = 'oauth')
execute function private.faa107_record_google_signup();
