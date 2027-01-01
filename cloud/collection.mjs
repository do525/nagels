import {occasions,localDay,enabled} from '../public/occasions.js';

export function manages(member,env){
  return !!member?.id&&!!env.MANIMIRO_OWNER_ID&&member.id===env.MANIMIRO_OWNER_ID;
}
export async function collectionApi(req,env,url,member,{fail,json,body,manicure,text}){
  const admin=url.pathname==='/api/collection/manage';
  const sql=(q,...args)=>env.DB.prepare(q).bind(...args);
  const preset=id=>occasions.find(t=>t.id===id);
  if(admin){
    if(!manages(member,env))fail(403,'Alleen de collectiebeheerder kan dit openen.');
    const origin=req.headers.get('origin');
    if(req.headers.get('sec-fetch-site')==='cross-site'||(origin&&origin!==url.origin)||(req.method!=='GET'&&origin!==url.origin))
      fail(403,'Open het beheer in ManiMiro.');
  }else if(url.pathname!=='/api/collection'||req.method!=='GET')fail(404,'Niet gevonden.');
  if(req.method==='POST'){
    if(Number(req.headers.get('content-length'))>8192)fail(413,'Te veel gegevens.');
    const data=await body(req);
    const {kind,id}=data||{};
    const set=(key,config)=>sql('INSERT INTO collection_controls(kind,item,config) VALUES(?,?,?) ON CONFLICT(kind,item) DO UPDATE SET config=excluded.config',kind,String(key),JSON.stringify(config)).run();
    const day=value=>typeof value==='string'&&/^20\d\d-\d\d-\d\d$/.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;
    if(kind==='theme'){
      const t=preset(id),{mode,from,to}=data;
      if(!t||!['off','on','plan','auto'].includes(mode)||(mode==='auto'&&!t.start))fail(400,'Kies een thema en geldige planning.');
      if(mode==='plan'&&(!day(from)||!day(to)||from>to))fail(400,'Controleer de begin- en einddatum.');
      await set(id,mode==='plan'?{mode,from,to}:{mode});
    }else if(kind==='add'){
      const name=text(data.name,48),occasion=data.occasion||'';
      if(occasion&&!preset(occasion))fail(400,'Kies een bestaand thema.');
      // Save only the same allow-listed fields as a shared manicure.
      const hand=Array(5).fill(data.nail);
      const n=JSON.parse(manicure({side:0,skin:0,set:[hand,hand]})).set[0][0];
      await sql('INSERT INTO collection_nails(name,nail,occasion,hidden) VALUES(?,?,?,?)',name,JSON.stringify(n),occasion,data.publish===true?0:1).run();
    }else if(['nail','set','extra'].includes(kind)){
      if(!Number.isSafeInteger(id)||id<1||typeof data.hidden!=='boolean'||(kind==='nail'&&id>1190)||(kind==='set'&&id>1003))fail(400,'Onbekend nummer.');
      if(kind==='extra'){
        const result=await sql('UPDATE collection_nails SET hidden=? WHERE number=?',Number(data.hidden),id).run();
        if(!result.meta.changes)fail(404,'Nagel niet gevonden.');
      }else if(data.hidden)await set(id,true);
      else await sql('DELETE FROM collection_controls WHERE kind=? AND item=?',kind,String(id)).run();
    }else fail(400,'Onbekende actie.');
  }else if(req.method!=='GET')fail(405,'Onbekende methode.');
  const today=localDay(),config={},hidden=[],hiddenSets=[];
  for(const row of (await sql('SELECT * FROM collection_controls').all()).results){
    if(row.kind==='theme')config[row.item]=JSON.parse(row.config);
    else (row.kind==='nail'?hidden:hiddenSets).push(Number(row.item));
  }
  const active=occasions.filter(t=>enabled(t,config[t.id],today)).map(t=>t.id);
  const extras=(await sql('SELECT * FROM collection_nails'+(admin?'':' WHERE hidden=0')+' ORDER BY number DESC').all()).results
    .filter(n=>admin||!n.occasion||active.includes(n.occasion))
    .map(n=>({number:n.number,name:n.name,nail:JSON.parse(n.nail),occasion:n.occasion,...(admin?{hidden:!!n.hidden}:{})}));
  return json({active,hidden,hiddenSets,extras,...(admin?{today,config}:{})});
}
