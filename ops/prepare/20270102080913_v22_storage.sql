-- 仅首次准备 v2 空存档区。若已存在同名区域，整条语句会停止。
do $setup$
begin
  create schema miner22;
  revoke all on schema miner22 from public, anon, authenticated, service_role;

  create table miner22.cloud_saves (
    user_id uuid primary key,
    save_data text not null check (length(save_data)>0),
    save_version integer not null check (save_version=22),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    device_id text
  );
  create table miner22.cloud_saves_bak (
    user_id uuid not null,
    slot smallint not null,
    save_data text not null check (length(save_data)>0),
    save_version integer not null check (save_version=22),
    playtime numeric,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    primary key (user_id,slot)
  );
  create table miner22.cloud_saves_snapshot (
    user_id uuid not null,
    snap_date date not null default current_date,
    save_data text not null check (length(save_data)>0),
    save_version integer not null check (save_version=22),
    playtime numeric,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    primary key (user_id,snap_date)
  );
  alter table miner22.cloud_saves enable row level security;
  alter table miner22.cloud_saves_bak enable row level security;
  alter table miner22.cloud_saves_snapshot enable row level security;
  revoke all on all tables in schema miner22 from public, anon, authenticated, service_role;
end
$setup$;

select
  (select count(*) from miner22.cloud_saves) as "新版主档",
  (select count(*) from miner22.cloud_saves_bak) as "新版保底",
  (select count(*) from miner22.cloud_saves_snapshot) as "新版快照",
  (select count(*) from pg_class where relnamespace='miner22'::regnamespace
    and relkind='r' and relrowsecurity) as "开启行级保护的表数",
  (select string_agg(proname || '(' || oidvectortypes(proargtypes) || ')', ', ' order by proname)
   from pg_proc where pronamespace='public'::regnamespace
   and proname in ('push_save_v17','pull_save_v17','push_backup_save_v17',
                   '_market_save_write','session_claim','session_ping','session_release'))
   as "旧接口参数类型",
  (select string_agg(distinct proname, ', ' order by proname)
   from pg_proc where pronamespace='public'::regnamespace
   and proname ~ 'market|^lb_|save|^session_|^redeem|^get_game_version'
   and prosrc ~* '\m(21|execute|set_config|current_setting)\M|v17\.')
   as "需核对的旧函数";
