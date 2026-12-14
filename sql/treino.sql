-- ============================================================
--  TREINO DO DIA (privado) + contagem de dias para o time
-- ============================================================
create table if not exists public.personal_training (
  uid        uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  plan       jsonb not null default '[]'::jsonb,
  log        jsonb not null default '{}'::jsonb,
  share      boolean not null default true,
  updated_at timestamptz not null default now()
);
alter table public.personal_training enable row level security;
revoke all on public.personal_training from anon;
grant select, insert, update on public.personal_training to authenticated;
drop policy if exists "treino le" on public.personal_training;
drop policy if exists "treino grava" on public.personal_training;
drop policy if exists "treino altera" on public.personal_training;
create policy "treino le"     on public.personal_training for select to authenticated using (uid = auth.uid());
create policy "treino grava"  on public.personal_training for insert to authenticated with check (uid = auth.uid());
create policy "treino altera" on public.personal_training for update to authenticated using (uid = auth.uid()) with check (uid = auth.uid());

-- Só a quantidade de dias treinados nos últimos 7 dias, de quem deixou compartilhar
create or replace function public.team_training_week(p_team text) returns table(name text, days int)
language plpgsql stable security definer set search_path = public as $$
begin
  if p_team <> public.my_team() and not public.is_admin() then return; end if;
  return query
    select p.name::text,
           (select count(*)::int from jsonb_each(t.log) e
             where e.key >= to_char(current_date - 6, 'YYYY-MM-DD')
               and jsonb_typeof(e.value -> 'done') = 'array'
               and jsonb_array_length(e.value -> 'done') > 0)
    from team_who w
    join team_players p on p.name = w.name and p.team = p_team
    join personal_training t on t.uid = w.uid and t.share;
end $$;
revoke all on function public.team_training_week(text) from public, anon;
grant execute on function public.team_training_week(text) to authenticated;
