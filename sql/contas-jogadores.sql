-- ============================================================
--  Cria os logins dos jogadores (usuário = nome em minúsculas)
--  Senha inicial: 123456 — o site obriga a trocar no 1º acesso.
--  Pode rodar mais de uma vez: quem já existe é pulado.
-- ============================================================
do $$
declare n text; uid uuid; em text;
begin
  foreach n in array array['Luizinho','Tony','V1nox','Dub','Faros','Jambo'] loop
    em := lower(n) || '@tazmaniacs.example';
    if exists (select 1 from auth.users where lower(email) = em) then
      raise notice '% já tem login, pulei', n; continue;
    end if;
    if exists (select 1 from public.team_who where name = n) then
      raise notice '% já está ligado a outra conta, pulei', n; continue;
    end if;
    uid := gen_random_uuid();
    insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, email_change, email_change_token_new, recovery_token)
    values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', em,
      extensions.crypt('123456', extensions.gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      jsonb_build_object('player', n, 'username', lower(n), 'must_change', true),
      now(), now(), '', '', '', '');
    insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), uid, uid::text,
      jsonb_build_object('sub', uid::text, 'email', em, 'email_verified', true),
      'email', now(), now(), now());
    insert into public.team_who(uid, name) values (uid, n) on conflict do nothing;
  end loop;
end $$;

-- Conferir:
select u.email, w.name as jogador
from auth.users u left join public.team_who w on w.uid = u.id
order by u.created_at;

-- Zerar a senha de alguém para 123456 (troque o usuário):
-- update auth.users
--   set encrypted_password = extensions.crypt('123456', extensions.gen_salt('bf')),
--       raw_user_meta_data = raw_user_meta_data || '{"must_change": true}'::jsonb
--   where email = 'tony@tazmaniacs.example';
