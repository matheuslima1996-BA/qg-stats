-- Adiciona os colegas do Fix/Morais ao time Star, com o Steam64 de cada um.
-- Se o jogador já existir na Star com o mesmo nome, só grava o Steam64.
with novos(name, color, steam64) as (values
  ('Aroeira',  '#c084fc', '76561198815111970'),
  ('Cavera',   '#60a5fa', '76561198129572929'),
  ('BIT',      '#34d399', '76561198283277316'),
  ('AnubisG',  '#fbbf24', '76561198374140526'),
  ('TiagoBLA', '#f472b6', '76561198857824565'),
  ('Vendetta', '#22d3ee', '76561198187814605')
),
upd as (
  update team_players t set steam64 = n.steam64, active = true
  from novos n
  where t.team = 'star' and lower(t.name) = lower(n.name)
  returning t.name
)
insert into team_players (name, color, active, team, steam64)
select n.name, n.color, true, 'star', n.steam64
from novos n
where not exists (select 1 from team_players t where t.team = 'star' and lower(t.name) = lower(n.name));

-- Conferir:
select name, team, steam64 from team_players where team = 'star' order by name;
