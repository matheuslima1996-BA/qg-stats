-- ============================================================
--  LEETIFY: Steam64 dos jogadores + chave da API (aba Partidas antigas)
--  Rode no SQL Editor do Supabase. Pode rodar mais de uma vez.
-- ============================================================
alter table public.team_players add column if not exists steam64 text;

create or replace function public.team_set_steam(p_name text, p_steam text) returns void
language plpgsql security definer set search_path = public as $$
declare t text; s text := nullif(btrim(coalesce(p_steam, '')), '');
begin
  select team into t from team_players where name = p_name;
  if not found then raise exception 'Jogador não encontrado'; end if;
  if not public.can_admin(coalesce(t, 'taz')) then raise exception 'Só o admin do time pode mudar o Steam64'; end if;
  if s is not null and s !~ '^7656\d{13}(\s*,\s*7656\d{13})*$' then raise exception 'Steam64 inválido: 17 dígitos começando com 7656 (vários separados por vírgula)'; end if;
  update team_players set steam64 = s where name = p_name;
end $$;
revoke all on function public.team_set_steam(text, text) from public, anon;
grant execute on function public.team_set_steam(text, text) to authenticated;

-- Chave da API do Leetify: guardada no banco, lida só por quem está logado no site
create table if not exists public.app_config (k text primary key, v text not null, updated_at timestamptz not null default now());
alter table public.app_config enable row level security;   -- sem políticas: ninguém lê direto, só pelas funções abaixo

create or replace function public.leetify_key() returns text
language sql stable security definer set search_path = public as $$
  select case when auth.uid() is not null then (select v from app_config where k = 'leetify_key') end;
$$;
revoke all on function public.leetify_key() from public, anon;
grant execute on function public.leetify_key() to authenticated;

create or replace function public.set_leetify_key(p_key text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_super() then raise exception 'Só o admin geral muda a chave do Leetify'; end if;
  if nullif(btrim(coalesce(p_key, '')), '') is null then delete from app_config where k = 'leetify_key'; return; end if;
  insert into app_config (k, v, updated_at) values ('leetify_key', btrim(p_key), now())
    on conflict (k) do update set v = excluded.v, updated_at = now();
end $$;
revoke all on function public.set_leetify_key(text) from public, anon;
grant execute on function public.set_leetify_key(text) to authenticated;

-- Steam64 do time Tazmaniacs (mais de uma conta: separe por vírgula)
update public.team_players set steam64 = '76561198795698678' where name = 'Mattz';
update public.team_players set steam64 = '76561199864629309' where name = 'Luizinho';
update public.team_players set steam64 = '76561198751427952,76561198215790783' where name = 'Tony';
update public.team_players set steam64 = '76561199000337141' where name = 'V1nox';
update public.team_players set steam64 = '76561199645734161' where name = 'Dub';
update public.team_players set steam64 = '76561198372358311' where name = 'Faros';
update public.team_players set steam64 = '76561198789047429' where name = 'Jambo';
update public.team_players set steam64 = '76561198305076854' where name = 'Morais';
-- Fix (Yago): conta principal + conta fake
update public.team_players set steam64 = concat_ws(',', nullif(steam64, ''), '76561199025592885') where name = 'Fix' and coalesce(steam64, '') not like '%76561199025592885%';

select name, team, steam64 from public.team_players order by team, name;
