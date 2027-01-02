-- 第四步，私有市集。暂不开放客户端调用。
begin;
set local lock_timeout='3s';
create table miner22.listings(
 id uuid primary key default gen_random_uuid(), seller uuid not null,seller_name varchar(5) not null,
 offer jsonb not null,request jsonb not null,created_at timestamptz not null default clock_timestamp());
create table miner22.bids(
 id uuid primary key default gen_random_uuid(),listing_id uuid not null references miner22.listings,
 buyer uuid not null,buyer_name varchar(5) not null,offer jsonb not null,
 created_at timestamptz not null default clock_timestamp(),unique(listing_id,buyer));
create table miner22.parcels(
 id uuid primary key default gen_random_uuid(),recipient uuid not null,payload jsonb not null,
 gave jsonb,reason text not null,market_seq bigint not null,created_at timestamptz not null default clock_timestamp());
create index on miner22.parcels(recipient);
create table miner22.trades(
 id uuid primary key default gen_random_uuid(),seller uuid not null,buyer uuid not null,
 seller_name varchar(5) not null,buyer_name varchar(5) not null,seller_items jsonb not null,buyer_items jsonb not null,
 is_bargain boolean not null,created_at timestamptz not null default clock_timestamp());
alter table miner22.listings enable row level security;
alter table miner22.bids enable row level security;
alter table miner22.parcels enable row level security;
alter table miner22.trades enable row level security;

create function miner22.validate_items(items jsonb, wanted boolean, max_slots int)
returns void language plpgsql set search_path='' as $$
declare x jsonb;k text;i text;q numeric;
begin
 if items is null or jsonb_typeof(items)<>'array' or jsonb_array_length(items) not between 1 and max_slots
 or octet_length(items::text)>262144 then raise exception '物品列表无效'; end if;
 for x in select jsonb_array_elements(items) loop
  k:=x->>'kind';i:=x->>'id';q:=(x->>'qty')::numeric;
  if k is null or i is null or i in ('__proto__','constructor','prototype') or length(i) not between 1 and 128
   or k not in ('currency','invite','commodity','gear','gem','gem_shard','junk','consumable')
   or q is null or jsonb_typeof(x->'qty')<>'number' or q<>trunc(q) or q not between 1 and 1e100
   or (k='currency' and i not in ('gold','ore','amber','sing'))
   or (k='invite' and i<>'invites')
   or (k='gem_shard' and (i !~ '^shard:[rbgypk]$' or i is distinct from 'shard:'||(x#>>'{data,c}')))
   or (k='gear' and i not in ('rarity:unique','rarity:artifact'))
   or (k in ('gem','gear') and (q>100 or (not wanted and (q<>1 or jsonb_typeof(x->'data') is distinct from 'object'))))
   or (k='gear' and not wanted and i is distinct from 'rarity:'||(x#>>'{data,rarity}'))
   or (k='gem' and not wanted and (coalesce(x#>>'{data,c}','') !~ '^[rbgypk]$'
    or coalesce(x#>>'{data,lv}','') !~ '^([1-9]|1[0-3])$' or coalesce(x#>>'{data,lu}','0') !~ '^[0-9]$'))
  then raise exception '物品种类或数量无效'; end if;
 end loop;
end $$;

-- 可堆叠资源按种类与编号汇总，装备与宝石按前端选取顺序逐件核对。
create function miner22.match_items(wanted jsonb,paid jsonb) returns void
language plpgsql set search_path='' as $$
declare r jsonb; f jsonb; d jsonb; units jsonb; pos int:=0;part text;gloss text;
begin
 perform miner22.validate_items(paid,false,600);
 if exists(select 1 from (
   select x,1 sign from jsonb_array_elements(wanted) x union all
   select x,-1 from jsonb_array_elements(paid) x
 ) z where x->>'kind' not in ('gear','gem')
 group by x->>'kind',x->>'id' having sum(sign*(x->>'qty')::numeric)<>0)
 then raise exception '交换数量不符'; end if;
 select coalesce(jsonb_agg(x order by ord),'[]') into units from jsonb_array_elements(paid) with ordinality p(x,ord)
 where x->>'kind' in ('gear','gem');
 for r in select x from jsonb_array_elements(wanted) with ordinality w(x,ord)
 where x->>'kind' in ('gear','gem') order by ord loop
  f:=r->'data';
  for j in 1..(r->>'qty')::int loop
   if units->pos->>'kind' is distinct from r->>'kind' then raise exception '交换种类不符'; end if;
   d:=units->pos->'data';pos:=pos+1;
   if r->>'kind'='gear' then
    if 'rarity:'||(d->>'rarity') is distinct from r->>'id' then raise exception '装备品质不符'; end if;
    foreach part in array array['type','set','prefix'] loop
     if nullif(f->>part,'') is not null and f->>part is distinct from
       (case when part='prefix' then coalesce(nullif(d->>'word',''),substring(d->>'name' from '^\[([^]]+)\]')) else d->>part end)
     then raise exception '装备属性不符'; end if;
    end loop;
   else
    gloss:=case when f?'lu' then f->>'lu' else split_part(r->>'id',':',4) end;
    if d->>'c' is distinct from coalesce(f->>'c',split_part(r->>'id',':',2))
     or (d->>'lv')::int is distinct from coalesce(f->>'lv',split_part(r->>'id',':',3))::int
     or (gloss not in ('','*') and coalesce((d->>'lu')::int,0)<gloss::int)
    then raise exception '宝石属性不符'; end if;
   end if;
  end loop;
 end loop;
 if pos<>jsonb_array_length(units) then raise exception '交付件数不符'; end if;
end $$;

create function miner22.parcel(u uuid,items jsonb,why text,give jsonb default null) returns void
language sql set search_path='' as $$
 insert into miner22.parcels(recipient,payload,reason,gave,market_seq)
 values(u,items,why,give,(select market_seq from miner22.sessions where user_id=u))
$$;
create function miner22.close_listing(lid uuid,payer uuid,payer_name text,paid jsonb,accepted uuid)
returns void language plpgsql set search_path='' as $$
declare l miner22.listings;b miner22.bids;why text;
begin
 select * into strict l from miner22.listings where id=lid for update;
 for b in delete from miner22.bids where listing_id=lid returning * loop
  if b.id is distinct from accepted then perform miner22.parcel(b.buyer,b.offer,'returned');end if;
 end loop;
 if payer is null then perform miner22.parcel(l.seller,l.offer,'returned');
 else
  why:=case when accepted is null then 'trade_completed' else 'bargain_accepted' end;
  perform miner22.parcel(l.seller,paid,why,l.offer);
  perform miner22.parcel(payer,l.offer,why,paid);
  insert into miner22.trades(seller,buyer,seller_name,buyer_name,seller_items,buyer_items,is_bargain)
  values(l.seller,payer,l.seller_name,payer_name,l.offer,paid,accepted is not null);
 end if;
 delete from miner22.listings where id=lid;
end $$;

create function miner22.market_listing_page(p_before_at timestamptz,p_before_id uuid)
returns jsonb language sql stable set search_path='' as $$
 select coalesce(jsonb_agg(to_jsonb(l)-'seller' order by created_at desc,id desc),'[]') from (
 select * from miner22.listings where seller<>auth.uid() and
 (p_before_at is null or (created_at,id)<(p_before_at,p_before_id))
 order by created_at desc,id desc limit 30) l
$$;
create function miner22.market_notification_status() returns jsonb
language sql stable set search_path='' as $$
 select jsonb_build_object(
 'latestMessageId',(select max(id) from miner22.market_messages),
 'unreadMentionCount',(select count(*) from miner22.market_mentions where mentioned_user_id=auth.uid() and read_at is null),
 'hasDelivery',exists(select from miner22.parcels where recipient=auth.uid()),
 'hasBargain',exists(select from miner22.bids b join miner22.listings l on l.id=b.listing_id where l.seller=auth.uid()))
$$;
create function miner22.inbox() returns jsonb language sql stable set search_path='' as $$
 select jsonb_build_object('deliveries',coalesce(jsonb_agg(to_jsonb(p)-'recipient'-'gave' order by created_at),'[]'),
 'pendingEvents',coalesce(jsonb_agg(jsonb_build_object('id',id,'gave',gave,'kind','completed','market_seq',market_seq))
 filter(where gave is not null),'[]')) from miner22.parcels p where recipient=auth.uid()
$$;
create function miner22.market_snapshot() returns jsonb language sql stable set search_path='' as $$
 with history as (select * from miner22.trades order by created_at desc limit 30),
 mine as (select * from miner22.trades where seller=auth.uid() or buyer=auth.uid() order by created_at desc limit 30)
 select miner22.inbox()||miner22.market_notification_status()||jsonb_build_object(
 'messages',miner22.market_message_page(null,null),'listings',miner22.market_listing_page(null,null),
 'myListings',coalesce((select jsonb_agg(to_jsonb(l)-'seller' order by created_at desc) from miner22.listings l where seller=auth.uid()),'[]'),
 'bargains',coalesce((select jsonb_agg((to_jsonb(b)-'buyer')||jsonb_build_object('is_seller',l.seller=auth.uid(),
 'is_buyer',b.buyer=auth.uid(),'seller_name',l.seller_name) order by b.created_at desc)
 from miner22.bids b join miner22.listings l on l.id=b.listing_id where l.seller=auth.uid() or b.buyer=auth.uid()),'[]'),
 'globalHistory',coalesce((select jsonb_agg(to_jsonb(h)-'seller'-'buyer' order by created_at desc) from history h),'[]'),
 'events',coalesce((select jsonb_agg(jsonb_build_object('id',id,'kind','completed','created_at',created_at,
 'bargain',is_bargain,'counterparty',case when seller=auth.uid() then buyer_name else seller_name end,
 'gave',case when seller=auth.uid() then seller_items else buyer_items end,
 'received',case when seller=auth.uid() then buyer_items else seller_items end) order by created_at desc) from mine),'[]'))
$$;

-- 同一事务内先锁定市集，再锁定设备。扣货存档与托管、交付一并提交或回滚。
create function miner22.market_action(op text,a jsonb) returns jsonb
language plpgsql set search_path='' as $$
declare u uuid:=auth.uid(); dev text:=a->>'p_device'; n bigint; nm text; lid uuid:=(a->>'p_listing_id')::uuid;
 l miner22.listings;b miner22.bids;items jsonb:=a->'p_offer'; ids uuid[];eid uuid[]; cnt int;box jsonb;
begin
 perform pg_advisory_xact_lock(220017,22);
 n:=miner22.session_ping(dev);
 if op in ('publish','accept','bargain','claim') then
   if (a->>'p_market_seq')::bigint is distinct from n+1 then raise exception 'MARKET_SEQ_MISMATCH'; end if;
   n:=n+1;
   update miner22.sessions set market_seq=n where user_id=u;
   perform miner22.push_save(dev,a->>'p_save_data',(a->>'p_version')::int,n,(a->>'p_recovery_revision')::bigint);
 end if;
 if op in ('publish','accept','bargain') then
   nm:=coalesce(a->>'p_miner_name',a->>'p_buyer_name');
   perform miner22.market_register_name(nm,dev);
 end if;
 if op in ('accept','cancel','bargain') then
   select * into strict l from miner22.listings where id=lid;
   if (l.seller=u)<>(op='cancel') then raise exception '交易身份不符'; end if;
 end if;
 case op
 when 'publish' then
   perform miner22.validate_items(items,false,6);
   perform miner22.validate_items(a->'p_request',true,6);
   insert into miner22.listings(seller,seller_name,offer,request) values(u,nm,items,a->'p_request') returning id into lid;
 when 'bargain' then
   perform miner22.validate_items(items,false,6);
   insert into miner22.bids(listing_id,buyer,buyer_name,offer) values(lid,u,nm,items);
 when 'accept' then
   perform miner22.match_items(l.request,a->'p_buyer_offer');
   perform miner22.close_listing(lid,u,nm,a->'p_buyer_offer',null);
 when 'cancel' then
   perform miner22.close_listing(lid,null,null,null,null);
 when 'bargain_decide','bargain_withdraw' then
   select * into strict b from miner22.bids where id=(a->>'p_bargain_id')::uuid;
   select * into strict l from miner22.listings where id=b.listing_id;
   if (op='bargain_decide' and l.seller<>u) or (op='bargain_withdraw' and b.buyer<>u)
   then raise exception '交易身份不符'; end if;
   if op='bargain_decide' and (a->>'p_accept')::boolean then
     perform miner22.close_listing(b.listing_id,b.buyer,b.buyer_name,b.offer,b.id);
   else
     delete from miner22.bids where id=b.id;
     perform miner22.parcel(b.buyer,b.offer,'returned');
   end if;
 when 'ki_cancel_all' then
   for lid in select id from miner22.listings where seller=u loop
     perform miner22.close_listing(lid,null,null,null,null);
   end loop;
   for b in delete from miner22.bids where buyer=u returning * loop
     perform miner22.parcel(u,b.offer,'returned');
   end loop;
   box:=miner22.inbox();
   return jsonb_build_object('market_seq',n,'revision',0,'deliveries',box->'deliveries','pending_events',box->'pendingEvents');
 when 'claim' then
   ids:=array(select value::uuid from jsonb_array_elements_text(a->'p_delivery_ids'));
   eid:=array(select value::uuid from jsonb_array_elements_text(a->'p_event_ids'));
   if cardinality(ids)=0 or array_position(ids,null) is not null or array_position(eid,null) is not null or
     not (array(select id from miner22.parcels where recipient=u and id=any(ids) and gave is not null order by id)
     =array(select x from unnest(eid) x order by x)) then raise exception '交易记录不匹配'; end if;
   delete from miner22.parcels where recipient=u and id=any(ids);
   get diagnostics cnt=row_count;
   if cnt<>cardinality(ids) then raise exception '物品已领取或不存在'; end if;
 else raise exception '未知交易';
 end case;
 return jsonb_build_object('ok',true,'id',lid,'market_seq',n);
end $$;
revoke all on all tables in schema miner22 from public,anon,authenticated,service_role;
revoke all on all functions in schema miner22 from public,anon,authenticated,service_role;
commit;

select
 (select count(*) from pg_class where relnamespace='miner22'::regnamespace and relkind='r' and relrowsecurity) as "新版保护表",
 (select count(*) from pg_proc where pronamespace='miner22'::regnamespace) as "新版私有函数",
 (select count(*) from pg_proc where pronamespace='miner22'::regnamespace and
 (has_function_privilege('anon',oid,'execute') or has_function_privilege('authenticated',oid,'execute'))) as "客户端直接可执行数",
 (select count(*) from miner22.cloud_saves) as "新版主档",
 (select count(*) from miner22.listings) as "挂单",
 (select count(*) from miner22.bids) as "还价",
 (select count(*) from miner22.parcels) as "待领",
 (select count(*) from miner22.trades) as "成交";
