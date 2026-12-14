-- ============================================================
--  AGENDA DO TIME: cada jogador marca os horários livres
-- ============================================================
create table if not exists public.team_agenda (
  name       text primary key references public.team_players(name) on delete cascade on update cascade,
  team       text not null,
  slots      jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.team_agenda enable row level security;
revoke all on public.team_agenda from anon;
grant select on public.team_agenda to authenticated;
drop policy if exists "ler agenda" on public.team_agenda;
create policy "ler agenda" on public.team_agenda for select to authenticated
  using (team = public.my_team() or public.is_admin());

create or replace function public.agenda_set(p_slots jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare v_name text; v_team text;
begin
  select w.name, p.team into v_name, v_team
    from team_who w join team_players p on p.name = w.name where w.uid = auth.uid();
  if v_name is null then raise exception 'Sua conta não está ligada a um jogador'; end if;
  if jsonb_typeof(p_slots) <> 'array' or jsonb_array_length(p_slots) > 35 then raise exception 'Agenda inválida'; end if;
  insert into team_agenda(name, team, slots, updated_at) values (v_name, v_team, p_slots, now())
  on conflict (name) do update set team = excluded.team, slots = excluded.slots, updated_at = now();
end $$;
revoke all on function public.agenda_set(jsonb) from public, anon;
grant execute on function public.agenda_set(jsonb) to authenticated;
