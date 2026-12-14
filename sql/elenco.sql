-- ============================================================
--  ELENCO NO BANCO (adicionar / tirar jogadores pelo site)
--  Cole tudo no SQL Editor e clique em Run (uma vez).
-- ============================================================
create table if not exists public.team_players (
  name       text primary key,
  color      text not null default '#8b96a5',
  active     boolean not null default true,
  created_at timestamptz not null default now()
);
create unique index if not exists team_players_lower_name on public.team_players (lower(name));
alter table public.team_players enable row level security;
grant select on public.team_players to authenticated;
drop policy if exists "ler elenco" on public.team_players;
create policy "ler elenco" on public.team_players for select to authenticated using (true);

insert into public.team_players (name, color, created_at) values
  ('Mattz',    '#e5a83b', '2026-01-01 00:00:01+00'),
  ('Luizinho', '#5d9cec', '2026-01-01 00:00:02+00'),
  ('Tony',     '#7bd88f', '2026-01-01 00:00:03+00'),
  ('V1nox',    '#ff6b9a', '2026-01-01 00:00:04+00'),
  ('Dub',      '#b38cff', '2026-01-01 00:00:05+00'),
  ('Faros',    '#4fd1c5', '2026-01-01 00:00:06+00'),
  ('Jambo',    '#ff8a4c', '2026-01-01 00:00:07+00')
on conflict do nothing;

create or replace function public.team_is_player(p text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from team_players where name = p and active);
$$;

-- As funções antigas passam a olhar o elenco do banco
create or replace function public.team_free_names() returns text[]
language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(name order by created_at), '{}')
  from team_players where active and name not in (select name from team_who);
$$;

create or replace function public.team_claim(p_name text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Faça login primeiro'; end if;
  if not team_is_player(p_name) then raise exception 'Jogador inválido'; end if;
  if exists (select 1 from team_who where uid = auth.uid()) then raise exception 'Sua conta já escolheu um jogador'; end if;
  begin
    insert into team_who(uid, name) values (auth.uid(), p_name);
  exception when unique_violation then
    raise exception 'Esse jogador já foi escolhido por outra conta. Fale com o admin.';
  end;
end $$;

create or replace function public.team_on_signup() returns trigger
language plpgsql security definer set search_path = public as $$
declare p text := new.raw_user_meta_data ->> 'player';
begin
  if p is not null and public.team_is_player(p) then
    insert into public.team_who(uid, name) values (new.id, p) on conflict do nothing;
  end if;
  return new;
end $$;

create or replace function public.team_create_login(p_name text) returns void
language plpgsql security definer set search_path = public as $$
declare uid uuid; em text;
begin
  if not public.is_admin() then raise exception 'Só administradores podem criar logins'; end if;
  if not team_is_player(p_name) then raise exception 'Jogador inválido'; end if;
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

-- Novas: adicionar jogador (já cria o login), tirar/voltar ao elenco, trocar cor
create or replace function public.team_add_player(p_name text, p_color text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Só administradores podem adicionar jogadores'; end if;
  if p_name !~ '^[A-Za-z0-9_.-]{2,20}$' then raise exception 'Tag inválida: use de 2 a 20 letras, números, ponto, traço ou _'; end if;
  if p_color !~ '^#[0-9a-fA-F]{6}$' then p_color := '#8b96a5'; end if;
  begin
    insert into team_players(name, color) values (p_name, p_color);
  exception when unique_violation then
    raise exception 'Já existe um jogador com essa tag';
  end;
  perform public.team_create_login(p_name);
end $$;

create or replace function public.team_set_active(p_name text, p_active boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Só administradores podem mudar o elenco'; end if;
  update team_players set active = p_active where name = p_name;
  if not found then raise exception 'Jogador não encontrado'; end if;
end $$;

create or replace function public.team_set_color(p_name text, p_color text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Só administradores podem mudar cores'; end if;
  if p_color !~ '^#[0-9a-fA-F]{6}$' then raise exception 'Cor inválida'; end if;
  update team_players set color = p_color where name = p_name;
end $$;

revoke all on function public.team_add_player(text, text)       from public, anon;
revoke all on function public.team_set_active(text, boolean)    from public, anon;
revoke all on function public.team_set_color(text, text)        from public, anon;
revoke all on function public.team_create_login(text)           from public, anon;
grant execute on function public.team_add_player(text, text)    to authenticated;
grant execute on function public.team_set_active(text, boolean) to authenticated;
grant execute on function public.team_set_color(text, text)     to authenticated;
grant execute on function public.team_create_login(text)        to authenticated;
grant execute on function public.team_free_names()              to anon, authenticated;

select name, color, active from public.team_players order by created_at;
