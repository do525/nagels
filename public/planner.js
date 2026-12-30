import {$,esc,dialog,modal,toast,warn,read,save} from './ui.js';
import {icon} from './icons.js';
import {memberLogin,chooseLogout,changePassword} from './member.js';
import {pages,studio,hosted,decodeSet,design as exportDesign} from './blog-account.js';
import {artSummary} from './art-data.js';
import {hands,designs,fingers} from './catalog.js';
import {shapeFor,lengthFor} from './shapes.js';
import {paintSample} from './polish.js';
import {calendarLink,enablePush,disablePush,pushActive} from './appointments.js';

const main=$('#planner'),query=new URLSearchParams(location.search);
const code=query.get('code'),admin=query.has('beheer'),agenda=query.has('afspraken');
const isOnline=pages||location.origin===hosted;
const base=isOnline?studio:location.origin+'/';
const server=pages?hosted:'';
const apiRoot=server+'/api/business';
const currency=new Intl.NumberFormat('nl-NL',{style:'currency',currency:'EUR'});
const money=n=>currency.format(n/100);
const dateTime=(n,options)=>new Intl.DateTimeFormat('nl-NL',{timeZone:'Europe/Amsterdam',...options}).format(n);
const when=n=>dateTime(n,{weekday:'short',day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'});
const time=n=>dateTime(n,{hour:'2-digit',minute:'2-digit'});
const day=n=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Amsterdam'}).format(n);
const hm=n=>[Math.floor(n/60),n%60].map(i=>String(i).padStart(2,'0')).join(':');
const minutes=str=>Number(str.slice(0,2))*60+Number(str.slice(-2));
const weekdays=['zo','ma','di','wo','do','vr','za'];
const nameOf={booked:'Geboekt',cancelled:'Geannuleerd',done:'Afgerond',sent:'Nieuw ontwerp',read:'Bekeken'};
const sections={agenda:'Agenda',ontwerpen:'Ontwerpen',klanten:'Klanten',aanbod:'Behandelingen',team:'Team',voorraad:'Voorraad',pagina:'Salonpagina'};
const salonUrl=c=>base+'salon.html?code='+c;
const linkTo=path=>server+'/salon.html?'+path;
const go=(sel,fn)=>{const el=$(sel);if(el)el.onclick=async e=>{try{await fn(e)}catch(err){problem(err)}}};
const btn=(id,label,style='outline')=>`<button type="button" class="pill ${style}" id="${id}">${label}</button>`;
const blank=message=>`<p class="quiet">${message}</p>`;
const field=(label,name,value='',opt='',type='text')=>`<label>${label}<input type="${type}" name="${name}" value="${esc(value??'')}" ${opt}></label>`;
const area=(label,name,v='',max=400)=>`<label>${label}<textarea name="${name}" rows="3" maxlength="${max}">${esc(v)}</textarea></label>`;
const box=(n,label,checked=false)=>`<label class="tick"><input name="${n}" type="checkbox" ${checked?'checked':''}>${label}</label>`;
const heading=(label,title,actions='')=>`<div class="plan-row"><div><p class="eyebrow">${esc(label)}</p><h1>${esc(title)}</h1></div><div class="plan-tools">${actions}</div></div>`;
const notice=err=>err.message||'Probeer het opnieuw.';
function problem(err){if(dialog.open)warn(notice(err));else toast(notice(err))}
let state,shop,palette,design=null,session=null,tab='agenda',filter='';
document.querySelectorAll('.studio-home').forEach(el=>el.href=base);
$('#my-diary').href=linkTo('afspraken');
if(location.hash.startsWith('#set=')){
  try{design=decodeSet(location.hash.slice(5))}catch{}
  history.replaceState(null,'',location.pathname+location.search);
}
async function request(path,data){
  const options={cache:'no-store',credentials:'same-origin',referrerPolicy:'no-referrer'};
  if(data)Object.assign(options,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  const res=await fetch(path.startsWith('/api/')?server+path:apiRoot+path,options);
  let result;
  try{result=await res.json()}catch{throw Error('Geen verbinding met ManiMiro. Probeer het opnieuw.')}
  if(!res.ok)throw Object.assign(Error(result.error||'Controleer je invoer.'),{status:res.status});
  return result;
}
async function showSession(){
  session=await request('/api/blog/session');
  $('#plan-session').hidden=!session.signedIn;
  $('#plan-username').textContent=session.username||'';
  $('#plan-password').hidden=!session.username;
  $('#plan-password').onclick=()=>changePassword(session.username);
  $('#plan-logout').onclick=()=>chooseLogout(session.username);
}
async function checkSession(){
  if(document.hidden||!session?.signedIn)return;
  try{
    const active=await request('/api/blog/session');
    if(!active.signedIn||active.username!==session.username){
      dialog.close();
      main.replaceChildren();
      location.reload();
    }
  }catch{/* Retry when the connection is back. */}
}
document.addEventListener('visibilitychange',checkSession);
window.addEventListener('online',checkSession);
if(!pages)setInterval(checkSession,45000);
async function protect(fn){
  await showSession();
  if(session.signedIn)return fn();
  const back=encodeURIComponent(location.pathname+location.search);
  const legacy=session.hosted&&!design?`<a class="link" target="_top" href="/signin-with-chatgpt?return_to=${back}">Inloggen met ChatGPT</a>`:'';
  const intro=admin?'Log in met de gebruikersnaam en het wachtwoord van de saloneigenaar.':
    agenda?'Log in om je afspraken en gedeelde ontwerpen te bekijken.':'Log in of maak een account om een afspraak te boeken en je ontwerpen privé te delen.';
  memberLogin({intro,legacy,done:async()=>{
    dialog.close();
    try{await protect(fn)}catch(err){problem(err)}
  }});
}
function form(title,content,submit,saveLabel='Opslaan',wide=false){
  modal(title,`<form class="stack" id="plan-form">${content}<button class="pill primary" id="plan-save" type="submit">${saveLabel}</button></form>`,wide);
  const el=$('#plan-form');
  el.onsubmit=async e=>{
    e.preventDefault();
    const button=el.querySelector('#plan-save');
    if(button.disabled)return;
    const fd=new FormData(el);
    button.disabled=true;
    try{await submit(Object.fromEntries(fd),fd,el)}
    catch(err){if(el.isConnected)warn(notice(err));else problem(err)}
    finally{button.disabled=false}
  };
  return el;
}
function confirmDo(title,message,caption,fn){
  form(title,`<p>${esc(message)}</p>`,fn,caption);
}
function nailPreview(node,detailed=false){
  const drawing=design;
  if(!drawing)return;
  node.className='design-sheets';
  drawing.set.forEach((nails,i)=>{
    const sheet=document.createElement('section');
    sheet.innerHTML=`<h3>${hands[i]}</h3><div class="five"></div>`;
    (i?[...nails].reverse():nails).forEach(n=>{
      const c=document.createElement('canvas');
      c.width=130;c.height=247;paintSample(c,n,i);sheet.querySelector('.five').append(c);
    });
    if(detailed)nails.forEach((n,j)=>{
      const label=n.art?(n.id?designs[n.id].name+' · ':'')+artSummary(n.art,true):designs[n.id].name;
      sheet.insertAdjacentHTML('beforeend',`<div class="spec"><strong>${esc(fingers[j])}</strong> · ${esc(label)}<br>${shapeFor(n).name} · ${lengthFor(n).name} · <i style="background:${n.hex}"></i> ${esc(n.hex)}</div>`);
    });
    node.append(sheet);
  });
}
function applyTheme(hex){
  document.documentElement.style.setProperty('--brand',hex);
  const rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));
  const luminance=rgb.map(n=>Math.pow((n/255+.055)/1.055,2.4)).reduce((a,n,i)=>a+n*[.2126,.7152,.0722][i],0);
  document.documentElement.style.setProperty('--on-brand',luminance>.18?'#191614':'#fff');
}
function logo(page){
  return page.logo?`<img class="salon-logo" src="${apiRoot}/logo/${page.code}?v=${page.logo}" alt="">`:`<div class="salon-logo">${esc(page.name[0].toUpperCase())}</div>`;
}
function serviceText(s){
  return `<div class="grow"><h3>${esc(s.name)}</h3><p>${s.duration} min${s.description?' · '+esc(s.description):''}</p></div><strong>${money(s.price)}</strong>`;
}
function visitText(v){
  return `<div class="grow"><strong>${esc(v.treatment||'Ontwerp')} · ${esc(v.stylist)}</strong><p>${v.starts?when(v.starts):'Gedeeld op '+when(v.created)}${v.starts?' · '+money(v.price):''}</p></div><span class="tag ${v.status}">${nameOf[v.status]}</span>`;
}
function teamText(person){
  const days=[1,2,3,4,5,6,0].filter(n=>person.weekdays.includes(n)).map(n=>weekdays[n]).join(' · ');
  return `<div class="grow"><h3>${esc(person.name)}</h3><p>${esc(person.role)} · ${days} · ${hm(person.opening)} – ${hm(person.closing)}</p></div>`;
}
function launch(action,service){
  if(pages){
    let d='';
    if(design)d='#set='+btoa(JSON.stringify(design));
    location.assign(linkTo('code='+code+'&actie='+action+(service?'&service='+service:'')+d));
  }else return protect(()=>book(action,service));
}
async function publicPage(){
  if(!/^[a-f0-9]{12}$/.test(code||''))throw Error('Vraag je stylist om de link van de salon.');
  [shop,palette]=await Promise.all([request('/page/'+code),request('/api/palette/'+code)]);
  save('salon',code);
  const draft=read('draft',null);
  if(!design&&draft)try{design=decodeSet(btoa(JSON.stringify(exportDesign(draft))))}catch{}
  document.title=shop.name+' · ManiMiro';
  applyTheme(shop.accent);
  const canBook=shop.services.length&&shop.team.length;
  main.innerHTML=`<div class="salon-hero">${logo(shop)}<div class="grow"><p class="eyebrow">Nagelsalon</p><h1>${esc(shop.name)}</h1>
   <p>${esc(shop.about)}</p><div class="address">${[shop.address,shop.phone].filter(Boolean).map(esc).join(' · ')}</div></div></div>
   <div class="plan-tools public-tools">${canBook?btn('make-booking','Afspraak maken','brand-btn'):''}
      <a class="pill outline" href="${base}?bezoek=${code}">Ontwerp je set</a>${design?btn('send-design','Stuur ontwerp'):''}</div>
   <div class="plan-cols"><section class="plan-box"><h2>Behandelingen</h2>${shop.services.map(s=>`<div class="plan-line">${serviceText(s)}${canBook?`<button class="link" data-service="${s.id}">Boek</button>`:''}</div>`).join('')||blank('Vraag de salon naar de mogelijkheden.')}
   ${!canBook?blank('Online boeken is nog niet geopend.'):''}</section>
   <div class="stack"><section class="plan-box"><h2>Ons team</h2>${shop.team.map(p=>`<div class="plan-line">${teamText(p)}</div>`).join('')||blank('Neem contact op met de salon.')}</section>
   <section class="plan-box"><h2>Onze kleuren</h2><div class="salon-dots">${palette.colors.slice(0,20).map(c=>`<i style="background:${c.hex}" title="${esc(c.name)}"></i>`).join('')}</div>
    ${palette.colors.length?`<a class="link" href="${base}?salon=${code}">Pas alle ${palette.colors.length} kleuren</a>`:blank('Vraag je stylist naar de kleurenkaart.')}</section></div></div>`;
  go('#make-booking',()=>launch('boek'));go('#send-design',()=>launch('stuur'));
  main.querySelectorAll('[data-service]').forEach(b=>b.onclick=()=>Promise.resolve(launch('boek',b.dataset.service)).catch(problem));
  const action=query.get('actie');
  if((action==='boek'&&canBook)||(action==='stuur'&&design))await launch(action,query.get('service'));
}

function book(action,selected){
  const booking=action==='boek';
  let picked=null,sequence=0;
  if(!booking&&!design)throw Error('Open eerst een set in de studio.');
  const d=day(Date.now()+dayMsUI);
  const el=form(booking?'Afspraak maken':'Ontwerp versturen',`
    <p>${esc(shop.name)}${booking?' · Tijden in Nederland':''}</p>
    ${booking?`<label>Behandeling<select name="service" required>${shop.services.map(s=>`<option value="${s.id}" ${selected==s.id?'selected':''}>${esc(s.name)} · ${s.duration} min · ${money(s.price)}</option>`).join('')}</select></label>`:''}
    <label>Stylist<select name="staff">${!booking?'<option value="">Naar de salon</option>':''}${shop.team.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join('')}</select></label>
    ${booking?field('Datum','day',d,`min="${day(Date.now())}" max="${day(Date.now()+180*dayMsUI)}" required`,'date')+
      '<div id="times" role="group" aria-label="Vrije tijden"></div><p id="choice" aria-live="polite"></p>':''}
    ${design?`<div id="design-preview"></div>${booking?box('include','Stuur dit ontwerp mee met mijn afspraak',true):''}`:blank('Wil je eerst een set samenstellen? Kies Ontwerp je set op de salonpagina.')}
    ${field('Je naam','name',session.username||'','required maxlength="60" autocomplete="name"')}
    ${field('Telefoon of e-mailadres','contact','','required maxlength="120"')}
    ${area('Bericht voor de stylist (optioneel)','message','',500)}
    ${box('agree','Ik deel deze gegevens privé met de salon en mijn stylist.')}
    `,async data=>{
      if(!data.agree)throw Error('Bevestig dat je dit wilt delen.');
      const treatment=shop.services.find(s=>s.id===Number(data.service));
      if(booking&&!picked)throw Error('Kies een vrij tijdstip.');
      const result=await request(booking?'/book':'/send',{code,staff:Number(data.staff),service:treatment?.id,price:treatment?.price,
        duration:treatment?.duration,day:data.day,starts:picked,agree:true,name:data.name,contact:data.contact,message:data.message,
        design:!booking||data.include?design:null});
      location.replace(linkTo('afspraken&nieuw='+result.id));
    },booking?'Afspraak bevestigen':'Privé versturen');
  if(design)nailPreview($('#design-preview'));
  if(!booking)return;
  const panel=$('#times'),choice=$('#choice'),{service,staff}=el.elements;
  async function times(){
    const stamp=++sequence;
    const dayField=el.elements.day;
    picked=null;choice.textContent='';panel.textContent='Vrije tijden ophalen…';
    if(!dayField.value){panel.textContent='Kies een datum.';return}
    const person=shop.team.find(p=>p.id===Number(staff.value));
    try{
      const data=await request('/slots?'+new URLSearchParams({code,service:service.value,staff:staff.value,day:dayField.value}));
      if(stamp!==sequence)return;
      panel.innerHTML=data.slots.map(t=>`<button type="button" aria-pressed="false" data-time="${t}">${time(t)}</button>`).join('')||
        blank(`Geen vrije tijden. ${esc(person.name)} werkt op ${[1,2,3,4,5,6,0].filter(n=>person.weekdays.includes(n)).map(n=>weekdays[n]).join(', ')}.`);
      panel.querySelectorAll('button').forEach(b=>b.onclick=()=>{
        picked=Number(b.dataset.time);
        panel.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',b===x));
        const active=shop.services.find(s=>s.id===Number(service.value));
        choice.textContent=when(picked)+' – '+time(picked+active.duration*60000)+' · '+money(active.price);
      });
    }catch(error){if(stamp===sequence)panel.textContent=notice(error)}
  }
  service.onchange=staff.onchange=el.elements.day.onchange=times;
  times();
}
const dayMsUI=86400000;
function visitDetail(v,kind){
  const owner=kind==='owner',mine=kind==='mine';
  const actions=[];
  if(v.status==='booked'){
    if(v.starts>Date.now()&&mine)actions.push(btn('calendar','Zet in agenda','primary'));
    if(owner&&v.starts<=Date.now())actions.push(btn('finish','Behandeling afronden','primary'));
    if(owner||mine&&v.starts>Date.now())actions.push(btn('cancel','Annuleer afspraak'));
  }
  if(owner&&v.status==='sent')actions.push(btn('mark-read','Markeer als bekeken','primary'));
  if(owner&&v.card)actions.push(btn('visit-card','Klantenkaart'));
  modal(mine?v.salon_name:v.name,`<div class="stack">
    <div class="plan-line">${visitText(v)}</div>
    ${mine?`<p>${esc(v.address||'')}<br><a class="link" href="${salonUrl(v.code)}">Salonpagina</a></p>`:
       `<p>Contact · ${esc(v.contact)}</p>`}
    ${v.message?`<p class="note">${esc(v.message)}</p>`:''}
    ${v.design?'<div id="visit-set"></div>':''}
    <div class="plan-tools">${actions.join('')}</div>
    </div>`,!!v.design);
  if(v.design){
    const original=design;design=v.design;nailPreview($('#visit-set'),true);design=original;
  }
  go('#visit-card',()=>edit('client',state.cards.find(c=>c.id===v.card)));
  go('#calendar',()=>calendarLink(v));
  const status=async change=>{
    await request(mine?'/cancel':'/status',{id:v.id,status:change});
    dialog.close();
    if(owner)await manage();else await personal();
    toast('Opgeslagen');
  };
  go('#mark-read',()=>status('read'));go('#finish',()=>status('done'));
  go('#cancel',()=>confirmDo('Afspraak annuleren?',`Het tijdstip op ${when(v.starts)} komt weer vrij. Verwijder de afspraak ook uit je eigen agenda.`,'Ja, annuleer',()=>status('cancelled')));
}
function visitList(rows,kind){
  return rows.map(v=>`<button type="button" class="visit-row" data-visit="${v.id}" data-type="${kind}">
    <span>${esc(kind==='mine'?v.salon_name:v.name)}</span><div class="plan-line">${visitText(v)}</div></button>`).join('');
}
function wireVisits(root,rows){
  root.querySelectorAll('[data-visit]').forEach(b=>b.onclick=()=>visitDetail(rows.find(v=>v.id===b.dataset.visit),b.dataset.type));
}
async function personal(){
  const {own,assigned}=await request('/mine');
  const upcoming=own.filter(v=>v.status==='booked'&&v.ends>Date.now()).sort((a,b)=>a.starts-b.starts);
  const other=own.filter(v=>!upcoming.includes(v));
  const soon=upcoming.find(v=>v.starts>Date.now()&&v.starts<Date.now()+dayMsUI);
  const created=own.find(v=>v.id===query.get('nieuw')&&v.status!=='cancelled');
  if(query.has('nieuw')){
    query.delete('nieuw');
    history.replaceState(null,'',location.pathname+'?afspraken');
  }
  main.innerHTML=heading('Mijn ManiMiro','Mijn afspraken',btn('refresh','Vernieuwen'))+
    (created?`<div class="banner">${created.starts?'Je afspraak is geboekt.':'Je ontwerp is privé naar je stylist verstuurd.'}</div>`:'')+
    (soon?`<div class="banner">Binnen 24 uur · ${esc(soon.salon_name)} · ${when(soon.starts)}</div>`:'')+
    `<div class="plan-cols"><section class="plan-box"><h2>Komende afspraken</h2>${visitList(upcoming,'mine')||blank('Nog geen afspraken. Vraag je salon om de boekingslink of open Afspraak maken in de studio.')}</section>
    <section class="plan-box"><h2>Herinneringen</h2>
      <p>Ontvang op dit apparaat een melding binnen 24 uur voor je afspraak. Je kunt ook een afspraak openen en met twee herinneringen in je agenda zetten.</p>
      <button class="pill outline" id="push-toggle" type="button">Meldingen aanzetten</button>
      <p role="status" id="push-status"></p></section></div>
    ${assigned.length?`<section class="plan-box"><h2>Voor mij als stylist</h2>${visitList(assigned,'staff')}</section>`:''}
    ${other.length?`<section class="plan-box"><h2>Ontwerpen en eerdere afspraken</h2>${visitList(other,'mine')}</section>`:''}`;
  wireVisits(main,[...own,...assigned]);
  go('#refresh',personal);
  const toggle=$('#push-toggle'),label=$('#push-status');
  if(!isOnline){
    toggle.hidden=true;
    label.textContent='Op deze computer gebruik je de agendaoptie. Browsermeldingen zijn beschikbaar in de online app.';
    return;
  }
  let on=await pushActive(request);
  const update=()=>{toggle.textContent=on?'Meldingen uitzetten':'Meldingen aanzetten'};
  update();
  toggle.onclick=async()=>{
    toggle.disabled=true;
    try{
      if(on)await disablePush(request);else await enablePush(request);
      on=!on;update();label.textContent=on?'Meldingen staan aan op dit apparaat.':'Meldingen zijn uitgeschakeld.';
    }catch{label.textContent='Geen meldingen mogelijk. Geef toestemming in de browser of zet de afspraak in je agenda.'}
    finally{toggle.disabled=false}
  };
}

async function shrink(file){
  if(!file.size)return null;
  if(file.size>15*1024*1024||!/^image\/(jpeg|png|webp|avif)$/.test(file.type))throw Error('Kies een jpg, png of webp tot 15 MB.');
  const bitmap=await createImageBitmap(file);
  try{
    const c=document.createElement('canvas'),s=Math.min(1,600/Math.max(bitmap.width,bitmap.height));
    c.width=Math.max(1,Math.round(bitmap.width*s));c.height=Math.max(1,Math.round(bitmap.height*s));
    const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.drawImage(bitmap,0,0,c.width,c.height);
    return c.toDataURL('image/jpeg',.9).split(',')[1];
  }finally{bitmap.close()}
}
const resources={service:['Behandeling','services'],staff:['Stylist','team'],client:['Klantenkaart','cards'],item:['Product','stock']};
function edit(type,v={}){
  const [label]=resources[type],id=v.id;
  const personalVisits=type==='client'&&id?state.visits.filter(row=>row.card===id):[];
  let content=field(type==='service'?'Behandeling':'Naam','name',v.name,'maxlength="80" required');
  if(type==='service'){
    content+=`<div class="pair">${field('Duur in minuten','duration',v.duration??60,'required min="15" max="480" step="15"','number')+
     field('Prijs in euro','price',id?(v.price/100).toFixed(2):'','min="0" max="99999.99" step="0.01" required','number')}</div>`+
     area('Omschrijving','description',v.description,250);
  }
  if(type==='staff'){
    content+=field('Functie','role',v.role||'Nagelstylist','maxlength="60"')+
      field('ManiMiro-gebruikersnaam (optioneel)','username',v.username,'maxlength="24" autocapitalize="none" autocomplete="off"')+
      `<p>Controleer de gebruikersnaam. Dit account krijgt toegang tot de toegewezen afspraken, ontwerpen en contactgegevens.</p>
       <fieldset><legend>Werkdagen</legend><div class="days">${[1,2,3,4,5,6,0].map(n=>`<label><input type="checkbox" name="days" value="${n}" ${(v.weekdays||'12345').includes(n)?'checked':''}><span>${weekdays[n]}</span></label>`).join('')}</div></fieldset>
       <div class="pair">${field('Vanaf','opening',hm(v.opening??540),'min="06:00" max="22:45" step="900" required','time')+
       field('Tot','closing',hm(v.closing??1020),'min="06:15" max="23:00" step="900" required','time')}</div>`+
       box('enabled','Beschikbaar voor online boekingen',!id||!!v.enabled);
  }
  if(type==='item'){
    content=`<label>Kies eventueel een salonkleur<select id="choose-colour"><option value="">Ander product of materiaal</option>
      ${palette.colors.map((c,i)=>`<option value="${i}" ${c.hex===v.hex&&v.name===c.name?'selected':''}>${esc(c.name)} ${esc(c.ref)}</option>`).join('')}</select></label>`+
      content+`<div class="pair">${field('Artikelnummer','ref',v.ref,'maxlength="60"')+
        field('Eenheid','unit',v.unit||'stuks','required maxlength="24"')}</div>
      <div class="pair">${field('Op voorraad','quantity',v.quantity??1,'min="0" max="999999" required','number')+
        field('Waarschuw bij','minimum',v.minimum??1,'min="0" max="999999" required','number')}</div>`;
  }
  if(type==='client'){
    content+=field('Telefoon of e-mailadres','contact',v.contact,'maxlength="120"')+
      area('Voorkeuren en kleuren','preferences',v.preferences)+area('Interne notities','notes',v.notes,1200)+
      field('Spaarpunten','points',v.points??0,'min="0" max="100000" required','number')+
      (id?`<section><h3>Bezoeken en ontwerpen</h3>${visitList(personalVisits,'owner')||blank('Geen gekoppelde afspraken.')}</section>`:'');
  }
  if(id)content+=btn('remove-entry',label+' verwijderen','outline');
  const el=form(label+(id?' wijzigen':' toevoegen'),content,async(data,fd,form)=>{
    const payload={id,name:data.name};
    if(type==='staff')Object.assign(payload,{role:data.role,username:data.username,days:fd.getAll('days').map(Number),opening:minutes(data.opening),closing:minutes(data.closing),enabled:!!data.enabled});
    if(type==='service')Object.assign(payload,{price:Math.round(Number(data.price)*100),duration:Number(data.duration),description:data.description});
    if(type==='item')Object.assign(payload,{quantity:Number(data.quantity),minimum:Number(data.minimum),unit:data.unit,ref:data.ref,hex:palette.colors[form.querySelector('select').value]?.hex||null});
    if(type==='client')Object.assign(payload,{contact:data.contact,points:Number(data.points),preferences:data.preferences,notes:data.notes});
    await request('/'+type,payload);dialog.close();await manage();toast('Opgeslagen');
  });
  wireVisits(el,personalVisits);
  if(type==='item')$('#choose-colour').onchange=e=>{
    const c=palette.colors[e.target.value];if(c){el.elements.name.value=c.name;el.elements.ref.value=c.ref}
  };
  go('#remove-entry',()=>confirmDo(label+' verwijderen?',`Verwijder ${v.name}? Eerder geregistreerde afspraken en ontwerpen blijven bestaan.`,'Verwijderen',async()=>{
    await request('/'+type,{id,remove:true});dialog.close();await manage();
  }));
}
function editPage(){
  const p=state.page;
  const el=form('Jouw salonpagina',field('Salonnaam','name',p.name,'required maxlength="70"')+
    field('Huisstijlkleur','accent',p.accent,'','color')+
    '<label>Logo<input type="file" name="logo" accept="image/jpeg,image/png,image/webp,image/avif"></label><img hidden id="logo-view" class="salon-logo" alt="Voorbeeld van het logo">'+
    (p.logo?box('removeLogo','Huidig logo weghalen'):'')+area('Over je salon','about',p.about,650)+
    field('Adres','address',p.address,'maxlength="180"')+field('Telefoon','phone',p.phone,'maxlength="80"')+
    box('published','Publiceer mijn pagina, prijslijst, team en beschikbaarheid voor iedereen met de link',!!p.published),
    async data=>{
      const logo=await shrink(data.logo);
      await request('/page',{...data,logo,published:!!data.published,removeLogo:!!data.removeLogo});
      dialog.close();await manage();toast(data.published?'Salonpagina gepubliceerd':'Concept bewaard');
    });
  el.elements.logo.onchange=async e=>{
    const f=e.target.files[0];if(!f)return;
    try{const img=$('#logo-view');img.src='data:image/jpeg;base64,'+await shrink(f);img.hidden=false}
    catch(error){problem(error)}
  };
}
async function manage(){
  try{state=await request('/manage')}
  catch(error){
    if(error.status===403){location.replace('./?beheer=kleuren');return}
    throw error;
  }
  palette=await request('/api/palette/'+state.page.code);
  applyTheme(state.page.accent);renderAdmin();
}
function renderAdmin(){
  const p=state.page,visits=state.visits;
  const today=visits.filter(v=>v.status==='booked'&&day(v.starts)===day(Date.now())).length;
  const newDesigns=visits.filter(v=>v.status==='sent').length;
  const short=state.stock.filter(i=>i.quantity<=i.minimum).length;
  main.innerHTML=heading('Salonbeheer',p.name,`<a class="pill outline" href="./?beheer=kleuren">Kleurenkaart</a>`+
    (p.published?`<a class="pill brand-btn" href="${salonUrl(p.code)}">Bekijk salonpagina</a>`:btn('publish-page','Pagina instellen','brand-btn')))+
    `<div class="summary">${[['agenda',today,'Vandaag'],['ontwerpen',newDesigns,'Nieuwe ontwerpen'],['klanten',state.cards.length,'Klantkaarten'],['voorraad',short,'Bijbestellen']].map(([key,n,label])=>`<button data-tab="${key}"><strong>${n}</strong>${label}</button>`).join('')}</div>
    <div class="office-tabs">${Object.entries(sections).map(([k,name])=>`<button data-tab="${k}" aria-pressed="${k===tab}">${name}</button>`).join('')}</div>
    <section class="plan-box" id="office-body"></section>`;
  go('#publish-page',editPage);
  main.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{
    tab=b.dataset.tab;filter='';history.replaceState(null,'','#'+tab);renderAdmin();
  });
  $('.office-tabs [aria-pressed=true]').scrollIntoView({block:'nearest',inline:'nearest'});
  const pane=$('#office-body');
  if(tab==='pagina'){
    pane.innerHTML=`<div class="salon-hero">${p.published?logo(p):''}<div class="grow"><p class="eyebrow">${p.published?'Gepubliceerd':'Concept'}</p><h2>${esc(p.name)}</h2><p>${esc(p.about||'Kies je huisstijlkleur en voeg je logo en contactgegevens toe.')}</p>
      <p>${[p.address,p.phone].filter(Boolean).map(esc).join(' · ')}</p></div></div>
      <div class="plan-tools">${btn('edit-page','Pagina bewerken','brand-btn')}${p.published?btn('copy-page','Link kopiëren'):''}<strong>Saloncode ${p.code}</strong></div>
      ${p.published?`<a class="link salon-url" href="${salonUrl(p.code)}">${salonUrl(p.code)}</a>`:''}
      ${!state.services.length||!state.team.some(s=>s.enabled)?blank('Voeg een behandeling en een beschikbare stylist toe om klanten online te laten boeken.'):''}`;
    go('#edit-page',editPage);
    go('#copy-page',async()=>{try{await navigator.clipboard.writeText(salonUrl(p.code));toast('Salonlink gekopieerd')}catch{prompt('Kopieer deze link',salonUrl(p.code))}});
    return;
  }
  const type={aanbod:'service',team:'staff',klanten:'client',voorraad:'item'}[tab];
  pane.innerHTML=`<div class="plan-row"><h2>${sections[tab]}</h2><div class="plan-tools">${type?btn('create-entry','+ '+resources[type][0],'brand-btn'):btn('refresh','Vernieuwen')}</div></div>`+
    (tab==='agenda'?'<div class="pair filters"><label>Datum<input type="date" id="diary-day"></label><label>Styliste<select id="diary-staff"><option value="">Iedereen</option>'+state.team.map(s=>`<option value="${s.id}">${esc(s.name)}</option>`).join('')+'</select></label></div>':'')+
    `<input aria-label="Zoeken" type="search" id="search-office" placeholder="Zoek in ${sections[tab].toLowerCase()}" value="${esc(filter)}"><div id="rows"></div>`;
  go('#refresh',manage);go('#create-entry',()=>edit(type));
  const rows=$('#rows');
  function draw(){
    const match=values=>values.join(' ').toLowerCase().includes(filter.toLowerCase());
    if(!type){
      const chosen=$('#diary-day')?.value,staff=$('#diary-staff')?.value;
      const list=visits.filter(v=>(tab==='agenda'?!!v.starts:!!v.design)&&(!chosen||day(v.starts)===chosen)&&(!staff||String(v.staff)===staff)&&
        match([v.name,v.contact,v.stylist,v.treatment,nameOf[v.status]]));
      if(tab==='agenda')list.sort((a,b)=>(a.ends<Date.now())-(b.ends<Date.now())||(a.ends<Date.now()?b.starts-a.starts:a.starts-b.starts));
      rows.innerHTML=visitList(list,'owner')||blank(tab==='agenda'?'Geen afspraken gevonden. Klanten boeken via je gepubliceerde salonpagina.':'Geen gedeelde ontwerpen gevonden.');
      wireVisits(rows,list);return;
    }
    const entries=state[resources[type][1]].filter(v=>match([v.name,v.ref,v.contact,v.username,v.role,v.preferences]));
    rows.innerHTML=entries.map(v=>{
      let detail;
      if(type==='service')detail=serviceText(v);
      if(type==='staff')detail=teamText(v)+`<span class="tag">${v.enabled?'Actief':'Pauze'}</span>`;
      if(type==='client')detail=`<div class="grow"><h3>${esc(v.name)}</h3><p>${v.contact?esc(v.contact)+' · ':''}${v.points} punten</p></div>`;
      if(type==='item')detail=`${v.hex?`<i class="stock-dot" style="background:${v.hex}"></i>`:''}<div class="grow"><h3>${esc(v.name)}</h3><p>${v.ref?esc(v.ref)+' · ':''}${v.quantity} ${esc(v.unit)} · minimum ${v.minimum}</p></div>
       ${v.quantity<=v.minimum?'<span class="tag sent">Bijbestellen</span>':''}
       <div class="adjusters"><button aria-label="Eén minder" data-amount="-1" ${v.quantity===0?'disabled':''}>−</button><button aria-label="Eén meer" data-amount="1">+</button></div>`;
      return `<div class="plan-line" data-id="${v.id}">${detail}<button class="link edit-entry">Bewerk</button></div>`;
    }).join('')||blank('Nog geen resultaten. Gebruik de knop hierboven om iets toe te voegen.');
    rows.querySelectorAll('[data-id]').forEach(row=>{
      const id=Number(row.dataset.id);
      row.querySelector('.edit-entry').onclick=()=>edit(type,entries.find(v=>v.id===id));
      row.querySelectorAll('[data-amount]').forEach(b=>b.onclick=async()=>{
        b.disabled=true;
        try{await request('/adjust',{id,change:Number(b.dataset.amount)});await manage()}catch(err){problem(err);b.disabled=false}
      });
    });
  }
  $('#search-office').oninput=e=>{filter=e.target.value;draw()};
  if(tab==='agenda')$('#diary-day').onchange=$('#diary-staff').onchange=draw;
  draw();
}
async function init(){
  if((admin||agenda)&&pages){location.replace(linkTo(admin?'beheer':'afspraken'));return}
  if(!admin&&!agenda){
    if(!pages&&!query.has('actie'))showSession().catch(()=>{});
    return publicPage();
  }
  const key=location.hash.slice(1);
  if(Object.hasOwn(sections,key))tab=key;
  main.innerHTML=heading('ManiMiro',admin?'Salonbeheer':'Mijn afspraken')+blank('Log in om je gegevens te bekijken.')+btn('plan-login','Inloggen','primary');
  const load=()=>protect(admin?manage:personal);
  go('#plan-login',load);
  await load();
}
init().catch(err=>{
  main.innerHTML=heading('ManiMiro','Salon')+blank(esc(notice(err)))+
    `<a class="pill primary" href="${admin?'./?beheer=kleuren':base}">${admin?'Salon aanmaken':'Terug naar de studio'}</a>`;
});
