import {$,esc,dialog,modal,toast,warn} from './ui.js';
import {icon} from './icons.js';

const host='https://nailmuse-nagels.cleanbeech16384.chatgpt.site';
const github=location.origin==='https://do525.github.io';
const sessionKey='nm:session-change';
let current=null;
function notifyTabs(){
  try{localStorage.setItem(sessionKey,crypto.randomUUID())}catch{}
}
function clearPrivateView(){
  dialog.close();
  dialog.replaceChildren();
  if($('#planner'))$('#planner').replaceChildren();
}
// Only send a change signal. Never put credentials or account data in storage.
if(!github){
  window.addEventListener('storage',e=>{
    if(e.key!==sessionKey)return;
    clearPrivateView();
    location.reload();
  });
  window.addEventListener('pageshow',e=>{
    if(e.persisted){clearPrivateView();location.reload()}
  });
}
function update(username){
  current=username||null;
  const link=$('#account-link');
  if(!link)return;
  link.querySelector('span').textContent=current||'Account';
  link.title=link.ariaLabel=current?'Mijn account · '+current:'Account';
  $('#join-blog').hidden=!!current;
}
async function api(action='',data){
  const options={cache:'no-store',credentials:'same-origin'};
  if(data)Object.assign(options,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  let r,body;
  try{r=await fetch('/api/account'+action,options);body=await r.json()}
  catch{throw Error('Je account is even niet bereikbaar. Probeer het opnieuw.')}
  if(!r.ok)throw Error(body.error||'Inloggen is niet gelukt.');
  return body;
}
function finishLogout(result,reason){
  update(null);
  clearPrivateView();
  if(!result.signOutSite)notifyTabs();
  try{
    sessionStorage.removeItem('nm:blog-transfer');
    sessionStorage.setItem('nm:signed-out',reason);
    if(result.signOutSite)sessionStorage.setItem('nm:site-sign-out','1');
  }catch{}
  const back=reason==='device'&&!$('#planner')?'/?blog=uit':'/';
  if(result.signOutSite){
    const link=document.createElement('a');
    link.target='_top';
    link.href='/signout-with-chatgpt?return_to='+encodeURIComponent(back);
    document.body.append(link);
    link.click();
  }else location.replace(back);
}
async function endSession(all){
  try{
    const result=await api(all?'/logout-all':'/logout',{});
    finishLogout(result,all?'all':'device');
  }catch(e){if(dialog.open)warn(e.message);else toast(e.message)}
}
export const logout=()=>endSession(false);
const logoutAll=()=>endSession(true);
export function chooseLogout(username){
  if(!username)return logout();
  modal('Uitloggen','<div class="stack"><p>Je bent ingelogd als <strong>'+esc(username)+'</strong>. Waar wil je uitloggen?</p>'+
    '<button class="pill primary" id="logout-here">Op dit apparaat uitloggen</button>'+
    '<button class="pill outline" id="logout-all">Overal uitloggen</button>'+
    '<p>Met overal uitloggen meld je dit ManiMiro-account af op alle apparaten. Je opgeslagen sets en favorieten blijven in deze browser staan.</p>'+
    '<button class="link" id="cancel-logout">Annuleren</button></div>');
  $('#logout-here').onclick=logout;
  $('#logout-all').onclick=logoutAll;
  $('#cancel-logout').onclick=()=>dialog.close();
}
export function changePassword(username){
  modal('Wachtwoord wijzigen','<form class="stack" id="password-form">'+
    '<p>Voor <strong>'+esc(username)+'</strong>. Na het wijzigen log je op alle apparaten opnieuw in. Je herstelcode blijft geldig.</p>'+
    '<input type="hidden" name="username" autocomplete="username" value="'+esc(username)+'">'+
    '<label>Huidig wachtwoord<input name="password" type="password" required autocomplete="current-password"></label>'+
    '<label>Nieuw wachtwoord<input name="newPassword" type="password" autocomplete="new-password" minlength="12" maxlength="72" required placeholder="Minimaal 12 tekens"></label>'+
    '<label>Herhaal nieuw wachtwoord<input name="repeat" type="password" autocomplete="new-password" minlength="12" maxlength="72" required></label>'+
    '<button type="submit" class="pill primary">Wachtwoord opslaan</button>'+
    '<button type="button" class="link">Annuleren</button></form>');
  const form=$('#password-form');
  form.querySelector('.link').onclick=()=>dialog.close();
  dialog.addEventListener('close',()=>form.reset(),{once:true});
  form.onsubmit=async e=>{
    e.preventDefault();
    const {password,newPassword,repeat}=Object.fromEntries(new FormData(form));
    if(newPassword!==repeat)return warn('De nieuwe wachtwoorden zijn niet gelijk.');
    const submit=form.querySelector('.primary');
    submit.disabled=true;
    try{
      const result=await api('/password',{password,newPassword});
      finishLogout(result,'password');
    }catch(error){if(form.isConnected&&dialog.open)warn(error.message);else toast(error.message)}
    finally{submit.disabled=false}
  };
}
function showCode(result,done){
  modal('Bewaar je herstelcode','<div class="stack"><p>Je bent ingelogd als <strong>'+esc(result.username)+'</strong>. Met deze code kun je een nieuw wachtwoord kiezen. Bewaar de code privé, bijvoorbeeld in je wachtwoordmanager.</p>'+
    '<output class="recovery-code"></output><button type="button" class="pill outline" id="copy-recovery">'+icon('copy',16)+'Code kopiëren</button>'+
    '<p>Je ziet deze code één keer. Een oude herstelcode werkt nu niet meer.</p>'+
    '<button type="button" id="finish-member" class="pill primary">Ik heb de code bewaard</button></div>');
  const output=$('.recovery-code');
  output.textContent=result.recovery;
  dialog.addEventListener('close',()=>output.remove(),{once:true});
  $('#copy-recovery').onclick=async e=>{
    const b=e.currentTarget;
    try{await navigator.clipboard.writeText(output.textContent);b.textContent='Gekopieerd'}
    catch{window.prompt('Kopieer je herstelcode',output.textContent)}
  };
  $('#finish-member').onclick=done;
}
export function memberLogin({intro='',register=false,legacy='',done}){
  function show(mode){
    const create=mode==='register',reset=mode==='recover';
    const heading=create?'Account maken':reset?'Wachtwoord herstellen':'Inloggen';
    const label=reset?'Nieuw wachtwoord':'Wachtwoord';
    modal(heading,'<form id="member-form" class="stack">'+
      (reset?'<p>Vul je gebruikersnaam en de herstelcode van je account in. Je krijgt hierna een nieuwe code.</p>':
      '<div class="member-tabs"><button type="button" id="member-login" aria-pressed="'+(!create)+'">Inloggen</button><button type="button" id="member-register" aria-pressed="'+create+'">Account maken</button></div>'+
      '<p>'+(create?'Kies je eigen ManiMiro-naam. Je kunt later een salon toevoegen.':esc(intro||'Log in met je ManiMiro-account om je berichten te beheren.'))+'</p>')+
      '<label>Gebruikersnaam<input required name="username" autocomplete="username" minlength="3" maxlength="24" autocapitalize="none" spellcheck="false" placeholder="Bijv. noor.nails"></label>'+
      (reset?'<label>Herstelcode<input required name="code" autocomplete="off" spellcheck="false" maxlength="54"></label>':'')+
      '<label>'+label+'<input type="password" name="password" autocomplete="'+(create||reset?'new':'current')+'-password" required minlength="12" maxlength="72" placeholder="Minimaal 12 tekens"></label>'+
      (create||reset?'<label>Herhaal wachtwoord<input type="password" name="repeat" autocomplete="new-password" required minlength="12" maxlength="72"></label>':'')+
      '<button class="pill primary" type="submit">'+(reset?'Nieuw wachtwoord opslaan':heading)+'</button>'+
      (reset?'<button type="button" class="link" id="back-login">Terug naar inloggen</button>':create?
      '<p>Na het aanmelden krijg je een persoonlijke herstelcode. Bewaar die goed voor als je je wachtwoord vergeet.</p>':
      '<button type="button" class="link" id="forgot-password">Wachtwoord vergeten?</button>'+legacy)+'</form>');
    const form=$('#member-form');
    if(reset)$('#back-login').onclick=()=>show('login');
    else{
      $('#member-register').onclick=()=>show('register');
      $('#member-login').onclick=()=>show('login');
      if(!create)$('#forgot-password').onclick=()=>show('recover');
    }
    form.onsubmit=async e=>{
      e.preventDefault();
      const {username,password,repeat,code}=Object.fromEntries(new FormData(form));
      if((create||reset)&&password!==repeat)return warn('De wachtwoorden zijn niet gelijk.');
      const controls=[...form.elements];controls.forEach(b=>b.disabled=true);
      try{
        const result=await api('/'+mode,{username,password,code});
        form.reset();
        const session=await api().catch(()=>null);
        if(session?.username!==result.username){
          const message='Je account is opgeslagen. Sta cookies van ManiMiro toe en log opnieuw in.';
          if(!result.recovery)throw Error(message);
          showCode(result,()=>show('login'));
          $('dialog .stack p').textContent=message+' Bewaar eerst je herstelcode.';
          return;
        }
        update(session.username);
        notifyTabs();
        if(result.recovery)showCode(result,done);
        else await done();
      }catch(error){if(form.isConnected)warn(error.message);else toast(error.message)}
      finally{controls.forEach(b=>b.disabled=false)}
    };
  }
  show(register?'register':'login');
}
function removeMember(){
  modal('Account verwijderen?','<form id="remove-member" class="stack"><p>Je verwijdert je account, ontwerpen bij salons, klantenkaarten en alle gegevens van je eventuele salon. Annuleer eerst je komende afspraken en verwijder je blogberichten.</p>'+
    '<label>Wachtwoord<input name="password" required type="password" autocomplete="current-password"></label>'+
    '<div class="actions"><button type="button" class="pill outline">Annuleren</button><button class="pill primary" type="submit">Account verwijderen</button></div></form>');
  $('#remove-member .outline').onclick=profile;
  $('#remove-member').onsubmit=async e=>{
    e.preventDefault();
    try{finishLogout(await api('/delete',{password:e.target.elements.password.value,confirm:true}),'deleted')}
    catch(error){warn(error.message)}
  };
}
function profile(){
  modal('Mijn account','<div class="stack"><div class="member-name">'+icon('person',22)+'<strong>'+esc(current)+'</strong></div>'+
    '<a class="pill primary" href="./salon.html?afspraken">Mijn afspraken</a>'+
    '<button class="pill outline" id="open-my-posts">Mijn berichten</button>'+
    '<button class="pill outline" id="open-my-salon">Mijn salon</button>'+
    '<button class="pill outline" id="member-password">Wachtwoord wijzigen</button>'+
    '<div class="post-actions"><button class="link" id="member-logout">Uitloggen</button><button class="link" id="logout-all">Overal uitloggen</button></div>'+
    '<button class="link" id="member-delete">Account verwijderen</button></div>');
  const anchor=$('#open-my-posts');
  api().then(data=>{
    if(!data.manager||!anchor.isConnected||!dialog.open)return;
    const manage=document.createElement('button');
    manage.className='pill outline';manage.id='manage-collection';manage.textContent='Collectie beheren';
    manage.onclick=()=>document.dispatchEvent(new Event('manage-collection'));
    anchor.before(manage);
  }).catch(()=>{});
  $('#open-my-posts').onclick=()=>{dialog.close();$('#my-posts').click()};
  $('#open-my-salon').onclick=()=>{dialog.close();$('#salons').click()};
  $('#member-logout').onclick=logout;
  $('#logout-all').onclick=logoutAll;
  $('#member-password').onclick=()=>changePassword(current);
  $('#member-delete').onclick=removeMember;
}
export function initMember(refreshSession){
  const messages={device:'Je bent uitgelogd.',all:'Je bent op alle apparaten uitgelogd.',password:'Wachtwoord gewijzigd. Log opnieuw in met je nieuwe wachtwoord.',deleted:'Je account is verwijderd.'};
  try{
    const reason=sessionStorage.getItem('nm:signed-out');
    sessionStorage.removeItem('nm:signed-out');
    if(Object.hasOwn(messages,reason))toast(messages[reason]);
    if(sessionStorage.getItem('nm:site-sign-out')){
      sessionStorage.removeItem('nm:site-sign-out');
      notifyTabs();
    }
  }catch{}
  if(!github)document.addEventListener('visibilitychange',async()=>{
    if(document.hidden||!current)return;
    try{
      if((await api()).username!==current){clearPrivateView();location.reload()}
    }catch{/* Check again when this tab becomes visible. */}
  });
  async function open(register){
    if(github)return location.assign(host+'/?account='+(register?'nieuw':'inloggen'));
    try{
      update((await api()).username);
      if(current)return profile();
      memberLogin({register,done:async()=>{
        await refreshSession();
        if(!$('#nail-blog').hidden)$('#reload-posts').click();
        profile();
      }});
    }catch(error){toast(error.message)}
  }
  $('#account-link').onclick=()=>open(false);
  $('#join-blog').onclick=()=>open(true);
  const action=new URL(location.href).searchParams.get('account');
  if(action){
    history.replaceState(null,'',location.pathname+location.hash);
    open(action==='nieuw');
  }else if(!github)api().then(data=>update(data.username)).catch(()=>{});
}
