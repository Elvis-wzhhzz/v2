-- 第三步。仅构建新版私有功能，不导入旧数据，不开放 RPC。
begin;
set local lock_timeout='3s';
create table miner22.lb_profile(
 user_id uuid primary key, miner_name varchar(5) not null,
 total_gold float8 not null default 0, max_miner_lv integer not null default 0,
 unique_count integer not null default 0, playtime float8 not null default 0,
 stone_count integer not null default 0, stone_enh_colors integer not null default 0,
 stone_enh2 integer not null default 0, tower_best_floor bigint not null default 0,
 updated_at timestamptz not null default now()
);
create table miner22.market_player_names(
 user_id uuid primary key, miner_name varchar(5) not null, updated_at timestamptz not null default now()
);
-- 交易序号由第二步的 sessions 行统一管理。
create table miner22.market_player_state(
 user_id uuid primary key, last_message_at timestamptz, revision bigint not null default 0,
 data jsonb not null default '{}', updated_at timestamptz not null default now()
);
create table miner22.market_messages(
 id bigint generated always as identity primary key, user_id uuid not null,
 miner_name varchar(5) not null, body varchar(140) not null,
 created_at timestamptz not null default clock_timestamp()
);
create index on miner22.market_messages(created_at desc,id desc);
create table miner22.market_mentions(
 message_id bigint references miner22.market_messages(id) on delete cascade,
 mentioned_user_id uuid not null, read_at timestamptz, primary key(message_id,mentioned_user_id)
);
create index on miner22.market_mentions(mentioned_user_id) where read_at is null;
create table miner22.redeem_codes(
 code_hash text primary key check(code_hash ~ '^[a-f0-9]{64}$'),
 benefits jsonb not null check(jsonb_typeof(benefits)='object' and benefits<>'{}'),
 active boolean not null default true, expires_at timestamptz,
 max_redemptions bigint check(max_redemptions>0),
 redeemed_count bigint not null default 0 check(redeemed_count>=0),
 note text, created_at timestamptz not null default now()
);
create table miner22.code_redemptions(
 user_id uuid not null,code_hash text references miner22.redeem_codes(code_hash),
 redeemed_at timestamptz not null default now(),primary key(user_id,code_hash)
);
alter table miner22.lb_profile enable row level security;
alter table miner22.market_player_names enable row level security;
alter table miner22.market_player_state enable row level security;
alter table miner22.market_messages enable row level security;
alter table miner22.market_mentions enable row level security;
alter table miner22.redeem_codes enable row level security;
alter table miner22.code_redemptions enable row level security;

create function miner22.lb_push(p_device text,p_name text,p_gold float8,p_miner_lv int,
 p_spirit int,p_unique int,p_playtime float8,p_spirit_at float8,p_stone_count int,
 p_stone_enh_colors int,p_stone_enh2 int) returns void language plpgsql set search_path='' as $$
begin
 perform miner22.session_ping(p_device);
 if not (p_gold between 0 and 1.7976931348623157e308::float8 and
 p_playtime between 0 and 1e12 and p_unique>=0 and p_miner_lv>=0 and
 p_stone_count>=0 and p_stone_enh_colors between 0 and 6 and
 p_stone_enh2 between 0 and p_stone_enh_colors) then raise exception 'INVALID_SCORE'; end if;
 insert into miner22.lb_profile as prev(user_id,miner_name,total_gold,max_miner_lv,unique_count,
 playtime,stone_count,stone_enh_colors,stone_enh2)
 values(auth.uid(),coalesce(nullif(trim(p_name),''),'矿工'),p_gold,p_miner_lv,p_unique,p_playtime,
 p_stone_count,p_stone_enh_colors,p_stone_enh2)
 on conflict(user_id) do update set miner_name=excluded.miner_name,
 total_gold=greatest(prev.total_gold,p_gold),max_miner_lv=greatest(prev.max_miner_lv,p_miner_lv),
 unique_count=greatest(prev.unique_count,p_unique),playtime=greatest(prev.playtime,p_playtime),
 stone_count=greatest(prev.stone_count,p_stone_count),stone_enh_colors=greatest(prev.stone_enh_colors,p_stone_enh_colors),
 stone_enh2=greatest(prev.stone_enh2,p_stone_enh2),updated_at=now();
end $$;
create function miner22.lb_tower_push(p_device text,p_best_floor bigint) returns void
language plpgsql set search_path='' as $$
begin
 perform miner22.session_ping(p_device);
 update miner22.lb_profile set tower_best_floor=greatest(tower_best_floor,p_best_floor)
 where user_id=auth.uid();
 if not found then raise exception 'PROFILE_REQUIRED'; end if;
end $$;

create function miner22.lb_board(p_limit integer) returns jsonb
language sql stable set search_path='' as $$
 with scores as (
 select p.user_id,p.miner_name,v.* from miner22.lb_profile p cross join lateral
 (values ('gold',total_gold,0,0),('minerlv',max_miner_lv,0,0),('playtime',playtime,0,0),
 ('unique',unique_count,0,0),('stone',stone_count,stone_enh_colors,stone_enh2),
 ('tower',tower_best_floor,0,0)) v(kind,value,enh,enh2)
 where auth.uid() is not null and v.value>0
 ), ranked as (
 select *,row_number() over(partition by kind order by value desc,enh desc,enh2 desc,user_id) rk from scores
 ), boards as (
 select kind,jsonb_agg(jsonb_build_object('rk',rk,'value',value,'enh',enh,'enh2',enh2,
 'miner_name',miner_name,'user_id',case when user_id=auth.uid() then user_id end) order by rk) entries
 from ranked where rk<=least(5,greatest(1,p_limit)) group by kind
 )
 select coalesce(jsonb_object_agg(kind,entries),'{}'::jsonb) from boards
$$;
create function miner22.lb_tower_board(p_limit int) returns jsonb
language sql stable set search_path='' as $$
 select coalesce(miner22.lb_board(p_limit)->'tower','[]'::jsonb)
$$;

create function miner22.market_register_name(p_miner_name text,p_device text) returns void
language plpgsql set search_path='' as $$
begin
 perform miner22.session_ping(p_device);
 insert into miner22.market_player_names(user_id,miner_name)
 values(auth.uid(),nullif(trim(p_miner_name),''))
 on conflict(user_id) do update set miner_name=excluded.miner_name,updated_at=now();
end $$;

create function miner22.market_post_message(p_miner_name text,p_body text,p_device text)
returns jsonb language plpgsql set search_path='' as $$
declare mid bigint; t timestamptz;
begin
 perform miner22.session_ping(p_device);
 if coalesce(length(btrim(p_body)),0) not between 1 and 140 then raise exception '留言须为 1 至 140 字'; end if;
 if not exists(select from miner22.market_player_names where user_id=auth.uid() and miner_name=p_miner_name)
 then raise exception '请先同步矿工名称'; end if;
 t:=clock_timestamp();
 insert into miner22.market_player_state as s(user_id,last_message_at) values(auth.uid(),t)
 on conflict(user_id) do update set last_message_at=t,updated_at=t
 where s.last_message_at is null or s.last_message_at<=t-interval '10 seconds';
 if not found then raise exception '每 10 秒可留言一次'; end if;
 insert into miner22.market_messages(user_id,miner_name,body) values(auth.uid(),p_miner_name,btrim(p_body)) returning id into mid;
 insert into miner22.market_mentions(message_id,mentioned_user_id)
 select mid,user_id from miner22.market_player_names
 where user_id<>auth.uid() and strpos(p_body,'@'||miner_name)>0;
 return jsonb_build_object('id',mid);
end $$;

create function miner22.market_message_page(p_before_at timestamptz,p_before_id bigint)
returns jsonb language sql stable set search_path='' as $$
 select coalesce(jsonb_agg(to_jsonb(m) order by created_at desc,id desc),'[]'::jsonb) from (
 select a.id,a.miner_name,a.body,a.created_at,b.message_id is not null is_mentioned,
 (b.message_id is not null and b.read_at is null) mention_unread
 from miner22.market_messages a left join miner22.market_mentions b
 on b.message_id=a.id and b.mentioned_user_id=auth.uid()
 where auth.uid() is not null and (p_before_at is null or (a.created_at,a.id)<(p_before_at,p_before_id))
 order by a.created_at desc,a.id desc limit 50) m
$$;
create function miner22.market_mark_mentions_read(p_message_ids bigint[],p_device text)
returns void language plpgsql set search_path='' as $$
begin
 perform miner22.session_ping(p_device);
 update miner22.market_mentions set read_at=now() where mentioned_user_id=auth.uid()
 and read_at is null and message_id=any(p_message_ids);
end $$;

create function miner22.redeem_code(p_code text,p_device text) returns jsonb
language plpgsql set search_path='' as $$
declare normalized text; h text; c miner22.redeem_codes;
begin
 perform miner22.session_ping(p_device);
 normalized:=upper(regexp_replace(p_code,'[[:space:]-]','','g'));
 if normalized is null or normalized !~ '^MC2[A-Z0-9]+$' then
   return jsonb_build_object('ok',false,'err','请使用新版登记的 MC2 兑换码'); end if;
 h:=encode(sha256(convert_to(normalized,'UTF8')),'hex');
 select * into c from miner22.redeem_codes where code_hash=h for update;
 if not found or not c.active or c.expires_at<=clock_timestamp() or c.redeemed_count>=c.max_redemptions
 then return jsonb_build_object('ok',false,'err','兑换码无效、已过期或已领完'); end if;
 insert into miner22.code_redemptions(user_id,code_hash) values(auth.uid(),h) on conflict do nothing;
 if not found then return jsonb_build_object('ok',false,'err','本账号已经领取'); end if;
 update miner22.redeem_codes set redeemed_count=redeemed_count+1 where code_hash=h;
 return jsonb_build_object('ok',true,'ben',c.benefits);
end $$;

revoke all on all tables in schema miner22 from public,anon,authenticated,service_role;
revoke all on all sequences in schema miner22 from public,anon,authenticated,service_role;
revoke all on all functions in schema miner22 from public,anon,authenticated,service_role;
commit;

select
 (select count(*) from pg_class where relnamespace='miner22'::regnamespace and relkind='r' and relrowsecurity) as "新版保护表",
 (select count(*) from pg_proc where pronamespace='miner22'::regnamespace) as "新版私有函数",
 (select count(*) from pg_proc where pronamespace='miner22'::regnamespace and
 (has_function_privilege('anon',oid,'execute') or has_function_privilege('authenticated',oid,'execute'))) as "客户端直接可执行数",
 (select count(*) from miner22.cloud_saves) as "新版主档",
 (select count(*) from miner22.lb_profile) as "新版上榜人数",
 (select count(*) from miner22.market_messages) as "新版留言数",
 (select count(*) from miner22.code_redemptions) as "新版兑换记录";
