// Sites supplies the authenticated identity. Only the deployed Sites dispatch
// may route traffic to this Worker, never trust visitor-supplied identity headers.
function fail(status, message) {
  throw Object.assign(new Error(message), {status});
}
const json = (data,status=200) => Response.json(data,{
  status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}
});
const text = (value,max,optional=false)=>{
  if(typeof value!=='string' || value.trim().length>max || (!optional && !value.trim()))
    fail(400,'Controleer de ingevulde velden.');
  return value.trim();
};
function color(value){
  const hex=text(value?.hex,7);
  if(!/^#[a-f0-9]{6}$/i.test(hex))fail(400,'Gebruik een kleurcode zoals #892341.');
  return [text(value.name,70),hex.toUpperCase(),text(value.ref??'',60,true)];
}
async function body(req){
  if(req.headers.get('content-type')?.split(';')[0]!=='application/json')fail(415,'Gebruik JSON.');
  if(Number(req.headers.get('content-length'))>2000000)fail(413,'Importeer minder kleuren tegelijk.');
  const raw=await req.text();
  if(raw.length>1500000)fail(413,'Importeer minder kleuren tegelijk.');
  try{return JSON.parse(raw)}catch{fail(400,'Ongeldige invoer.')}
}
async function api(req,db,url){
  const {pathname:path}=url,method=req.method;
  const owner=req.headers.get('oai-authenticated-user-id');
  const sql=(q,...values)=>db.prepare(q).bind(...values);
  async function profile(row){
    if(!row)return null;
    const {results}=await sql('SELECT id,name,hex,ref FROM colors WHERE salon=? ORDER BY id DESC',row.id).all();
    return {name:row.name,code:row.code,colors:results};
  }
  if(method==='GET' && /^\/api\/palette\/[0-9a-f]{12}$/.test(path)){
    const row=await sql('SELECT id,code,name FROM salons WHERE code=?',path.split('/').pop()).first();
    const response=row?json(await profile(row)):json({error:'Geen salon gevonden met deze code.'},404);
    // Only the public, read-only palette can be fetched from the Pages studio.
    response.headers.set('Access-Control-Allow-Origin','https://do525.github.io');
    return response;
  }
  const mine=()=>sql('SELECT id,code,name FROM salons WHERE owner=?',owner).first();
  if(path==='/api/me' && method==='GET'){
    return json({hosted:true,signedIn:!!owner,account:owner?await profile(await mine()):null});
  }
  if(!owner)fail(401,'Meld je aan om je salon te beheren.');
  if(req.headers.get('origin')!==url.origin || req.headers.get('sec-fetch-site')==='cross-site')
    fail(403,'Ongeldige herkomst.');
  if(method==='POST' && path==='/api/register'){
    const name=text((await body(req))?.name,70);
    const code=crypto.randomUUID().replaceAll('-','').slice(0,12);
    const result=await sql('INSERT OR IGNORE INTO salons(owner,code,name) VALUES (?,?,?)',owner,code,name).run();
    if(!result.meta.changes)fail(409,'De salon bestaat al. Vernieuw de pagina.');
    return json(await profile(await mine()));
  }
  const salon=await mine();
  if(!salon)fail(403,'Maak eerst een salon aan.');
  if(path==='/api/colors' && method==='POST'){
    const colors=(await body(req))?.colors;
    if(!Array.isArray(colors)||!colors.length||colors.length>5000)fail(400,'Voeg 1 tot 5.000 kleuren per keer toe.');
    const rows=colors.map(color);
    // Each batch is atomic. Bind a small JSON array per statement so large
    // imports do not need thousands of SQL parameters or network requests.
    const writes=[];
    for(let i=0;i<rows.length;i+=100){
      writes.push(sql("INSERT INTO colors(salon,name,hex,ref) SELECT ?,json_extract(value,'$[0]'),json_extract(value,'$[1]'),json_extract(value,'$[2]') FROM json_each(?) WHERE 1 ON CONFLICT(salon,name,ref) DO UPDATE SET hex=excluded.hex",salon.id,JSON.stringify(rows.slice(i,i+100))));
    }
    await db.batch(writes);
  }else if(/^\/api\/colors\/\d+$/.test(path) && ['PUT','DELETE'].includes(method)){
    const id=Number(path.split('/').pop());
    const edit=method==='DELETE'
      ?sql('DELETE FROM colors WHERE id=? AND salon=?',id,salon.id)
      :sql('UPDATE OR IGNORE colors SET name=?,hex=?,ref=? WHERE id=? AND salon=?',...color(await body(req)),id,salon.id);
    if(!(await edit.run()).meta.changes)fail(409,'Kleur niet gevonden of naam en nummer zijn al in gebruik.');
  }else fail(404,'Niet gevonden.');
  return json(await profile(salon));
}
export default {
  async fetch(req,env){
    const url=new URL(req.url);
    try{
      if(url.pathname.startsWith('/api/'))return await api(req,env.DB,url);
      if(env.ASSETS)return await env.ASSETS.fetch(req);
      return new Response('Niet gevonden',{status:404});
    }catch(error){
      if(error.status>=400 && error.status<500)return json({error:error.message},error.status);
      console.error('NailMuse request failed',req.method,error.name);
      return json({error:'Er ging iets mis. Probeer het later opnieuw.'},500);
    }
  }
};
