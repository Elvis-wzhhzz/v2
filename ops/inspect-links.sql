select
 string_agg(distinct proname, ', ' order by proname)
   filter (where prosrc ~* 'cloud_saves|admin_save_backup') as "直接用存档表",
 string_agg(distinct proname, ', ' order by proname)
   filter (where prosrc ~* 'push_save|pull_save|push_backup_save|snapshot_my_save') as "调用存档接口",
 string_agg(distinct proname, ', ' order by proname)
   filter (where proname ~ '^(session_|v22_|miner17_)') as "会话和新接口",
 (select string_agg(relname, ', ' order by relname)
  from pg_class where relnamespace='public'::regnamespace
    and relkind in ('r','p')
    and relname ~* 'market|chess|session|leader|^lb_|redeem') as "关联表"
from pg_proc
where pronamespace='public'::regnamespace
  and prokind='f';
