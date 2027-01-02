-- Install after the final legacy save sync, while v17.3 writes are stopped.
-- Deliberately create a new immutable copy. Do not reuse the safety backup.
begin isolation level repeatable read;
set local lock_timeout = '3s';
set local row_security = off;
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
