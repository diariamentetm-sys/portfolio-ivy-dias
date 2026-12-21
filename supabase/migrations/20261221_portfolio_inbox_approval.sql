-- Approval for visitor notes.
-- The public mural can read approved testimonials without the visitor email.
-- Only a signed-in admin can read the inbox and change status.

create table if not exists public.portfolio_inbox_admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

alter table public.portfolio_inbox_admins enable row level security;

revoke all on table public.portfolio_inbox_admins from anon, authenticated;
grant select on table public.portfolio_inbox_admins to authenticated;
grant all on table public.portfolio_inbox_admins to service_role;

drop policy if exists "Admins can see their own access" on public.portfolio_inbox_admins;
create policy "Admins can see their own access"
  on public.portfolio_inbox_admins
  for select
  to authenticated
  using (user_id = (select auth.uid()));

create index if not exists portfolio_inbox_status_created_at_idx
  on public.portfolio_inbox (status, created_at desc);

revoke all on table public.portfolio_inbox from anon, authenticated;
grant insert on table public.portfolio_inbox to anon, authenticated;
grant select (id, created_at, kind, name, role, message, locale, status)
  on table public.portfolio_inbox to anon;
grant select, update (status) on table public.portfolio_inbox to authenticated;
grant all on table public.portfolio_inbox to service_role;

drop policy if exists "Anyone can read approved testimonials" on public.portfolio_inbox;
create policy "Anyone can read approved testimonials"
  on public.portfolio_inbox
  for select
  to anon
  using (
    status = 'approved'
    and kind = 'testimonial'
  );

drop policy if exists "Inbox admins can read messages" on public.portfolio_inbox;
create policy "Inbox admins can read messages"
  on public.portfolio_inbox
  for select
  to authenticated
  using (
    exists (
      select 1
      from public.portfolio_inbox_admins admin
      where admin.user_id = (select auth.uid())
    )
  );

drop policy if exists "Inbox admins can update status" on public.portfolio_inbox;
create policy "Inbox admins can update status"
  on public.portfolio_inbox
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.portfolio_inbox_admins admin
      where admin.user_id = (select auth.uid())
    )
  )
  with check (
    status in ('pending', 'approved', 'archived')
    and exists (
      select 1
      from public.portfolio_inbox_admins admin
      where admin.user_id = (select auth.uid())
    )
  );

create or replace view public.portfolio_testimonials_public
with (security_invoker = true) as
select
  id,
  created_at,
  name,
  role,
  message,
  locale
from public.portfolio_inbox
where status = 'approved'
  and kind = 'testimonial';

revoke all on table public.portfolio_testimonials_public from anon, authenticated;
grant select on table public.portfolio_testimonials_public to anon, authenticated;
