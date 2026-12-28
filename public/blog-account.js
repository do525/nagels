import {$,modal,warn} from './ui.js';
import {designs} from './catalog.js';
import {shapes,lengths} from './shapes.js';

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
function decodeSet(encoded){
  if(!encoded||encoded.length>3200)return null;
  const value=JSON.parse(atob(encoded));
  const valid=n=>Number.isInteger(n?.id)&&!!designs[n.id]&&typeof n.hex==='string'&&/^#[a-f0-9]{6}$/i.test(n.hex)
    &&shapes.some(s=>s.id===n.shape)&&lengths.some(s=>s.id===n.length)&&typeof n.custom==='boolean';
  if(![0,1].includes(value.side)||![0,1,2,3,4].includes(value.skin)||!Array.isArray(value.set)||
     value.set.length!==2||!value.set.every(h=>Array.isArray(h)&&h.length===5&&h.every(valid)))return null;
  return value;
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
  const share=action==='nieuw'||action==='foto';
  const title=share?'Log in om je nagels te delen':action==='mijn'?'Mijn berichten':'Log in om te melden';
  const intro=share?'Je hebt een account nodig om een foto of set te plaatsen.':
    action==='mijn'?'Log in om je eigen berichten te bekijken en te verwijderen.':'Log in om een bericht te melden.';
  if(online){
    let restored=true;
    if(manicure){
      try{sessionStorage.setItem(pendingKey,btoa(JSON.stringify(manicure)))}
      catch{restored=false}
    }
    const back=encodeURIComponent('/?blog='+action);
    modal(title,'<div class="stack"><p>'+intro+' Gebruik je ChatGPT-account. Je hoeft geen salon te hebben.</p>'+
      '<p>Je kiest zelf welke naam anderen zien. Je e-mailadres blijft privé.</p>'+
      (restored?'':'<p>Je browser kan de set niet tijdelijk bewaren. Kies na het inloggen je set opnieuw.</p>')+
      '<a class="pill primary" id="blog-signin" target="_top" href="/signin-with-chatgpt?return_to='+back+'">Inloggen met ChatGPT</a>'+
      '<button class="link" id="keep-reading">Verder lezen zonder account</button></div>');
    $('#keep-reading').onclick=()=>{
      $('#dismiss').click();
      if(action==='mijn')location.hash='blog';
      if(manicure){
        try{sessionStorage.removeItem(pendingKey)}catch{}
      }
    };
    return;
  }
  // The standalone Node app uses its existing local account and HttpOnly cookie.
  function local(register=false){
    modal(register?'Account maken':title,'<form id="blog-login" class="stack"><p>'+intro+'</p>'+
      (register?'<label>Naam<input name="name" required maxlength="70" autocomplete="nickname"></label>':'')+
      '<label>E-mailadres<input type="email" name="email" required maxlength="254" autocomplete="username"></label>'+
      '<label>Wachtwoord<input type="password" name="password" required minlength="10" maxlength="256" placeholder="Minimaal 10 tekens" autocomplete="'+(register?'new':'current')+'"></label>'+
      '<button class="pill primary" type="submit">'+(register?'Account maken':'Inloggen')+'</button>'+
      '<button class="link" type="button">'+(register?'Ik heb al een account':'Account maken')+'</button></form>');
    const form=$('#blog-login');
    form.querySelector('.link').onclick=()=>local(!register);
    form.onsubmit=async e=>{
      e.preventDefault();
      const button=form.querySelector('.primary');
      button.disabled=true;
      try{
        const r=await fetch('/api/'+(register?'register':'login'),{method:'POST',
          headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))});
        if(!r.ok)throw Error((await r.json()).error);
        if(form.isConnected&&$('dialog').open)await done();
      }catch(error){if(form.isConnected)warn(error.message)}
      finally{button.disabled=false}
    };
  }
  local();
}
