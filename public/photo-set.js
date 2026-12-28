import {$,dialog,modal} from './ui.js';
import {icon} from './icons.js';
import {hands} from './catalog.js';
import {fitSet} from './sets.js';
import {fit,locateNails,readPhoto} from './preview.js';
import {suggestFromImage} from './inspiration.js';

function thumbnail(image){
  const thumb=document.createElement('canvas'),s=Math.min(1,480/Math.max(image.width,image.height));
  thumb.width=Math.max(1,Math.round(image.width*s));
  thumb.height=Math.max(1,Math.round(image.height*s));
  thumb.getContext('2d').drawImage(image,0,0,thumb.width,thumb.height);
  thumb.ariaLabel='Je voorbeeldfoto';
  return thumb;
}

export function initPhotoSets(state,chooseSet,thumb){
  const file=$('#inspiration-file'),suggestion=$('#photo-suggestion');
  const upload=()=>file.click();
  $('#inspire').onclick=upload;
  function failed(){
    modal('Set uit foto','<div class="stack"><p role="alert">Ik kan geen kleuren uit deze afbeelding halen. Kies een duidelijke foto, bijvoorbeeld een jpg of png.</p><button class="pill primary" id="try-photo">Andere foto kiezen</button></div>');
    $('#try-photo').onclick=upload;
  }
  function present(source,result){
    if(!result)return failed();
    modal('Set uit foto',
      '<div class="stack" id="photo-result">'+
      '<div class="photo-source"><div id="source-thumb"></div><div><h3>'+(result.hand?'Kleuren per nagel':'Kleuren uit je foto')+'</h3><p>'+
      (result.hand?'De kleuren en afwerking zijn geschat op basis van één hand. Je kunt elke nagel nog aanpassen.':'Geen duidelijke hand gevonden. Deze set gebruikt het kleurenpalet van je afbeelding.')+
      '</p><button class="link" id="replace-photo">Andere foto kiezen</button></div></div>'+
      '<div id="photo-styles" role="group" aria-label="Kies een stijl"></div>'+
      '<div id="photo-preview" aria-live="polite"></div>'+
      '<div class="photo-bottom"><label><input id="photo-both" type="checkbox" checked> Beide handen</label>'+
      '<button class="pill primary" id="apply-photo">Set gebruiken</button></div></div>');
    $('#source-thumb').append(source);
    $('#replace-photo').onclick=upload;
    const both=$('#photo-both'),preview=$('#photo-preview');
    let active=0;
    const buttons=result.options.map((option,i)=>{
      const b=document.createElement('button');
      b.textContent=option.name;
      b.onclick=()=>{active=i;draw()};
      $('#photo-styles').append(b);
      return b;
    });
    function draw(){
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===active));
      const option=result.options[active];
      preview.replaceChildren();
      for(const side of both.checked?[0,1]:[state.side]){
        const group=document.createElement('div');
        const nails=fitSet(option,state.set[side]);
        const label=document.createElement('span');
        label.textContent=hands[side];
        group.append(thumb(nails,false,side),label);
        preview.append(group);
      }
    }
    both.onchange=draw;
    $('#apply-photo').onclick=()=>{
      const option=result.options[active];
      chooseSet({...option,name:'Set uit foto'},both.checked);
      window.scrollTo({top:0,behavior:'smooth'});
    };
    // Drop the detached preview and its event handlers when the dialog closes.
    const panel=$('#photo-result');
    dialog.addEventListener('close',()=>panel.remove(),{once:true});
    draw();
  }
  file.onchange=async()=>{
    const selected=file.files[0];file.value='';
    if(!selected)return;
    modal('Set uit foto','<div id="photo-progress" class="stack"><p role="status">Nagels en kleuren zoeken…</p><p>Je foto blijft op dit apparaat.</p></div>');
    const progress=$('#photo-progress');
    const pending=()=>dialog.open&&progress.isConnected;
    let timer;
    try{
      const image=await readPhoto(selected);
      if(!pending())return;
      progress.prepend(thumbnail(image));
      // Even if the recognition model is unavailable, the palette works locally.
      const places=await Promise.race([locateNails(image),new Promise(resolve=>{timer=setTimeout(()=>resolve(null),8000)})]);
      if(pending())present(progress.firstChild,suggestFromImage(image,places,fit(image)));
    }catch{if(pending())failed()}
    finally{clearTimeout(timer);progress.remove()}
  };
  // The try-on tool keeps its own photo and placement controls. Sample the
  // original image, never the nail artwork that is already on the preview.
  return (image,places)=>{
    suggestion.hidden=true;suggestion.onclick=null;suggestion.replaceChildren();
    if(!image)return;
    const result=suggestFromImage(image,places,fit(image));
    if(!result)return;
    suggestion.innerHTML='<span>'+icon('sparkle',18)+'Set uit foto</span><strong>Bekijk set</strong>';
    suggestion.firstChild.after(thumb(fitSet(result.options[0],state.set[state.side]),true,state.side));
    suggestion.onclick=()=>present(thumbnail(image),result);
    suggestion.hidden=false;
  };
}
