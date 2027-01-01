-- Nur zum Testen: stellt in einer leeren lokalen PostgreSQL nach, was Supabase mitbringt (vor den supabase/*.sql ausführen)
do $$ declare r text; begin foreach r in array array['anon','authenticated','service_role'] loop
  if not exists (select 1 from pg_roles where rolname = r) then execute format('create role %I nologin', r); end if; end loop; end $$;
create schema if not exists auth;
create schema if not exists extensions;
create schema if not exists net;
create schema if not exists vault;
create table if not exists auth.users (id uuid primary key default gen_random_uuid(), email text unique);
create or replace function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
create table if not exists net.ausgang (id serial primary key, url text, body jsonb, headers jsonb);
create or replace function net.http_post(url text, body jsonb default '{}', headers jsonb default '{}') returns bigint
  language sql as $$ insert into net.ausgang(url, body, headers) values (url, body, headers) returning id::bigint $$;
create table if not exists vault.decrypted_secrets (name text primary key, decrypted_secret text);
grant usage on schema public, extensions, auth to anon, authenticated, service_role;
-- wie Supabase: neue Tabellen und Funktionen sind erst einmal für alle offen
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant execute on functions to anon, authenticated, service_role;
-- Platzhalter für den Vault (sonst geht keine Mail in net.ausgang)
insert into vault.decrypted_secrets values ('brevo_api_key', 'x'), ('mail_antwort', 'antwort@test.de') on conflict do nothing;
