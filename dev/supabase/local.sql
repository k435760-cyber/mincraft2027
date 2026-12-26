-- what a Supabase project has before the game comes: the roles of the API, and the grants that every new object in public gets there
do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin noinherit; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin noinherit; end if;
  if not exists (select 1 from pg_roles where rolname = 'service_role') then create role service_role nologin noinherit bypassrls; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticator') then create role authenticator login noinherit; end if;
end $$;
grant anon, authenticated, service_role to authenticator;
alter role anon set statement_timeout = '3s';
grant usage on schema public to anon, authenticated, service_role;
alter default privileges for role postgres in schema public grant all on tables to authenticated, service_role;
alter default privileges for role postgres in schema public grant all on functions to authenticated, service_role;
alter default privileges for role postgres in schema public grant all on sequences to authenticated, service_role;
-- another app of the same project: it must stay as it is
create table if not exists public.other_app (id int primary key, secret text);
insert into public.other_app values (1, 'not yours') on conflict do nothing;
alter table public.other_app enable row level security;
