-- ============================================================
--  ESTRATÉGIAS DE TODOS OS TIMES
--  Permite que um admin de time (ex.: Fix e Morais, da Star) veja e edite
--  as estratégias dos DOIS times. Partidas, notas, logins e elenco continuam
--  separados por time. Rode depois de admins-por-time.sql e estrategias.sql.
-- ============================================================
alter table public.admins add column if not exists strat_all boolean not null default false;

-- Pode mexer nas estratégias deste time?
create or replace function public.can_strat(p_team text) returns boolean
language sql stable security definer set search_path = public as $$
  select public.can_admin(p_team)
      or exists (select 1 from admins where lower(email) = public.jwt_email() and strat_all);
$$;
grant execute on function public.can_strat(text) to authenticated;

drop policy if exists "ler estrategias" on public.team_strats;
drop policy if exists "admin estrategias" on public.team_strats;
create policy "ler estrategias" on public.team_strats for select to authenticated
  using (team = public.my_team() or public.can_strat(team));
create policy "admin estrategias" on public.team_strats for all to authenticated
  using (public.can_strat(team)) with check (public.can_strat(team));

-- O site pergunta isso no login
create or replace function public.admin_info() returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'super', public.is_super(),
    'team', (select team from admins where lower(email) = public.jwt_email() and team is not null limit 1),
    'strat_all', exists (select 1 from admins where lower(email) = public.jwt_email() and strat_all));
$$;

-- Lista de admins com a nova opção
drop function if exists public.admin_list();
create function public.admin_list() returns table(email text, team text, strat_all boolean)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_super() then raise exception 'Só o admin geral vê a lista de admins'; end if;
  return query select a.email::text, a.team::text, a.strat_all from admins a order by a.team nulls first, a.email;
end $$;
revoke all on function public.admin_list() from public, anon;
grant execute on function public.admin_list() to authenticated;

-- Liga/desliga pelo site (só o admin geral)
create or replace function public.admin_set_strat_all(p_tag text, p_on boolean) returns void
language plpgsql security definer set search_path = public as $$
declare em text := lower(p_tag) || '@tazmaniacs.example';
begin
  if not public.is_super() then raise exception 'Só o admin geral muda essa permissão'; end if;
  update admins set strat_all = coalesce(p_on, false) where lower(email) = em;
  if not found then raise exception 'Essa pessoa não é admin'; end if;
end $$;
revoke all on function public.admin_set_strat_all(text, boolean) from public, anon;
grant execute on function public.admin_set_strat_all(text, boolean) to authenticated;

-- Fix e Morais: estratégias dos dois times
update public.admins set strat_all = true
 where lower(email) in ('fix@tazmaniacs.example', 'morais@tazmaniacs.example');

select email, coalesce(team, 'GERAL') as administra, strat_all as estrategias_todos_times
  from public.admins order by team nulls first, email;
