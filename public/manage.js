import {$,esc,dialog,modal,toast,read} from './ui.js';
import {baseList,sampleRow,themePreview} from './collection.js';
import {completeSets} from './sets.js';
import {occasions,season,enabled} from './occasions.js';
import {shapeFor,lengthFor} from './shapes.js';

const date=day=>new Date(day+'T12:00:00Z').toLocaleDateString('nl-NL',{day:'numeric',month:'short',year:'numeric',timeZone:'Europe/Amsterdam'});
const titleOf=row=>row.kind==='nail'?'N'+String(row.number).padStart(4,'0'):row.kind==='extra'?'X'+row.number:'#'+row.number;
const groups=['Thema’s','Collectie','Toevoegen'];
const modes={off:'Uit',on:'Nu tonen',auto:'Elk jaar automatisch',plan:'Datums kiezen'};
async function request(action){
  const options={cache:'no-store',credentials:'same-origin'};
  if(action)Object.assign(options,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(action)});
  const r=await fetch('./api/collection/manage',options);
  const result=await r.json();
  if(!r.ok)throw Error(result.error||'Beheer niet bereikbaar.');
  return result;
}
export async function openManager({active,chooseSet,chooseNail,reload}){
  let data=await request();
  if(!dialog.open)return;
  let section=0,day=data.today,kind='nail',query='',filter='all',page=0,busy=false;
  const note=text=>{if($('#admin-note'))$('#admin-note').textContent=text};
  function show(next=section){
    section=next;
    modal('Collectie beheren',`<div id="manage"><div id="manager-tabs">${groups.map((label,i)=>'<button aria-pressed="'+(i===section)+'">'+label+'</button>').join('')}</div>
      <div id="admin-note" role="status"></div><div id="admin-body"></div></div>`,true);
    [...$('#manager-tabs').children].forEach((b,i)=>b.onclick=()=>show(i));
    [themes,collection,add][section]();
  }
  async function change(action,done){
    if(busy)return;
    busy=true;
    const root=$('#manage');root.inert=true;
    try{
      data=await request(action);await reload();
      if(root.isConnected&&dialog.open)done();
    }catch(error){note(error.message);dialog.scrollTop=0}
    finally{busy=false;root.inert=false}
  }
  function themes(){
    $('#admin-body').innerHTML=`<div class="manage-day"><label>Testdatum<input type="date" id="test-day" min="2000-01-01" max="2099-12-31" value="${day}"></label>
      <button class="link" id="reset-day">Vandaag</button></div>
      <p>De testdatum verandert alleen je voorbeeld. Een planning volgt de Nederlandse tijd.</p>
      <div id="theme-list"></div>`;
    $('#test-day').onchange=e=>{if(e.target.value&&e.target.validity.valid){day=e.target.value;list()}};
    $('#reset-day').onclick=()=>{day=data.today;$('#test-day').value=day;list()};
    function list(){
      const grid=$('#theme-list');grid.replaceChildren();
      for(const t of occasions){
        const conf=data.config[t.id]||{mode:'off'},visible=enabled(t,conf,day);
        const b=document.createElement('button');
        b.innerHTML=`<span><strong>${t.name}</strong><small>${modes[conf.mode]}</small></span><small class="${visible?'is-on':''}">${visible?'Zichtbaar':'Verborgen'}</small>`;
        b.prepend(sampleRow(completeSets[t.sets[0]-1].nails));
        b.onclick=()=>editTheme(t,conf);grid.append(b);
      }
    }
    list();
  }
  function editTheme(t,conf){
    const range=season(t,day),start=conf.from||range?.[0]||day,end=conf.to||range?.[1]||day;
    $('#admin-body').innerHTML=`<form id="schedule" class="stack">
      <button type="button" class="link back-themes">Alle thema’s</button><h3>${t.name}</h3>
      <p>${t.detail}</p><div id="look"></div>
      <button type="button" class="pill outline try-it">Bekijk en test sets</button>
      <label>Zichtbaarheid<select name="mode">${Object.entries(modes).filter(([id])=>range||id!=='auto').map(([id,label])=>'<option value="'+id+'">'+label+'</option>').join('')}</select></label>
      <div id="planning"><label>Vanaf<input type="date" name="from" min="2000-01-01" max="2099-12-31" required value="${start}"></label>
      <label>Tot en met<input type="date" name="to" min="2000-01-01" max="2099-12-31" required value="${end}"></label></div>
      <p id="plan-info"></p><button class="pill primary">Planning opslaan</button></form>`;
    const form=$('#schedule'),{mode,from,to}=form.elements;
    mode.value=conf.mode;
    $('.back-themes').onclick=()=>show();
    const available=t.sets.find(num=>!data.hiddenSets.includes(num));
    if(available)$('#look').append(sampleRow(completeSets[available-1].nails));
    const values=()=>({kind:'theme',id:t.id,mode:mode.value,from:from.value,to:to.value});
    $('.try-it').onclick=()=>{
      const draft=values();
      themePreview(t,data,chooseSet,chooseNail,()=>{show();editTheme(t,draft)});
    };
    function update(){
      $('#planning').hidden=mode.value!=='plan';
      from.disabled=to.disabled=$('#planning').hidden;
      const window=mode.value==='auto'&&range?'Periode van '+date(range[0])+' tot en met '+date(range[1])+'. ':'';
      $('#plan-info').textContent=window+'Op '+date(day)+' is dit thema '+(enabled(t,values(),day)?'zichtbaar.':'verborgen.');
    }
    update();form.oninput=update;
    form.onsubmit=e=>{e.preventDefault();change(values(),()=>{show();note(t.name+' opgeslagen.')})};
  }
  function collection(){
    $('#admin-body').innerHTML=`<div class="manage-filters">
      <select aria-label="Collectie" id="admin-type"><option value="nail">Nagels</option><option value="extra">Eigen nagels</option><option value="set">Complete sets</option></select>
      <select aria-label="Status" id="admin-filter"><option value="all">Alle</option><option value="live">In collectie</option><option value="hidden">Verwijderd / concept</option></select>
      <input id="admin-query" type="search" aria-label="Zoeken" placeholder="Naam of nummer"></div>
      <p>Verwijderen haalt het item uit de openbare lijst. Opgeslagen ontwerpen blijven werken. Complete sets beheer je apart.</p>
      <div id="admin-grid"></div><div id="admin-pages"></div>`;
    const sources={nail:baseList,set:completeSets,extra:data.extras};
    const hidden=new Set(kind==='set'?data.hiddenSets:data.hidden);
    $('#admin-type').value=kind;$('#admin-filter').value=filter;$('#admin-query').value=query;
    $('#admin-type').onchange=e=>{kind=e.target.value;page=0;query='';filter='all';collection()};
    $('#admin-filter').onchange=e=>{filter=e.target.value;page=0;list()};
    $('#admin-query').oninput=e=>{query=e.target.value;page=0;list()};
    function list(){
      const q=query.trim().toLowerCase(),num=q.match(/^[nx#]?0*(\d+)$/);
      const isHidden=v=>kind==='extra'?v.hidden:hidden.has(v.number);
      const items=sources[kind].filter(v=>(filter==='all'||isHidden(v)===(filter==='hidden'))&&
        (num?v.number===Number(num[1]):v.name.toLowerCase().includes(q)));
      const grid=$('#admin-grid'),count=Math.ceil(items.length/12);
      page=Math.max(0,Math.min(page,count-1));grid.replaceChildren();
      for(const v of items.slice(page*12,page*12+12)){
        const row=document.createElement('div'),deleted=isHidden(v),code=titleOf({...v,kind});
        row.innerHTML=`<strong>${code} · ${esc(v.name)}</strong>
          <small>${deleted?'Verborgen':v.occasion?esc(occasions.find(t=>t.id===v.occasion)?.name||'Thema'):'In collectie'}</small>
          <div><button class="link test">Test</button><button class="link toggle">${deleted?'Terugzetten':'Verwijder'}</button></div>`;
        row.prepend(sampleRow(v.nails||[v.nail]));
        row.querySelector('.test').onclick=()=>{dialog.close();if(v.nails)chooseSet(v,true);else chooseNail(v.nail);window.scrollTo(0,0)};
        row.querySelector('.toggle').onclick=()=>{
          if(!deleted&&!window.confirm(code+' · '+v.name+' uit de collectie verwijderen? Je kunt dit later terugzetten.'))return;
          change({kind,id:v.number,hidden:!deleted},()=>{collection();note(code+(deleted?' teruggezet.':' verwijderd.'))});
        };
        grid.append(row);
      }
      if(!items.length)grid.textContent='Geen resultaten.';
      const pages=$('#admin-pages');pages.hidden=count<2;
      pages.innerHTML='<button class="link">Vorige</button><span>'+(page+1)+' / '+count+'</span><button class="link">Volgende</button>';
      pages.firstChild.disabled=page===0;pages.lastChild.disabled=page+1>=count;
      pages.firstChild.onclick=()=>{page--;list()};pages.lastChild.onclick=()=>{page++;list()};
    }
    list();
  }
  function add(){
    const choices=[active(),...read('creations',[])];
    $('#admin-body').innerHTML=`<form class="stack" id="publish-nail">
      <p>Ontwerp eerst een nagel in de studio. Kies je huidige nagel of een ontwerp dat je in deze browser hebt bewaard.</p>
      <div id="look"></div><label>Ontwerp<select name="choice">${choices.map((n,i)=>'<option value="'+i+'">'+(i?'Bewaard · '+i:'Geselecteerde nagel')+' · '+shapeFor(n).name+' · '+lengthFor(n).name+' · '+esc(n.hex)+'</option>').join('')}</select></label>
      <label>Naam van het ontwerp<input name="name" required maxlength="48" placeholder="Bijv. Kersenbloesem"></label>
      <label>Wanneer tonen?<select name="occasion"><option value="">Altijd</option>${occasions.map(t=>'<option value="'+t.id+'">Alleen bij '+t.name+'</option>').join('')}</select></label>
      <div class="actions"><button type="submit" class="pill outline" value="draft">Concept bewaren</button>
      <button type="submit" class="pill primary" value="live">Toevoegen</button></div></form>`;
    const form=$('#publish-nail'),{choice,name,occasion}=form.elements;
    const current=()=>choices[Number(choice.value)];
    choice.onchange=()=>$('#look').replaceChildren(sampleRow([current()]));
    choice.onchange();
    form.onsubmit=e=>{
      e.preventDefault();
      const publish=e.submitter?.value==='live';
      if(current().scan){note('Kies voor publicatie een basiskleur zonder fotodetails.');dialog.scrollTop=0;return}
      change({kind:'add',name:name.value,occasion:occasion.value,nail:current(),publish},()=>{
        kind='extra';page=0;query='';filter='all';show(1);note(publish?'Nagel toegevoegd.':'Concept bewaard. Test het en kies Terugzetten om het te publiceren.');
      });
    };
  }
  show();
}
