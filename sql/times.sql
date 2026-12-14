-- ============================================================
--  TIMES: Tazmaniacs (vermelho) e Star (roxo)
--  Cada jogador só enxerga partidas e avaliações do próprio time.
--  Admins enxergam todos os times.
-- ============================================================

-- 1) Lista de times
create table if not exists public.teams (
  id   text primary key,
  name text not null
);
alter table public.teams enable row level security;
grant select on public.teams to authenticated;
drop policy if exists "ler times" on public.teams;
create policy "ler times" on public.teams for select to authenticated using (true);
insert into public.teams (id, name) values ('taz', 'Tazmaniacs'), ('star', 'Star')
on conflict (id) do nothing;

-- 2) Time de cada jogador
alter table public.team_players add column if not exists team text not null default 'taz' references public.teams(id);
update public.team_players set team = 'star' where lower(name) in ('fix', 'morais', 'star');

-- 3) Time de quem está logado
create or replace function public.my_team() returns text
language sql stable security definer set search_path = public as $$
  select coalesce((select p.team from team_who w join team_players p on p.name = w.name
                   where w.uid = auth.uid()), '');
$$;

-- 4) Leitura separada por time (partidas e avaliações)
drop policy if exists "ler" on public.docs;
create policy "ler" on public.docs for select to authenticated using (
  col not in ('team_matches', 'peer')
  or public.is_admin()
  or coalesce(data ->> 'team', 'taz') = public.my_team()
);

-- 5) Avaliação anônima grava o time da partida
create or replace function public.team_submit_peer(p_match text, p_votes jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare m jsonb; me text; k text; v jsonb; arr jsonb;
begin
  if auth.uid() is null then raise exception 'Faça login primeiro'; end if;
  select name into me from team_who where uid = auth.uid();
  if me is null then raise exception 'Escolha primeiro quem você é no time'; end if;
  select data into m from docs where col = 'team_matches' and id = p_match;
  if m is null then raise exception 'Partida não encontrada'; end if;
  if not ((m -> 'p') ? me) then raise exception 'Você não jogou essa partida'; end if;
  begin
    insert into peer_done(match_id, uid) values (p_match, auth.uid());
  exception when unique_violation then
    raise exception 'Você já avaliou essa partida';
  end;
  for k, v in select key, value from jsonb_each(p_votes) loop
    continue when k = me or not ((m -> 'p') ? k);
    if jsonb_typeof(v) <> 'array' or jsonb_array_length(v) <> 5 then
      raise exception 'Avaliação inválida';
    end if;
    select jsonb_agg(least(greatest(round(x::numeric), 0), 10) order by ord)
      into arr from jsonb_array_elements_text(v) with ordinality t(x, ord);
    insert into docs(col, id, data, updated_at)
    values ('peer', 'p' || replace(gen_random_uuid()::text, '-', ''),
            jsonb_build_object('m', p_match, 'to', k, 's', arr, 'team', coalesce(m ->> 'team', 'taz')),
            timestamptz '2000-01-01');
  end loop;
end $$;

-- 6) Adicionar jogador já num time / mudar jogador de time
create or replace function public.team_add_player(p_name text, p_color text, p_team text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Só administradores podem adicionar jogadores'; end if;
  if p_name !~ '^[A-Za-z0-9_.-]{2,20}$' then raise exception 'Tag inválida: use de 2 a 20 letras, números, ponto, traço ou _'; end if;
  if not exists (select 1 from teams where id = p_team) then raise exception 'Time inválido'; end if;
  if p_color !~ '^#[0-9a-fA-F]{6}$' then p_color := '#8b96a5'; end if;
  begin
    insert into team_players(name, color, team) values (p_name, p_color, p_team);
  exception when unique_violation then
    raise exception 'Já existe um jogador com essa tag';
  end;
  perform public.team_create_login(p_name);
end $$;

create or replace function public.team_set_team(p_name text, p_team text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Só administradores podem mudar o time'; end if;
  if not exists (select 1 from teams where id = p_team) then raise exception 'Time inválido'; end if;
  update team_players set team = p_team where name = p_name;
  if not found then raise exception 'Jogador não encontrado'; end if;
end $$;

revoke all on function public.team_add_player(text, text, text) from public, anon;
revoke all on function public.team_set_team(text, text)         from public, anon;
grant execute on function public.team_add_player(text, text, text) to authenticated;
grant execute on function public.team_set_team(text, text)         to authenticated;

select name, team, active from public.team_players order by team, name;
