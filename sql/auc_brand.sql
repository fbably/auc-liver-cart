-- Cart brand name (Faisal, 17 Dec 2026): stored per player, shown on the projector next to the name.
-- Race screens rank by sales: auc_state also returns each day's sales.
-- Additive: existing games and players keep working; brand is null for anyone who joined before.
begin;
alter table auc.players add column if not exists brand text;
drop function if exists public.auc_join(text, text);
create or replace function public.auc_join(p_code text, p_name text, p_brand text default null)
 returns json language plpgsql security definer set search_path to 'auc','public' as $function$
declare g uuid; p auc.players;
begin
  select id into g from auc.games where code=p_code; if g is null then raise exception 'no game'; end if;
  if (select count(*) from auc.players where game_id=g) >= 80 then raise exception 'full'; end if;
  insert into auc.players(game_id,name,brand) values(g, left(trim(p_name),24), nullif(left(trim(coalesce(p_brand,'')),24),'')) returning * into p;
  return json_build_object('id',p.id,'token',p.token);
end $function$;
grant execute on function public.auc_join(text,text,text) to anon, authenticated;
create or replace function public.auc_state(p_code text)
 returns json language sql security definer set search_path to 'auc','public' as $function$
  select json_build_object(
    'phase',g.phase,'round',g.round,'ends_at',g.phase_ends_at,'now',now(),
    'players',(select count(*) from auc.players where game_id=g.id),
    'board',(select coalesce(json_agg(json_build_object('name',p.name,'brand',p.brand,'r',(select coalesce(json_agg(json_build_object('round',r.round,'profit',r.profit,'sales',coalesce((r.report->>'sales')::int,0)) order by r.round),'[]') from auc.results r where r.player_id=p.id)) order by p.created_at),'[]') from auc.players p where p.game_id=g.id))
  from auc.games g where g.code=p_code;
$function$;
commit;
