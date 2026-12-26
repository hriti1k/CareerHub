-- Optional archive of the public catalogue. Run with a project owner account.
-- Never store resume text, private applications or API keys in this table.
create table if not exists public.career_catalog (
 id smallint primary key check (id=1),
 payload jsonb not null check (jsonb_typeof(payload)='object')
);
alter table public.career_catalog enable row level security;
revoke all on table public.career_catalog from public, anon, authenticated;
grant select,insert,update on table public.career_catalog to service_role;
