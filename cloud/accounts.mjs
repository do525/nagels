import bcrypt from './bcryptjs.mjs';

const duration=14*86400;
const encoder=new TextEncoder();
const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
const secret=size=>hex(crypto.getRandomValues(new Uint8Array(size)));
const fingerprint=async value=>hex(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(value))));
const cookieName=env=>env.LOCAL?'nm_member':'__Host-nm_member';
const cookie=(env,value,age)=>cookieName(env)+'='+value+'; Path=/; Max-Age='+age+'; HttpOnly; SameSite=Lax'+(env.LOCAL?'':'; Secure');
const invalid=(status,message)=>{throw Object.assign(Error(message),{status})};
const validPassword=value=>typeof value==='string'&&value.length>=12&&value.length<=72&&!bcrypt.truncates(value)&&!!value.trim();
function reply(data,session){
  const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
  if(session)headers['Set-Cookie']=session;
  return Response.json(data,{headers});
}
async function tokenFor(cookies,env){
  const value=cookies?.split(/;\s*/).find(s=>s.startsWith(cookieName(env)+'='))?.split('=')[1];
  return value&&/^[a-f0-9]{64}$/.test(value)?fingerprint(value):null;
}
export async function memberFor(cookies,env){
  const token=await tokenFor(cookies,env);
  if(!token)return null;
  return await env.DB.prepare('SELECT id,username FROM app_users JOIN app_sessions ON member=id WHERE token=? AND expires>?')
    .bind(token,Date.now()).first()||null;
}
async function limit(db,scope,max,now){
  const result=await db.prepare('INSERT INTO app_limits(scope,attempts,expires) VALUES(?,1,?) '+
    'ON CONFLICT(scope) DO UPDATE SET attempts=attempts+1 RETURNING attempts')
    .bind(await fingerprint(scope),now+600000).first();
  if(result.attempts>max)invalid(429,'Te veel pogingen. Probeer het over 10 minuten opnieuw.');
}
async function input(req){
  if(req.headers.get('content-type')?.split(';')[0]!=='application/json')invalid(415,'Gebruik het aanmeldformulier.');
  if(Number(req.headers.get('content-length'))>4096)invalid(413,'Vul kortere gegevens in.');
  const raw=await req.text();
  if(raw.length>4096)invalid(413,'Vul kortere gegevens in.');
  try{return JSON.parse(raw)||{}}catch{invalid(400,'Controleer je gegevens.')}
}
export async function accountApi(req,env,url,member){
  const db=env.DB,action=url.pathname.slice('/api/account'.length),now=Date.now();
  const q=(sql,...args)=>db.prepare(sql).bind(...args);
  const origin=req.headers.get('origin');
  if(req.headers.get('sec-fetch-site')==='cross-site'||(origin&&origin!==url.origin))
    invalid(403,'Open je account in ManiMiro.');
  if(req.method==='GET'&&!action)return reply({username:member?.username||null});
  if(req.method!=='POST'||origin!==url.origin)invalid(403,'Open je account in ManiMiro.');
  const previous=await tokenFor(req.headers.get('cookie'),env);
  const signedOut=()=>reply({ok:true,signOutSite:!env.LOCAL&&!!req.headers.get('oai-authenticated-user-id')},cookie(env,'',0));
  if(action==='/logout'||action==='/logout-all'){
    if(action==='/logout-all'){
      if(!member)invalid(401,'Log opnieuw in om alle apparaten af te melden.');
      await q('DELETE FROM app_sessions WHERE member=?',member.id).run();
    }else if(previous)await q('DELETE FROM app_sessions WHERE token=?',previous).run();
    return signedOut();
  }
  if(!['/register','/login','/recover','/delete','/password'].includes(action))invalid(404,'Onbekende actie.');
  const data=await input(req),removing=action==='/delete',changing=action==='/password';
  if((removing||changing)&&!member)invalid(401,'Log opnieuw in.');
  const username=removing||changing?member.username:typeof data.username==='string'?data.username.trim().replace(/ +/g,'.'):'';
  if(!/^[a-zA-Z0-9][a-zA-Z0-9_.-]{2,23}$/.test(username))
    invalid(400,'Kies 3 tot 24 letters, cijfers, punten, streepjes of underscores. Begin met een letter of cijfer.');
  const password=data.password;
  if(!validPassword(password))
    invalid(400,'Gebruik minstens 12 tekens en maximaal 72 bytes voor je wachtwoord.');
  await q('DELETE FROM app_limits WHERE expires<=?',now).run();
  const ip=req.headers.get('cf-connecting-ip');
  if(ip)await limit(db,'source:'+ip,60,now);
  await limit(db,'account:'+username.toLowerCase(),14,now);
  await limit(db,'total',500,now);
  const current=await q('SELECT * FROM app_users WHERE username=?',username).first();
  if(changing){
    if(!current||current.id!==member.id)invalid(401,'Log opnieuw in.');
    const next=data.newPassword;
    if(!validPassword(next))
      invalid(400,'Gebruik minstens 12 tekens en maximaal 72 bytes voor je nieuwe wachtwoord.');
    if(!await bcrypt.compare(password,current.password_hash))invalid(401,'Je huidige wachtwoord klopt niet.');
    if(next===password)invalid(400,'Kies een ander wachtwoord dan je huidige wachtwoord.');
    const hash=await bcrypt.hash(next,11);
    // Both statements commit together. Do not change the password if this
    // device was signed out while the password was being checked.
    const result=await db.batch([
      q('UPDATE app_users SET password_hash=? WHERE id=? AND password_hash=? AND EXISTS '+
        '(SELECT 1 FROM app_sessions WHERE token=? AND member=? AND expires>?)',
        hash,member.id,current.password_hash,previous,member.id,Date.now()),
      q('DELETE FROM app_sessions WHERE member IN (SELECT id FROM app_users WHERE id=? AND password_hash=?)',member.id,hash)
    ]);
    if(!result[0].meta.changes)invalid(401,'Log opnieuw in.');
    return signedOut();
  }
  const recovery=secret(16),recoveryHash=await fingerprint(recovery);
  const token=secret(32),tokenHash=await fingerprint(token);
  let id=current?.id,showRecovery=false,expectedHash=current?.password_hash;
  if(action==='/register'){
    if(current)invalid(409,'Deze gebruikersnaam is al bezet. Probeer een andere of log in.');
    id=crypto.randomUUID();
    expectedHash=await bcrypt.hash(password,11);
    const result=await q('INSERT OR IGNORE INTO app_users(id,username,password_hash,recovery_hash,created) VALUES(?,?,?,?,?)',
      id,username,expectedHash,recoveryHash,now).run();
    if(!result.meta.changes)invalid(409,'Deze gebruikersnaam is al bezet.');
    showRecovery=true;
  }else if(action==='/recover'){
    const code=typeof data.code==='string'?data.code.replace(/[\s-]/g,'').toLowerCase():'';
    const oldHash=await fingerprint(code);
    if(!current||current.recovery_hash!==oldHash)invalid(400,'De gebruikersnaam of herstelcode klopt niet.');
    expectedHash=await bcrypt.hash(password,11);
    const reset=await db.batch([
      q('DELETE FROM app_sessions WHERE member IN (SELECT id FROM app_users WHERE id=? AND recovery_hash=?)',id,oldHash),
      q('UPDATE app_users SET password_hash=?,recovery_hash=? WHERE id=? AND recovery_hash=?',expectedHash,recoveryHash,id,oldHash)
    ]);
    if(!reset[1].meta.changes)invalid(400,'Deze herstelcode is al gebruikt.');
    showRecovery=true;
  }else{
    const match=await bcrypt.compare(password,current?.password_hash||'$2b$11$2MGSz7eA9n3qOHE2Q157K.1r0lnRJOIQ4SiBqTnssmJ71vdJlUZ7O');
    if(!current||!match)invalid(401,'Je gebruikersnaam of wachtwoord klopt niet.');
    if(removing){
      const owner='nm:'+member.id;
      if(member.id!==id||data.confirm!==true)invalid(400,'Bevestig het verwijderen van je account.');
      if(await q('SELECT 1 FROM blog_posts WHERE writer=? LIMIT 1','account:'+owner).first())
        invalid(409,'Verwijder eerst je berichten via Mijn berichten.');
      const salon=await q(env.LOCAL?'SELECT id FROM salons WHERE email=?':'SELECT id FROM salons WHERE owner=?',owner).first();
      const logo=salon&&await q('SELECT logo FROM salon_pages WHERE salon=?',salon.id).first();
      if(await q("SELECT id FROM salon_visits WHERE (customer=? OR salon=?) AND status='booked' AND ends>? LIMIT 1",owner,salon?.id||0,now).first())
        invalid(409,'Annuleer eerst de komende afspraken van jou of je salon.');
      const results=await db.batch([
        q('DELETE FROM reminder_devices WHERE customer=?',owner),
        q('DELETE FROM client_cards WHERE customer=?',owner),
        q('DELETE FROM salon_visits WHERE customer=?',owner),
        q('DELETE FROM blog_reports WHERE reporter=?','account:'+owner),
        q(env.LOCAL?'DELETE FROM salons WHERE email=?':'DELETE FROM salons WHERE owner=?',owner),
        q('DELETE FROM app_users WHERE id=?',id)
      ]);
      if(!results.at(-1).meta.changes)invalid(409,'Account niet gevonden.');
      if(logo?.logo)await env.BUCKET.delete('logos/'+logo.logo+'.jpg');
      return signedOut();
    }
  }
  if(previous)await q('DELETE FROM app_sessions WHERE token=?',previous).run();
  await q('DELETE FROM app_sessions WHERE expires<=?',now).run();
  // A concurrent password change must also stop a pending login with the old password.
  const result=await q('INSERT INTO app_sessions(token,member,expires) SELECT ?,id,? FROM app_users WHERE id=? AND password_hash=?',
    tokenHash,now+duration*1000,id,expectedHash).run();
  if(!result.meta.changes)invalid(401,'Log opnieuw in.');
  return reply({username:current?.username||username,...(showRecovery?{recovery:recovery.match(/.{4}/g).join('-')}:{})},
    cookie(env,token,duration));
}
