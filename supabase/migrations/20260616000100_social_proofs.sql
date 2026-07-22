begin;

create table if not exists public.social_proofs (
  id uuid primary key default gen_random_uuid(),
  media_type text not null check (media_type in ('image','video')),
  url text not null,
  filename text not null,
  description text,
  order_index integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_social_proofs_order_index on public.social_proofs(order_index);
create index if not exists idx_social_proofs_created_at on public.social_proofs(created_at desc);

drop trigger if exists trg_social_proofs_updated_at on public.social_proofs;
create trigger trg_social_proofs_updated_at
before update on public.social_proofs
for each row execute function public.set_updated_at();

alter table public.social_proofs enable row level security;

drop policy if exists "social_proofs_public_select" on public.social_proofs;
create policy "social_proofs_public_select"
on public.social_proofs
for select
to anon, authenticated
using (true);

drop policy if exists "social_proofs_admin_write" on public.social_proofs;
create policy "social_proofs_admin_write"
on public.social_proofs
for all
to authenticated
using (public.is_authorized_admin())
with check (public.is_authorized_admin());

commit;

