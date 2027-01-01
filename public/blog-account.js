import {dialog,warn} from './ui.js';
import {memberLogin} from './member.js';
import {designs} from './catalog.js';
import {shapes,lengths,shapeFor,lengthFor} from './shapes.js';
import {cleanArt} from './art-data.js';

export const studio='https://do525.github.io/nagels/';
export const hosted='https://nailmuse-nagels.cleanbeech16384.chatgpt.site';
export const pages=location.origin===new URL(studio).origin;
const pendingKey='nm:blog-transfer';
const validAction=/^(nieuw|foto|mijn|[a-f0-9]{32})$/;

// Keep sign-in and writes on the first-party Sites origin. The fragment
// carries only the chosen nail designs, never a photo, name or session.
export function openAccount(action,manicure){
  if(!validAction.test(action))return;
  const url=new URL(hosted);
  url.searchParams.set('blog',action);
  if(manicure)url.hash=btoa(JSON.stringify(manicure));
  location.assign(url.href);
}
// Only send the design itself to the salon or blog. Salon references,
// names and photos from the personal preview stay on the device.
export function design(entry){
  return {skin:entry.skin,side:entry.side,set:entry.set.map(hand=>hand.map(n=>({
    id:n.id,hex:n.hex,shape:shapeFor(n).id,length:lengthFor(n).id,custom:!!n.custom,
    ...([2,3].includes(n.edition)?{edition:n.edition}:{}),
    ...(n.art?{art:cleanArt(n.art)}:{})
  })))};
}
export function decodeSet(encoded){
  if(!encoded||encoded.length>16384)return null;
  const value=JSON.parse(atob(encoded));
  const valid=n=>Number.isInteger(n?.id)&&!!designs[n.id]&&typeof n.hex==='string'&&/^#[a-f0-9]{6}$/i.test(n.hex)
    &&shapes.some(s=>s.id===n.shape)&&lengths.some(s=>s.id===n.length)&&typeof n.custom==='boolean'
    &&(n.art===undefined||!!cleanArt(n.art));
  if(![0,1].includes(value.side)||![0,1,2,3,4].includes(value.skin)||!Array.isArray(value.set)||
     value.set.length!==2||!value.set.every(h=>Array.isArray(h)&&h.length===5&&h.every(valid)))return null;
  return design(value);
}
export function incoming(){
  const action=new URL(location.href).searchParams.get('blog');
  if(action==='uit'){
    history.replaceState(null,'',location.pathname+'#blog');
    return null;
  }
  if(pages||!validAction.test(action))return null;
  let entry=null;
  if(action==='nieuw'){
    try{
      entry=decodeSet(location.hash.slice(1)||sessionStorage.getItem(pendingKey));
      sessionStorage.removeItem(pendingKey);
    }catch{entry=null}
  }
  const hash=['nieuw','foto'].includes(action)?'#blog':'#blog/'+action;
  history.replaceState(null,'',location.pathname+hash);
  return {action,entry};
}

export function signIn(action,manicure,online,done){
  if(!validAction.test(action))return;
  const intro=action==='mijn'?'Log in om je eigen berichten te bekijken en te verwijderen.':
    action==='nieuw'||action==='foto'?'Log in of maak een account om je nagels te delen.':'Log in om een bericht te melden.';
  const back=encodeURIComponent('/?blog='+action);
  const legacy=online?'<a class="link" id="blog-signin" target="_top" href="/signin-with-chatgpt?return_to='+back+'">Inloggen met ChatGPT</a>':'';
  memberLogin({intro,legacy,done});
  if(online&&manicure){
    // Only the existing ChatGPT sign-in needs a navigation round trip.
    dialog.addEventListener('click',function transfer(event){
      if(!event.target.closest('#blog-signin'))return;
      try{sessionStorage.setItem(pendingKey,btoa(JSON.stringify(manicure)))}
      catch{event.preventDefault();warn('Sta tijdelijke opslag toe of gebruik je ManiMiro-account.')}
    },{signal:untilClosed()});
  }
}
function untilClosed(){
  const controller=new AbortController();
  dialog.addEventListener('close',()=>controller.abort(),{once:true});
  return controller.signal;
}
