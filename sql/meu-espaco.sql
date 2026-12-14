-- ============================================================
--  MEU ESPAÇO: partidas pessoais, visíveis só para o dono
-- ============================================================
create table if not exists public.personal_matches (
  id         uuid primary key default gen_random_uuid(),
  uid        uuid not null default auth.uid() references auth.users(id) on delete cascade,
  data       jsonb not null,
  created_at timestamptz not null default now()
);
alter table public.personal_matches enable row level security;
revoke all on public.personal_matches from anon;
grant select, insert, delete on public.personal_matches to authenticated;
drop policy if exists "dono le" on public.personal_matches;
drop policy if exists "dono grava" on public.personal_matches;
drop policy if exists "dono apaga" on public.personal_matches;
create policy "dono le"    on public.personal_matches for select to authenticated using (uid = auth.uid());
create policy "dono grava" on public.personal_matches for insert to authenticated with check (uid = auth.uid());
create policy "dono apaga" on public.personal_matches for delete to authenticated using (uid = auth.uid());
