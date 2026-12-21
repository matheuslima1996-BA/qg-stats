-- ============================================================
--  CLIPES DAS PARTIDAS
--  Cada jogador logado cola o link do próprio clipe (YouTube, Medal,
--  Allstar, Twitch, Streamable). O vídeo continua no site de origem;
--  o painel só exibe o player.
--  Quem colou pode apagar; admins do time também.
-- ============================================================
create table if not exists public.match_clips (
  id          uuid primary key default gen_random_uuid(),
  match_id    text not null,
  team        text not null default 'taz',
  player      text not null,
  url         text not null check (length(url) between 8 and 600),
  title       text check (title is null or length(title) <= 80),
  created_by  uuid not null default auth.uid(),
  created_at  timestamptz not null default now()
);
create index if not exists match_clips_match on public.match_clips (match_id);

alter table public.match_clips enable row level security;
revoke all on public.match_clips from anon;
grant select, insert, delete on public.match_clips to authenticated;

drop policy if exists "clipes ler" on public.match_clips;
create policy "clipes ler" on public.match_clips
  for select to authenticated using (true);

drop policy if exists "clipes inserir" on public.match_clips;
create policy "clipes inserir" on public.match_clips
  for insert to authenticated with check (created_by = auth.uid());

drop policy if exists "clipes apagar" on public.match_clips;
create policy "clipes apagar" on public.match_clips
  for delete to authenticated using (created_by = auth.uid() or public.can_admin(team));
