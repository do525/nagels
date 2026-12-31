import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {randomBytes, scrypt, timingSafeEqual, createHash} from 'node:crypto';
import {promisify} from 'node:util';
import {createReadStream, statSync, mkdirSync,readFileSync} from 'node:fs';
import worker from './cloud/worker.mjs';
import {memberFor} from './cloud/accounts.mjs';
import {fileURLToPath} from 'node:url';
import {extname, resolve, dirname} from 'node:path';

const base = dirname(fileURLToPath(import.meta.url));
const root = resolve(base, 'public');
const dbPath = process.env.NAIL_DB || resolve(base, 'data', 'salons.sqlite');
if (dbPath !== ':memory:') mkdirSync(dirname(dbPath), {recursive:true});
const db = new DatabaseSync(dbPath);
db.exec('PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL;');
db.exec([
  'CREATE TABLE IF NOT EXISTS salons(id INTEGER PRIMARY KEY, code TEXT UNIQUE, email TEXT UNIQUE, name TEXT, salt TEXT, hash BLOB)',
  'CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, owner INTEGER REFERENCES salons, expires INTEGER)',
  'CREATE TABLE IF NOT EXISTS colors(id INTEGER PRIMARY KEY, owner INTEGER REFERENCES salons, name TEXT, hex TEXT, ref TEXT, UNIQUE(owner,name,ref))'
].join(';'));

// Run the same blog routes offline, using SQLite for local photo storage.
if(!db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='blog_posts'").get()){
  db.exec('BEGIN;'+readFileSync(resolve(base,'drizzle/0001_nail_blog.sql'),'utf8')+';COMMIT;');
}
if(!db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='app_users'").get()){
  db.exec('BEGIN;'+readFileSync(resolve(base,'drizzle/0002_nail_accounts.sql'),'utf8')+';COMMIT;');
}
if(!db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='salon_pages'").get()){
  db.exec('BEGIN;'+readFileSync(resolve(base,'drizzle/0003_salon_studio.sql'),'utf8')+';COMMIT;');
}
db.exec(readFileSync(resolve(base,'drizzle/0004_collection.sql'),'utf8'));
db.exec('CREATE TABLE IF NOT EXISTS blog_files(name TEXT PRIMARY KEY, content BLOB NOT NULL)');
const storage={
  MANIMIRO_OWNER_ID:process.env.MANIMIRO_OWNER_ID,
  LOCAL:true,
  DB:{
    prepare(sql){
      const stmt=db.prepare(sql);
      return {bind:(...args)=>({
        first:()=>stmt.get(...args),
        all:()=>({results:stmt.all(...args)}),
        run:()=>({meta:stmt.run(...args)})
      })};
    },
    batch(queries){
      db.exec('BEGIN');
      try{const results=queries.map(q=>q.run());db.exec('COMMIT');return results}
      catch(error){db.exec('ROLLBACK');throw error}
    }
  },
  BUCKET:{
    put:(key,photo)=>db.prepare('INSERT INTO blog_files(name,content) VALUES (?,?)').run(key,photo),
    get:key=>db.prepare('SELECT content AS body FROM blog_files WHERE name=?').get(key),
    delete:key=>db.prepare('DELETE FROM blog_files WHERE name=?').run(key)
  }
};
async function localBlog(req,res){
  const origin='http://'+req.headers.host;
  const {method}=req;
  if(req.headers.origin&&req.headers.origin!==origin)fail(403,'Ongeldige herkomst.');
  const headers=new Headers({'content-type':req.headers['content-type']||''});
  if(req.headers.origin)headers.set('origin',req.headers.origin);
  if(req.headers.cookie)headers.set('cookie',req.headers.cookie);
  headers.set('cf-connecting-ip',req.socket.remoteAddress);
  // Forward only the local account verified by the server, never client identity headers.
  const session=db.prepare('SELECT owner FROM sessions WHERE token=? AND expires>?').get(sessionToken(req),Date.now());
  if(session)headers.set('oai-authenticated-user-id','local-'+session.owner);
  const response=await worker.fetch(new Request(origin+req.url,{
    method,headers,...(method==='POST'?{body:req,duplex:'half'}:{})
  }),storage);
  const outgoing=Object.fromEntries(response.headers);
  // Never fall back to a previously signed-in local salon after switching
  // to a ManiMiro account or explicitly signing out.
  if(session&&response.ok&&outgoing['set-cookie']?.startsWith('nm_member=')){
    db.prepare('DELETE FROM sessions WHERE token=?').run(sessionToken(req));
    outgoing['set-cookie']=[outgoing['set-cookie'],'nm_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0'];
  }
  res.writeHead(response.status,outgoing);
  res.end(Buffer.from(await response.arrayBuffer()));
}

const derive = promisify(scrypt);
const sessionLife = 14 * 86400;
const random = size => randomBytes(size).toString('hex');
const fingerprint = token => createHash('sha256').update(token).digest('hex');
const sessionToken = req => fingerprint(/(?:^|; *)nm_session=([a-f0-9]{64})/.exec(req.headers.cookie || '')?.[1] || '');
const stmt = sql => db.prepare(sql);
const attempts = new Map();
const fail = (status,message) => { throw Object.assign(new Error(message), {status}) };
async function body(req) {
  if(req.headers['content-type']?.split(';')[0] !== 'application/json') fail(415,'Ongeldig verzoek.');
  let raw = '';
  req.setEncoding('utf8');
  for await (const chunk of req) {
    raw += chunk;
    if(raw.length > 1500000) fail(413,'Importeer minder kleuren tegelijk.');
  }
  let data;
  try { data = JSON.parse(raw); } catch { fail(400,'Ongeldig verzoek.'); }
  if(!data || typeof data !== 'object') fail(400,'Ongeldig verzoek.');
  return data;
}
function clean(s,max,optional=false) {
  if (typeof s !== 'string' || (!optional && !s.trim()) || s.trim().length>max) fail(400,'Controleer de ingevulde velden.');
  return s.trim();
}
function color(c) {
  if(!c || !/^#[0-9a-f]{6}$/i.test(c.hex)) fail(400,'Geef de kleurcode op als #RRGGBB.');
  return [clean(c.name,70),c.hex.toUpperCase(),clean(c.ref??'',60,true)];
}
const palette = owner => stmt('SELECT id,name,hex,ref FROM colors WHERE owner=? ORDER BY id DESC').all(owner);
const profile = user => ({name:user.name, code:user.code, colors:palette(user.id)});
async function api(req,res,path) {
  res.setHeader('content-type','application/json; charset=utf-8');
  res.setHeader('cache-control','no-store');
  const send = value => res.end(JSON.stringify(value));
  const method = req.method;
  const token = sessionToken(req);
  const cookie = (value,age) => res.setHeader('Set-Cookie','nm_session='+value+'; Path=/; HttpOnly; SameSite=Lax; Max-Age='+age+(process.env.SECURE_COOKIE==='1'?'; Secure':''));
  if(method !== 'GET' && req.headers.origin && !['https://'+req.headers.host,'http://'+req.headers.host].includes(req.headers.origin)) fail(403,'Ongeldige herkomst.');
  if(method === 'GET' && /^\/api\/palette\/[a-f0-9]{12}$/.test(path)) {
    const salon = stmt('SELECT id,code,name FROM salons WHERE code=?').get(path.split('/').pop());
    if(!salon) fail(404,'Geen salon gevonden met deze code.');
    return send(profile(salon));
  }
  const member=await memberFor(req.headers.cookie,storage);
  if(member&&method==='POST'&&path==='/api/register'){
    const data=await body(req);
    const result=stmt('INSERT OR IGNORE INTO salons(code,email,name) VALUES(?,?,?)').run(random(6),'nm:'+member.id,clean(data.name,70));
    if(!result.changes)fail(409,'Je hebt al een salon.');
    return send(profile(stmt('SELECT * FROM salons WHERE id=?').get(result.lastInsertRowid)));
  }
  if (method === 'POST' && ['/api/register','/api/login'].includes(path)) {
    const ip = req.socket.remoteAddress, now = Date.now();
    for(const [key,entry] of attempts) if(entry.until < now) attempts.delete(key);
    if(!attempts.has(ip)) attempts.set(ip,{count:0,until:now+600000});
    if(++attempts.get(ip).count>25) fail(429,'Te veel pogingen. Probeer het over 10 minuten opnieuw.');
    const data = await body(req);
    const email = clean(data.email,254).toLowerCase();
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail(400,'Vul een geldig e-mailadres in.');
    if(typeof data.password !== 'string'||data.password.length<10||data.password.length>256) fail(400,'Gebruik een wachtwoord van 10 tot 256 tekens.');
    let owner;
    if(path.endsWith('register')) {
      const salt = random(16), name=clean(data.name,70);
      const hash=await derive(data.password,salt,64);
      const added=stmt('INSERT OR IGNORE INTO salons(code,email,name,salt,hash) VALUES(?,?,?,?,?)').run(random(6),email,name,salt,hash);
      if(!added.changes) fail(409,'Dit e-mailadres is al in gebruik. Log in bij je salon.');
      owner = added.lastInsertRowid;
    } else {
      const user = stmt('SELECT * FROM salons WHERE email=?').get(email);
      const hash = await derive(data.password,user?.salt||random(16),64);
      if(!user || !timingSafeEqual(hash,user.hash)) fail(401,'Je e-mailadres of wachtwoord klopt niet.');
      owner = user.id;
    }
    const key=random(32);
    stmt('DELETE FROM sessions WHERE token=? OR expires<=?').run(token,Date.now());
    stmt('INSERT INTO sessions VALUES (?,?,?)').run(fingerprint(key),owner,Date.now()+sessionLife*1000);
    cookie(key,sessionLife);
    return send(profile(stmt('SELECT * FROM salons WHERE id=?').get(owner)));
  }
  const user = member?stmt('SELECT id,name,code FROM salons WHERE email=?').get('nm:'+member.id):
    stmt('SELECT salons.id,name,code FROM salons JOIN sessions ON owner=salons.id WHERE token=? AND expires>?').get(token,Date.now());
  if(path==='/api/me'&&method==='GET'&&member)return send({username:member.username,signedIn:true,account:user?profile(user):null});
  if(path==='/api/me' && method==='GET') return send(user ? profile(user) : null);
  if(path==='/api/logout' && method==='POST'){
    stmt('DELETE FROM sessions WHERE token=?').run(token);
    cookie('',0);
    return send(null);
  }
  if(!user) fail(401,'Log opnieuw in om je salon te beheren.');
  if (path==='/api/colors' && method==='POST') {
    const {colors} = await body(req);
    if(!Array.isArray(colors)||!colors.length||colors.length>5000) fail(400,'Voeg 1 tot 5.000 kleuren per keer toe.');
    const rows = colors.map(color);
    const add=stmt('INSERT INTO colors(owner,name,hex,ref) VALUES(?,?,?,?) ON CONFLICT(owner,name,ref) DO UPDATE SET hex=excluded.hex');
    db.exec('BEGIN');
    try {
      for (const row of rows) add.run(user.id,...row);
      db.exec('COMMIT');
    } catch (e) {db.exec('ROLLBACK');throw e;}
  } else if(/^\/api\/colors\/\d+$/.test(path) && ['DELETE','PUT'].includes(method)) {
    const id = Number(path.split('/').pop());
    const result = method==='DELETE' ? stmt('DELETE FROM colors WHERE id=? AND owner=?').run(id,user.id)
      : stmt('UPDATE OR IGNORE colors SET name=?,hex=?,ref=? WHERE id=? AND owner=?').run(...color(await body(req)),id,user.id);
    if(!result.changes) fail(409,'Kleur niet gevonden of naam en nummer zijn al in gebruik.');
  } else fail(404,'Niet gevonden.');
  send(profile(user));
}
const types = {'.png':'image/png','.svg':'image/svg+xml','.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.woff2':'font/woff2','.wasm':'application/wasm','.task':'application/octet-stream','.txt':'text/plain; charset=utf-8'};
const server = createServer(async (req,res)=>{
  res.setHeader('X-Studio-App','ManiMiro');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('Permissions-Policy','camera=(self), microphone=(), geolocation=()');
  res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; script-src 'self' 'wasm-unsafe-eval'; frame-ancestors 'none'; base-uri 'none'; object-src 'none'");
  try {
    const path = new URL(req.url,'http://localhost').pathname;
    if(/^\/api\/(blog|account|business|collection)(\/|$)/.test(path))return await localBlog(req,res);
    if(path.startsWith('/api/')) return await api(req,res,path);
    if(!['GET','HEAD'].includes(req.method) || !/^\/[\w./-]*$/.test(path) || path.includes('..')) fail(404,'Niet gevonden.');
    const file = resolve(root,'.'+(path==='/'?'/index.html':path));
    const stat = statSync(file,{throwIfNoEntry:false});
    if (!stat?.isFile() || !types[extname(file)]) fail(404,'Niet gevonden.');
    res.setHeader('content-type',types[extname(file)]);
    res.setHeader('content-length',stat.size);
    res.setHeader('cache-control',path.startsWith('/assets/')?'public, max-age=86400':'no-cache');
    if(req.method==='HEAD') return res.end();
    createReadStream(file).on('error',()=>res.destroy()).pipe(res);
  } catch(e) {
    if(!e.status) console.error(e);
    res.writeHead(e.status || 500,{'content-type':'application/json; charset=utf-8'});
    res.end(JSON.stringify({error:e.status ? e.message : 'Er ging iets mis op de server.'}));
  }
});
server.listen(Number(process.env.PORT??4173),process.env.HOST||'127.0.0.1',()=>console.log('ManiMiro draait op http://127.0.0.1:'+server.address().port));
