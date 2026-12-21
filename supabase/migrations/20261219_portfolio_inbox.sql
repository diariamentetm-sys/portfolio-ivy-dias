-- Visitor post-it notes and contact messages.
-- Public clients may insert a pending row. They cannot read, edit, or delete.

create table if not exists public.portfolio_inbox (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('testimonial', 'contact')),
  name text not null check (char_length(btrim(name)) between 1 and 120),
  email text not null check (char_length(btrim(email)) between 3 and 254),
  role text not null default '' check (char_length(role) <= 160),
  message text not null check (char_length(btrim(message)) between 1 and 2000),
  locale text not null check (locale in ('pt', 'en')),
  status text not null default 'pending' check (status in ('pending', 'approved', 'archived'))
);

create index if not exists portfolio_inbox_created_at_idx
  on public.portfolio_inbox (created_at desc);

alter table public.portfolio_inbox enable row level security;

revoke all on table public.portfolio_inbox from anon, authenticated;
grant insert on table public.portfolio_inbox to anon, authenticated;
grant all on table public.portfolio_inbox to service_role;

drop policy if exists "Anyone can submit inbox messages" on public.portfolio_inbox;
create policy "Anyone can submit inbox messages"
  on public.portfolio_inbox
  for insert
  to anon, authenticated
  with check (
    status = 'pending'
    and kind in ('testimonial', 'contact')
    and locale in ('pt', 'en')
  );
