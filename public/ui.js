import {icon,hydrate} from './icons.js';
export const $=selector=>document.querySelector(selector);
export const dialog=$('#dialog');
export const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
export function modal(title,body,wide=false){
  dialog.classList.toggle('wide',wide);
  dialog.innerHTML='<div class="modal-top"><h2 id="modal-title">'+esc(title)+'</h2><button class="circle" id="dismiss" aria-label="Sluiten">'+icon('close')+'</button></div>'+body;
  $('#dismiss').onclick=()=>dialog.close();
  hydrate(dialog);
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
dialog.onclick=e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
};
let timer;
export function toast(text){
  const el=$('#toast');
  el.textContent=text;el.hidden=false;clearTimeout(timer);timer=setTimeout(()=>el.hidden=true,3700);
}
export function read(key,dflt){
  try{return JSON.parse(localStorage.getItem('nm:'+key))??dflt}catch{return dflt}
}
export function save(key,value){
  try{localStorage.setItem('nm:'+key,JSON.stringify(value));return true}
  catch{toast('Geen opslagruimte. Je wijzigingen blijven alleen nu zichtbaar.');return false}
}
export function swatch(s,active,click){
  const b=document.createElement('button');
  b.type='button';b.className='swatch'+(active?' selected':'');b.title=s.name+' · '+s.hex;b.ariaLabel=s.name;
  b.setAttribute('aria-pressed',!!active);
  b.style.setProperty('--clr',s.hex);
  if(active){
    const val=[1,3,5].map(i=>parseInt(s.hex.slice(i,i+2),16));
    b.style.color=val[0]*.3+val[1]*.59+val[2]*.11>166?'#561829':'white';
    b.innerHTML=icon('check',19);
  }
  b.onclick=()=>click(s);
  return b;
}
export function colorPicker(hex){
  return '<div class="row"><input type="color" aria-label="Kleurkiezer" value="'+hex+'"><input aria-label="Hexcode" required maxlength="7" pattern="#[a-fA-F0-9]{6}" title="Bijvoorbeeld #892341" placeholder="#892341" name="hex" value="'+hex+'"></div>';
}
export function syncPicker(){
  const hex=$('input[name=hex]'),input=$('input[type=color]');
  input.oninput=()=>hex.value=input.value.toUpperCase();
  hex.oninput=()=>{if(/^#[a-f0-9]{6}$/i.test(hex.value))input.value=hex.value};
}
export function warn(msg){
  let err=$('#error');
  if(!err){
    err=document.createElement('p');err.id='error';err.setAttribute('role','alert');err.className='error';
    $('.modal-top').after(err);
  }
  err.textContent=msg;dialog.scrollTop=0;
}
