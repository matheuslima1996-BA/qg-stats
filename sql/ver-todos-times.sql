-- ============================================================
--  VER OS DADOS DOS DOIS TIMES
--  Permite que um admin de time (ex.: Fix) VEJA os dados do outro time:
--  partidas, notas, evolução, medalhas, agenda e estratégias.
--  Só visualização: registrar partidas, logins e elenco continuam com os
--  admins de cada time. Avaliações continuam anônimas.
--  Rode depois de admins-por-time.sql e estrategias-todos-times.sql.
-- ============================================================
alter table public.admins add column if not exists view_all boolean not null default false;

create or replace function public.can_view(p_team text) returns boolean
language sql stable security definer set search_path = public as $$
  select public.can_admin(p_team)
      or exists (select 1 from admins where lower(email) = public.jwt_email() and view_all);
$$;
grant execute on function public.can_view(text) to authenticated;

-- Leitura das partidas e avaliações (anônimas)
drop policy if exists "ler" on public.docs;
create policy "ler" on public.docs for select to authenticated using (
  col not in ('team_matches', 'peer')
  or public.is_super()
  or coalesce(data ->> 'team', 'taz') = public.my_team()
  or public.can_view(coalesce(data ->> 'team', 'taz'))
);

-- Leitura das estratégias
drop policy if exists "ler estrategias" on public.team_strats;
create policy "ler estrategias" on public.team_strats for select to authenticated
  using (team = public.my_team() or public.can_strat(team) or public.can_view(team));

-- O site pergunta isso no login
create or replace function public.admin_info() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'super', public.is_super(),
    'team', (select team from admins where lower(email) = public.jwt_email() and team is not null limit 1),
    'strat_all', exists (select 1 from admins where lower(email) = public.jwt_email() and strat_all),
    'view_all', exists (select 1 from admins where lower(email) = public.jwt_email() and view_all));
$$;

drop function if exists public.admin_list();
create function public.admin_list() returns table(email text, team text, strat_all boolean, view_all boolean)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_super() then raise exception 'Só o admin geral vê a lista de admins'; end if;
  return query select a.email::text, a.team::text, a.strat_all, a.view_all from admins a order by a.team nulls first, a.email;
end $$;
revoke all on function public.admin_list() from public, anon;
grant execute on function public.admin_list() to authenticated;

create or replace function public.admin_set_view_all(p_tag text, p_on boolean) returns void
language plpgsql security definer set search_path = public as $$
declare em text := lower(p_tag) || '@tazmaniacs.example';
begin
  if not public.is_super() then raise exception 'Só o admin geral muda essa permissão'; end if;
  update admins set view_all = coalesce(p_on, false) where lower(email) = em;
  if not found then raise exception 'Essa pessoa não é admin'; end if;
end $$;
revoke all on function public.admin_set_view_all(text, boolean) from public, anon;
grant execute on function public.admin_set_view_all(text, boolean) to authenticated;

-- Fix: ver os dados dos dois times
update public.admins set view_all = true where lower(email) = 'fix@tazmaniacs.example';

select email, coalesce(team, 'GERAL') as administra,
       strat_all as estrategias_todos_times, view_all as ve_todos_times
  from public.admins order by team nulls first, email;
