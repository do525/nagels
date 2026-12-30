import {$,dialog,modal,toast,swatch,read,save} from './ui.js';
import {studioColors,swatches,fingers,hands,asNail,colorName,designs} from './catalog.js';
import {shapes,lengths,shapeFor,lengthFor,lengthScale} from './shapes.js';
import {paint,paintSample,placeCharm,fitCharms} from './polish.js';
import {patterns,charms,cleanArt,patternLimit,charmLimit} from './art-data.js';
import {drawCharm} from './artwork.js';
import {icon} from './icons.js';

const palette=[...studioColors.slice(0,5),swatches[4],swatches[5],studioColors[7],swatches[7],swatches[8],swatches[9],studioColors[9],swatches[35],swatches[59]];
const tabs=['Basis','Patronen','Charms','Bewaard'];
const positions=[[50,102],[50,68],[50,136],[26,119],[74,119],[50,164]];
const blank=()=>({patterns:[],charms:[]});
function draft(n){
  const copy={...asNail(n.id,n.hex,shapeFor(n).id,lengthFor(n).id),custom:true,art:cleanArt(n.art)||blank()};
  if(n.name)copy.name=n.name;
  if(n.ref)copy.ref=n.ref;
  return copy;
}

export function initDesigner(state,active,edit){
  $('#open-designer').onclick=()=>{
    const finger=state.finger,side=state.side;
    let nail=draft(active()),tab=0,layer=nail.art.patterns.length-1,selected=nail.art.charms.length-1;
    let base=nail.id;
    let ink=nail.art.patterns[layer]?.[1]||(nail.hex==='#FFF6E7'?'#812F39':'#FFF6E7');
    const saved=read('creations',[]);
    modal('Nagelstudio',`
      <div id="designer">
        <div class="art-work">
          <div class="art-stage">
            <div class="art-paper"><canvas id="art-nail" width="200" height="380" aria-label="Voorbeeld van je nagel"></canvas></div>
            <span id="art-caption"></span>
          </div>
          <div class="art-tools">
            <div class="art-tabs" role="group" aria-label="Nagel bewerken">${tabs.map(t=>'<button>'+t+'</button>').join('')}</div>
            <div id="art-options"></div>
            <div id="art-message" role="status"></div>
          </div>
        </div>
        <div class="art-footer">
          <button id="art-keep" class="pill outline" title="Bewaar deze nagel op dit apparaat" aria-label="Nagel bewaren">${icon('bookmark',17)}<span>Nagel bewaren</span></button>
          <select id="art-scope" aria-label="Waar wil je het ontwerp aanbrengen?">
            ${finger>=0?'<option value="one">'+fingers[finger]+'</option>':''}
            <option value="hand">${hands[side]} · 5</option><option value="all">Beide handen · 10</option>
          </select>
          <button id="art-apply" class="pill primary">Toepassen</button>
        </div>
      </div>`,true);
    const root=$('#designer'),options=$('#art-options'),canvas=$('#art-nail'),context=canvas.getContext('2d');
    const message=text=>$('#art-message').textContent=text;
    const buttons=[...root.querySelectorAll('.art-tabs button')];
    const value=()=>{
      const result=structuredClone(nail);
      if(!result.art.patterns.length&&!result.art.charms.length)delete result.art;
      return result;
    };
    dialog.addEventListener('close',()=>root.remove(),{once:true});
    function preview(){
      const scale=lengthScale(nail);
      canvas.style.setProperty('--scale',scale);
      canvas.style.transform=side?'scaleX(-1)':'';
      canvas.classList.toggle('movable',tab===2&&selected>=0);
      context.clearRect(0,0,200,380);
      context.drawImage(paint(nail),0,0);
      const charm=nail.art.charms[selected];
      if(tab===2&&charm){
        const [,x,y,r]=charm;
        context.save();context.beginPath();context.ellipse(2*x,2*y,2*r+7,(2*r+7)/scale,0,0,2*Math.PI);
        context.strokeStyle='#5e1837a8';context.lineWidth=3;context.stroke();
        context.strokeStyle='white';context.lineWidth=2;context.setLineDash([6,4]);context.stroke();context.restore();
      }
      $('#art-caption').textContent=shapeFor(nail).name+' · '+lengthFor(nail).name+' · '+(nail.name||colorName(nail.hex));
    }
    function button(container,label,fn,pressed){
      const b=document.createElement('button');
      b.textContent=label;b.onclick=fn;
      if(pressed!==undefined)b.setAttribute('aria-pressed',pressed);
      container.append(b);
      return b;
    }
    function sample(b,n){
      const cv=document.createElement('canvas');cv.width=86;cv.height=163;
      cv.ariaHidden='true';paintSample(cv,n,side);b.prepend(cv);
    }
    function colorPicker(hex,onChange){
      const colors=$('#art-colors'),custom=$('#art-custom');
      const setColor=color=>{
        const current=color.hex.toUpperCase();
        custom.value=current;
        for(const b of colors.children)b.setAttribute('aria-pressed',b.dataset.hex===current);
        onChange(color);
      };
      for(const color of palette){
        const b=swatch(color,false,setColor);
        b.dataset.hex=color.hex;b.setAttribute('aria-pressed',hex===color.hex);colors.append(b);
      }
      custom.value=hex;
      custom.oninput=()=>setColor({hex:custom.value.toUpperCase()});
    }
    function basics(){
      options.innerHTML=`
        <div id="art-base"></div>
        <div class="art-label"><strong>${nail.id?'Kleur ontwerp':'Basiskleur'}</strong><label>Eigen kleur <input id="art-custom" type="color"></label></div>
        <div id="art-colors"></div>
        <strong>Lengte</strong><div id="art-lengths" class="art-grid"></div>
        <strong>Vorm</strong><div id="art-shapes" class="art-grid"></div>`;
      if(base){
        const group=$('#art-base');
        button(group,'Effen basis',()=>{nail.id=0;refresh()},nail.id===0);
        button(group,designs[base].name,()=>{nail.id=base;refresh()},nail.id===base);
      }
      const samples=()=>{
        $('#art-shapes').replaceChildren();
        for(const s of shapes){
          const b=button($('#art-shapes'),s.name,()=>{nail.shape=s.id;fitCharms(nail);refresh()},s.id===nail.shape);
          sample(b,{...nail,shape:s.id});
        }
      };
      colorPicker(nail.hex,color=>{
        nail.hex=color.hex;delete nail.name;delete nail.ref;
        preview();samples();
      });
      for(const l of lengths)button($('#art-lengths'),l.name,()=>{nail.length=l.id;fitCharms(nail);refresh()},l.id===nail.length);
      samples();
    }
    function motifs(){
      const layers=nail.art.patterns;
      options.innerHTML=`
        <div class="art-label"><strong>Patroonkleur</strong><label>Eigen kleur <input id="art-custom" type="color"></label></div>
        <div id="art-colors"></div>
        <div class="art-label"><strong>Combineer tot ${patternLimit} patronen</strong><span>${layers.length} / ${patternLimit}</span></div>
        <div id="art-layers"></div><div id="art-patterns" class="art-grid"></div>
        <p>Tik nogmaals op een patroon om het weg te halen.</p>`;
      layers.forEach(([id,color],i)=>{
        const b=button($('#art-layers'),patterns[id],()=>{layer=i;ink=color;refresh()},layer===i);
        b.style.setProperty('--dot',color);
      });
      const grid=$('#art-patterns');
      function thumbnails(){
        grid.replaceChildren();
        patterns.forEach((name,id)=>{
          const index=layers.findIndex(p=>p[0]===id);
          const b=button(grid,name,()=>{
            if(index>=0){
              layers.splice(index,1);layer=layers.length-1;
              if(layer>=0)ink=layers[layer][1];
            }else{
              if(layers.length>=patternLimit)return message('Haal eerst een patroon weg om een ander toe te voegen.');
              layer=layers.push([id,ink])-1;
            }
            refresh();
          },index>=0);
          sample(b,{...nail,art:{patterns:[layers[index]||[id,ink]],charms:[]}});
        });
      }
      colorPicker(ink,color=>{
        ink=color.hex;
        if(layers[layer]){
          layers[layer][1]=ink;
          $('#art-layers').children[layer].style.setProperty('--dot',ink);
        }
        preview();thumbnails();
      });
      thumbnails();
    }
    function ornaments(){
      const list=nail.art.charms,current=list[selected];
      options.innerHTML=`
        <div class="art-label"><strong>Kies een charm</strong><span>${list.length} / ${charmLimit}</span></div>
        <div id="art-charms" class="art-grid"></div>
        <p>Tik op een charm en sleep hem op de nagel naar de juiste plek.</p>
        <div id="art-pieces"></div>
        ${current?`<div class="art-label"><strong>${charms[current[0]]}</strong><button class="link" id="art-remove">Verwijderen</button></div>
        <label class="art-size">Grootte <input id="art-size" type="range" min="5" max="18" value="${current[3]}"></label>`:''}`;
      charms.forEach((name,id)=>{
        const b=button($('#art-charms'),name,()=>{
          if(list.length>=charmLimit)return message('Je kunt tot zes charms plaatsen. Verwijder er eerst eentje.');
          const place=positions.find(([x,y])=>list.every(([,u,v,r])=>Math.hypot(u-x,v-y)>r+10))||positions[list.length];
          selected=list.push([id,...place,10])-1;
          fitCharms(nail);refresh();
        });
        const cv=document.createElement('canvas');cv.width=cv.height=80;
        const c=cv.getContext('2d');c.scale(2,2);drawCharm(c,[id,20,20,14]);b.prepend(cv);
      });
      list.forEach(([id],i)=>button($('#art-pieces'),(i+1)+' · '+charms[id],()=>{selected=i;refresh()},i===selected));
      if(!current)return;
      $('#art-remove').onclick=()=>{list.splice(selected,1);selected=list.length-1;refresh()};
      $('#art-size').oninput=e=>{current[3]=Number(e.target.value);fitCharms(nail);preview()};
    }
    const coords=e=>{
      const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width;
      return [(side?1-x:x)*100,(e.clientY-rect.top)/rect.height*190];
    };
    canvas.onpointerdown=e=>{
      if(!e.isPrimary||tab!==2||selected<0)return;
      const [x,y]=coords(e),list=nail.art.charms;
      const found=list.findLastIndex(([,u,v,r])=>Math.hypot(u-x,(v-y)*lengthScale(nail))<r+5);
      if(found!==-1)selected=found;
      else placeCharm(nail,list[selected],x,y);
      canvas.setPointerCapture(e.pointerId);refresh();
    };
    canvas.onpointermove=e=>{
      if(!canvas.hasPointerCapture(e.pointerId)||!nail.art.charms[selected])return;
      placeCharm(nail,nail.art.charms[selected],...coords(e));preview();
    };
    canvas.onkeydown=e=>{
      const d={ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-2],ArrowDown:[0,2]}[e.key];
      if(!d||tab!==2||selected<0)return;
      e.preventDefault();
      const charm=nail.art.charms[selected];
      placeCharm(nail,charm,charm[1]+(side?-1:1)*d[0],charm[2]+d[1]);preview();
    };
    function collection(){
      options.innerHTML='<p>Met het bladwijzertje bewaar je een nagel op dit apparaat. Tik op een bewaarde nagel om ermee verder te gaan.</p><div id="art-collection" class="art-grid"></div>';
      saved.forEach((item,i)=>{
        const box=document.createElement('div');
        const b=button(box,'Nagel '+(i+1),()=>{
          nail=draft(item);base=nail.id;layer=nail.art.patterns.length-1;selected=nail.art.charms.length-1;
          ink=nail.art.patterns[layer]?.[1]||'#FFF6E7';switchTab(0);
        });
        sample(b,item);
        const del=button(box,'Verwijder',()=>{
          const next=saved.filter((_,index)=>index!==i);
          if(save('creations',next)){saved.splice(i,1);refresh()}
        });
        del.className='link';del.ariaLabel='Verwijder nagel '+(i+1);
        $('#art-collection').append(box);
      });
    }
    function refresh(){
      message('');
      const top=options.scrollTop;
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===tab));
      canvas.tabIndex=tab===2&&selected>=0?0:-1;
      [basics,motifs,ornaments,collection][tab]();
      options.scrollTop=top;
      preview();
    }
    function switchTab(i){tab=i;options.scrollTop=0;refresh()}
    buttons.forEach((b,i)=>b.onclick=()=>switchTab(i));
    $('#art-keep').onclick=()=>{
      const item=value();
      if(saved.some(n=>JSON.stringify(n)===JSON.stringify(item)))return message('Deze nagel staat al bij Bewaard.');
      if(!save('creations',[item,...saved]))return message('Er is te weinig ruimte op dit apparaat.');
      saved.unshift(item);
      if(tab===3)refresh();
      message('Nagel opgeslagen bij Bewaard op dit apparaat.');
    };
    $('#art-apply').onclick=()=>{
      const scope=$('#art-scope').value;
      edit(()=>state.set=state.set.map((hand,s)=>hand.map((old,i)=>
        (scope==='all'||(side===s&&(scope==='hand'||i===finger)))?value():old)));
      dialog.close();window.scrollTo(0,0);
      toast(scope==='all'?'Ontwerp op beide handen aangebracht':scope==='hand'?'Ontwerp op de hele hand aangebracht':'Ontwerp op je '+fingers[finger].toLowerCase()+' aangebracht');
    };
    refresh();
  };
}
