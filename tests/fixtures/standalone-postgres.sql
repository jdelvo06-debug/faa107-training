-- Minimal Supabase database dependencies for tests in a fresh PostgreSQL container.
create role anon;
create role authenticated;

create schema auth;
create table auth.users (
  id uuid primary key,
  email text unique,
  raw_app_meta_data jsonb not null default '{}',
  raw_user_meta_data jsonb not null default '{}',
  is_anonymous boolean not null default false
);
create table auth.flow_state (
  id uuid primary key,
  user_id uuid references auth.users(id) on delete cascade,
  provider_type text not null,
  authentication_method text not null,
  referrer text,
  code_challenge text,
  code_challenge_method text
);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;
grant usage on schema auth to anon, authenticated;

create schema extensions;
create extension pgcrypto with schema extensions;
