import {motifSelection,spreadDesigns,studioColors,studioSet,studioVariation,fingers,categories,hands,inCategory,initialSet,asNail,colorName} from './catalog.js';
import {paintSample,fitCharms} from './polish.js';
import {shapes,shapeFor,lengths,lengthFor} from './shapes.js';
import {icon,hydrate} from './icons.js';
import {initPreview} from './preview.js';
import {initPhotoSets} from './photo-set.js';
import {initMenu} from './menu.js';
import {initDesigner} from './designer.js';
import {initCollection,library,numberOf} from './collection.js';
import {initBlog,design} from './blog.js';
import {initMember} from './member.js';
import {initSalon} from './salon.js';
import {$,esc,dialog,modal,toast,swatch,read,save} from './ui.js';
import {exportSet} from './export.js';
import {studioSetOrder,completeSets,fitSet,handsForSet,matchesHand,setColors,filterSets} from './sets.js';

hydrate();
const state=read('draft',{side:0,skin:1,finger:2,set:initialSet()});
const favorites=new Set(read('favorites',[]));
const likedSets=new Set(read('likedSets',[]));
let browsingSets=false,bothHands=true;
const sets=read('sets',[]);
const history=[],future=[];
const defaultFilter=()=>({showVariants:true,category:'Alles',finish:-1,search:'',page:0,liked:false,colors:[]});
const filter=defaultFilter();
const perPage=60;
const optionButtons=[...document.querySelectorAll('.customize button')];
function openOptions(button){
  for(const item of optionButtons){
    const show=item===button;
    item.setAttribute('aria-expanded',show);
    document.getElementById(item.getAttribute('aria-controls')).hidden=!show;
  }
}
for(const item of optionButtons){
  item.onclick=()=>openOptions(item.getAttribute('aria-expanded')==='true'?null:item);
  item.disabled=false;
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!document.querySelector('dialog[open]')){
    const open=optionButtons.find(item=>item.getAttribute('aria-expanded')==='true');
    if(open){openOptions(null);open.focus()}
  }
});
const gallery=$('#gallery'),catalog=$('#catalog');
$('#overview').onclick=()=>{
  $('#gallery-title').textContent=browsingSets?'Complete sets':'Ontwerpen';
  gallery.append(catalog);
  gallery.showModal();
};
function closeGallery(){
  if(!gallery.open)return;
  gallery.close();
  $('.editor').append(catalog);
}
$('#close-gallery').onclick=closeGallery;
gallery.oncancel=e=>{e.preventDefault();closeGallery()};
function tryOn(){
  if(gallery.open){
    closeGallery();
    window.scrollTo(0,0);
  }
}
const active=()=>state.set[state.side][state.finger===-1?2:state.finger];
const different=key=>state.finger===-1&&state.set[state.side].some(n=>n[key]!==active()[key]);
const photoSuggestion=initPhotoSets(state,chooseSet,thumb);
const preview=initPreview(state,select,toast,refresh,photoSuggestion);
const salon=initSalon(active,applyColor);
initDesigner(state,active,edit);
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
const shapeButtons=shapes.map(shape=>{
  const b=document.createElement('button');
  b.dataset.shape=shape.id;b.ariaLabel=shape.name;
  b.title=shape.name+' · '+shape.description;
  b.innerHTML='<canvas aria-hidden="true" width="100" height="190"></canvas><span>'+shape.name+'</span>';
  b.onclick=()=>{
    if(b.getAttribute('aria-pressed')!=='true')changeNails(n=>fitCharms({...n,shape:shape.id}));
  };
  $('#shapes').append(b);
  return b;
});
function showShapes(nail){
  const current=shapeFor(nail);
  const mixed=state.finger===-1&&state.set[state.side].some(n=>shapeFor(n)!==current);
  $('#current-shape').textContent=mixed?'Gemengd':current.name;
  $('#shape-all').disabled=mixed||state.set.every(hand=>hand.every(n=>shapeFor(n)===current));
  shapeButtons.forEach(b=>{
    const shape=b.dataset.shape;
    b.setAttribute('aria-pressed',!mixed&&shape===current.id);
    paintSample(b.firstChild,{...nail,shape},state.side);
  });
}
$('#shape-all').onclick=()=>{
  const shape=shapeFor(active());
  edit(()=>state.set=state.set.map(hand=>hand.map(n=>fitCharms({...n,shape:shape.id}))));
  toast(shape.name+' op alle tien nagels');
};
const lengthButtons=lengths.map(size=>{
  const b=document.createElement('button');
  b.dataset.length=size.id;
  b.textContent=size.name;
  b.onclick=()=>{
    if(b.getAttribute('aria-pressed')!=='true')changeNails(n=>fitCharms({...n,length:size.id}));
  };
  $('#lengths').append(b);
  return b;
});
function showLengths(nail){
  const current=lengthFor(nail);
  const mixed=state.finger===-1&&state.set[state.side].some(n=>lengthFor(n)!==current);
  $('#current-length').textContent=mixed?'Gemengd':current.name;
  $('#length-all').disabled=mixed||state.set.every(hand=>hand.every(n=>lengthFor(n)===current));
  lengthButtons.forEach(b=>b.setAttribute('aria-pressed',!mixed&&b.dataset.length===current.id));
}
$('#length-all').onclick=()=>{
  const size=lengthFor(active());
  edit(()=>state.set=state.set.map(hand=>hand.map(n=>fitCharms({...n,length:size.id}))));
  toast('Alle tien nagels op lengte ‘'+size.name+'’ gezet');
};
function choose(d){
  if(d.recipe)return useRecipe(d.recipe);
  changeNails(({art,scan,edition,...n})=>n.custom?{...n,id:d.id,...(d.edition?{edition:d.edition}:{})}:asNail(d.id,d.hex,n.shape,n.length));
}
function useRecipe(nail){
  changeNails(()=>structuredClone(nail));
}
function chooseSet(preset,all=bothHands){
  edit(()=>{
    if(all)state.set=handsForSet(preset,state.set);
    else state.set[state.side]=fitSet(preset,state.set[state.side]);
  });
  if(dialog.open)dialog.close();
  toast(preset.name+' · '+(all?'Beide handen':hands[state.side]));
}
function applied(preset,all=true){
  return all?state.set.every(hand=>matchesHand(hand,preset)):matchesHand(state.set[state.side],preset);
}
function applyColor(s){
  changeNails(({scan,...n})=>s.original?{...asNail(n.id,undefined,n.shape,n.length),art:n.art}:({...n,hex:s.hex,name:s.name,ref:s.ref||'',custom:true}));
  dialog.close();
}
function refresh(){
  const n=active();
  $('#undo').disabled=!history.length;$('#redo').disabled=!future.length;
  $('#repeat-nail').disabled=state.finger===-1;
  $('#one').textContent=hands[state.side];
  const mini=$('#quick-fingers');
  mini.replaceChildren();
  fingers.forEach((_,index)=>{
    const i=state.side?fingers.length-1-index:index;
    const btn=document.createElement('button'),tip=document.createElement('canvas');
    tip.width=80;tip.height=152;
    paintSample(tip,state.set[state.side][i],state.side);
    btn.append(tip,document.createTextNode(fingers[i]));
    const selected=state.finger===i||state.finger===-1;
    btn.classList.toggle('active',selected);
    btn.setAttribute('aria-pressed',selected);
    btn.onclick=()=>select(i);
    mini.append(btn);
  });
  showShapes(n);
  showLengths(n);
  const colors=$('#quick');
  colors.replaceChildren();
  const mixed=different('hex');
  $('#pick-color').style.setProperty('--swatch',mixed?'linear-gradient(125deg,#dfbaa4,#be3857,#994154)':n.hex);
  $('#current-color').textContent=mixed?'Meerdere kleuren':n.name||colorName(n.hex);
  studioColors.forEach(s=>colors.append(swatch(s,!mixed&&s.hex===n.hex,applyColor)));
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
$('#studio-set').onclick=()=>chooseSet(studioSet,true);
$('#mirror').onclick=()=>{
  edit(()=>state.set[1-state.side]=structuredClone(state.set[state.side]));toast('Set gekopieerd naar je '+hands[1-state.side].toLowerCase()+'.');
};
$('#repeat-nail').onclick=()=>{
  const nail=active();
  edit(()=>state.set=state.set.map(hand=>hand.map(()=>structuredClone(nail))));
  toast('Ontwerp, kleur, vorm en lengte op alle tien nagels');
};
$('#shuffle').onclick=()=>{
  if(browsingSets){
    const options=filterSets(filter,likedSets).filter(s=>!library.blocked.has(s.number)&&!applied(s,bothHands));
    if(!options.length)return toast('Geen andere set gevonden. Pas je filters aan.');
    return chooseSet(options[Math.floor(Math.random()*options.length)]);
  }
  chooseSet(studioVariation(state.set[state.side][0].hex),false);
};
$('#all-colors').onclick=()=>salon.colors();
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&!dialog.open&&!e.target.matches('input,textarea')){
    e.preventDefault();$(e.shiftKey?'#redo':'#undo').click();
  }
});
function tile(d,inFavorites=false){
  const card=document.createElement('div');card.className='card';
  const full=!!d.nails;
  const selected=full?applied(d,inFavorites||bothHands):d.recipe?
    [active()].every(n=>!n.scan&&['id','hex','shape','length','art'].every(k=>JSON.stringify(n[k])===JSON.stringify(d.recipe[k]))):
    d.id===active().id&&d.edition===active().edition&&!active().art&&!active().scan&&!different('scan')&&!different('id')&&!different('art');
  const label=esc(d.name);
  card.innerHTML='<button class="sample'+(selected?' selected':'')+'" aria-pressed="'+selected+'" title="'+label+'"><span class="tile"></span><span>'+label+'</span></button><button class="favorite">'+icon('heart',18)+'</button>';
  const sample=card.firstChild,fav=card.lastChild;
  if(full){
    const number=document.createElement('small');
    number.textContent='#'+d.number;
    sample.lastChild.append(number);
    const nails=fitSet(d,state.set[state.side]);
    sample.firstChild.append(thumb(nails,false,state.side,inFavorites?100:60));
    sample.onclick=()=>{chooseSet(d,inFavorites||bothHands);tryOn()};
    sample.title=d.name+' · '+(inFavorites||bothHands?'Beide handen':hands[state.side]);
    if(selected)sample.firstChild.insertAdjacentHTML('beforeend','<b>'+icon('check',15)+'</b>');
  }else{
    const cv=document.createElement('canvas');
    cv.width=100;cv.height=190;
    const nail=d.recipe||(selected?active():{...d,shape:active().shape,length:active().length});
    sample.dataset.code=numberOf(d);
    paintSample(cv,nail,state.side);
    sample.firstChild.append(cv);
    sample.onclick=()=>{choose(d);if(inFavorites)dialog.close();tryOn()};
  }
  sample.ariaLabel=full?sample.title:numberOf(d)+' · '+sample.title;
  const likes=full?likedSets:favorites,key=full?d.name:(d.key||d.id);
  function mark(){
    const on=likes.has(key);
    fav.classList.toggle('on',on);fav.setAttribute('aria-pressed',on);
    fav.title=fav.ariaLabel=(on?'Verwijder uit favorieten':'Voeg toe aan favorieten')+' · '+d.name;
  }
  mark();
  fav.onclick=()=>{
    if(likes.has(key))likes.delete(key);else likes.add(key);
    save(full?'likedSets':'favorites',[...likes]);mark();
    if(inFavorites)openFavorites();
    if(inFavorites||filter.liked)renderGrid();
  };
  return card;
}
function resetFilter(){
  Object.assign(filter,defaultFilter());
  $('#query').value='';$('#query-row').hidden=true;$('#categories').scrollLeft=0;renderGrid();
}
function collection(full){
  openOptions(null);
  browsingSets=full;
  $('#set-scope').hidden=!full;
  $('#set-color').hidden=!full;
  $('#full-sets').setAttribute('aria-pressed',full);
  $('#singles').setAttribute('aria-pressed',!full);
  $('#find').ariaLabel=full?'Sets zoeken':'Ontwerpen zoeken';
  $('#filter').ariaLabel=full?'Sets filteren':'Ontwerpen filteren';
  $('#query').placeholder=full?'Zoek op nummer, naam, kleur of stijl…':'Zoek op nummer, ontwerp of stijl…';
  $('#query').ariaLabel=$('#query').placeholder;
  resetFilter();
}
$('#full-sets').onclick=()=>collection(true);
$('#singles').onclick=()=>collection(false);
function scope(all){
  bothHands=all;
  $('#both').setAttribute('aria-pressed',all);
  $('#one').setAttribute('aria-pressed',!all);
  renderGrid();
}
$('#both').onclick=()=>scope(true);
$('#one').onclick=()=>scope(false);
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
function showColorFilter(){
  const btn=$('#set-color'),chosen=setColors.filter(c=>filter.colors.includes(c.name));
  const names=chosen.map(c=>c.name).join(', ');
  btn.classList.toggle('active',!!chosen.length);
  btn.title=btn.ariaLabel=chosen.length?'Filter op kleur · '+names:'Filter op kleur';
  const dots=chosen.map(c=>'<i style="background:'+c.hex+'"></i>').join('');
  const label=chosen.length>1?chosen.length+' kleuren':names||'Kleur';
  btn.innerHTML='<span aria-hidden="true">'+(dots||'<i class="color-wheel"></i>')+'</span>'+label+icon('down',15);
}
$('#show-variants').onchange=e=>{filter.showVariants=e.target.checked;filter.page=0;renderGrid()};
function renderGrid(){
  const q=plain(filter.search.trim());
  const match=d=>inCategory(d,filter.category)&&(filter.finish===-1||d.finish===filter.finish);
  const code=q.match(/^([nx]?)0*(\d+)$/);
  const matches=browsingSets?filterSets(filter,likedSets).filter(s=>!library.blocked.has(s.number)):
    library.items.filter(d=>match(d)&&(!filter.liked||favorites.has(d.key||d.id))&&
      (code?numberOf(d)===(code[1]==='x'?'X'+Number(code[2]):'N'+code[2].padStart(4,'0')):plain([d.name,d.category,d.collection,d.keywords,d.effect,d.effect==='Cat-eye'?'cat eye cateye velvet':''].join(' ')).includes(q)));
  const motifs=browsingSets||filter.liked||code?matches:motifSelection(matches);
  $('#show-variants').checked=filter.showVariants;
  $('#variant-row').hidden=motifs.length===matches.length;
  // Keep the varied first pages and add each remaining variant exactly once.
  let list=browsingSets?studioSetOrder(matches):motifs;
  if(filter.showVariants&&motifs.length<matches.length){
    const shown=new Set(motifs);
    list=motifs.concat(matches.filter(d=>!shown.has(d)));
  }
  const grid=$('#designs'),pages=$('#pages');
  grid.classList.toggle('collection-grid',browsingSets);
  const count=Math.ceil(list.length/perPage);
  filter.page=Math.max(0,Math.min(count-1,filter.page));
  const start=filter.page*perPage;
  const page=list.slice(start,start+perPage);
  const number=n=>n.toLocaleString('nl-NL');
  $('#motif-count').textContent=page.length?number(start+1)+'–'+number(start+page.length)+' van '+number(list.length):'';
  grid.replaceChildren(...(browsingSets?page:spreadDesigns(page)).map(d=>tile(d)));
  if(!list.length){
    grid.innerHTML='<div class="empty">Geen '+(browsingSets?'sets':'ontwerpen')+' gevonden.<br><button class="link">Wis filters</button></div>';
    grid.querySelector('button').onclick=resetFilter;
  }
  $('#total').textContent=number(browsingSets?library.items.length:list.length);
  $('#set-total').textContent=number(browsingSets?list.length:library.sets.length);
  [...cats.children].forEach(b=>{b.classList.toggle('active',filter.category===b.textContent);b.setAttribute('aria-pressed',filter.category===b.textContent)});
  $('#filter').classList.toggle('active',filter.finish!==-1||filter.liked||filter.colors.length>0);
  if(browsingSets)showColorFilter();
  pages.hidden=count<2;
  pages.innerHTML='<button class="circle" aria-label="Vorige pagina">'+icon('back')+'</button>Pagina <select aria-label="Ga naar pagina"></select> van '+count+'<button class="circle" aria-label="Volgende pagina">'+icon('next')+'</button>';
  const jump=pages.querySelector('select');
  for(let i=0;i<count;i++)jump.add(new Option(i+1,i+1,false,i===filter.page));
  jump.onchange=()=>go(jump.selectedIndex-filter.page);
  pages.firstChild.disabled=filter.page===0;pages.lastChild.disabled=filter.page+1>=count;
  function go(by){
    filter.page+=by;renderGrid();
    if(!gallery.open&&$('.library').getBoundingClientRect().top<0)
      $('.library').scrollIntoView({block:'start'});
  }
  pages.firstChild.onclick=()=>go(-1);pages.lastChild.onclick=()=>go(1);
}
$('#find').onclick=()=>{
  if(!$('#query-row').hidden)return $('#clear-query').click();
  $('#query-row').hidden=false;$('#query').focus();
};
$('#query').oninput=e=>{filter.search=e.target.value;filter.page=0;renderGrid()};
$('#clear-query').onclick=()=>{$('#query-row').hidden=true;$('#query').value='';filter.search='';filter.page=0;renderGrid()};
$('#set-color').onclick=$('#filter').onclick=()=>{
  modal('Ontwerpen filteren','<form class="stack"><label>Afwerking<select id="finish">'+['Alle afwerkingen','Origineel','Goudlijn','Glitter','Chrome','Parels'].map((f,i)=>'<option value="'+(i-1)+'">'+f+'</option>').join('')+'</select></label><label>Collectie<select id="liked"><option value="all">Alle ontwerpen</option><option value="liked">Alleen favorieten</option></select></label><div class="actions"><button type="button" class="pill outline">Wis filters</button><button class="pill primary">Toepassen</button></div></form>');
  const form=$('dialog form'),colors=new Set(filter.colors);
  const selection=()=>({...filter,colors:[...colors],finish:Number($('#finish').value),liked:$('#liked').value==='liked',page:0});
  $('#finish').value=filter.finish;$('#liked').value=filter.liked?'liked':'all';
  if(browsingSets){
    $('#modal-title').textContent='Sets filteren';
    $('#liked option').textContent='Alle sets';
    form.insertAdjacentHTML('afterbegin','<section class="color-filter"><div class="row"><h3 class="grow" id="color-heading">Kleur</h3><button type="button" class="link" id="clear-colors">Alle kleuren</button></div><p>Elke gekozen kleur komt terug in de set.</p><div id="filter-colors" role="group" aria-labelledby="color-heading"></div></section>');
    const buttons=setColors.map(({name,hex})=>{
      const b=swatch({name,hex},false,()=>{
        if(colors.has(name))colors.delete(name);else colors.add(name);
        update();
      });
      b.className='filter-shade';b.dataset.color=name;
      b.innerHTML='<span>'+icon('check',16)+'</span>'+name;
      $('#filter-colors').append(b);
      return b;
    });
    const apply=form.querySelector('.primary');
    apply.setAttribute('aria-live','polite');
    function update(){
      const results=filterSets(selection(),likedSets);
      const available=new Set(results.flatMap(s=>s.colors));
      for(const b of buttons){
        const name=b.dataset.color,selected=colors.has(name);
        b.setAttribute('aria-pressed',selected);
        b.disabled=!selected&&!available.has(name);
      }
      $('#clear-colors').disabled=!colors.size;
      apply.textContent='Toon '+results.length.toLocaleString('nl-NL')+(results.length===1?' set':' sets');
    }
    $('#clear-colors').onclick=()=>{colors.clear();update()};
    form.onchange=update;
    update();
  }
  $('dialog .outline').onclick=()=>{resetFilter();dialog.close()};
  form.onsubmit=e=>{
    e.preventDefault();Object.assign(filter,selection());renderGrid();dialog.close();
  };
};
function openFavorites(){
  const presets=library.sets.filter(s=>likedSets.has(s.name));
  modal('Favorieten',(presets.length?'<h3>Complete sets</h3><p>Een set kiezen past beide handen aan.</p><div class="grid collection-grid" id="liked-sets"></div>':'')+(presets.length&&favorites.size?'<h3>Ontwerpen</h3>':'')+'<div class="grid" id="saved-grid"></div>',true);
  for(const s of presets)$('#liked-sets').append(tile(s,true));
  const el=$('#saved-grid');
  for(const id of favorites){
    const d=library.items.find(d=>(d.key||d.id)===id);
    if(d)el.append(tile(d,true));
  }
  if(!el.children.length&&!presets.length)el.innerHTML='<div class="empty">Tik op het hartje bij een ontwerp of set om deze hier te bewaren.</div>';
}
$('#favorites').onclick=openFavorites;
$('#studio').onclick=()=>{collection(false);window.scrollTo({top:0,behavior:'smooth'})};
function thumb(nails,mini=false,side=0,width=160){
  const div=document.createElement('span');div.className='set-preview'+(mini?' mini':'');
  const order=side?[...nails].reverse():nails;
  order.forEach(nail=>{
    const cv=document.createElement('canvas');cv.width=width;cv.height=width*1.9;paintSample(cv,nail,side);div.append(cv);
  });
  return div;
}
$('#save').onclick=()=>{
  modal('Set opslaan','<form class="stack"><label>Naam van je set<input required name="title" maxlength="60" placeholder="Bijv. Mijn verjaardag"></label><p>Beide handen worden bewaard in deze browser. Fotodetails op je nagels worden lokaal bewaard. Je volledige foto en camerabeeld blijven buiten de set.</p><div class="actions"><button type="button" class="pill outline" id="download">'+icon('download',17)+'Download</button><button class="pill primary">Opslaan</button></div></form>');
  const form=$('dialog form');
  const pair=document.createElement('div');pair.className='save-hands';
  state.set.forEach((hand,i)=>{
    const side=document.createElement('div');
    side.append(thumb(hand,false,i),hands[i]);pair.append(side);
  });
  form.prepend(pair);
  form.elements.title.value=applied(studioSet)?studioSet.name:completeSets.find(s=>applied(s))?.name||'Mijn set '+(sets.length+1);form.elements.title.select();
  $('#download').onclick=()=>exportSet(state,form.elements.title.value);
  form.onsubmit=e=>{
    e.preventDefault();const title=form.elements.title.value.trim();if(!title)return;
    const entry={...structuredClone(state),title,date:new Date().toLocaleDateString('nl-NL')};
    if(save('sets',[entry,...sets])){sets.unshift(entry);dialog.close();toast('Bewaard in Mijn sets')}
    else {let alert=form.querySelector('[role=alert]');
      if(!alert){alert=document.createElement('p');alert.role='alert';form.append(alert)}
      alert.textContent='Er is te weinig ruimte in deze browser. Download je set of verwijder eerst een oude set.';
    }
  };
};
function savedSets(){
  modal('Mijn sets','<div id="saved-list"></div>');
  const parent=$('#saved-list');
  if(!sets.length)parent.innerHTML='<div class="empty">Je hebt nog geen sets. Kies een ontwerp en tik op ‘Set opslaan’.</div>';
  for(const entry of sets){
    const row=document.createElement('div');row.className='item';
    row.innerHTML='<button><span class="label">'+esc(entry.title)+'<span class="sub">'+esc(entry.date)+'</span></span></button><button class="circle" aria-label="Download set">'+icon('download',18)+'</button><button class="circle" aria-label="Verwijder set">'+icon('trash',18)+'</button>';
    row.firstChild.prepend(thumb(entry.set[entry.side],true,entry.side));
    row.firstChild.onclick=()=>{
      edit(()=>Object.assign(state,{side:entry.side,finger:entry.finger,skin:entry.skin,set:structuredClone(entry.set)}));
      dialog.close();window.scrollTo(0,0);
    };
    const share=document.createElement('button');
    share.className='circle';share.ariaLabel=share.title='Deel op de nagelblog';
    share.innerHTML=icon('share',18);
    share.onclick=()=>blog.compose(entry);
    row.children[1].onclick=()=>exportSet(entry,entry.title);
    row.firstChild.after(share);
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
const blog=initBlog(state,sets,manicure=>{
  edit(()=>Object.assign(state,structuredClone(manicure),{finger:2}));
  toast('Set geopend. Je kunt nu iedere nagel aanpassen.');
},()=>{if($('[data-mode=camera].active'))preview.back()},salon.session);
initMember(salon.session);
initCollection(active,chooseSet,useRecipe,renderGrid);
salon.visits(()=>design(state));
initMenu();
