import {paintedLooks} from './illustrations.js';
import {marineSingles} from './marine.js';
import {designs,displayOrder,asNail} from './catalog.js';
import {completeSets} from './sets.js';
import {pages,hosted} from './blog-account.js';
import {occasions} from './occasions.js';
import {dialog,modal,toast,$,esc} from './ui.js';
import {paintSample} from './polish.js';

const endpoint=(pages?hosted:'')+'/api/collection';
export const codeOf=new Map(displayOrder.map((d,i)=>[d.id,'N'+String(i+1).padStart(4,'0')]));
// Recipe thumbnails share the underlying solid polish but have their own stable catalogue number.
const allSingles=[...displayOrder,...marineSingles.map((look,i)=>({...look,key:'N'+(displayOrder.length+i+1)})),...paintedLooks];
paintedLooks.forEach((d,i)=>codeOf.set(d.id,'N'+(displayOrder.length+marineSingles.length+i+1)));
export const numberOf=d=>d.key||codeOf.get(d.id);
export const baseList=allSingles.map((d,i)=>({name:d.name,number:i+1,nail:d.recipe||asNail(d.id),kind:'nail'}));
export const library={items:allSingles,sets:completeSets,blocked:new Set(),extras:[],active:[]};
export function sampleRow(nails){
  const row=document.createElement('span');row.className='season-nails';
  for(const nail of nails){
    const c=document.createElement('canvas');c.width=100;c.height=190;
    paintSample(c,nail);row.append(c);
  }
  return row;
}
export function themePreview(t,content,chooseSet,chooseNail,back){
  modal(t.name,'<div class="stack"><p>'+esc(t.detail)+'</p><div class="theme-looks"></div><button id="theme-back" class="link">Terug naar de thema’s</button></div>',true);
  $('#theme-back').onclick=back;
  const list=$('.theme-looks');
  function add(name,nails,apply){
    const b=document.createElement('button');b.append(sampleRow(nails),name);
    b.onclick=()=>{dialog.close();apply();window.scrollTo(0,0)};list.append(b);
  }
  for(const n of content.extras.filter(n=>!n.hidden&&n.occasion===t.id))
    add('X'+n.number+' · '+n.name,[n.nail],()=>chooseNail(n.nail));
  for(const id of t.sets){
    if(content.hiddenSets.includes(id))continue;
    const set=completeSets[id-1];
    add('#'+id+' · '+set.name,set.nails,()=>chooseSet(set,true));
  }
  if(!list.children.length)list.textContent='Er zijn geen zichtbare sets voor dit thema.';
}
export function initCollection(active,chooseSet,chooseNail,refresh){
  let last='',version=0;
  const bar=$('#featured-themes');
  function accept(data){
    const stamp=JSON.stringify(data);
    if(last===stamp)return;
    const hidden=new Set(data.hidden);
    library.blocked=new Set(data.hiddenSets);
    library.sets=completeSets.filter(s=>!library.blocked.has(s.number));
    library.extras=data.extras.map(({nail,number,name})=>({...designs[nail.id],...nail,key:'X'+number,name,recipe:nail}));
    library.items=[...library.extras,...allSingles.filter((_,i)=>!hidden.has(i+1))];
    library.active=occasions.filter(t=>data.active.includes(t.id)&&(t.sets.some(id=>!library.blocked.has(id))||data.extras.some(n=>n.occasion===t.id)));
    bar.hidden=!library.active.length;
    bar.textContent=library.active.length===1?library.active[0].name:'Thema’s ('+library.active.length+')';
    bar.onclick=()=>{
      function list(){
        modal('Nu in de studio','<div class="theme-looks"></div>',true);
        for(const t of library.active){
          const b=document.createElement('button');
          const set=t.sets.find(id=>!library.blocked.has(id));
          b.append(sampleRow(set?completeSets[set-1].nails:[data.extras.find(n=>n.occasion===t.id).nail]),t.name);
          b.onclick=()=>themePreview(t,data,chooseSet,chooseNail,list);$('.theme-looks').append(b);
        }
      }
      if(library.active.length===1)themePreview(library.active[0],data,chooseSet,chooseNail,list);
      else list();
    };
    if(last||data.active.length||hidden.size||data.hiddenSets.length||library.extras.length)refresh();
    last=stamp;
  }
  async function reload(){
    const ticket=++version;
    try{
      const r=await fetch(endpoint,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
      if(!r.ok)return;
      const data=await r.json();if(ticket===version)accept(data);
    }catch{/* The built-in catalogue remains available offline. */}
  }
  reload();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)reload()});
  setInterval(()=>{if(!document.hidden)reload()},180000);
  if(!pages)document.addEventListener('manage-collection',async()=>{
    try{
      const {openManager}=await import('./manage.js');
      await openManager({active,chooseSet,chooseNail,reload});
    }catch(error){toast(error.message)}
  });
}
