import {reminders} from './reminders.mjs';

const dayMs=86400000;
const nlClock=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Amsterdam',hourCycle:'h23',hour:'2-digit',minute:'2-digit'});
function midnight(day,fail){
  const noon=Date.parse(day+'T12:00:00Z');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(noon)||new Date(noon).toISOString().slice(0,10)!==day||
      noon<Date.now()-dayMs||noon>Date.now()+181*dayMs)fail(400,'Kies een geldige datum in de komende zes maanden.');
  // All shifts start after 06:00, so the offset at noon also applies to every slot.
  const [h,m]=nlClock.format(noon).split(':').map(Number);
  return noon-(h*60+m)*60000;
}
async function windows(q,salon,service,staff,day,fail){
  const start=midnight(day,fail);
  const treatment=await q('SELECT * FROM services WHERE id=? AND salon=?',service,salon).first();
  const person=await q('SELECT * FROM stylists WHERE id=? AND salon=? AND enabled=1',staff,salon).first();
  if(!treatment||!person)fail(409,'De behandeling of stylist is niet meer beschikbaar.');
  const slots=[];
  if(person.weekdays.includes(String(new Date(day+'T12:00:00Z').getUTCDay()))){
    const {results}=await q("SELECT starts,ends FROM salon_visits WHERE staff=? AND status='booked' AND starts>=? AND starts<?",staff,start,start+dayMs).all();
    for(let i=person.opening;i+treatment.duration<=person.closing;i+=15){
      const time=start+i*60000,end=time+treatment.duration*60000;
      if(time>Date.now()&&!results.some(row=>row.starts<end&&row.ends>time))slots.push(time);
    }
  }
  return {slots,treatment,person};
}
export async function business(req,env,url,member,helpers){
  const {fail,json,text,body,manicure,blogPhoto}=helpers;
  const path=url.pathname.slice('/api/business'.length),method=req.method;
  const origin=req.headers.get('origin'),db=env.DB;
  const q=(sql,...args)=>db.prepare(sql).bind(...args);
  const all=async(sql,...args)=>(await q(sql,...args).all()).results;
  const badOrigin=(origin&&origin!==url.origin)||req.headers.get('sec-fetch-site')==='cross-site';
  if(path==='/tick'&&method==='POST'&&!env.LOCAL&&!origin){
    return reminders({req,url,path,q,fail,json});
  }
  if(method!=='GET'&&(method!=='POST'||badOrigin||origin!==url.origin))fail(403,'Open de salon in NailMuse.');
  const customer=!badOrigin&&(member?'nm:'+member.id:req.headers.get('oai-authenticated-user-id'));
  const num=(value,min=1,max=Number.MAX_SAFE_INTEGER)=>{
    if(!Number.isSafeInteger(value)||value<min||value>max)fail(400,'Controleer je aantallen, tijden en prijzen.');
    return value;
  };
  const brief=(v,n=250)=>text(v??'',n,true);
  const codeOf=raw=>{if(typeof raw!=='string'||!/^[a-f0-9]{12}$/.test(raw))fail(400,'Controleer de saloncode.');return raw};
  const page=async code=>{
    const row=await q('SELECT s.id,s.name,s.code,p.accent,p.address,p.phone,p.about,p.logo FROM salons s JOIN salon_pages p ON p.salon=s.id WHERE s.code=? AND p.published=1',codeOf(code)).first();
    if(!row)fail(404,'Deze salonpagina is nog niet gepubliceerd. Controleer de code bij je stylist.');
    return row;
  };
  const salonInfo=async(salon,privateView)=>{
    const services=await all('SELECT * FROM services WHERE salon=? ORDER BY name',salon);
    const team=privateView?
      await all('SELECT t.*,u.username FROM stylists t LEFT JOIN app_users u ON u.id=t.member WHERE t.salon=? ORDER BY t.name',salon):
      await all('SELECT id,name,role,weekdays,opening,closing FROM stylists WHERE salon=? AND enabled=1 ORDER BY name',salon);
    return {services,team};
  };
  if(method==='GET'&&path.startsWith('/page/')){
    const salon=await page(path.slice(6));
    return json({...salon,...await salonInfo(salon.id,false)});
  }
  if(method==='GET'&&path.startsWith('/logo/')){
    const salon=await page(path.slice(6));
    const blob=salon.logo&&await env.BUCKET.get('logos/'+salon.logo+'.jpg');
    if(!blob)fail(404,'Geen logo.');
    return new Response(blob.body,{headers:{'Content-Type':'image/jpeg','X-Content-Type-Options':'nosniff','Cache-Control':'no-store'}});
  }
  if(method==='GET'&&path==='/slots'){
    const param=k=>url.searchParams.get(k);
    const salon=await page(param('code'));
    const {slots}=await windows(q,salon.id,num(Number(param('service'))),num(Number(param('staff'))),param('day'),fail);
    return json({slots});
  }
  if(!customer)fail(401,'Log in of maak een account.');
  if((path==='/push-key'&&method==='GET')||(path==='/device'&&method==='POST'))
    return reminders({req,url,path,customer,q,fail,json,body});
  const visits=async(condition,...args)=>{
    const rows=await all('SELECT v.id,v.name,v.contact,v.staff,v.stylist,v.treatment,v.price,v.starts,v.ends,v.created,v.status,v.design,v.message,s.name AS salon_name,s.code,p.address,c.id AS card FROM salon_visits v JOIN salons s ON s.id=v.salon LEFT JOIN salon_pages p ON p.salon=s.id LEFT JOIN client_cards c ON c.salon=v.salon AND c.customer=v.customer WHERE '+condition+' ORDER BY v.created DESC',...args);
    return rows.map(v=>({...v,design:JSON.parse(v.design)}));
  };
  if(method==='GET'&&path==='/mine'){
    const own=await visits('v.customer=?',customer);
    const assigned=member?await visits('v.staff IN (SELECT id FROM stylists WHERE member=? AND enabled=1)',member.id):[];
    return json({own,assigned});
  }
  const data=method==='POST'?await body(req):{};
  if(!data||typeof data!=='object')fail(400,'Controleer je invoer.');
  if(method==='POST'&&(path==='/book'||path==='/send')){
    const salon=await page(data.code),booking=path==='/book';
    const name=text(data.name,60),contact=text(data.contact,120),message=brief(data.message,500),design=manicure(data.design);
    if(!data.agree||data.agree!==true)fail(400,'Geef aan dat je dit met de salon wilt delen.');
    if(!design&&!booking)fail(400,'Kies een ontwerp.');
    const recent=await q('SELECT COUNT(*) AS n FROM salon_visits WHERE customer=? AND created>?',customer,Date.now()-dayMs).first();
    if(recent.n>=20)fail(429,'Je hebt het daglimiet bereikt. Probeer het morgen opnieuw.');
    let staff=null,stylist=salon.name,treatment='',price=0,duration=0,starts=0,ends=0;
    if(booking){
      const choices=await windows(q,salon.id,num(data.service),num(data.staff),data.day,fail);
      if(!choices.slots.includes(data.starts))fail(409,'Dit tijdstip is niet vrij. Kies een ander moment.');
      if(data.price!==choices.treatment.price||data.duration!==choices.treatment.duration)fail(409,'De prijs of duur is veranderd. Open de salon opnieuw.');
      staff=choices.person.id;stylist=choices.person.name;treatment=choices.treatment.name;
      price=choices.treatment.price;duration=choices.treatment.duration;starts=data.starts;ends=starts+duration*60000;
    }else if(data.staff){
      const person=await q('SELECT id,name FROM stylists WHERE id=? AND salon=? AND enabled=1',num(data.staff),salon.id).first();
      if(!person)fail(400,'Kies een beschikbare stylist.');
      staff=person.id;stylist=person.name;
    }
    const id=crypto.randomUUID(),now=Date.now();
    // The conflict check is in the INSERT as well as the availability view.
    // The second statement only creates a card if that exact booking succeeded.
    const writes=await db.batch([
      q('INSERT INTO salon_visits(id,salon,customer,name,contact,staff,stylist,treatment,duration,price,starts,ends,created,status,design,message) '+
        "SELECT ?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM salon_visits WHERE staff=? AND status='booked' AND starts<? AND ends>?)",
        id,salon.id,customer,name,contact,staff,stylist,treatment,duration,price,starts,ends,now,booking?'booked':'sent',design,message,staff,ends,starts),
      q('INSERT INTO client_cards(salon,customer,name,contact) SELECT salon,customer,name,contact FROM salon_visits WHERE id=? '+
        'ON CONFLICT(salon,customer) DO UPDATE SET name=excluded.name,contact=excluded.contact',id)
    ]);
    if(!writes[0].meta.changes)fail(409,'Dit tijdstip is net geboekt. Kies een ander moment.');
    return json({id},201);
  }
  if(method==='POST'&&path==='/cancel'){
    const id=text(data.id,40);
    const result=await q("UPDATE salon_visits SET status='cancelled' WHERE id=? AND customer=? AND status='booked' AND starts>?",id,customer,Date.now()).run();
    if(!result.meta.changes)fail(409,'Deze afspraak kun je niet meer annuleren.');
    return json({ok:true});
  }
  // Only the salon owner can read internal notes, stock or the full diary.
  const owner=env.LOCAL?(member?await q('SELECT * FROM salons WHERE email=?',customer).first():
    await q('SELECT * FROM salons WHERE id=?',Number(customer.replace('local-',''))).first()):
    await q('SELECT * FROM salons WHERE owner=?',customer).first();
  if(!owner)fail(403,'Maak eerst je eigen salon aan.');
  const salon=owner.id;
  const settings=await q('SELECT * FROM salon_pages WHERE salon=?',salon).first();
  if(path==='/manage'&&method==='GET'){
    return json({page:{name:owner.name,code:owner.code,accent:'#854331',...settings},
      ...await salonInfo(salon,true),cards:await all('SELECT id,name,contact,preferences,notes,points FROM client_cards WHERE salon=? ORDER BY name',salon),
      stock:await all('SELECT * FROM stock WHERE salon=? ORDER BY quantity<=minimum DESC,name',salon),
      visits:await visits('v.salon=?',salon)});
  }
  if(method!=='POST')fail(404,'Onbekende actie.');
  if(path==='/page'){
    const name=text(data.name,70),accent=text(data.accent,7),about=brief(data.about,650),phone=brief(data.phone,80),address=brief(data.address,180);
    if(!/^#[a-f0-9]{6}$/i.test(accent))fail(400,'Kies een kleur voor je salon.');
    let logo=settings?.logo||null;
    if(data.removeLogo)logo=null;
    if(data.logo){
      const image=blogPhoto(data.logo);
      logo=crypto.randomUUID();
      await env.BUCKET.put('logos/'+logo+'.jpg',image,{httpMetadata:{contentType:'image/jpeg'}});
    }
    await db.batch([q('UPDATE salons SET name=? WHERE id=?',name,salon),
      q('INSERT INTO salon_pages(salon,accent,about,address,phone,logo,published) VALUES(?,?,?,?,?,?,?) ON CONFLICT(salon) DO UPDATE SET '+
        'accent=excluded.accent,about=excluded.about,address=excluded.address,phone=excluded.phone,logo=excluded.logo,published=excluded.published',
        salon,accent,about,address,phone,logo,data.published===true?1:0)]);
    if(settings?.logo&&logo!==settings.logo)await env.BUCKET.delete('logos/'+settings.logo+'.jpg');
    return json({ok:true});
  }
  if(path==='/status'){
    const status=data.status;
    if(!['cancelled','done','read'].includes(status))fail(400,'Ongeldige status.');
    const result=await q('UPDATE salon_visits SET status=? WHERE salon=? AND id=? AND status=? AND (?<>\'done\' OR starts<=?)',
      status,salon,text(data.id,40),status==='read'?'sent':'booked',status,Date.now()).run();
    if(!result.meta.changes)fail(409,'De status van deze afspraak kan niet worden gewijzigd.');
    return json({ok:true});
  }
  if(path==='/adjust'){
    if(![-1,1].includes(data.change))fail(400,'Ongeldige wijziging.');
    const res=await q('UPDATE stock SET quantity=quantity+? WHERE id=? AND salon=? AND quantity+? BETWEEN 0 AND 999999',data.change,num(data.id),salon,data.change).run();
    if(!res.meta.changes)fail(409,'Controleer je voorraad.');
    return json({ok:true});
  }
  const table=({'/service':'services','/staff':'stylists','/client':'client_cards','/item':'stock'})[path];
  if(!table)fail(404,'Onbekende actie.');
  const id=data.id?num(data.id):null;
  if(id){
    const row=await q('SELECT * FROM '+table+' WHERE id=? AND salon=?',id,salon).first();
    if(!row)fail(404,'Niet gevonden in deze salon.');
    if(path==='/staff'&&(data.remove||!data.enabled)&&await q("SELECT id FROM salon_visits WHERE staff=? AND status='booked' AND ends>? LIMIT 1",id,Date.now()).first())
      fail(409,'Deze stylist heeft nog afspraken. Handel die eerst af.');
    if(data.remove){
      await q('DELETE FROM '+table+' WHERE id=? AND salon=?',id,salon).run();
      return json({ok:true});
    }
  }
  const name=text(data.name,80);
  let fields={name};
  if(path==='/service'){
    const duration=num(data.duration,15,480);
    if(duration%15)fail(400,'Kies de duur in stappen van 15 minuten.');
    Object.assign(fields,{duration,price:num(data.price,0,9999999),description:brief(data.description)});
  }else if(path==='/staff'){
    const days=data.days;
    if(!Array.isArray(days)||!days.length||days.length>7)fail(400,'Kies minimaal één werkdag.');
    const opening=num(data.opening,360,1365),closing=num(data.closing,375,1380);
    if(opening>=closing||opening%15||closing%15)fail(400,'Controleer de werktijden. Kies tijden per kwartier.');
    const username=brief(data.username,24);
    const user=username?await q('SELECT id FROM app_users WHERE username=?',username).first():null;
    if(username&&!user)fail(400,'Deze NailMuse-gebruikersnaam bestaat niet.');
    if(user&&await q('SELECT id FROM stylists WHERE salon=? AND member=? AND id<>?',salon,user.id,id||0).first())fail(409,'Dit account is al aan een stylist gekoppeld.');
    Object.assign(fields,{weekdays:[...new Set(days.map(d=>num(d,0,6)))].join(''),opening,closing,
      member:user?.id||null,role:brief(data.role,60)||'Nagelstylist',enabled:data.enabled===true?1:0});
  }else if(path==='/client'){
    Object.assign(fields,{preferences:brief(data.preferences,400),notes:brief(data.notes,1200),contact:brief(data.contact,120),points:num(data.points,0,100000)});
  }else{
    if(data.hex&&!/^#[a-f0-9]{6}$/i.test(data.hex))fail(400,'Ongeldige lakkleur.');
    Object.assign(fields,{unit:text(data.unit,24),ref:brief(data.ref,60),quantity:num(data.quantity,0,999999),minimum:num(data.minimum,0,999999),hex:data.hex||null});
  }
  // SQL identifiers come exclusively from the closed table/field definitions above.
  const names=Object.keys(fields),values=Object.values(fields);
  if(id)await q('UPDATE '+table+' SET '+names.map(n=>n+'=?').join(',')+' WHERE salon=? AND id=?',...values,salon,id).run();
  else await q('INSERT INTO '+table+' (salon,'+names.join(',')+') VALUES (?,'+names.map(()=>'?').join(',')+')',salon,...values).run();
  return json({ok:true});
}
