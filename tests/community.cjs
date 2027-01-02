const {PGlite}=require('@electric-sql/pglite'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const db=new PGlite();
 try{
 await db.exec(`create role anon;create role authenticated;create role service_role;
 create schema auth;
 create function auth.uid() returns uuid language sql stable as $$select current_setting('fixture.id',true)::uuid$$;
 create table public.market_messages(id int);
 insert into public.market_messages values(77);
 create table public.lb_profile(id int);
 insert into public.lb_profile values(111);`);
 const dir=__dirname+'/../ops/prepare/';
 const apply=end=>db.exec(fs.readFileSync(dir+fs.readdirSync(dir).find(n=>n.endsWith(end)),'utf8'));
 await apply('_v22_storage.sql');await apply('_v22_private_saves.sql');
 const report=(await apply('_v22_community.sql')).at(-1).rows[0];
 assert.deepEqual(Object.values(report).map(String),['11','18','0','0','0','0','0']);
 const call=async sql=>(await db.query('select miner22.'+sql+' as result')).rows[0].result;
 const user=n=>db.exec("set fixture.id='00000000-0000-0000-0000-00000000000"+n+"'");
 for(const n of [1,2]){
   await user(n);await call("session_claim('dev')");
   await call(`market_register_name('矿工${n}','dev')`);
   await call(`lb_push('dev','矿工${n}',${100*n},6,3,4,100,null,3,2,1)`);
   await call(`lb_tower_push('dev',${50*n})`);
 }
 await call("lb_tower_push('dev',3)");
 const board=await call('lb_board(5)');
 assert.equal(board.gold[0].miner_name,'矿工2');
 assert.equal(board.gold[1].user_id,null);
 assert.equal(board.stone[0].enh2,1);
 assert.equal((await call('lb_tower_board(1)'))[0].value,100);
 assert.deepEqual(Object.keys(board).sort(),['gold','minerlv','playtime','stone','tower','unique']);
 await assert.rejects(call("market_post_message('矿工2','试验','old')"),/DEVICE_MISMATCH/);
 await assert.rejects(call("market_post_message('矿工2',repeat('矿',141),'dev')"),/140/);
 const {id}=await call("market_post_message('矿工2','@矿工1 你好','dev')");
 await assert.rejects(call("market_post_message('矿工2','试验','dev')"),/10/);
 await call(`market_mark_mentions_read(array[${id}]::bigint[],'dev')`);
 await user(1);
 const first=()=>call("market_message_page(null,null)");
 assert.equal((await first())[0].mention_unread,true);
 await call(`market_mark_mentions_read(array[${id}]::bigint[],'dev')`);
 assert.equal((await first())[0].mention_unread,false);
 await db.exec(`insert into miner22.market_messages(user_id,miner_name,body,created_at)
 select auth.uid(),'矿工1','test','2020-01-01'::timestamptz from generate_series(1,51)`);
 const rows=await first();assert.equal(rows.length,50);
 const next=await call(`market_message_page('${rows[49].created_at}',${rows[49].id})`);
 assert.equal(next.length,2);
 await db.exec(`insert into miner22.redeem_codes(code_hash,benefits,max_redemptions)
 values(encode(sha256(convert_to('MC2TEST','UTF8')),'hex'),'{"invite":1}',2)`);
 const redeem=()=>call("redeem_code('mc2-test','dev')");
 assert.equal((await call("redeem_code('MC1TEST','dev')")).ok,false);
 assert.equal((await redeem()).ben.invite,1);
 assert.equal((await redeem()).ok,false);
 await user(2);assert.equal((await redeem()).ok,true);
 await user(3);await call("session_claim('dev')");assert.equal((await redeem()).ok,false);
 assert.deepEqual((await db.query("select id from public.market_messages")).rows,[{id:77}]);
 assert.deepEqual((await db.query("select id from public.lb_profile")).rows,[{id:111}]);
 console.log('community isolation, leaderboards, mentions, message limits, pagination and codes passed');
 }finally{await db.close()}
})().catch(e=>{console.error(e.message,e.position,e.where);process.exitCode=1});
