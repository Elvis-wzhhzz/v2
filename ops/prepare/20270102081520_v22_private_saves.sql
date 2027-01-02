-- 第 2 步。只在 miner22 内建立私有存档逻辑，暂不开放客户端访问。
begin;
set local lock_timeout='3s';
create table miner22.sessions (
 user_id uuid primary key, device text not null,
 market_seq bigint not null default 0 check(market_seq>=0)
);
alter table miner22.sessions enable row level security;
revoke all on miner22.sessions from public,anon,authenticated,service_role;
alter table miner22.cloud_saves_bak add column market_seq bigint not null default 0;
alter table miner22.cloud_saves add column market_seq bigint not null default 0;

create function miner22.session_claim(p_device text) returns void
language plpgsql set search_path='' as $$
begin
 if auth.uid() is null or coalesce(length(btrim(p_device)),0)=0 or length(p_device)>256 then
   raise exception 'INVALID_SESSION';
 end if;
 insert into miner22.sessions(user_id,device) values(auth.uid(),p_device)
 on conflict(user_id) do update set device=excluded.device;
end $$;

create function miner22.session_ping(p_device text) returns bigint
language plpgsql set search_path='' as $$
declare n bigint;
begin
 select market_seq into n from miner22.sessions
 where user_id=auth.uid() and device=p_device and device<>'' for update;
 if not found then raise exception 'DEVICE_MISMATCH'; end if;
 return n;
end $$;

create function miner22.session_release(p_device text) returns void
language sql set search_path='' as $$
 update miner22.sessions set device='' where user_id=auth.uid() and device=p_device;
$$;

create function miner22.pull_save(p_device text) returns jsonb
language plpgsql set search_path='' as $$
declare n bigint; r miner22.cloud_saves;
begin
 n:=miner22.session_ping(p_device);
 select * into r from miner22.cloud_saves where user_id=auth.uid();
 if found and r.market_seq<>n then raise exception 'MARKET_SEQ_MISMATCH'; end if;
 return jsonb_build_object('save_data',r.save_data,'save_version',r.save_version,
 'updated_at',r.updated_at,'market_seq',n,'market_floor_seq',n,'recovery_pending',false);
end $$;

create function miner22.check_write(p_device text,p_data text,p_version integer,p_market_seq bigint)
returns void language plpgsql set search_path='' as $$
begin
 if miner22.session_ping(p_device) is distinct from p_market_seq then
   raise exception 'MARKET_SEQ_MISMATCH';
 end if;
 if p_version is distinct from 22 or p_data is null or octet_length(p_data)>4194304
    or p_data !~ '^V22[.][A-Za-z0-9+/]+={0,2}[.][0-9a-f]{32}$' then
   raise exception 'INVALID_V22_SAVE';
 end if;
end $$;

create function miner22.push_save(p_device text,p_data text,p_version integer,p_market_seq bigint,p_recovery_revision bigint)
returns void language plpgsql set search_path='' as $$
begin
 perform miner22.check_write(p_device,p_data,p_version,p_market_seq);
 if p_recovery_revision is distinct from 0 then raise exception 'RECOVERY_UNAVAILABLE'; end if;
 insert into miner22.cloud_saves(user_id,save_data,save_version,device_id,market_seq)
 values(auth.uid(),p_data,22,p_device,p_market_seq)
 on conflict(user_id) do update set save_data=excluded.save_data,device_id=p_device,
 market_seq=p_market_seq,updated_at=clock_timestamp();
end $$;

create function miner22.push_backup_save(p_device text,p_data text,p_version integer,p_playtime numeric,p_market_seq bigint)
returns void language plpgsql set search_path='' as $$
begin
 perform miner22.check_write(p_device,p_data,p_version,p_market_seq);
 if exists(select from miner22.cloud_saves_bak where user_id=auth.uid() and slot=1
           and save_data=p_data and market_seq=p_market_seq) then return; end if;
 delete from miner22.cloud_saves_bak where user_id=auth.uid() and slot=2;
 update miner22.cloud_saves_bak set slot=2 where user_id=auth.uid() and slot=1;
 insert into miner22.cloud_saves_bak(user_id,slot,save_data,save_version,playtime,market_seq)
 values(auth.uid(),1,p_data,22,p_playtime,p_market_seq);
end $$;

create function miner22.pull_backup_saves(p_device text) returns jsonb
language plpgsql set search_path='' as $$
declare n bigint;
begin
 n:=miner22.session_ping(p_device);
 return (select coalesce(jsonb_agg(jsonb_build_object('slot',slot,'save_data',save_data,
 'playtime',playtime,'updated_at',updated_at) order by slot),'[]'::jsonb)
 from miner22.cloud_saves_bak where user_id=auth.uid() and market_seq=n);
end $$;

create function miner22.snapshot_my_save() returns void
language sql set search_path='' as $$
 insert into miner22.cloud_saves_snapshot(user_id,snap_date,save_data,save_version)
 select user_id,(now() at time zone 'Asia/Shanghai')::date,save_data,save_version
 from miner22.cloud_saves where user_id=auth.uid()
 on conflict(user_id,snap_date) do nothing;
$$;

revoke all on all functions in schema miner22 from public,anon,authenticated,service_role;
commit;

select
 (select count(*) from pg_proc where pronamespace='miner22'::regnamespace) as "新版私有函数",
 (select count(*) from miner22.cloud_saves) as "新版主档",
 (select count(*) from miner22.sessions) as "新版会话",
 (select count(*) from pg_proc where pronamespace='miner22'::regnamespace and
 (has_function_privilege('anon',oid,'execute') or has_function_privilege('authenticated',oid,'execute'))) as "客户端直接可执行数",
 (select jsonb_object_agg(t,cols) from (
   select table_name t,string_agg(column_name||' '||udt_name,', ' order by ordinal_position) cols
   from information_schema.columns where table_schema='public' and table_name in
   ('market_player_state','market_player_names','market_messages','market_mentions','lb_profile','redeem_codes','code_redemptions')
   group by table_name
 ) a) as "后续要适配的字段";
