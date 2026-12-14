-- ============================================================
--  LOGIN SÓ PELA TAG DO CS (sem e-mail)
--  Cole tudo no SQL Editor e clique em Run (uma vez).
-- ============================================================

-- 1) Admin decidido pela tabela de administradores
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins
                 where lower(email) = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;

-- 2) Sua conta passa a entrar com a tag "mattz" (a senha continua a mesma)
update auth.users
   set email = 'mattz@tazmaniacs.example',
       raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || '{"username":"mattz","player":"Mattz"}'::jsonb
 where lower(email) = 'matheusbjj96@gmail.com';
update auth.identities
   set identity_data = identity_data || '{"email":"mattz@tazmaniacs.example"}'::jsonb
 where user_id = (select id from auth.users where email = 'mattz@tazmaniacs.example');
insert into public.admins(email) values ('mattz@tazmaniacs.example') on conflict do nothing;
delete from public.admins where lower(email) = 'matheusbjj96@gmail.com';

-- 3) Admin cria o login de um jogador (tag = nome, senha 123456, troca no 1º acesso)
create or replace function public.team_create_login(p_name text) returns void
language plpgsql security definer set search_path = public as $$
declare uid uuid; em text;
begin
  if not public.is_admin() then raise exception 'Só administradores podem criar logins'; end if;
  if p_name not in ('Mattz','Luizinho','Tony','V1nox','Dub','Faros','Jambo') then raise exception 'Jogador inválido'; end if;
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

-- 4) Admin zera a senha de um jogador para 123456 (troca obrigatória no próximo acesso)
create or replace function public.team_reset_password(p_name text) returns void
language plpgsql security definer set search_path = public as $$
declare uid uuid;
begin
  if not public.is_admin() then raise exception 'Só administradores podem zerar senhas'; end if;
  select w.uid into uid from team_who w where w.name = p_name;
  if uid is null then raise exception 'Esse jogador ainda não tem login'; end if;
  update auth.users
     set encrypted_password = extensions.crypt('123456', extensions.gen_salt('bf')),
         raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || '{"must_change":true}'::jsonb,
         updated_at = now()
   where id = uid;
end $$;

revoke all on function public.team_create_login(text)   from public, anon;
revoke all on function public.team_reset_password(text) from public, anon;
grant execute on function public.team_create_login(text)   to authenticated;
grant execute on function public.team_reset_password(text) to authenticated;

-- Conferir:
select email from auth.users;
select email from public.admins;
