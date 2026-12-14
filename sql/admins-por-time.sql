-- ============================================================
--  ADMINS POR TIME
--  Geral (team vazio) = vê tudo e define admins.
--  Admin de time = só partidas, logins e elenco do próprio time.
--  Ninguém altera avaliações anônimas.
-- ============================================================
alter table public.admins add column if not exists team text references public.teams(id);

-- Tabela fechada: só as funções abaixo leem/escrevem
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

create or replace function public.jwt_email() returns text
language sql stable as $$ select lower(coalesce(auth.jwt() ->> 'email', '')) $$;

create or replace function public.is_super() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where lower(email) = public.jwt_email() and team is null);
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where lower(email) = public.jwt_email());
$$;

create or replace function public.can_admin(p_team text) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_super() or exists (select 1 from admins where lower(email) = public.jwt_email() and team = p_team);
$$;

create or replace function public.admin_info() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'super', public.is_super(),
    'team', (select team from admins where lower(email) = public.jwt_email() and team is not null limit 1));
$$;

-- Leitura: o próprio time; admin geral vê tudo; admin de time vê o time dele
drop policy if exists "ler" on public.docs;
create policy "ler" on public.docs for select to authenticated using (
  col not in ('team_matches', 'peer')
  or public.is_super()
  or coalesce(data ->> 'team', 'taz') = public.my_team()
  or public.can_admin(coalesce(data ->> 'team', 'taz'))
);

-- Escrita de admin: partidas só do time que administra; avaliações (peer) ninguém mexe
drop policy if exists "admin" on public.docs;
create policy "admin" on public.docs for all to authenticated
  using (col <> 'peer' and (public.is_super() and col <> 'team_matches'
         or (col = 'team_matches' and public.can_admin(coalesce(data ->> 'team', 'taz')))))
  with check (col <> 'peer' and (public.is_super() and col <> 'team_matches'
         or (col = 'team_matches' and public.can_admin(coalesce(data ->> 'team', 'taz')))));

-- Time de um jogador
create or replace function public.player_team(p_name text) returns text
language sql stable security definer set search_path = public as $$
  select team from team_players where name = p_name;
$$;

-- Logins e elenco checam o time do jogador
create or replace function public.team_create_login(p_name text) returns void
language plpgsql security definer set search_path = public as $$
declare uid uuid; em text;
begin
  if not team_is_player(p_name) then raise exception 'Jogador inválido'; end if;
  if not public.can_admin(public.player_team(p_name)) then raise exception 'Você não administra o time desse jogador'; end if;
  if exists (select 1 from team_who where name = p_name) then raise exception 'Esse jogador já tem login'; end if;
  em := lower(p_name) || '@tazmaniacs.example';
  if exists (select 1 from auth.users where lower(email) = em) then raise exception 'Já existe um login com essa tag'; end if;
  uid := gen_random_uuid();
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, email_change, email_change_token_new, recovery_token)
  values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', em,
    extensions.crypt('123456', extensions.gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}'::jsonb,
    jsonb_build_object('player', p_name, 'username', lower(p_name), 'must_change', true),
    now(), now(), '', '', '', '');
  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), uid, uid::text,
    jsonb_build_object('sub', uid::text, 'email', em, 'email_verified', true),
    'email', now(), now(), now());
  insert into team_who(uid, name) values (uid, p_name) on conflict do nothing;
end $$;

create or replace function public.team_reset_password(p_name text) returns void
language plpgsql security definer set search_path = public as $$
declare v_uid uuid; v_email text;
begin
  if not public.can_admin(public.player_team(p_name)) then raise exception 'Você não administra o time desse jogador'; end if;
  select w.uid into v_uid from team_who w where w.name = p_name;
  if v_uid is null then raise exception 'Esse jogador ainda não tem login'; end if;
  select lower(email) into v_email from auth.users where id = v_uid;
  if v_email = public.jwt_email() then raise exception 'Use o perfil para trocar a sua própria senha'; end if;
  if exists (select 1 from admins where lower(email) = v_email) and not public.is_super() then
    raise exception 'Só o admin geral pode zerar a senha de outro admin';
  end if;
  if exists (select 1 from admins where lower(email) = v_email and team is null) then
    raise exception 'A senha de um admin geral não pode ser zerada pelo site';
  end if;
  update auth.users
     set encrypted_password = extensions.crypt('123456', extensions.gen_salt('bf')),
         raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || '{"must_change":true}'::jsonb,
         updated_at = now()
   where id = v_uid;
end $$;

create or replace function public.team_add_player(p_name text, p_color text, p_team text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.can_admin(p_team) then raise exception 'Você não administra esse time'; end if;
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

create or replace function public.team_add_player(p_name text, p_color text) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform public.team_add_player(p_name, p_color, coalesce((select team from admins where lower(email) = public.jwt_email() and team is not null limit 1), 'taz'));
end $$;

create or replace function public.team_set_active(p_name text, p_active boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.can_admin(public.player_team(p_name)) then raise exception 'Você não administra o time desse jogador'; end if;
  update team_players set active = p_active where name = p_name;
  if not found then raise exception 'Jogador não encontrado'; end if;
end $$;

create or replace function public.team_set_color(p_name text, p_color text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.can_admin(public.player_team(p_name)) then raise exception 'Você não administra o time desse jogador'; end if;
  if p_color !~ '^#[0-9a-fA-F]{6}$' then raise exception 'Cor inválida'; end if;
  update team_players set color = p_color where name = p_name;
end $$;

create or replace function public.team_set_team(p_name text, p_team text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_super() then raise exception 'Só o admin geral pode mudar jogadores de time'; end if;
  if not exists (select 1 from teams where id = p_team) then raise exception 'Time inválido'; end if;
  update team_players set team = p_team where name = p_name;
  if not found then raise exception 'Jogador não encontrado'; end if;
end $$;

-- Gerenciar admins (só o geral)
create or replace function public.admin_list() returns table(email text, team text)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_super() then raise exception 'Só o admin geral vê a lista de admins'; end if;
  return query select a.email::text, a.team::text from admins a order by a.team nulls first, a.email;
end $$;

create or replace function public.admin_set(p_tag text, p_team text) returns void
language plpgsql security definer set search_path = public as $$
declare em text := lower(p_tag) || '@tazmaniacs.example';
begin
  if not public.is_super() then raise exception 'Só o admin geral define admins'; end if;
  if not exists (select 1 from team_players where lower(name) = lower(p_tag)) then raise exception 'Jogador não encontrado'; end if;
  if p_team is not null and not exists (select 1 from teams where id = p_team) then raise exception 'Time inválido'; end if;
  if em = public.jwt_email() then raise exception 'Você não pode mudar o seu próprio acesso'; end if;
  delete from admins where lower(email) = em;
  insert into admins(email, team) values (em, p_team);
end $$;

create or replace function public.admin_remove(p_tag text) returns void
language plpgsql security definer set search_path = public as $$
declare em text := lower(p_tag) || '@tazmaniacs.example';
begin
  if not public.is_super() then raise exception 'Só o admin geral remove admins'; end if;
  if em = public.jwt_email() then raise exception 'Você não pode remover a si mesmo'; end if;
  delete from admins where lower(email) = em;
end $$;

revoke all on function public.admin_list()               from public, anon;
revoke all on function public.admin_set(text, text)      from public, anon;
revoke all on function public.admin_remove(text)         from public, anon;
revoke all on function public.team_set_team(text, text)  from public, anon;
grant execute on function public.admin_info()            to authenticated;
grant execute on function public.admin_list()            to authenticated;
grant execute on function public.admin_set(text, text)   to authenticated;
grant execute on function public.admin_remove(text)      to authenticated;
grant execute on function public.is_admin()              to authenticated;
grant execute on function public.team_set_team(text, text) to authenticated;

-- Você como admin geral
update public.admins set team = null where lower(email) = 'mattz@tazmaniacs.example';
insert into public.admins(email) select 'mattz@tazmaniacs.example'
 where not exists (select 1 from public.admins where lower(email) = 'mattz@tazmaniacs.example');

select email, coalesce(team, 'GERAL') as administra from public.admins order by team nulls first, email;
