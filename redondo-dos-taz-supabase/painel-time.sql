-- ============================================================
--  REDONDO DOS TAZ — PAINEL DO TIME
--  Cole tudo no SQL Editor do Supabase e clique em Run (uma vez).
--  Não apaga nada do bolão. A limpeza opcional está no fim.
-- ============================================================

-- 1) Partidas do time ficam em docs (col = 'team_matches').
--    Quem escreve: só administradores (a regra "admin" que já existe).
--    Quem lê: qualquer pessoa logada (a regra "ler" que já existe).

-- 2) Quem é quem no time (uma conta = um jogador, escolhido uma vez)
create table if not exists public.team_who (
  uid  uuid primary key,
  name text not null unique
);
alter table public.team_who enable row level security;
revoke all on public.team_who from anon, authenticated;

-- 3) Quem já avaliou cada partida (só para impedir voto duplo).
--    Nenhuma regra de leitura: nenhuma tela do site lê esta tabela.
create table if not exists public.peer_done (
  match_id text not null,
  uid      uuid not null,
  primary key (match_id, uid)
);
alter table public.peer_done enable row level security;
revoke all on public.peer_done from anon, authenticated;

-- 4) Escolher o jogador (uma vez por conta)
create or replace function public.team_claim(p_name text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Faça login primeiro'; end if;
  if p_name not in ('Mattz','Luizinho','Tony','V1nox','Dub','Faros','Jambo') then
    raise exception 'Jogador inválido';
  end if;
  if exists (select 1 from team_who where uid = auth.uid()) then
    raise exception 'Sua conta já escolheu um jogador';
  end if;
  begin
    insert into team_who(uid, name) values (auth.uid(), p_name);
  exception when unique_violation then
    raise exception 'Esse jogador já foi escolhido por outra conta. Fale com o Mattz.';
  end;
end $$;

create or replace function public.team_my_name() returns text
language sql stable security definer set search_path = public as $$
  select name from team_who where uid = auth.uid();
$$;

create or replace function public.team_my_rated() returns text[]
language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(match_id), '{}') from peer_done where uid = auth.uid();
$$;

-- 5) Enviar avaliação anônima.
--    Grava uma linha por colega avaliado em docs (col = 'peer') SEM a conta
--    de quem avaliou e com horário fixo (2000-01-01), para não dar pista.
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
            jsonb_build_object('m', p_match, 'to', k, 's', arr),
            timestamptz '2000-01-01');
  end loop;
end $$;

revoke all on function public.team_claim(text)              from public, anon;
revoke all on function public.team_my_name()                from public, anon;
revoke all on function public.team_my_rated()               from public, anon;
revoke all on function public.team_submit_peer(text, jsonb) from public, anon;
grant execute on function public.team_claim(text)              to authenticated;
grant execute on function public.team_my_name()                to authenticated;
grant execute on function public.team_my_rated()               to authenticated;
grant execute on function public.team_submit_peer(text, jsonb) to authenticated;

-- ============================================================
--  LIMPEZA OPCIONAL DO BOLÃO (tire os dois traços "--" e rode
--  só se quiser apagar de vez os dados antigos do Major)
-- ============================================================
-- delete from public.docs where col in ('matches', 'picks', 'league');

-- Para liberar um jogador escolhido errado (ex.: Tony):
-- delete from public.team_who where name = 'Tony';

-- ============================================================
--  ATUALIZAÇÃO: jogador escolhido na criação da conta
-- ============================================================
create or replace function public.team_free_names() returns text[]
language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(n order by ord), '{}')
  from unnest(array['Mattz','Luizinho','Tony','V1nox','Dub','Faros','Jambo']) with ordinality t(n, ord)
  where n not in (select name from team_who);
$$;
grant execute on function public.team_free_names() to anon, authenticated;

create or replace function public.team_on_signup() returns trigger
language plpgsql security definer set search_path = public as $$
declare p text := new.raw_user_meta_data ->> 'player';
begin
  if p in ('Mattz','Luizinho','Tony','V1nox','Dub','Faros','Jambo') then
    insert into public.team_who(uid, name) values (new.id, p) on conflict do nothing;
  end if;
  return new;
end $$;
drop trigger if exists team_on_signup on auth.users;
create trigger team_on_signup after insert on auth.users
  for each row execute function public.team_on_signup();
