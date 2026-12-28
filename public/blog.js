import {$,esc,dialog,modal,toast,read,save,warn} from './ui.js';
import {icon} from './icons.js';
import {drawModel,handReady,readPhoto} from './preview.js';
import {shapeFor,lengthFor} from './shapes.js';
import {hands} from './catalog.js';

const pages=location.origin==='https://do525.github.io';
const service=(pages?'https://nailmuse-nagels.cleanbeech16384.chatgpt.site':'')+'/api/blog';
const validId=/^[a-f0-9]{32}$/;
const date=new Intl.DateTimeFormat('nl-NL',{day:'numeric',month:'long',year:'numeric'});
const hiddenPosts=new Set(read('blog-hidden',[]));
const myIds=new Set(read('blog-ids',[]));
function key(){
  const saved=read('blog-key','');
  if(/^[a-f0-9]{64}$/.test(saved))return saved;
  const value=Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');
  if(!save('blog-key',value))throw Error('Sta lokale opslag toe om je berichten te kunnen beheren.');
  return value;
}
async function request(path='',data){
  // No salon cookies or account identifiers. The deletion key stays out of URLs.
  const options={credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'};
  if(data)Object.assign(options,{method:'POST',headers:{'Content-Type':'text/plain;charset=UTF-8'},
    body:JSON.stringify({...data,key:key()})});
  let response,result;
  try{
    response=await fetch(service+path,options);
    result=await response.json();
  }catch{throw Error('Kan de nagelblog niet bereiken. Controleer je verbinding en probeer het opnieuw.')}
  if(!response.ok)throw Error(result.error||'Dit is niet gelukt. Probeer het nog een keer.');
  return result;
}
// Only these design choices may leave the studio. Never use the active
// preview canvas, which could contain a personal photo or a camera frame.
function design(entry){
  return {skin:entry.skin,side:entry.side,set:entry.set.map(hand=>hand.map(n=>({
    id:n.id,hex:n.hex,shape:shapeFor(n).id,length:lengthFor(n).id,custom:!!n.custom
  })))};
}
async function photoData(file){
  if(!file||file.size>25*1024*1024||!/^image\/(jpeg|png|webp|avif|heic|heif)$/i.test(file.type))
    throw Error('Kies een foto van maximaal 25 MB, bijvoorbeeld een jpg of png.');
  let image;
  try{image=await readPhoto(file)}catch{throw Error('Deze foto kan ik niet openen. Probeer een jpg of png.')}
  // Re-encode just the pixels. No original filename, EXIF or location data.
  const cv=document.createElement('canvas'),c=cv.getContext('2d');
  for(const size of [1152,896,640]){
    const scale=Math.min(1,size/Math.max(image.width,image.height));
    cv.width=Math.max(1,Math.round(image.width*scale));cv.height=Math.max(1,Math.round(image.height*scale));
    c.fillStyle='#fffcf7';c.fillRect(0,0,cv.width,cv.height);c.drawImage(image,0,0,cv.width,cv.height);
    const data=cv.toDataURL('image/jpeg',.84).split(',')[1];
    if(data.length<=520000)return data;
  }
  throw Error('Deze foto is te groot. Kies een kleinere foto.');
}
const buffer=document.createElement('canvas');
buffer.width=1254;buffer.height=1322;
function model(manicure,side=manicure.side,large=false){
  const cv=document.createElement('canvas');
  cv.width=large?960:560;cv.height=Math.round(cv.width*1322/1254);
  cv.setAttribute('role','img');cv.ariaLabel=hands[side]+' met gedeeld nagelontwerp';
  handReady.then(ready=>{
    if(!ready||!drawModel(buffer.getContext('2d'),manicure.set[side],side,manicure.skin)){
      cv.replaceWith('Het voorbeeld kon niet laden.');return;
    }
    cv.getContext('2d').drawImage(buffer,0,0,cv.width,cv.height);
  });
  return cv;
}
function picture(post){
  const img=new Image();
  img.alt='Manicure van '+post.nickname;img.loading='lazy';img.referrerPolicy='no-referrer';
  img.onerror=()=>img.replaceWith('De foto is niet beschikbaar.');
  img.src=service+'/'+post.id+'/photo';return img;
}
function linkFor(post){
  const url=new URL(location.href);
  url.search='';url.hash='blog/'+post.id;return url.href;
}
async function copyLink(post,button){
  const link=linkFor(post);
  try{
    await navigator.clipboard.writeText(link);
    button.textContent='Link gekopieerd';
  }
  catch{window.prompt('Kopieer deze link naar het bericht',link)}
}
function control(label,action,style='link',symbol){
  const button=document.createElement('button');button.type='button';button.className=style;
  if(symbol)button.innerHTML=icon(symbol,16);
  button.append(label);button.onclick=action;return button;
}
function showSet(parent,manicure,onSelect){
  const view=document.createElement('div'),choices=document.createElement('div');
  view.className='post-set';choices.className='hand-switch';
  const select=side=>{
    view.replaceChildren(model(manicure,side,true));
    [...choices.children].forEach((b,i)=>b.setAttribute('aria-pressed',i===side));
    onSelect?.(side);
  };
  hands.forEach((name,i)=>choices.append(control(name,()=>select(i),'')));
  parent.append(view,choices);select(manicure.side);
}
export function initBlog(state,sets,apply,onOpen){
  const main=$('#nail-blog'),feed=$('#post-feed'),status=$('#blog-status'),more=$('#more-posts');
  let generation=0,next=null,mine=false,single='';
  function leave(){
    if(main.hidden)return;
    generation++;
    main.hidden=true;$('#workspace').hidden=false;
    $('#blog-link').classList.remove('active');$('#studio').classList.add('active');
    feed.replaceChildren();
    if(location.hash.startsWith('#blog'))history.replaceState(null,'',location.pathname+location.search);
    window.scrollTo(0,0);
  }
  function use(post){
    if(dialog.open)dialog.close();
    leave();apply(post.manicure);
  }
  function navigate(hash){
    if(location.hash===hash)route();else location.hash=hash;
  }
  function route(){
    if(dialog.open)dialog.close();
    const match=location.hash.match(/^#blog(?:\/(mijn|[0-9a-f]{32}))?$/);
    if(!match){leave();return}
    if(main.hidden)onOpen();
    mine=match[1]==='mijn';
    single=validId.test(match[1])?match[1]:'';
    $('#workspace').hidden=true;main.hidden=false;
    $('#compact').hidden=true;
    $('#blog-link').classList.add('active');$('#studio').classList.remove('active');
    $('#all-posts').setAttribute('aria-pressed',!mine&&!single);
    $('#my-posts').setAttribute('aria-pressed',mine);
    $('#all-posts').textContent=single?'Alle berichten':'Iedereen';
    window.scrollTo(0,0);load();
  }
  function empty(){
    const section=document.createElement('section');
    section.className='blog-empty';
    section.innerHTML='<div><p>Uit jouw studio</p><h2>'+(mine?'Je hebt nog niets gedeeld':'Deel als eerste je nagels')+
      '</h2><p>Dit is jouw voorbeeld. Kies deze set, een bewaarde set of een foto van je eigen nagels.</p></div>';
    section.prepend(model(design(state)));
    section.lastChild.append(control('Maak een bericht',()=>compose(),'pill outline','edit'));
    feed.append(section);
  }
  async function load(append=false){
    const stamp=++generation;
    if(!append){feed.replaceChildren();next=null}
    more.hidden=true;status.textContent='Berichten ophalen…';
    try{
      const query=next?'?before='+next:'';
      const result=single?{posts:[await request('/'+single)]}:
        await request((mine?'/mine':'')+query,mine?{}:undefined);
      if(stamp!==generation)return;
      next=result.next;
      status.textContent=mine?'Je kunt hier de berichten beheren die je in deze browser hebt geplaatst.':'';
      for(const post of result.posts){
        if(mine)myIds.add(post.id);
        if(!mine&&hiddenPosts.has(post.id))continue;
        feed.append(card(post));
      }
      more.hidden=!next;
      if(!feed.children.length&&!next){
        if(single)status.textContent='Dit bericht is verborgen.';else empty();
      }
    }catch(error){
      if(stamp!==generation)return;
      status.textContent=error.message+' ';
      status.append(control('Opnieuw proberen',()=>load(append)));
    }
  }
  function confirmAction(post,remove){
    modal(remove?'Bericht verwijderen?':'Bericht melden?',
      '<div class="stack"><p>'+(remove?'Dit bericht verdwijnt voor iedereen. Je eigen opgeslagen set blijft bewaard.':
        'Is dit spam, een ongepaste foto of werk van iemand anders zonder toestemming? We verbergen het bericht voor jou. Na meerdere meldingen verdwijnt het van de openbare blog.')+
      '</p><div class="actions"><button class="pill outline">Annuleren</button><button class="pill primary">'+(remove?'Verwijderen':'Melden')+'</button></div></div>');
    const action=$('dialog .primary');
    $('dialog .outline').onclick=()=>dialog.close();
    action.onclick=async()=>{
      action.disabled=true;
      try{
        await request(remove?'/remove':'/report',{id:post.id});
        if(remove){myIds.delete(post.id);save('blog-ids',[...myIds])}
        else{hiddenPosts.add(post.id);save('blog-hidden',[...hiddenPosts])}
        if(!action.isConnected||!dialog.open)return;
        dialog.close();navigate(mine?'#blog/mijn':'#blog');
        toast(remove?'Bericht verwijderd':'Bedankt voor je melding.');
      }catch(error){if(action.isConnected)warn(error.message);action.disabled=false}
    };
  }
  function detail(post){
    modal('Nagels van '+post.nickname,'<div class="stack" id="post-detail"></div>');
    const body=$('#post-detail');
    if(post.photo&&post.visible)body.append(picture(post));
    if(post.caption){
      const caption=document.createElement('p');caption.className='post-caption';caption.textContent=post.caption;body.append(caption);
    }
    if(post.manicure){
      showSet(body,post.manicure);
      body.append(control('Probeer deze set',()=>use(post),'pill primary','polish'));
    }
    const own=myIds.has(post.id),actions=document.createElement('div');
    actions.className='post-actions';
    if(post.visible)actions.append(control('Link kopiëren',e=>copyLink(post,e.currentTarget),'link','copy'));
    actions.append(control(own?'Verwijderen':'Melden',()=>confirmAction(post,own),'link',own?'trash':null));
    body.append(actions);
  }
  function card(post){
    const item=document.createElement('article');
    item.className='blog-card';
    const preview=control('',()=>detail(post),'post-visual');
    preview.ariaLabel='Bekijk bericht van '+post.nickname;
    if(!post.visible)preview.textContent='Verborgen na meldingen';
    else preview.append(post.photo?picture(post):model(post.manicure));
    const label=document.createElement('span');
    label.textContent=post.photo?(post.manicure?'Foto en set':'Foto'):'NailMuse-set';
    preview.append(label);item.append(preview);
    const info=document.createElement('div');info.className='post-info';
    info.innerHTML='<h2>'+esc(post.nickname)+'</h2><time>'+esc(date.format(post.created))+'</time>';
    item.append(info);
    if(post.caption){
      const caption=document.createElement('p');caption.className='post-caption';caption.textContent=post.caption;item.append(caption);
    }
    const actions=document.createElement('div');actions.className='post-actions';
    actions.append(control('Bekijk bericht',()=>detail(post),'link','journal'));
    if(post.manicure)actions.append(control('Probeer set',()=>use(post),'link','polish'));
    if(mine)actions.append(control('Verwijderen',()=>confirmAction(post,true)));
    item.append(actions);return item;
  }
  function compose(entry=state){
    modal('Deel je nagels','<form class="stack" id="blog-form">'+
      '<label>Wat wil je delen?<select id="post-source"><option value="studio">Mijn huidige set</option><option value="photo">Alleen een foto</option></select></label>'+
      '<div id="post-design"></div><div id="post-photo"></div>'+
      '<div class="photo-buttons"><button type="button" class="pill outline" id="pick-photo">'+icon('image',17)+'Foto toevoegen</button>'+
      '<input type="file" id="post-file" hidden accept="image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif">'+
      '<button type="button" class="link" id="remove-photo" hidden>Foto weghalen</button></div>'+
      '<label>Naam op de blog<input required name="nickname" autocomplete="nickname" maxlength="36" placeholder="Kies een voornaam of bijnaam"></label>'+
      '<label>Tekst bij je nagels (optioneel)<textarea name="caption" rows="3" maxlength="500" placeholder="Welke kleur heb je gebruikt?"></textarea></label>'+
      '<p>Een set laat beide handen zien. Deel alleen je eigen foto, zonder gezichten of privégegevens. Je kunt je bericht later in deze browser verwijderen.</p>'+
      '<label class="blog-consent"><input type="checkbox" required name="agree">Ik mag dit delen en wil het openbaar plaatsen.</label>'+
      '<button type="submit" class="pill primary" id="publish-post">Openbaar plaatsen</button></form>');
    const form=$('#blog-form'),source=$('#post-source'),postDesign=$('#post-design'),photoBox=$('#post-photo');
    const file=$('#post-file'),pick=$('#pick-photo'),remove=$('#remove-photo'),publish=$('#publish-post');
    const name=form.elements.nickname,consent=form.elements.agree;
    name.value=read('blog-name','');
    sets.forEach((s,i)=>source.add(new Option('Bewaard · '+s.title,String(i))));
    if(sets.includes(entry))source.value=String(sets.indexOf(entry));
    let current=null,photo=null,reading=false,sending=false;
    function update(){
      consent.checked=false;
      publish.disabled=reading||sending||(!photo&&!current);
      pick.disabled=reading;remove.hidden=!photo||reading;
      pick.innerHTML=icon('image',17)+(reading?'Foto voorbereiden…':photo?'Andere foto':current?'Foto toevoegen':'Kies een foto');
      photoBox.replaceChildren();
      if(photo){const img=new Image();img.src='data:image/jpeg;base64,'+photo;img.alt='Foto die je gaat delen';photoBox.append(img)}
    }
    source.onchange=()=>{
      const value=source.value;
      current=value==='photo'?null:design(value==='studio'?state:sets[Number(value)]);
      postDesign.replaceChildren();
      if(current)showSet(postDesign,current,side=>{current.side=side;consent.checked=false});
      update();
    };
    pick.onclick=()=>file.click();
    file.onchange=async()=>{
      const selected=file.files[0];file.value='';if(!selected)return;
      photo=null;reading=true;update();$('#error')?.remove();
      try{photo=await photoData(selected)}
      catch(error){if(form.isConnected)warn(error.message)}
      finally{reading=false;update()}
    };
    remove.onclick=()=>{photo=null;update()};
    source.onchange();
    form.onsubmit=async e=>{
      e.preventDefault();
      if(sending||reading||!consent.checked||(!photo&&!current))return;
      const nickname=name.value.trim();
      if(!nickname)return warn('Vul een naam of bijnaam in.');
      sending=true;
      const data={nickname,caption:form.elements.caption.value,manicure:current,photo,public:true};
      const controls=[...form.elements].filter(b=>!b.disabled);
      controls.forEach(b=>b.disabled=true);publish.textContent='Bericht plaatsen…';
      try{
        const {id}=await request('',data);
        myIds.add(id);save('blog-ids',[...myIds]);save('blog-name',nickname);
        if(form.isConnected&&dialog.open){dialog.close();navigate('#blog')}
        toast('Je bericht staat op de nagelblog.');
      }catch(error){
        sending=false;controls.forEach(b=>b.disabled=false);publish.textContent='Openbaar plaatsen';
        if(form.isConnected)warn(error.message);
      }
    };
    dialog.addEventListener('close',()=>{photo=null;form.remove()},{once:true});
  }
  $('#blog-link').onclick=()=>navigate('#blog');
  $('#new-post').onclick=()=>compose();
  $('#all-posts').onclick=()=>navigate('#blog');
  $('#my-posts').onclick=()=>navigate('#blog/mijn');
  $('#back-studio').onclick=leave;
  $('#reload-posts').onclick=()=>load();
  more.onclick=()=>load(true);
  for(const id of ['studio','sets','favorites','salons'])$('#'+id).addEventListener('click',leave,true);
  window.addEventListener('hashchange',route);
  if(location.hash.startsWith('#blog'))route();
  return {compose};
}
