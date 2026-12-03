-- Minimal Supabase database dependencies for tests in a fresh PostgreSQL container.
create role anon;
create role authenticated;

create schema auth;
create table auth.users (id uuid primary key, email text unique);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;
grant usage on schema auth to anon, authenticated;

create schema extensions;
create extension pgcrypto with schema extensions;
