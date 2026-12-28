// A subscription is private to the signed-in customer. Never put customer,
// salon or appointment details into the Web Push request or lock-screen text.
const encodeURL=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
const part=data=>encodeURL(new TextEncoder().encode(JSON.stringify(data)));
const curve={name:'ECDSA',namedCurve:'P-256'};
function validEndpoint(raw){
  if(typeof raw!=='string'||raw.length>2048)return false;
  try{
    const u=new URL(raw);
    return u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&!u.hash&&
      ['fcm.googleapis.com','updates.push.services.mozilla.com','web.push.apple.com','push.services.mozilla.com'].includes(u.hostname)
      &&u.pathname.length>10;
  }catch{return false}
}
async function keys(q){
  let stored=await q('SELECT * FROM reminder_settings WHERE id=?',1).first();
  if(stored)return stored;
  const pair=await crypto.subtle.generateKey(curve,true,['sign','verify']);
  const secretKey=await crypto.subtle.exportKey('jwk',pair.privateKey);
  const pub=encodeURL(await crypto.subtle.exportKey('raw',pair.publicKey));
  await q('INSERT OR IGNORE INTO reminder_settings VALUES(1,?,?,0)',JSON.stringify(secretKey),pub).run();
  return q('SELECT * FROM reminder_settings WHERE id=?',1).first();
}
async function notifyDevice(key,settings,endpoint,origin){
  const token=part({typ:'JWT',alg:'ES256'})+'.'+part({aud:new URL(endpoint).origin,exp:Math.floor(Date.now()/1000)+3600,sub:origin+'/'});
  const signature=await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,new TextEncoder().encode(token));
  const authorization='vapid t='+token+'.'+encodeURL(signature)+', k='+settings.public_key;
  const response=await fetch(endpoint,{method:'POST',redirect:'error',headers:{Authorization:authorization,TTL:'3600',Urgency:'normal'},body:new Uint8Array(0)});
  return response.status;
}
export async function reminders({req,url,path,customer,q,fail,json,body}){
  if(path==='/push-key'&&req.method==='GET'){
    if(!customer)fail(401,'Log in voor herinneringen.');
    return json({key:(await keys(q)).public_key});
  }
  if(path==='/device'){
    if(!customer)fail(401,'Log in voor herinneringen.');
    const {endpoint,enabled}=await body(req);
    if(!validEndpoint(endpoint))fail(400,'Gebruik de agendaoptie voor deze browser.');
    if(enabled===null)return json({active:!!await q('SELECT 1 FROM reminder_devices WHERE customer=? AND endpoint=?',customer,endpoint).first()});
    if(enabled===true){
      const size=await q('SELECT COUNT(*) AS n FROM reminder_devices WHERE customer=? AND endpoint<>?',customer,endpoint).first();
      if(size.n>=5)fail(400,'Je hebt al vijf apparaten gekoppeld.');
      await q('INSERT INTO reminder_devices VALUES(?,?,?) ON CONFLICT(endpoint) DO UPDATE SET customer=excluded.customer,added=excluded.added',
        endpoint,customer,Date.now()).run();
    }else await q('DELETE FROM reminder_devices WHERE customer=? AND endpoint=?',customer,endpoint).run();
    return json({ok:true});
  }
  // This public clock accepts no recipients, message content or time from callers.
  // Reserve the run and each due appointment before any network calls.
  const now=Date.now();
  const lock=await q('UPDATE reminder_settings SET checked=? WHERE id=1 AND checked<? RETURNING signing,public_key',now,now-120000).first();
  if(!lock)return json({ok:true});
  const key=await crypto.subtle.importKey('jwk',JSON.parse(lock.signing),curve,false,['sign']);
  const due=await q("SELECT id,customer FROM salon_visits v WHERE status='booked' AND starts>? AND starts<=? AND (reminded=0 OR reminded BETWEEN 2 AND ?) AND EXISTS (SELECT 1 FROM reminder_devices d WHERE d.customer=v.customer) ORDER BY reminded,starts LIMIT 6",now,now+86400000,now).all();
  for(const visit of due.results){
    const changed=await q("UPDATE salon_visits SET reminded=? WHERE id=? AND status='booked' AND (reminded=0 OR reminded BETWEEN 2 AND ?)",now+3600000,visit.id,now).run();
    if(!changed.meta.changes)continue;
    const {results}=await q('SELECT endpoint FROM reminder_devices WHERE customer=? LIMIT 5',visit.customer).all();
    let sent=false;
    for(const device of results){
      if(!validEndpoint(device.endpoint))continue;
      try{
        const code=await notifyDevice(key,lock,device.endpoint,url.origin);
        if(code===404||code===410)await q('DELETE FROM reminder_devices WHERE endpoint=?',device.endpoint).run();
        if(code>=200&&code<300)sent=true;
      }catch{ /* Retry transient failures during the next run. */ }
    }
    if(sent)await q('UPDATE salon_visits SET reminded=1 WHERE id=?',visit.id).run();
  }
  return json({ok:true});
}
