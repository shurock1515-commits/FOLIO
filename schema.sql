create table public.libraries (
 owner uuid primary key references auth.users on delete cascade,
 library jsonb not null
);
alter table public.libraries enable row level security;
revoke all on public.libraries from anon, authenticated;
grant select, insert, update on public.libraries to authenticated;
create policy own_library on public.libraries for all to authenticated
using ((select auth.uid())=owner) with check ((select auth.uid())=owner);
