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
  db.exec(readFileSync(new URL('../drizzle/0002_nail_accounts.sql',import.meta.url),'utf8'));
  db.exec(readFileSync(new URL('../drizzle/0003_salon_studio.sql',import.meta.url),'utf8'));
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
test('Zelfstandig ManiMiro-account, herstel, sessies en salon zonder ChatGPT',async()=>{
  const DB=localDB();
  const base='https://test.invalid';
  async function send(path,data,cookie='',origin=base){
    const r=await worker.fetch(new Request(base+'/api/'+path,{method:data?'POST':'GET',
      headers:{'content-type':'application/json',origin,cookie},body:JSON.stringify(data)}),{DB});
    const header=r.headers.get('set-cookie');
    return {status:r.status,body:await r.json(),header,cookie:header?.split(';')[0]};
  }
  const creds={username:'Mila.1',password:'just-a-test-12345'};
  const register='account/register',login='account/login';
  assert.equal((await send(register,creds,'','https://other.invalid')).status,403);
  assert.equal((await send(register,{...creds,password:'kort'})).status,400);
  assert.equal((await send(register,{...creds,password:'ü'.repeat(48)})).status,400);
  const a=await send(register,creds);
  assert.equal(a.status,200);assert.ok(a.body.recovery);
  assert.match(a.header,/HttpOnly; SameSite=Lax; Secure/);
  assert.equal((await send(register,{...creds,username:'mILA.1'})).status,409);
  assert.deepEqual((await send('account',undefined,a.cookie)).body,{username:'Mila.1'});
  assert.equal((await send('blog/session',undefined,a.cookie)).body.signedIn,true);
  assert.equal((await send('me',undefined,a.cookie)).body.account,null);
  assert.equal((await send('register',{name:'Mijn salon'},a.cookie)).status,200);
  assert.equal((await send(login,{...creds,password:'different-pw'})).status,401);
  const b=await send(login,creds);
  assert.equal((await send('me',undefined,b.cookie)).body.account.name,'Mijn salon');
  await send('account/logout',{},b.cookie);
  assert.equal((await send('blog/session',undefined,b.cookie)).body.signedIn,false);
  const reset={...creds,password:'another-test-123',code:a.body.recovery};
  const c=await send('account/recover',reset);
  assert.equal(c.status,200);
  assert.notEqual(c.body.recovery,a.body.recovery);
  assert.equal((await send('account/recover',reset)).status,400);
  assert.equal((await send('blog/session',undefined,a.cookie)).body.signedIn,false);
  assert.equal((await send(login,creds)).status,401);
  assert.equal((await send('account/delete',{...reset,confirm:true},c.cookie)).status,200);
  assert.equal((await send('blog/session',undefined,c.cookie)).body.signedIn,false);
  assert.equal((await send(login,reset)).status,401);
});
test('Uitloggen per apparaat, alle sessies en wachtwoord wijzigen zonder de herstelcode te verliezen',async()=>{
  const DB=localDB(),base='https://test.invalid';
  async function send(action,cookie='',data,headers={}){
    const r=await worker.fetch(new Request(base+'/api/account'+action,{
      method:data?'POST':'GET',headers:{'content-type':'application/json',origin:base,cookie,...headers},
      body:JSON.stringify(data)
    }),{DB});
    return {status:r.status,body:await r.json(),cookie:r.headers.get('set-cookie')?.split(';')[0],header:r.headers.get('set-cookie')};
  }
  const credentials={username:'Mara',password:'only-a-test-first'};
  const change={password:credentials.password,newPassword:'only-a-test-next'};
  const first=await send('/register','',credentials);
  const other=await send('/register','',{...credentials,username:'AndereKlant'});
  const login=async()=> (await send('/login','',credentials)).cookie;
  const active=async cookie=>(await send('',cookie)).body.username;
  const second=await login();
  assert.equal((await send('/logout-all','',{})).status,401);
  assert.equal((await send('/logout-all',first.cookie,{},{origin:'https://other.invalid'})).status,403);
  const one=await send('/logout',second,{},{'oai-authenticated-user-id':'existing-site-login'});
  assert.equal(one.body.signOutSite,true);
  assert.equal(await active(second),null);
  assert.equal(await active(first.cookie),'Mara');
  const another=await login();
  const all=await send('/logout-all',first.cookie,{username:'AndereKlant'});
  assert.match(all.header,/Max-Age=0/);
  assert.equal(all.body.signOutSite,false);
  assert.equal(await active(first.cookie),null);
  assert.equal(await active(another),null);
  assert.equal(await active(other.cookie),'AndereKlant');
  assert.equal((await send('/password',another,change)).status,401);
  const a=await login(),b=await login();
  assert.equal((await send('/password',a,change,{origin:'https://other.invalid'})).status,403);
  assert.equal((await send('/password',a,{...change,password:'wrong-password'})).status,401);
  for(const newPassword of ['kort','ü'.repeat(37),credentials.password]){
    assert.equal((await send('/password',a,{...change,newPassword})).status,400);
  }
  assert.equal(await active(b),'Mara');
  const done=await send('/password',a,{...change,username:'AndereKlant'});
  assert.match(done.header,/Max-Age=0/);
  assert.equal(await active(a),null);
  assert.equal(await active(b),null);
  assert.equal(await active(other.cookie),'AndereKlant');
  assert.equal((await send('/login','',credentials)).status,401);
  assert.equal((await send('/login','',{...credentials,password:change.newPassword})).status,200);
  assert.equal((await send('/recover','',{...credentials,code:first.body.recovery})).status,200);
});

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

test('Nagelblog vereist een account voor plaatsing, beheer en melding. Lezen is openbaar.',async()=>{
  const DB=localDB(),files=new Map();
  const BUCKET={put:(id,file)=>files.set(id,file),get:id=>({body:files.get(id)}),delete:id=>files.delete(id)};
  const pages='https://do525.github.io';
  const site='https://test.invalid',author='account-A',other='account-B';
  const send=(path='',data,user=data?author:null,origin=data||user?site:pages)=>worker.fetch(new Request(site+'/api/blog'+path,{
    method:data?'POST':'GET',headers:{origin,'content-type':'application/json',...(user?{'oai-authenticated-user-id':user}:{})},
    body:JSON.stringify(data)
  }),{DB,BUCKET});
  const nail={id:1179,hex:'#a3323b',shape:'squoval',length:'long',custom:true,private:'saloncode'};
  const manicure={set:[Array(5).fill(nail),Array(5).fill(nail)],skin:1,side:0,title:'privé'};
  const payload={nickname:'Luna',caption:'Mijn nagels',manicure,public:true};
  const fake={key:'1'.repeat(64),writer:author,userId:author};
  assert.equal((await send('',payload,author,'https://other.invalid')).status,403);
  assert.equal((await send('',payload,author,pages)).status,403);
  for(const path of ['','/mine','/remove','/report']){
    assert.equal((await send(path,{...payload,...fake},null)).status,401);
  }
  assert.equal((await (await send('/session',undefined,author)).json()).signedIn,true);
  assert.equal((await (await send('/session',undefined,null,site)).json()).signedIn,false);
  assert.equal((await send('',{...payload,public:false})).status,400);
  assert.equal((await send('',{...payload,manicure:null})).status,400);
  assert.equal((await send('',{...payload,photo:'not-a-jpeg'})).status,400);
  assert.equal((await send('',{...payload,manicure:{...manicure,set:[[]]}})).status,400);
  for(const invalid of [{patterns:[[1,'invalid']],charms:[]},{patterns:[],charms:[[5,110,40,4]]},
    {patterns:Array(4).fill([1,'#FFFFFF']),charms:[]},{patterns:[],charms:Array(21).fill([0,44,55,10])},{patterns:[],charms:[[40,20,20,5,181]]},{patterns:[],charms:[[32,20,20,4,0,"red"]]}]){
    nail.art=invalid;
    assert.equal((await send('',payload)).status,400);
  }
  nail.edition=2;nail.scan='privé';
  nail.art={patterns:[[0,'#fff6e7'],[3,'#812f39']],charms:[[6,32,55,12],[0,71,134,6],[47,50,90,22,-90,'#DE1234']],extra:'privé'};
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
  assert.equal(posts[0].manicure.set[0][0].edition,2);
  assert.equal(posts[0].manicure.set[0][0].scan,undefined);
  assert.deepEqual(posts[0].manicure.set[0][0].art,{patterns:[[0,'#FFF6E7'],[3,'#812F39']],charms:nail.art.charms});
  assert.doesNotMatch(JSON.stringify(posts),/privé|saloncode/);
  const picture=await send(path+'/photo');
  assert.equal(picture.headers.get('content-type'),'image/jpeg');
  assert.equal(Buffer.from(await picture.arrayBuffer()).includes('test'),false);
  assert.deepEqual((await (await send('/mine',fake,other)).json()).posts,[]);
  assert.equal((await (await send('/mine',{},author)).json()).posts[0].own,true);
  assert.equal((await (await send(path,undefined,other)).json()).own,false);
  assert.equal((await send('/remove',{...fake,id},other)).status,403);
  for(const user of [author,other,other,'C'])await send('/report',{id},user);
  assert.equal((await send(path)).status,200);
  await send('/report',{id},'D');
  assert.equal((await send(path)).status,404);
  assert.equal((await send(path+'/photo')).status,404);
  assert.deepEqual((await (await send()).json()).posts,[]);
  assert.equal((await (await send('/mine',{})).json()).posts[0].visible,false);
  assert.equal((await send('/remove',{id})).status,200);
  assert.equal(files.size,0);
  assert.deepEqual((await (await send('/mine',{})).json()).posts,[]);
  for(let i=0;i<13;i++)assert.equal((await send('',payload,i<8?author:other)).status,201);
  assert.equal((await send('',payload)).status,429);
  const first=await (await send()).json();
  assert.equal(first.posts.length,12);
  const second=await (await send('?before='+first.next)).json();
  assert.equal(second.posts.length,1);
  assert.equal(second.next,null);
  assert.ok(!first.posts.some(p=>p.id===second.posts[0].id));
});
