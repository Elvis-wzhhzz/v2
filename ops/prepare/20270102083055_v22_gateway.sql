-- 第五步。只创建新版接口，默认关闭。无旧服数据读写。
begin;
set local lock_timeout='3s';

do $preflight$
begin
 if exists(select from pg_proc where pronamespace='public'::regnamespace and left(proname,4)='v22_')
 then raise exception '已有 v22 接口，请停止并核对'; end if;
 if (select count(*) from pg_class where relnamespace='miner22'::regnamespace and relkind='r' and relrowsecurity)<>15
 or (select count(*) from pg_proc where pronamespace='miner22'::regnamespace)<>27
 then raise exception '前四步结构不符'; end if;
end $preflight$;

create schema miner22_api;
revoke all on schema miner22_api from public,anon,authenticated,service_role;
grant usage on schema miner22_api to authenticated;

create table miner22.release_control(
 singleton boolean primary key default true check(singleton),
 live boolean not null default false,
 game_version text not null default '20'
);
create table miner22.testers(user_id uuid primary key);
alter table miner22.release_control enable row level security;
alter table miner22.testers enable row level security;
revoke all on miner22.release_control,miner22.testers from public,anon,authenticated,service_role;
insert into miner22.release_control default values;

create function miner22.require_access() returns void language plpgsql stable set search_path='' as $$
declare u uuid:=auth.uid();
begin
 if u is null or coalesce((auth.jwt()->>'is_anonymous')::boolean,false) then
  raise exception 'LOGIN_REQUIRED' using errcode='42501';
 end if;
 if not exists(select from miner22.release_control where singleton and
   (live or exists(select from miner22.testers where user_id=u))) then
  raise exception 'V22_CLOSED' using errcode='42501';
 end if;
end $$;
create function miner22.get_game_version() returns text language sql stable set search_path='' as $$
 select game_version from miner22.release_control where singleton
$$;
revoke all on function miner22.require_access(),miner22.get_game_version() from public,anon,authenticated,service_role;

-- 仅为固定白名单生成同签名的转发函数。私有写入工具和交易结算工具都不在名单内。
do $install$
declare
 names constant text[]:=array[
  'session_claim','session_ping','session_release','pull_save','push_save',
  'pull_backup_saves','push_backup_save','snapshot_my_save','get_game_version',
  'lb_push','lb_board','lb_tower_push','lb_tower_board','redeem_code',
  'market_register_name','market_post_message','market_message_page','market_mark_mentions_read',
  'market_snapshot','market_listing_page','market_notification_status','market_action'
 ];
 n text; decl text; types text; args text; ret text; body text; api text;
begin
 foreach n in array names loop
  select pg_get_function_identity_arguments(p.oid), oidvectortypes(p.proargtypes),
   pg_get_function_result(p.oid),
   coalesce((select string_agg('$'||i,', ' order by i) from generate_series(1,p.pronargs) i),'')
  into strict decl,types,ret,args
  from pg_proc p where p.pronamespace='miner22'::regnamespace and p.proname=n
   and p.prokind='f' and not p.proretset and p.pronargdefaults=0
   and p.prorettype in ('void'::regtype,'jsonb'::regtype,'bigint'::regtype,'text'::regtype);
  api:='v22_'||n;
  body:=format('begin perform miner22.require_access(); %s miner22.%I(%s); end',
               case when ret='void' then 'perform' else 'return' end,n,args);
  execute format('create function miner22_api.%I(%s) returns %s language plpgsql security definer set search_path = %L as %L',
                 n,decl,ret,'',body);
  execute format('revoke all on function miner22_api.%I(%s) from public,anon,authenticated,service_role',n,types);
  execute format('grant execute on function miner22_api.%I(%s) to authenticated',n,types);
  execute format('create function public.%I(%s) returns %s language sql security invoker set search_path = %L as %L',
                 api,decl,ret,'',format('select miner22_api.%I(%s)',n,args));
  execute format('revoke all on function public.%I(%s) from public,anon,authenticated,service_role',api,types);
  execute format('grant execute on function public.%I(%s) to authenticated',api,types);
 end loop;
end $install$;

do $verify$
begin
 if exists(select from pg_proc p where p.pronamespace='public'::regnamespace and left(proname,4)='v22_'
    and (p.prosecdef or has_function_privilege('anon',p.oid,'execute') or not has_function_privilege('authenticated',p.oid,'execute')))
 or has_schema_privilege('authenticated','miner22','usage')
 or has_schema_privilege('anon','miner22_api','usage')
 or exists(select from miner22.testers) or exists(select from miner22.release_control where live)
 then raise exception '新版接口权限检查未通过，取消本次安装'; end if;
end $verify$;
notify pgrst,'reload schema';
commit;

select
 count(*) as "新版接口",
 count(*) filter(where has_function_privilege('anon',oid,'execute')) as "未登录可调用",
 count(*) filter(where prosecdef) as "公开提权函数",
 (select count(*) from pg_class where relnamespace='miner22'::regnamespace and relkind='r' and relrowsecurity) as "新版保护表",
 (select live from miner22.release_control) as "已全服开放",
 (select count(*) from miner22.testers) as "测试账号",
 (select count(*) from miner22.cloud_saves) as "新版主档",
 (select count(*) from miner22.sessions) as "新版会话"
from pg_proc where pronamespace='public'::regnamespace and left(proname,4)='v22_';
