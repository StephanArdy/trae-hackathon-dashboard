create table if not exists public.demo_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  created_at timestamptz not null default now()
);

alter table public.demo_items enable row level security;

drop policy if exists "Public read demo_items" on public.demo_items;

create policy "Public read demo_items"
on public.demo_items
for select
to anon
using (true);

insert into public.demo_items (title) values ('Hello'), ('World');
