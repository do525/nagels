import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker from '../cloud/worker.mjs';

// Exercise the exact migration and Worker queries without a live user or database.
function localDB(){
  const db=new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../drizzle/0000_nailmuse.sql',import.meta.url),'utf8'));
  return {
    prepare(sql){
      const statement=db.prepare(sql);
      return {bind(...args){return {
        first:()=>statement.get(...args),
        all:()=>({results:statement.all(...args)}),
        run:()=>({meta:statement.run(...args)})
      }}};
    },
    batch(queries){
      db.exec('BEGIN');
      try{const results=queries.map(q=>q.run());db.exec('COMMIT');return results}
      catch(e){db.exec('ROLLBACK');throw e}
    }
  };
}
test('Online salonbeheer, gasttoegang en scheiding van accounts', async()=>{
  const DB=localDB();
  async function send(user,path,method='GET',data,origin='https://test.invalid'){
    const headers={'content-type':'application/json',origin};
    if(user)headers['oai-authenticated-user-id']=user;
    const r=await worker.fetch(new Request('https://test.invalid/api/'+path,{method,headers,body:JSON.stringify(data)}),{DB});
    return {status:r.status,data:await r.json(),cors:r.headers.get('access-control-allow-origin'),
      credentials:r.headers.get('access-control-allow-credentials')};
  }
  assert.deepEqual((await send(null,'me')).data,{hosted:true,signedIn:false,account:null});
  assert.equal((await send(null,'register','POST',{name:'Gast'})).status,401);
  assert.equal((await send('A','register','POST',{name:'Salon A'},'https://other.invalid')).status,403);
  const a=await send('A','register','POST',{name:'Salon A'});
  assert.equal(a.status,200);assert.equal(a.data.code.length,12);
  assert.equal((await send('B','register','POST',{name:'Salon B'})).status,200);
  const colors=Array.from({length:5000},(_,i)=>({name:'Kleur '+i,ref:String(i),hex:'#553322'}));
  const result=await send('A','colors','POST',{colors});
  assert.equal(result.data.colors.length,5000);
  const id=result.data.colors[0].id;
  assert.equal((await send('B','colors/'+id,'DELETE')).status,409);
  assert.equal((await send('B','colors/'+id,'PUT',colors[1])).status,409);
  assert.equal((await send(null,'colors/'+id,'DELETE')).status,401);
  assert.equal((await send('A','colors/'+id,'PUT',{name:'Roos',hex:'#dc378b'})).status,200);
  const pages='https://do525.github.io';
  const publicView=await send(null,'palette/'+a.data.code,'GET',undefined,pages);
  assert.equal(publicView.cors,pages);
  assert.equal(publicView.credentials,null);
  const unknown=await send(null,'palette/000000000000','GET',undefined,pages);
  assert.equal(unknown.status,404);
  assert.equal(unknown.cors,pages);
  assert.equal((await send('A','me','GET',undefined,pages)).cors,null);
  const write=await send('A','colors','POST',{colors:[colors[0]]},pages);
  assert.equal(write.status,403);
  assert.equal(write.cors,null);
  assert.equal(publicView.data.colors[0].name,'Roos');
  assert.deepEqual(Object.keys(publicView.data).sort(),['code','colors','name']);
  assert.equal((await send('B','me')).data.account.colors.length,0);
  assert.equal((await send('A','colors/'+id,'DELETE')).data.colors.length,4999);
});
