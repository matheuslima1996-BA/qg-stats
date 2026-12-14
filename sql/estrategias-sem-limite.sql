-- Tira o limite de 80 caracteres do título das estratégias
alter table public.team_strats drop constraint if exists team_strats_title_check;
alter table public.team_strats add constraint team_strats_title_check check (char_length(btrim(title)) >= 1);
