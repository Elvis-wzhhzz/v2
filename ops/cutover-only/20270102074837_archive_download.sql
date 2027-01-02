-- 仅在确认旧服正式停写、所有玩家已同步进度后执行。成功后旧网页将不能再写入主档和保底档。
-- Deliberately create a new immutable copy. Do not reuse the safety backup.
begin isolation level repeatable read;
set local lock_timeout = '3s';
set local row_security = off;
-- Lock before taking the first data snapshot. Any later failure rolls the whole cutover back.
lock table public.cloud_saves, public.cloud_saves_bak in share row exclusive mode;
create schema miner17_cutover_backup;
revoke all on schema miner17_cutover_backup
  from public, anon, authenticated, service_role;

create table miner17_cutover_backup.report (
  src text, n bigint, m bigint, players bigint,
  saved_at timestamptz default now()
);
alter table miner17_cutover_backup.report enable row level security;

do $$
declare
  t text;
  a bigint;
  b bigint;
  u bigint;
  mismatch boolean;
begin
  foreach t in array array[
    'cloud_saves', 'cloud_saves_bak',
    'cloud_saves_snapshot', 'admin_save_backup',
    'cloud_saves_backup_20261109'
  ] loop
    execute format('create table miner17_cutover_backup.%I
      as table public.%I', t, t);
    execute format('alter table miner17_cutover_backup.%I
      enable row level security', t);
    execute format('select count(*) from public.%I', t) into a;
    execute format('select count(*), count(distinct user_id)
      filter (where length(save_data)>0)
      from miner17_cutover_backup.%I', t) into b,u;
    execute format('select exists(
      table public.%I except all table miner17_cutover_backup.%I
    )',t,t) into mismatch;
    if a<>b or mismatch then
      raise exception 'Backup mismatch: %',t;
    end if;
    insert into miner17_cutover_backup.report(src,n,m,players)
      values(t,a,b,u);
  end loop;
end $$;

revoke all on all tables in schema miner17_cutover_backup
  from public, anon, authenticated, service_role;

create function miner17_cutover_backup.freeze_old_saves() returns trigger
language plpgsql set search_path='' as $$
begin
 raise exception 'V17.3 已停止写档，请刷新 kgcs.top 领取旧档';
end $$;
revoke all on function miner17_cutover_backup.freeze_old_saves() from public,anon,authenticated,service_role;
create trigger miner17_read_only before insert or update or delete or truncate on public.cloud_saves
 for each statement execute function miner17_cutover_backup.freeze_old_saves();
create trigger miner17_read_only before insert or update or delete or truncate on public.cloud_saves_bak
 for each statement execute function miner17_cutover_backup.freeze_old_saves();

create schema miner17_final;
revoke all on schema miner17_final from public,anon,authenticated,service_role;
create table miner17_final.files as
  select user_id, save_version, save_data, updated_at, 0 as slot
    from public.cloud_saves where length(trim(save_data))>0
  union all
  select user_id, save_version, save_data, updated_at, slot::int
    from public.cloud_saves_bak where length(trim(save_data))>0;
alter table miner17_final.files alter column user_id set not null;
alter table miner17_final.files alter column save_version set not null;
alter table miner17_final.files add primary key(user_id,slot);
alter table miner17_final.files add check (
  slot between 0 and 2 and save_version between 18 and 21 and
  left(save_data,3) in ('S2.','S3.')
);
do $$
begin
  if not exists(select from miner17_final.files where slot=0)
    or exists(
      (select user_id from public.cloud_saves_snapshot where length(trim(save_data))>0
       union select user_id from public.admin_save_backup where length(trim(save_data))>0
       union select user_id from public.cloud_saves_backup_20261109 where length(trim(save_data))>0
       union select user_id from miner17_final.files)
      except select user_id from miner17_final.files where slot=0
    ) then raise exception 'Review missing primary saves before cutover'; end if;
end $$;
alter table miner17_final.files enable row level security;
revoke all on miner17_final.files from public,anon,authenticated,service_role;
grant usage on schema miner17_final to authenticated;
grant select on miner17_final.files to authenticated;
create policy read_own on miner17_final.files for select to authenticated
  using (user_id=(select auth.uid()));
create function public.miner17_download()
returns table(label text, saved_at timestamptz, data text)
language sql stable security invoker set search_path='' as $$
  select case slot when 0 then '主档' when 1 then '当前保底档' else '上一份保底档' end,
         updated_at, save_data
    from miner17_final.files
   where user_id=(select auth.uid())
   order by slot
$$;
revoke all on function public.miner17_download() from public,anon;
grant execute on function public.miner17_download() to authenticated;
notify pgrst,'reload schema';
commit;

select count(*) filter(where slot=0) as "可领取主档人数",
 count(*) filter(where slot>0) as "可领取保底份数",
 (select count(*) from miner17_cutover_backup.report where n=m) as "已核对备份表数"
from miner17_final.files;
