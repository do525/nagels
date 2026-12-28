import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker from '../cloud/worker.mjs';

// Exercise the exact migration and Worker queries without a live user or database.
function localDB(){
  const db=new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../drizzle/0000_nailmuse.sql',import.meta.url),'utf8'));
  db.exec(readFileSync(new URL('../drizzle/0001_nail_blog.sql',import.meta.url),'utf8'));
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

test('Nagelblog deelt alleen bevestigde berichten en beschermt beheer en foto’s',async()=>{
  const DB=localDB(),files=new Map();
  const BUCKET={put:(id,file)=>files.set(id,file),get:id=>({body:files.get(id)}),delete:id=>files.delete(id)};
  const pages='https://do525.github.io';
  const key='1'.repeat(64),other='2'.repeat(64);
  const send=(path='',data,origin=pages)=>worker.fetch(new Request('https://test.invalid/api/blog'+path,{
    method:data?'POST':'GET',headers:{origin,'content-type':'text/plain;charset=UTF-8'},
    body:JSON.stringify(data)
  }),{DB,BUCKET});
  const nail={id:1179,hex:'#a3323b',shape:'squoval',length:'long',custom:true,private:'saloncode'};
  const manicure={set:[Array(5).fill(nail),Array(5).fill(nail)],skin:1,side:0,title:'privé'};
  const payload={key,nickname:'Luna',caption:'Mijn nagels',manicure,public:true};
  assert.equal((await send('',payload,'https://other.invalid')).status,403);
  assert.equal((await send('',{...payload,public:false})).status,400);
  assert.equal((await send('',{...payload,manicure:null})).status,400);
  assert.equal((await send('',{...payload,photo:'not-a-jpeg'})).status,400);
  assert.equal((await send('',{...payload,manicure:{...manicure,set:[[]]}})).status,400);
  assert.deepEqual((await (await send()).json()).posts,[]);
  // Tiny JPEG with an extra comment, which the server must discard.
  const data=Buffer.from('/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAAB//EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8Afw//2Q==','base64');
  const photo=Buffer.concat([data.subarray(0,2),Buffer.from([255,254,0,6]),Buffer.from('test'),data.subarray(2)]).toString('base64');
  const result=await send('',{...payload,photo});
  assert.equal(result.status,201);
  const {id}=await result.json(),path='/'+id;
  assert.equal(files.size,1);
  const list=await send();
  assert.equal(list.headers.get('access-control-allow-origin'),pages);
  assert.equal(list.headers.get('access-control-allow-credentials'),null);
  const {posts}=await list.json();
  assert.equal(posts.length,1);
  assert.deepEqual(posts[0],await (await send(path)).json());
  assert.deepEqual(Object.keys(posts[0]).sort(),['caption','created','id','manicure','nickname','photo','visible']);
  assert.equal(posts[0].manicure.set[0][0].hex,'#A3323B');
  assert.doesNotMatch(JSON.stringify(posts),/privé|saloncode/);
  const picture=await send(path+'/photo');
  assert.equal(picture.headers.get('content-type'),'image/jpeg');
  assert.equal(Buffer.from(await picture.arrayBuffer()).includes('test'),false);
  assert.deepEqual((await (await send('/mine',{key:other})).json()).posts,[]);
  assert.equal((await send('/remove',{key:other,id})).status,403);
  for(const k of [key,other,other,'3'.repeat(64)])await send('/report',{key:k,id});
  assert.equal((await send(path)).status,200);
  await send('/report',{key:'4'.repeat(64),id});
  assert.equal((await send(path)).status,404);
  assert.equal((await send(path+'/photo')).status,404);
  assert.deepEqual((await (await send()).json()).posts,[]);
  assert.equal((await (await send('/mine',{key})).json()).posts[0].visible,false);
  assert.equal((await send('/remove',{id,key})).status,200);
  assert.equal(files.size,0);
  assert.deepEqual((await (await send('/mine',{key})).json()).posts,[]);
  for(let i=0;i<13;i++)assert.equal((await send('',{...payload,key:i<8?key:other})).status,201);
  assert.equal((await send('',payload)).status,429);
  const first=await (await send()).json();
  assert.equal(first.posts.length,12);
  const second=await (await send('?before='+first.next)).json();
  assert.equal(second.posts.length,1);
  assert.equal(second.next,null);
  assert.ok(!first.posts.some(p=>p.id===second.posts[0].id));
});
