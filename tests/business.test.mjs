import {test,after} from 'node:test';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import {initialSet} from '../public/catalog.js';
import {reminders} from '../cloud/reminders.mjs';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';

const server=spawn(process.execPath,['server.mjs'],{windowsHide:true,env:{...process.env,PORT:'0',HOST:'127.0.0.1',NAIL_DB:':memory:'}});
after(()=>server.kill());
const base=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0];
async function send(cookie,path,data,status=200){
  const r=await fetch(base+'/api/'+path,{method:data?'POST':'GET',headers:{origin:base,cookie,'content-type':'application/json'},body:data?JSON.stringify(data):undefined});
  const body=await r.json();
  assert.equal(r.status,status,path+' '+body.error);
  return path==='account/register'?r.headers.get('set-cookie').split(';')[0]:body;
}
const call=(cookie,path,data,status)=>send(cookie,'business/'+path,data,status);
const member=username=>send('','account/register',{username,password:'temporary-test-only'});
test('Salonpagina, privékaarten, ontwerp, werktijden, dubbele boekingen en voorraad',async()=>{
  const owner=await member('salon1'),client=await member('client1'),stylist=await member('stylist1');
  const {code}=await send(owner,'register',{name:'Atelier'});
  await call('','manage',null,401);
  await call(client,'manage',null,403);
  await call(owner,'page',{name:'Atelier',accent:'#304542',published:false});
  await call('','page/'+code,null,404);
  await call(owner,'page',{name:'Atelier',accent:'#304542',published:true,address:'Dorpsstraat 1'});
  await call(owner,'service',{name:'Lak',duration:60,price:3500});
  await call(owner,'staff',{name:'Mila',role:'Stylist',days:[0,1,2,3,4,5,6],opening:600,closing:720,enabled:true,username:'stylist1'});
  await call(owner,'item',{name:'Roos',unit:'flesjes',quantity:1,minimum:1});
  const info=await call('','page/'+code);
  assert.equal(info.services[0].price,3500);
  assert.equal(info.team[0].username,undefined);
  assert.equal(info.stock,undefined);
  const day=new Date(Date.now()+7*86400000).toISOString().slice(0,10);
  const booking={staff:info.team[0].id,service:info.services[0].id,code,day,price:3500,duration:60,agree:true,name:'Testklant',contact:'lokaal',design:{set:initialSet(),side:0,skin:1}};
  const times='slots?code='+code+'&staff='+booking.staff+'&service='+booking.service+'&day='+day;
  const {slots}=await call('',times);
  assert.equal(slots.length,5);
  booking.starts=slots[0];
  await call(client,'book',{...booking,price:100},409);
  await call(client,'book',{...booking,starts:slots[0]-900000},409);
  await call(client,'send',booking,201);
  const booked=await call(client,'book',booking,201);
  await call(stylist,'book',{...booking,starts:slots[1]},409);
  assert.equal((await call('',times)).slots.length,1);
  const managed=await call(owner,'manage');
  assert.equal(managed.cards.length,1);
  const id=managed.cards[0].id;
  await call(owner,'client',{id,name:'Klant',points:4,notes:'Privénotitie',preferences:'Kort'});
  assert.equal((await call(stylist,'mine')).assigned.length,2);
  assert.ok(!JSON.stringify(await call(stylist,'mine')).includes('Privénotitie'));
  assert.ok(!JSON.stringify(await call('','page/'+code)).includes('Testklant'));
  await call(stylist,'cancel',{id:booked.id},409);
  await call(owner,'staff',{id:booking.staff,remove:true},409);
  await call(client,'cancel',{id:booked.id});
  assert.equal((await call('',times)).slots.length,5);
  const stock=managed.stock[0].id;
  await call(owner,'adjust',{id:stock,change:-1});
  await call(owner,'adjust',{id:stock,change:-1},409);
  const other=await member('salon2');
  await send(other,'register',{name:'Other'});
  await call(other,'client',{id,remove:true},404);
  await call(other,'item',{id:stock,remove:true},404);
  assert.equal((await call(owner,'manage')).cards[0].notes,'Privénotitie');
  await call(client,'device',{enabled:true,endpoint:'https://example.invalid/anywhere'},400);
  const results=await Promise.all([client,other].map(cookie=>fetch(base+'/api/business/book',{method:'POST',headers:{origin:base,cookie,'content-type':'application/json'},body:JSON.stringify(booking)})));
  assert.deepEqual(results.map(r=>r.status).sort(),[201,409]);
});

test('Automatische herinnering gaat alleen naar een aangemeld apparaat en maar één keer',async()=>{
  const db=new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys=OFF');
  db.exec(readFileSync(new URL('../drizzle/0003_salon_studio.sql',import.meta.url),'utf8'));
  const q=(sql,...args)=>({run:()=>({meta:db.prepare(sql).run(...args)}),first:()=>db.prepare(sql).get(...args),all:()=>({results:db.prepare(sql).all(...args)})});
  const args={req:{method:'GET'},url:new URL('https://test.invalid'),customer:'A',q,json:v=>v,fail:()=>assert.fail()};
  const endpoint='https://fcm.googleapis.com/fcm/send/local_test_subscription';
  await reminders({...args,path:'/push-key'});
  await reminders({...args,path:'/device',body:()=>({endpoint,enabled:true})});
  const now=Date.now();
  for(const [id,status,h] of [['1','booked',5],['2','cancelled',4],['3','booked',26]]){
    db.prepare("INSERT INTO salon_visits(id,salon,customer,name,contact,stylist,treatment,duration,price,starts,ends,created,status,message) VALUES(?,1,'A','Klant','tel','Stylist','Lak',60,3000,?,?,?,?,'')").run(id,now+h*3600000,now+(h+1)*3600000,now,status);
  }
  const real=global.fetch;
  let sent=0;
  try{
    global.fetch=async (url,options)=>{
      assert.equal(url,endpoint);assert.match(options.headers.Authorization,/^vapid t=/);
      assert.equal(options.body.length,0);sent++;return new Response(null,{status:201});
    };
    await reminders({...args,path:'/tick'});
    db.exec('UPDATE reminder_settings SET checked=0');
    await reminders({...args,path:'/tick'});
    assert.equal(sent,1);
  }finally{global.fetch=real;db.close()}
});
