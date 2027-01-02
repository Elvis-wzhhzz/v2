with f as (
  select proname, lower(prosrc) as body
  from pg_proc
  where pronamespace = 'public'::regnamespace
    and prokind = 'f'
    and proname ~ 'market|^lb_|save|^session_|^redeem|^get_game_version'
    and proname !~ 'chess'
), t as (
  select c.oid, n.nspname || '.' || c.relname as name
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where c.relkind in ('r','p','v','m')
    and n.nspname !~ '^(pg_|information_schema|miner17_)'
    and exists (select 1 from f where strpos(body, lower(c.relname)) > 0)
)
select
  (select string_agg(name, ', ' order by name) from t) as "相关表和视图",
  (select string_agg(distinct proname, ', ' order by proname)
   from f where proname ~ 'market|^lb_|^redeem|^get_game_version') as "相关函数",
  (select string_agg(t.name || ' → ' || p.proname, ', ' order by t.name)
   from t join pg_trigger g on g.tgrelid = t.oid
   join pg_proc p on p.oid = g.tgfoid
   where not g.tgisinternal) as "自动触发的函数";
