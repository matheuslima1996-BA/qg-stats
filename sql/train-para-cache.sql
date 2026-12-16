-- Troca o mapa Train por Cache em tudo que já foi lançado
-- Partidas do time
update public.docs
   set data = jsonb_set(data, '{map}', '"Cache"')
 where col = 'team_matches' and lower(trim(data ->> 'map')) = 'train';
-- Partidas solo (Meu espaço)
update public.personal_matches
   set data = jsonb_set(data, '{map}', '"Cache"')
 where lower(trim(data ->> 'map')) = 'train';
-- Estratégias
update public.team_strats set map = 'cache' where map = 'train';

-- Conferência: deve voltar 0 em tudo
select 'partidas do time' as onde, count(*) from public.docs where col = 'team_matches' and lower(trim(data ->> 'map')) = 'train'
union all select 'partidas solo', count(*) from public.personal_matches where lower(trim(data ->> 'map')) = 'train'
union all select 'estratégias', count(*) from public.team_strats where map = 'train';
