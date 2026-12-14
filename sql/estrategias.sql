-- ============================================================
--  ESTRATÉGIAS DO TIME (admins do time cadastram)
--  Requer o SQL de admins por time (função can_admin).
-- ============================================================
create table if not exists public.team_strats (
  id         uuid primary key default gen_random_uuid(),
  team       text not null references public.teams(id),
  map        text not null,
  side       text not null check (side in ('TR','CT')),
  title      text not null check (char_length(title) between 1 and 80),
  steps      jsonb not null default '[]'::jsonb,
  link       text check (link is null or link like 'https://%'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.team_strats enable row level security;
revoke all on public.team_strats from anon;
grant select, insert, update, delete on public.team_strats to authenticated;
drop policy if exists "ler estrategias" on public.team_strats;
drop policy if exists "admin estrategias" on public.team_strats;
create policy "ler estrategias" on public.team_strats for select to authenticated
  using (team = public.my_team() or public.can_admin(team));
create policy "admin estrategias" on public.team_strats for all to authenticated
  using (public.can_admin(team)) with check (public.can_admin(team));
