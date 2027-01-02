const {PGlite}=require('@electric-sql/pglite');
const fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const db=new PGlite();
 try {
 const dir=__dirname+'/../ops/prepare/';
 const script=fs.readFileSync(dir+fs.readdirSync(dir).find(n=>n.endsWith('_v22_storage.sql')),'utf8');
 await db.exec(`create role anon;create role authenticated;create role service_role;
 create table public.cloud_saves(save_version integer);
 insert into public.cloud_saves values(21);
 create function public.push_save_v17(text,integer) returns int language sql as 'select 21';`);
 const report=(await db.exec(script)).at(-1).rows[0];
 assert.deepEqual(Object.values(report).map(String),['0','0','0','3','push_save_v17(text, integer)','push_save_v17']);
 for(const [table,extra] of [['cloud_saves',''],['cloud_saves_bak','1,'],['cloud_saves_snapshot','current_date,']]){
   const insert=`insert into miner22.${table} values ('00000000-0000-0000-0000-000000000001',${extra}'test',`;
   await assert.rejects(db.exec(insert+'21)'),{code:'23514'});
   await db.exec(insert+'22)');
   await assert.rejects(db.exec(insert+'22)'),{code:'23505'});
   for(const role of ['anon','authenticated','service_role']){
     await db.exec('set role '+role);
     await assert.rejects(db.query('select * from miner22.'+table),{code:'42501'});
     await db.exec('reset role');
   }
 }
 await assert.rejects(db.exec(script),{code:'42P06'});
 assert.equal((await db.query('select save_version from public.cloud_saves')).rows[0].save_version,21);
 assert.equal((await db.query('select save_version from miner22.cloud_saves')).rows[0].save_version,22);
 console.log('v22 storage isolation passed');
 } finally {await db.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1});
