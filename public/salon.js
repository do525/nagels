import {$,esc,dialog,modal,toast,swatch,read,save,colorPicker,syncPicker,warn} from './ui.js';
import {allColors,designs} from './catalog.js';
import {icon} from './icons.js';
import {memberLogin,logout} from './member.js';
const studio='https://do525.github.io/nagels/';
const salonHost='https://nailmuse-nagels.cleanbeech16384.chatgpt.site';
const onPages=location.origin===new URL(studio).origin;
async function api(url,method='GET',data){
  if(onPages&&(method!=='GET'||!/^palette\/[0-9a-f]{12}$/.test(url)))
    throw Error('Open Voor salons om je kleuren te beheren.');
  let r,result;
  try{
    r=onPages
      ?await fetch(salonHost+'/api/'+url,{credentials:'omit',referrerPolicy:'no-referrer'})
      :await fetch('/api/'+url,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
    result=await r.json();
  }catch{throw Error('Geen verbinding met NailMuse. Probeer het opnieuw.')}
  if(!r.ok)throw Error(result.error||'Kon je gegevens niet ophalen.');
  return result;
}
const fields=form=>Object.fromEntries(new FormData(form));
function handle(form,fn){
  form.onsubmit=async e=>{
    e.preventDefault();
    const button=form.querySelector('button[type=submit]');
    if(button)button.disabled=true;
    try{await fn(fields(form))}catch(err){if(form.isConnected)warn(err.message)}
    finally{if(button)button.disabled=false}
  };
}
function codestr(text){
  return /(?:^|salon=|code=)([0-9a-f]{12})(?:$|[&#])/i.exec(text.trim())?.[1].toLowerCase();
}
function rows(text){
  return text.trim().split(/\r?\n/).map((s,i)=>{
    const [name,hex,ref='',extra]=s.split(/[;,\t]/).map(str=>str.trim());
    if(!name||!/^#[0-9a-f]{6}$/i.test(hex)||extra!==undefined)throw Error('Controleer regel '+(i+1)+'. Gebruik naam, #hexcode, nummer.');
    return {name,hex,ref};
  });
}
export function initSalon(active,applyColor){
  let account=null,chosen=null;
  const nameBtn=$('#salons span');
  function setAccount(data){
    account=data;nameBtn.textContent=data?.name||'Voor salons';
    if(data&&chosen?.code===data.code)chosen=data;
  }
  async function connect(code){
    if(!code)throw Error('Vul de saloncode van 12 tekens in.');
    chosen=await api('palette/'+code);
    save('salon',chosen.code);
  }
  const link=new URL(location.href).searchParams.get('salon');
  let hosted=false,signedIn=false,member=false;
  async function session(){
    const data=await api('me');
    hosted=data?.hosted===true;
    member=!!data?.username;
    signedIn=(hosted||member)&&data.signedIn;
    setAccount(hosted||member?data.account:data);
  }
  const start=onPages?null:session().then(()=>true).catch(()=>false);
  (async()=>{
    const code=link||read('salon',null);
    if(!code)return;
    try{await connect(codestr(code));if(link)colors('salon')}
    catch(e){if(link)toast(e.message)}
  })();
  $('#salons').onclick=async()=>{
    if(onPages){
      window.open(salonHost+'/?beheer=1','_blank','noopener,noreferrer');
      return;
    }
    await start;
    try{await session()}catch{toast('Salonbeheer is tijdelijk niet bereikbaar. Probeer het later opnieuw.');return}
    if(account)return manager();
    if(!hosted&&!member)return auth(false);
    if(!signedIn){
      memberLogin({intro:'Log in of maak een NailMuse-account om je salon en kleuren te beheren.',
        legacy:'<a class="link" href="/signin-with-chatgpt?return_to=%2F%3Fbeheer%3D1" target="_top">Inloggen met ChatGPT</a>',
        done:()=>$('#salons').click()});
      return;
    }
    modal('Salon aanmaken','<form class="stack"><label>Salonnaam<input name="name" required maxlength="70" autocomplete="organization"></label><p>Iedereen met je saloncode of link kan de salonnaam en de kleurenkaart bekijken.</p><button class="pill primary" type="submit">Salon aanmaken</button><a class="link" href="/signout-with-chatgpt?return_to=%2F" target="_top">Uitloggen</a></form>');
    if(member)$('dialog a.link').onclick=e=>{e.preventDefault();logout()};
    handle($('dialog form'),async data=>{
      setAccount(await api('register','POST',data));manager();
    });
  };
  const beheer=new URL(location.href).searchParams.get('beheer');
  if(!onPages&&beheer){
    history.replaceState(null,'','/');
    start.then(()=>account&&beheer==='1'?location.replace('./salon.html?beheer'):$('#salons').click());
  }
  function auth(register){
    modal('Voor salons','<div class="tabs"><button id="login">Inloggen</button><button id="register">Account maken</button></div>'+
      '<form class="stack"><p>Beheer je eigen nagellakcollectie en deel de kleuren met je klanten.</p>'+
      (register?'<label>Salonnaam<input name="name" required maxlength="70" autocomplete="organization"></label>':'')+
      '<label>E-mailadres<input type="email" name="email" required autocomplete="username" maxlength="254"></label>'+
      '<label>Wachtwoord<input type="password" name="password" placeholder="Minimaal 10 tekens" required minlength="10" maxlength="256" autocomplete="'+(register?'new':'current')+'-password"></label>'+
      '<button class="pill primary" type="submit">'+(register?'Salonaccount maken':'Inloggen')+'</button></form>');
    $(register?'#register':'#login').classList.add('active');
    $('#register').onclick=()=>auth(true);$('#login').onclick=()=>auth(false);
    handle($('dialog form'),async data=>{
      setAccount(await api(register?'register':'login','POST',data));manager();
    });
  }
  function manager(){
    modal(account.name,'<div class="stack"><div class="palette-info stack"><div class="row"><strong class="grow">Saloncode '+account.code+'</strong><button class="link" id="copy">'+icon('copy',16)+'Link kopiëren</button></div><p>Met de code of link kunnen klanten je salonnaam en kleuren bekijken in NailMuse.'+(hosted?'':' Op een lokale server werkt de link alleen op dit apparaat.')+'</p></div>'+
      '<div class="row"><h3 class="grow">Mijn kleuren ('+account.colors.length+')</h3><button class="link" id="import">Importeren</button></div>'+
      '<button id="add-color" class="pill primary">'+icon('plus',18)+'Kleur toevoegen</button>'+
      '<div id="inventory"></div><div class="row"><button id="logout" class="link">Uitloggen</button><div class="grow"></div><button id="use" class="pill outline">Kleuren bekijken</button></div></div>');
    $('.palette-info').insertAdjacentHTML('beforebegin','<a class="pill primary" id="open-salon-office" href="./salon.html?beheer">'+icon('calendar',18)+'Salonbeheer en afspraken</a>');
    $('#copy').onclick=async()=>{
      const url=(hosted?studio:location.origin+'/')+'?salon='+account.code;
      try{await navigator.clipboard.writeText(url);$('#copy').textContent='Gekopieerd'}
      catch{const input=document.createElement('input');input.value=url;$('.palette-info').append(input);input.select()}
    };
    if(member)$('#logout').onclick=logout;
    else if(hosted)$('#logout').outerHTML='<a class="link" href="/signout-with-chatgpt?return_to=%2F" target="_top">Uitloggen</a>';
    else $('#logout').onclick=async()=>{
      try{await api('logout','POST',{});setAccount(null);dialog.close();toast('Uitgelogd')}catch(e){warn(e.message)}
    };
    $('#use').onclick=()=>{chosen=account;save('salon',chosen.code);colors('salon')};
    $('#add-color').onclick=()=>colorForm();$('#import').onclick=bulk;
    const list=$('#inventory');
    if(!account.colors.length)list.innerHTML='<div class="empty">Je kleurenkaart is nog leeg.</div>';
    for(const s of account.colors){
      const row=paletteRow(s,()=>colorForm(s));
      const remove=document.createElement('button');remove.className='circle';remove.innerHTML=icon('trash',18);
      remove.ariaLabel='Verwijder '+s.name;
      remove.onclick=()=>{
        modal('Kleur verwijderen?','<div class="stack"><p>Je verwijdert '+esc(s.name)+' van de kleurenkaart.</p><div class="actions"><button class="pill outline">Annuleren</button><button class="pill primary">Verwijderen</button></div></div>');
        $('dialog .outline').onclick=manager;
        $('dialog .primary').onclick=async()=>{
          try{setAccount(await api('colors/'+s.id,'DELETE'));manager()}catch(e){warn(e.message)}
        };
      };
      row.firstChild.insertAdjacentHTML('beforeend',icon('edit',17));
      row.append(remove);list.append(row);
    }
  }
  function colorForm(s){
    modal(s?'Kleur wijzigen':'Kleur toevoegen','<form class="stack"><label>Kleurnaam<input required maxlength="70" name="name" placeholder="Bijv. Rose Velvet" value="'+esc(s?.name||'')+'"></label><label>Merk en nummer (optioneel)<input maxlength="60" name="ref" placeholder="Bijv. Gel 124" value="'+esc(s?.ref||'')+'"></label><fieldset><legend>Kleur</legend>'+colorPicker(s?.hex||'#892341')+'</fieldset><div class="actions"><button type="button" class="pill outline">Terug</button><button type="submit" class="pill primary">Kleur opslaan</button></div></form>');
    syncPicker();$('dialog .outline').onclick=manager;
    handle($('dialog form'),async data=>{
      if(!s&&account.colors.some(c=>c.name===data.name.trim()&&c.ref===data.ref.trim()))throw Error('Deze kleur bestaat al. Kies de kleur in de lijst om deze aan te passen.');
      setAccount(s?await api('colors/'+s.id,'PUT',data):await api('colors','POST',{colors:[data]}));manager();
    });
  }
  function bulk(){
    modal('Kleuren importeren','<form class="stack"><p>Plak één kleur per regel met de naam, hexcode en eventueel het merk of nummer. Je kunt ook uit een spreadsheet plakken. Bij dezelfde naam én hetzelfde nummer wordt de kleur bijgewerkt.</p><label>Maximaal 5.000 regels per import<textarea name="text" required placeholder="Blush, #F5CBC8, B12&#10;Rose Velvet, #892341, B13"></textarea></label><div class="actions"><button class="pill outline" type="button">Terug</button><button type="submit" class="pill primary">Importeren</button></div></form>');
    $('dialog .outline').onclick=manager;
    handle($('dialog form'),async data=>{
      const colors=rows(data.text);setAccount(await api('colors','POST',{colors}));manager();
    });
  }
  function paletteRow(s,click){
    const row=document.createElement('div');row.className='item';
    row.innerHTML='<button><span class="swatch large" style="--clr:'+esc(s.hex)+'"></span><span class="label">'+esc(s.name)+'<span class="sub">'+esc([s.ref,s.hex].filter(Boolean).join(' · '))+'</span></span></button>';
    row.firstChild.onclick=click;return row;
  }
  function colors(tab='all'){
    const n=active();
    modal('Kleuren','<div class="tabs"><button id="all">Alle kleuren</button><button id="custom">Eigen kleur</button><button id="salon">Van salon</button></div><div class="stack" id="color-view"></div>');
    for(const id of ['all','custom','salon']){
      $('#'+id).classList.toggle('active',id===tab);$('#'+id).onclick=()=>colors(id);
    }
    const panel=$('#color-view');
    if(tab==='all'){
      panel.innerHTML='<div id="color-list"></div><button id="restore" class="link">Originele ontwerpkleur gebruiken</button>';
      allColors.forEach(s=>$('#color-list').append(swatch(s,n.hex===s.hex,applyColor)));
      $('#restore').onclick=()=>applyColor({hex:designs[n.id].hex,original:true});
    }else if(tab==='custom'){
      panel.innerHTML='<form class="stack"><p>Kies een kleur of vul een hexcode in.</p>'+colorPicker(n.hex)+'<button type="submit" class="pill primary">Kleur gebruiken</button></form>';
      syncPicker();handle($('dialog form'),({hex})=>applyColor({name:'Eigen kleur',hex:hex.toUpperCase()}));
    }else{
      const p=chosen||account;
      panel.innerHTML='<form class="row"><input type="text" required name="code" aria-label="Saloncode" placeholder="Saloncode of link"><button class="pill outline" type="submit">Ophalen</button></form>';
      handle($('dialog form'),async({code})=>{await connect(codestr(code));colors('salon')});
      if(!p)panel.insertAdjacentHTML('beforeend','<p>Vraag je nagelstylist om een saloncode om uit de beschikbare kleuren te kiezen.</p>');
      else{
        panel.insertAdjacentHTML('beforeend','<h3>'+esc(p.name)+'</h3><input type="search" id="search-colors" placeholder="Zoek op naam of nummer"><div id="shop-list"></div>');
        const list=$('#shop-list');
        function drawList(){
          const q=$('#search-colors').value.toLowerCase();
          list.replaceChildren();
          for(const s of p.colors)if([s.name,s.ref,s.hex].join(' ').toLowerCase().includes(q))list.append(paletteRow(s,()=>applyColor(s)));
          if(!list.children.length)list.innerHTML='<p>Geen kleuren gevonden.</p>';
        }
        $('#search-colors').oninput=drawList;drawList();
      }
    }
  }
  function visits(current){
    const visit=codestr(new URL(location.href).searchParams.get('bezoek')||'');
    if(visit)save('salon',visit);
    function destination(action){
      const code=visit||chosen?.code||read('salon','')||account?.code||'';
      modal(action==='boek'?'Afspraak maken':'Stuur naar stylist','<form class="stack" id="choose-salon">'+
        '<label>Saloncode of link<input name="code" required placeholder="Vraag de code aan je salon" value="'+esc(code)+'"></label>'+
        '<p>Je kunt je ontwerp van beide handen meesturen. Je eigen foto en camerabeeld blijven privé.</p>'+
        '<button class="pill primary" type="submit">Verder naar salon</button>'+
        '<a class="link" href="'+(onPages?salonHost:'')+'/salon.html?afspraken">Mijn afspraken</a></form>');
      handle($('#choose-salon'),async data=>{
        const code=codestr(data.code);
        if(!code)throw Error('Vul de saloncode of de link van je salon in.');
        save('salon',code);
        const url=new URL('/salon.html',onPages?salonHost:location.origin);
        url.searchParams.set('code',code);url.searchParams.set('actie',action);
        url.hash='set='+btoa(JSON.stringify(current()));location.assign(url);
      });
    }
    $('#visit-salon').onclick=()=>destination('boek');
    $('#send-salon').onclick=()=>destination('stuur');
  }
  return {colors,session,visits};
}
