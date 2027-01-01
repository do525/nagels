import {memberFor,accountApi} from './accounts.mjs';
import {business} from './business.mjs';
import {cleanArt} from '../public/art-data.js';
import {collectionApi,manages} from './collection.mjs';
// For existing ChatGPT accounts only the Sites dispatch may supply identity
// headers. A verified ManiMiro session takes precedence for app accounts.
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
async function body(req,blog=false){
  const type=req.headers.get('content-type')?.split(';')[0];
  if(type!=='application/json'&&!(blog&&type==='text/plain'))fail(415,'Gebruik JSON.');
  if(blog&&Number(req.headers.get('content-length'))>600000)fail(413,'Kies een kleinere foto.');
  if(Number(req.headers.get('content-length'))>2000000)fail(413,'Importeer minder kleuren tegelijk.');
  const raw=await req.text();
  if(blog&&raw.length>600000)fail(413,'Kies een kleinere foto.');
  if(raw.length>1500000)fail(413,'Importeer minder kleuren tegelijk.');
  try{return JSON.parse(raw)}catch{fail(400,'Ongeldige invoer.')}
}
const pagesOrigin='https://do525.github.io';
const postId=/^[a-f0-9]{32}$/;
const pageSize=12;
function manicure(input){
  if(input==null)return null;
  const {set,skin,side}=input;
  if(![0,1].includes(side)||![0,1,2,3,4].includes(skin)||!Array.isArray(set)||set.length!==2)
    fail(400,'Kies een geldige set.');
  const nails=set.map(hand=>{
    if(!Array.isArray(hand)||hand.length!==5)fail(400,'De set is niet compleet.');
    return hand.map(n=>{
      if(!Number.isInteger(n?.id)||n.id<0||n.id>=1285||typeof n.hex!=='string'||!/^#[a-f0-9]{6}$/i.test(n.hex)
        ||!['oval','round','almond','square','squoval','coffin','stiletto','lipstick'].includes(n.shape)
        ||!['short','medium','long','xl'].includes(n.length))fail(400,'Ongeldig nagelontwerp.');
      // No saved titles, salon references, original images or other private fields.
      const art=cleanArt(n.art);
      if(n.art!==undefined&&!art)fail(400,'Ongeldige nagelversiering.');
      return {id:n.id,hex:n.hex.toUpperCase(),shape:n.shape,length:n.length,custom:!!n.custom,...([2,3].includes(n.edition)?{edition:n.edition}:{}),...(art?{art}:{})};
    });
  });
  return JSON.stringify({set:nails,skin,side});
}
function blogPhoto(value){
  if(value==null)return null;
  const invalid=()=>fail(400,'Kies een geldige nagelfoto.');
  if(typeof value!=='string'||value.length>520000||!value.startsWith('/9j/'))invalid();
  let bytes;
  try{bytes=Uint8Array.from(atob(value),s=>s.charCodeAt(0))}catch{invalid()}
  const u16=i=>(bytes[i]<<8)|bytes[i+1];
  if(u16(bytes.length-2)!==0xffd9)invalid();
  // Accept bounded canvas JPEGs, stripping metadata and comments even when
  // a caller bypasses the photo picker. Never serve arbitrary upload types.
  const clean=new Uint8Array(bytes.length);
  clean.set(bytes.subarray(0,2));
  let out=2,frame=false;
  for(let i=2;i+4<bytes.length;){
    if(bytes[i]!==255)invalid();
    const tag=bytes[i+1],size=u16(i+2),end=i+size+2;
    if(size<2||end>bytes.length)invalid();
    if(tag===0xc0||tag===0xc2){
      const w=u16(i+7),h=u16(i+5);
      if(frame||size<11||!w||!h||w>1280||h>1280)invalid();
      frame=true;
    }
    if(tag===0xda){
      if(!frame||end>=bytes.length-2)invalid();
      clean.set(bytes.subarray(i),out);
      return clean.slice(0,out+bytes.length-i);
    }
    if((tag<0xe0||tag>0xef)&&tag!==0xfe){
      clean.set(bytes.subarray(i,end),out);out+=end-i;
    }
    i=end;
  }
  invalid();
}
async function blog(req,env,url,member){
  const origin=req.headers.get('origin');
  const local=(!origin||origin===url.origin)&&req.headers.get('sec-fetch-site')!=='cross-site';
  const owner=local&&(member?'nm:'+member.id:req.headers.get('oai-authenticated-user-id'));
  const writer=owner?'account:'+owner:null;
  if(req.method==='POST'){
    if(origin!==url.origin||!local)fail(403,'Open je account in ManiMiro.');
    if(!writer)fail(401,'Log in om je nagels te delen en je berichten te beheren.');
  }
  const query=(q,...args)=>env.DB.prepare(q).bind(...args);
  const path=url.pathname.slice('/api/blog'.length);
  const view='sequence,id,writer,nickname,caption,manicure,photo,created,visible';
  const present=row=>({id:row.id,nickname:row.nickname,caption:row.caption,created:row.created,
    ...(writer?{own:writer===row.writer}:{}),
    manicure:JSON.parse(row.manicure),photo:!!row.photo,visible:!!row.visible});
  async function list(author){
    const before=Number(url.searchParams.get('before')||Number.MAX_SAFE_INTEGER);
    if(!Number.isSafeInteger(before)||before<=0)fail(400,'Ongeldige pagina.');
    const {results}=await query('SELECT '+view+' FROM blog_posts WHERE '+(author?'writer=?':'visible=1')+
      ' AND sequence<? ORDER BY sequence DESC LIMIT ?',...(author?[author]:[]),before,pageSize+1).all();
    return json({signedIn:!!writer,posts:results.slice(0,pageSize).map(present),next:results.length>pageSize?results[pageSize-1].sequence:null});
  }
  if(req.method==='GET'){
    if(!path)return list();
    if(path==='/session'&&local)return json({signedIn:!!writer,hosted:!env.LOCAL,username:member?.username||null});
    const match=path.match(/^\/([a-f0-9]{32})(\/photo)?$/);
    if(!match)fail(404,'Dit bericht bestaat niet.');
    const row=await query('SELECT '+view+' FROM blog_posts WHERE id=? AND visible=1',match[1]).first();
    if(!row)fail(404,'Dit bericht is niet meer beschikbaar.');
    if(!match[2])return json(present(row));
    const image=row.photo&&await env.BUCKET.get('blog/'+row.id+'.jpg');
    if(!image)fail(404,'De foto is niet beschikbaar.');
    return new Response(image.body,{headers:{'Content-Type':'image/jpeg','X-Content-Type-Options':'nosniff',
      'Content-Security-Policy':"default-src 'none'; sandbox",'Cache-Control':'private, no-store'}});
  }
  if(req.method!=='POST')fail(405,'Ongeldig verzoek.');
  if(path==='/mine')return list(writer);
  const data=await body(req,true);
  if(!data||typeof data!=='object')fail(400,'Ongeldig verzoek.');
  if(path==='/remove'||path==='/report'){
    if(typeof data.id!=='string'||!postId.test(data.id))fail(400,'Ongeldig bericht.');
    if(path==='/remove'){
      const own=await query('SELECT photo FROM blog_posts WHERE id=? AND writer=?',data.id,writer).first();
      if(!own)fail(403,'Je kunt alleen je eigen berichten verwijderen.');
      if(own.photo)await env.BUCKET.delete('blog/'+data.id+'.jpg');
      await query('DELETE FROM blog_posts WHERE id=? AND writer=?',data.id,writer).run();
    }else{
      await env.DB.batch([
        query('INSERT OR IGNORE INTO blog_reports(post,reporter) SELECT id,? FROM blog_posts WHERE id=? AND writer<>? AND visible=1',writer,data.id,writer),
        query('UPDATE blog_posts SET visible=0 WHERE id=? AND (SELECT count(*) FROM blog_reports WHERE post=?)>=3',data.id,data.id)
      ]);
    }
    return json({ok:true});
  }
  if(path)fail(404,'Onbekende actie.');
  if(data.public!==true)fail(400,'Bevestig dat je dit openbaar wilt delen.');
  const nickname=text(data.nickname,36).replace(/\s+/g,' '),caption=text(data.caption??'',500,true);
  const set=manicure(data.manicure),photo=blogPhoto(data.photo);
  if(!photo&&!set)fail(400,'Kies een set of foto.');
  const id=crypto.randomUUID().replaceAll('-',''),now=Date.now();
  // Reserve the post before the file upload. Never list unfinished uploads.
  const insert=await query('INSERT INTO blog_posts(id,writer,nickname,caption,manicure,photo,created) '+
    'SELECT ?,?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM blog_posts WHERE writer=? AND created>?)<8 '+
    'AND (SELECT COUNT(*) FROM blog_posts WHERE created>?)<100',
    id,writer,nickname,caption,set,photo?1:0,now,writer,now-3600000,now-60000).run();
  if(!insert.meta.changes)fail(429,'Er zijn veel berichten geplaatst. Probeer het later opnieuw.');
  try{
    if(photo)await env.BUCKET.put('blog/'+id+'.jpg',photo,{httpMetadata:{contentType:'image/jpeg'}});
    await query('UPDATE blog_posts SET visible=1 WHERE id=?',id).run();
  }catch(e){
    await query('DELETE FROM blog_posts WHERE id=?',id).run();
    if(photo&&env.BUCKET)await env.BUCKET.delete('blog/'+id+'.jpg');
    throw e;
  }
  return json({id},201);
}
async function api(req,db,url,member){
  const {pathname:path}=url,method=req.method;
  const owner=member?'nm:'+member.id:req.headers.get('oai-authenticated-user-id');
  const sql=(q,...values)=>db.prepare(q).bind(...values);
  async function profile(row){
    if(!row)return null;
    const {results}=await sql('SELECT id,name,hex,ref FROM colors WHERE salon=? ORDER BY id DESC',row.id).all();
    return {name:row.name,code:row.code,colors:results};
  }
  if(method==='GET' && /^\/api\/palette\/[0-9a-f]{12}$/.test(path)){
    const row=await sql('SELECT id,code,name FROM salons WHERE code=?',path.split('/').pop()).first();
    const response=row?json(await profile(row)):json({error:'Geen salon gevonden met deze code.'},404);
    response.headers.set('Access-Control-Allow-Origin',pagesOrigin);
    return response;
  }
  const mine=()=>sql('SELECT id,code,name FROM salons WHERE owner=?',owner).first();
  if(path==='/api/me' && method==='GET'){
    return json({hosted:true,signedIn:!!owner,account:owner?await profile(await mine()):null,...(member?{username:member.username}:{})});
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
    const isBlog=url.pathname==='/api/blog'||url.pathname.startsWith('/api/blog/');
    const reply=response=>{
      if((isBlog||url.pathname==='/api/collection'||/^\/api\/business\/(page\/|logo\/|slots$)/.test(url.pathname))&&req.method==='GET'&&req.headers.get('origin')===pagesOrigin)
        response.headers.set('Access-Control-Allow-Origin',pagesOrigin);
      return response;
    };
    try{
      if(url.pathname.startsWith('/api/')){
        const member=await memberFor(req.headers.get('cookie'),env);
        if(url.pathname==='/api/collection'||url.pathname==='/api/collection/manage')return reply(await collectionApi(req,env,url,member,{fail,json,body,manicure,text}));
        if(url.pathname==='/api/account'&&req.method==='GET'&&manages(member,env)){
          await accountApi(req,env,url,member);
          return json({username:member.username,manager:true});
        }
        if(url.pathname.startsWith('/api/business/'))return reply(await business(req,env,url,member,{fail,json,text,body,manicure,blogPhoto}));
        if(url.pathname==='/api/account'||url.pathname.startsWith('/api/account/'))return await accountApi(req,env,url,member);
        if(isBlog)return reply(await blog(req,env,url,member));
        return await api(req,env.DB,url,member);
      }
      if(env.ASSETS)return await env.ASSETS.fetch(req);
      return new Response('Niet gevonden',{status:404});
    }catch(error){
      if(error.status>=400 && error.status<500)return reply(json({error:error.message},error.status));
      console.error('ManiMiro request failed',req.method,error.name);
      return reply(json({error:'Er ging iets mis. Probeer het later opnieuw.'},500));
    }
  }
};
