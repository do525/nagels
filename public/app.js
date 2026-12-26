import {designs,swatches,fingers,categories,hands,inCategory,initialSet,asNail,colorName} from './catalog.js';
import {paint} from './polish.js';
import {icon,hydrate} from './icons.js';
import {initPreview} from './preview.js';
import {initSalon} from './salon.js';
import {$,esc,dialog,modal,toast,swatch,read,save} from './ui.js';
import {exportSet} from './export.js';

hydrate();
const state=read('draft',{side:0,skin:1,finger:2,set:initialSet()});
const favorites=new Set(read('favorites',[]));
const sets=read('sets',[]);
const history=[],future=[];
const filter={category:'Alles',finish:-1,search:'',page:0,liked:false};
const perPage=16;
const active=()=>state.set[state.side][state.finger===-1?2:state.finger];
const different=key=>state.finger===-1&&state.set[state.side].some(n=>n[key]!==active()[key]);
const preview=initPreview(state,select,toast,refresh);
const salon=initSalon(active,applyColor);
const fingerButtons=Array.from({length:6},()=>{
  const b=document.createElement('button');$('#fingers').append(b);return b;
});
function select(i){
  state.finger=i;refresh();
}
function edit(action){
  history.push(structuredClone(state));if(history.length>80)history.shift();
  future.length=0;action();refresh();
}
function travel(from,to){
  if(!from.length)return;
  to.push(structuredClone(state));Object.assign(state,from.pop());refresh();
}
function changeNails(fn){
  edit(()=>state.set[state.side]=state.set[state.side].map((n,i)=>state.finger===-1||state.finger===i?fn(n):n));
}
function choose(d){
  changeNails(n=>n.custom?{...n,id:d.id}:asNail(d.id));
}
function applyColor(s){
  changeNails(n=>s.original?asNail(n.id):({...n,hex:s.hex,name:s.name,ref:s.ref||'',custom:true}));
  dialog.close();
}
function refresh(){
  const n=active();
  $('#undo').disabled=!history.length;$('#redo').disabled=!future.length;
  const mini=$('#quick-fingers');
  mini.replaceChildren();
  fingerButtons.forEach((b,index)=>{
    const i=index===0?-1:state.side?5-index:index-1;
    b.innerHTML=i===-1?icon('hand',16)+'Alle':fingers[i];
    b.classList.toggle('active',state.finger===i);b.setAttribute('aria-pressed',state.finger===i);
    b.onclick=()=>select(i);
    if(i>=0){
      const btn=document.createElement('button'),tip=document.createElement('canvas');
      tip.width=80;tip.height=152;
      tip.getContext('2d').drawImage(paint(state.set[state.side][i]),0,0,80,152);
      btn.append(tip,document.createTextNode(fingers[i]));
      btn.classList.toggle('active',state.finger===i||state.finger===-1);btn.onclick=b.onclick;
      mini.append(btn);
    }
  });
  const colors=$('#quick');
  colors.replaceChildren();
  const mixed=different('hex');
  $('#current-color').textContent=mixed?'Meerdere kleuren':n.name||colorName(n.hex);
  swatches.slice(0,12).forEach(s=>colors.append(swatch(s,!mixed&&s.hex===n.hex,applyColor)));
  const rainbow=document.createElement('button');
  rainbow.className='swatch rainbow';rainbow.innerHTML=icon('plus',17);
  rainbow.title=rainbow.ariaLabel='Eigen kleur kiezen';rainbow.onclick=()=>salon.colors('custom');
  colors.append(rainbow);
  preview.update();
  renderGrid();
  save('draft',state);
}
$('#undo').onclick=()=>travel(history,future);
$('#redo').onclick=()=>travel(future,history);
$('#mirror').onclick=()=>{
  edit(()=>state.set[1-state.side]=structuredClone(state.set[state.side]));toast('Set gekopieerd naar je '+hands[1-state.side].toLowerCase()+'.');
};
$('#shuffle').onclick=()=>{
  const random=arr=>arr[Math.floor(Math.random()*arr.length)];
  const hex=random(swatches).hex,main=random(designs),accent=random(designs);
  edit(()=>state.set[state.side]=[0,1,2,3,4].map(i=>asNail(i===1?accent.id:i===2||i===4?0:main.id,hex)));
  toast('Nieuwe combinatie voor je '+hands[state.side].toLowerCase());
};
$('#all-colors').onclick=()=>salon.colors();
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&!dialog.open&&!e.target.matches('input,textarea')){
    e.preventDefault();$(e.shiftKey?'#redo':'#undo').click();
  }
});
function tile(d,inFavorites=false){
  const card=document.createElement('div');card.className='card';
  const selected=d.id===active().id&&!different('id');
  const label=esc(d.name);
  card.innerHTML='<button class="sample'+(selected?' selected':'')+'" aria-pressed="'+selected+'" title="'+label+'"><span class="tile"></span><span>'+label+'</span></button><button class="favorite">'+icon('heart',18)+'</button>';
  const sample=card.firstChild,fav=card.lastChild;
  const cv=document.createElement('canvas');
  cv.width=200;cv.height=380;
  const nail=selected?active():d;
  cv.getContext('2d').drawImage(paint(nail),0,0);
  sample.firstChild.append(cv);
  sample.onclick=()=>{choose(d);if(inFavorites)dialog.close()};
  function mark(){
    const on=favorites.has(d.id);
    fav.classList.toggle('on',on);fav.setAttribute('aria-pressed',on);
    fav.title=fav.ariaLabel=(on?'Verwijder uit favorieten':'Voeg toe aan favorieten')+' · '+d.name;
  }
  mark();
  fav.onclick=()=>{
    if(favorites.has(d.id))favorites.delete(d.id);else favorites.add(d.id);
    save('favorites',[...favorites]);mark();
    if(inFavorites)openFavorites();
    if(inFavorites||filter.liked)renderGrid();
  };
  return card;
}
function resetFilter(){
  Object.assign(filter,{category:'Alles',finish:-1,search:'',page:0,liked:false});
  $('#query').value='';$('#query-row').hidden=true;$('#categories').scrollLeft=0;renderGrid();
}
const cats=$('#categories');
for(const cat of categories){
  const b=document.createElement('button');b.textContent=cat;
  b.onclick=()=>{filter.category=cat;filter.page=0;renderGrid()};
  cats.append(b);
}
function arrows(){
  $('#prev').hidden=cats.scrollLeft<=3;
  $('#next').hidden=cats.scrollWidth-cats.clientWidth-cats.scrollLeft<=3;
}
$('#next').onclick=()=>cats.scrollBy({left:cats.clientWidth*.68,behavior:'smooth'});
$('#prev').onclick=()=>cats.scrollBy({left:-cats.clientWidth*.68,behavior:'smooth'});
cats.onscroll=arrows;
new ResizeObserver(arrows).observe(cats);
document.fonts.ready.then(arrows);
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function renderGrid(){
  const q=plain(filter.search.trim());
  const list=designs.filter(d=>inCategory(d,filter.category)&&(filter.finish===-1||d.finish===filter.finish)&&(!filter.liked||favorites.has(d.id))&&plain(d.name+' '+d.category).includes(q));
  const grid=$('#designs'),pages=$('#pages');
  const count=Math.ceil(list.length/perPage);
  filter.page=Math.max(0,Math.min(count-1,filter.page));
  grid.replaceChildren(...list.slice(filter.page*perPage,(filter.page+1)*perPage).map(d=>tile(d)));
  if(!list.length){
    grid.innerHTML='<div class="empty">Geen ontwerpen gevonden.<br><button class="link">Wis filters</button></div>';
    grid.querySelector('button').onclick=resetFilter;
  }
  $('#total').textContent=list.length.toLocaleString('nl-NL');
  [...cats.children].forEach(b=>{b.classList.toggle('active',filter.category===b.textContent);b.setAttribute('aria-pressed',filter.category===b.textContent)});
  $('#filter').classList.toggle('active',filter.finish!==-1||filter.liked);
  pages.hidden=count<2;
  pages.innerHTML='<button class="circle" aria-label="Vorige pagina">'+icon('back')+'</button>Pagina '+(filter.page+1)+' van '+count+'<button class="circle" aria-label="Volgende pagina">'+icon('next')+'</button>';
  pages.firstChild.disabled=filter.page===0;pages.lastChild.disabled=filter.page+1>=count;
  function go(by){filter.page+=by;renderGrid();$('.library').scrollIntoView({block:'start'})}
  pages.firstChild.onclick=()=>go(-1);pages.lastChild.onclick=()=>go(1);
}
$('#find').onclick=()=>{
  if(!$('#query-row').hidden)return $('#clear-query').click();
  $('#query-row').hidden=false;$('#query').focus();
};
$('#query').oninput=e=>{filter.search=e.target.value;filter.page=0;renderGrid()};
$('#clear-query').onclick=()=>{$('#query-row').hidden=true;$('#query').value='';filter.search='';filter.page=0;renderGrid()};
$('#filter').onclick=()=>{
  modal('Ontwerpen filteren','<form class="stack"><label>Afwerking<select id="finish">'+['Alle afwerkingen','Origineel','Goudlijn','Glitter','Chrome','Parels'].map((f,i)=>'<option value="'+(i-1)+'">'+f+'</option>').join('')+'</select></label><label>Collectie<select id="liked"><option value="all">Alle ontwerpen</option><option value="liked">Alleen favorieten</option></select></label><div class="actions"><button type="button" class="pill outline">Wis filters</button><button class="pill primary">Toepassen</button></div></form>');
  $('#finish').value=filter.finish;$('#liked').value=filter.liked?'liked':'all';
  $('dialog .outline').onclick=()=>{resetFilter();dialog.close()};
  $('dialog form').onsubmit=e=>{
    e.preventDefault();filter.page=0;filter.finish=Number($('#finish').value);filter.liked=$('#liked').value==='liked';renderGrid();dialog.close();
  };
};
function openFavorites(){
  modal('Favorieten','<div class="grid" id="saved-grid"></div>',true);
  const el=$('#saved-grid');
  for(const id of favorites)el.append(tile(designs[id],true));
  if(!favorites.size)el.innerHTML='<div class="empty">Tik op het hartje bij een ontwerp om het hier te bewaren.</div>';
}
$('#favorites').onclick=openFavorites;
$('#studio').onclick=()=>{resetFilter();window.scrollTo({top:0,behavior:'smooth'})};
function thumb(nails,mini=false){
  const div=document.createElement('div');div.className='set-preview'+(mini?' mini':'');
  nails.forEach(nail=>{
    const cv=document.createElement('canvas');cv.width=160;cv.height=304;cv.getContext('2d').drawImage(paint(nail),0,0,160,304);div.append(cv);
  });
  return div;
}
$('#save').onclick=()=>{
  modal('Set opslaan','<form class="stack"><label>Naam van je set<input required name="title" maxlength="60" placeholder="Bijv. Mijn verjaardag"></label><p>Beide handen worden bewaard in deze browser. Je eigen foto of camerabeeld wordt niet opgeslagen.</p><div class="actions"><button type="button" class="pill outline" id="download">'+icon('download',17)+'Download</button><button class="pill primary">Opslaan</button></div></form>');
  const form=$('dialog form');form.prepend(thumb(state.set[state.side]));
  form.elements.title.value='Mijn set '+(sets.length+1);form.elements.title.select();
  $('#download').onclick=()=>exportSet(state,form.elements.title.value);
  form.onsubmit=e=>{
    e.preventDefault();const title=form.elements.title.value.trim();if(!title)return;
    const entry={...structuredClone(state),title,date:new Date().toLocaleDateString('nl-NL')};
    if(save('sets',[entry,...sets])){sets.unshift(entry);dialog.close();toast('Bewaard in Mijn sets')}
  };
};
function savedSets(){
  modal('Mijn sets','<div id="saved-list"></div>');
  const parent=$('#saved-list');
  if(!sets.length)parent.innerHTML='<div class="empty">Je hebt nog geen sets. Kies een ontwerp en tik op ‘Set opslaan’.</div>';
  for(const entry of sets){
    const row=document.createElement('div');row.className='item';
    row.innerHTML='<button><span class="label">'+esc(entry.title)+'<span class="sub">'+esc(entry.date)+'</span></span></button><button class="circle" aria-label="Download set">'+icon('download',18)+'</button><button class="circle" aria-label="Verwijder set">'+icon('trash',18)+'</button>';
    row.firstChild.prepend(thumb(entry.set[entry.side],true));
    row.firstChild.onclick=()=>{
      edit(()=>Object.assign(state,{side:entry.side,finger:entry.finger,skin:entry.skin,set:structuredClone(entry.set)}));
      dialog.close();window.scrollTo(0,0);
    };
    row.children[1].onclick=()=>exportSet(entry,entry.title);
    row.lastChild.onclick=()=>{
      modal('Set verwijderen?','<div class="stack"><p>Je verwijdert ‘'+esc(entry.title)+'’ uit Mijn sets.</p><div class="actions"><button class="pill outline">Annuleren</button><button class="pill primary">Verwijderen</button></div></div>');
      $('dialog .outline').onclick=savedSets;
      $('dialog .primary').onclick=()=>{sets.splice(sets.indexOf(entry),1);save('sets',sets);savedSets()};
    };
    parent.append(row);
  }
}
$('#sets').onclick=savedSets;
refresh();
