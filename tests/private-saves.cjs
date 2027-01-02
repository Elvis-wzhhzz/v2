const {PGlite}=require('@electric-sql/pglite'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const db=new PGlite();
 try{
 await db.exec(`create role anon; create role authenticated; create role service_role;
 create schema auth;
 create function auth.uid() returns uuid language sql stable as $$select current_setting('fixture.id',true)::uuid$$;
 create table public.cloud_saves(user_id uuid,save_data text);
 insert into public.cloud_saves values('00000000-0000-0000-0000-000000000001','legacy')`);
 const dir=__dirname+'/../ops/prepare/';
 const apply=end=>db.exec(fs.readFileSync(dir+fs.readdirSync(dir).find(n=>n.endsWith(end)),'utf8'));
 await apply('_v22_storage.sql');
 const report=(await apply('_v22_private_saves.sql')).at(-1).rows[0];
 assert.deepEqual(Object.values(report).slice(0,4).map(String),['9','0','0','0']);
 const call=async sql=>(await db.query('select miner22.'+sql+' as result')).rows[0].result;
 const user=n=>db.exec("set fixture.id='00000000-0000-0000-0000-00000000000"+n+"'");
 const data=n=>'V22.'+Buffer.from(String(n)).toString('base64')+'.'+'a'.repeat(32);
 const save=(n,device='A')=>call(`push_save('${device}','${data(n)}',22,0,0)`);
 await assert.rejects(call("session_claim('A')"),/INVALID_SESSION/);
 await user(1);await call("session_claim('A')");
 assert.equal((await call("pull_save('A')")).save_data,null);
 if(process.env.SAVE_FIXTURE){
   const payload=fs.readFileSync(process.env.SAVE_FIXTURE,'utf8');
   await db.query("select miner22.push_save('A',$1,22,0,0)",[payload]);
   assert.equal((await call("pull_save('A')")).save_data,payload);
   console.log('browser payload round trip passed');
 }
 await save(1);
 for(const x of [1,2,3,3])await call(`push_backup_save('A','${data(x)}',22,${x},0)`);
 const backups=await call("pull_backup_saves('A')");
 assert.deepEqual(backups.map(b=>b.save_data),[data(3),data(2)]);
 await call(`push_save('A','${backups[1].save_data}',22,0,0)`);
 await call('snapshot_my_save()');await call('snapshot_my_save()');
 assert.equal((await db.query('select * from miner22.cloud_saves_snapshot')).rows.length,1);
 await assert.rejects(call(`push_save('A','${data(1)}',21,0,0)`),/INVALID_V22_SAVE/);
 await assert.rejects(call(`push_save('A','${data(1).replace('V22','S3')}',22,0,0)`),/INVALID_V22_SAVE/);
 await assert.rejects(call(`push_backup_save('A','${data(1)}',22,0,1)`),/MARKET_SEQ_MISMATCH/);
 await call("session_claim('B')");await call("session_release('A')");
 await assert.rejects(save(4),/DEVICE_MISMATCH/);
 assert.equal((await call("pull_save('B')")).save_data,data(2));
 await user(2);await call("session_claim('B')");
 assert.equal((await call("pull_save('B')")).save_data,null);
 assert.deepEqual(await call("pull_backup_saves('B')"),[]);
 await save(4,'B');await call("session_release('B')");
 await assert.rejects(call("session_ping('B')"),/DEVICE_MISMATCH/);
 await user(1);assert.equal((await call("pull_save('B')")).save_data,data(2));
 assert.equal((await db.query('select * from public.cloud_saves')).rows[0].save_data,'legacy');
 console.log('private session, save, rotation, restore, snapshot and account separation OK');
 }finally{await db.close()}
})().catch(e=>{console.error(e.message,e.position);process.exitCode=1});
