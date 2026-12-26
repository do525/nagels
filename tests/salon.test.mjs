import {test,after} from 'node:test';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import {designs,initialSet} from '../public/catalog.js';
const server=spawn(process.execPath,['server.mjs'],{
  cwd:new URL('../',import.meta.url),env:{...process.env,HOST:'127.0.0.1',PORT:'0',NAIL_DB:':memory:'},windowsHide:true
});
after(()=>server.kill());
const [output]=await once(server.stdout,'data');
const base=output.toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0];
async function request(path,data,cookie='',method=data?'POST':'GET'){
  const r=await fetch(base+'/api/'+path,{method,headers:{'content-type':'application/json',cookie},body:JSON.stringify(data)});
  return {status:r.status,payload:await r.json(),cookie:r.headers.get('set-cookie')?.split(';')[0]};
}
test('meer dan duizend benoemde ontwerpen en twee afzonderlijke handen',()=>{
  assert(designs.length>1000);
  assert.equal(new Set(designs.map(d=>d.name)).size,designs.length);
  assert.equal(new Set(designs.map(d=>[d.motif,d.layout,d.finish].join('/'))).size,designs.length);
  const hands=initialSet();hands[0][1].id=54;
  assert.notEqual(hands[1][1].id,54);
});
test('salonaccount, collectie, klantweergave en tweede account',async()=>{
  const entry={email:'studio@example.test',name:'Teststudio',password:'test-password-only'};
  const a=await request('register',entry);assert.equal(a.status,200);
  assert.equal((await request('register',entry)).status,409);
  assert.equal((await request('login',{...entry,password:'wrong-password'})).status,401);
  const b=await request('register',{...entry,email:'other@example.test'});assert.equal(b.status,200);
  const color={name:'Bos',hex:'#00beef',ref:'23'};
  const list=await request('colors',{colors:[color,{...color,name:'Zee'}]},a.cookie);
  assert.equal(list.payload.colors.length,2);
  assert.equal((await request('colors',{colors:[{...color,name:'Roze'},{name:'Fout',hex:'oops'}]},a.cookie)).status,400);
  const path='colors/'+list.payload.colors[0].id;
  assert.notEqual((await request(path,undefined,b.cookie,'DELETE')).status,200);
  assert.equal((await request(path,{...color,name:'Lucht'},a.cookie,'PUT')).status,200);
  const publicView=(await request('palette/'+a.payload.code)).payload;
  assert.deepEqual(Object.keys(publicView).sort(),['code','colors','name']);
  assert.equal(publicView.colors.length,2);assert.equal(publicView.colors[0].name,'Lucht');
  assert.equal((await request('me',undefined,b.cookie)).payload.colors.length,0);
  assert.equal((await request(path,undefined,a.cookie,'DELETE')).payload.colors.length,1);
  await request('logout',{},a.cookie);assert.equal((await request('me',undefined,a.cookie)).payload,null);
  assert.equal((await request('login',entry)).payload.colors[0].name,'Bos');
});
