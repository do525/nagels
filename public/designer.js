import {$,dialog,modal,toast,swatch,read,save} from './ui.js';
import {studioColors,swatches,fingers,hands,asNail,colorName,designs} from './catalog.js';
import {marineColors,marineTitle} from './marine.js';
import {shapes,lengths,shapeFor,lengthFor,lengthScale} from './shapes.js';
import {paint,paintSample,placeCharm,fitCharms} from './polish.js';
import {patterns,charms,cleanArt,patternLimit,charmLimit} from './art-data.js';
import {drawCharm} from './artwork.js';
import {icon} from './icons.js';

const palette=[...studioColors.slice(0,5),swatches[4],swatches[5],studioColors[7],swatches[7],swatches[8],swatches[9],studioColors[9],swatches[35],swatches[59],...marineColors];
const marineInk=id=>[36,37,39].includes(id)?'#0C2259':[42,44].includes(id)?'#586E8D':[45,47].includes(id)?'#FFFDF4':'#D4A250';
const tabs=['Basis','Patronen','Charms','Bewaard'];
const positions=[[50,102],[50,68],[50,136],[26,119],[74,119],[50,164],[25,88],[75,88],[50,34],[25,145],
  [75,145],[29,55],[71,55],[12,105],[88,105],[38,16],[63,16],[35,170],[66,170],[50,84]];
const blank=()=>({patterns:[],charms:[]});
function draft(n){
  const copy={...asNail(n.id,n.hex,shapeFor(n).id,lengthFor(n).id),custom:true,art:cleanArt(n.art)||blank()};
  if(n.scan)copy.scan=n.scan;
  if(n.edition)copy.edition=n.edition;else delete copy.edition;
  if(n.name)copy.name=n.name;
  if(n.ref)copy.ref=n.ref;
  return copy;
}

export function initDesigner(state,active,edit){
  $('#open-designer').onclick=()=>{
    let finger=state.finger<0?2:state.finger,side=state.side;
    const set=structuredClone(state.set);
    let patternGroup=0,charmGroup=0,repeat=false,inkChosen=false,stampInk='#812F39';
    let nail=draft(active()),tab=0,layer=nail.art.patterns.length-1,selected=nail.art.charms.length-1;
    let base=nail.id,initial=JSON.stringify(nail);
    let ink=nail.art.patterns[layer]?.[1]||(nail.hex==='#FFF6E7'?'#812F39':'#FFF6E7');
    const setGroups=()=>{
      patternGroup=nail.art.patterns.some(([id])=>id>=36)?3:0;
      charmGroup=nail.art.charms.some(([id])=>id>=48)?6:0;
    };
    setGroups();
    const saved=read('creations',[]);
    modal('Nagelstudio',`
      <div id="designer">
        <div class="art-set">
          <select id="art-hand" aria-label="Hand">${hands.map((h,i)=>'<option value="'+i+'">'+h+'</option>').join('')}</select>
          <div id="art-fingers" role="group" aria-label="Vinger bewerken"></div>
        </div>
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
            <option value="one">Mijn wijzigingen</option>
            <option value="hand">Deze nagel op 5</option><option value="all">Deze nagel op 10</option>
          </select>
          <button id="art-apply" class="pill primary">Toepassen</button>
        </div>
      </div>`,true);
    const root=$('#designer'),options=$('#art-options'),canvas=$('#art-nail'),context=canvas.getContext('2d');
    const message=text=>$('#art-message').textContent=text;
    const buttons=[...root.querySelectorAll('.art-tabs button')];
    const value=()=>{
      const result=structuredClone(nail);
      if(!designs[result.id].edition)delete result.edition;
      if(!result.art.patterns.length&&!result.art.charms.length)delete result.art;
      return result;
    };
    dialog.addEventListener('close',()=>root.remove(),{once:true});
    function remember(){
      if(JSON.stringify(nail)!==initial)set[side][finger]=value();
    }
    const hand=$('#art-hand'),strip=$('#art-fingers');
    hand.value=side;
    hand.onchange=()=>switchNail(Number(hand.value),finger);
    function switchNail(s,i){
      remember();
      side=s;finger=i;
      nail=draft(set[s][i]);base=nail.id;initial=JSON.stringify(nail);
      inkChosen=false;layer=nail.art.patterns.length-1;selected=nail.art.charms.length-1;
      ink=nail.art.patterns[layer]?.[1]||ink;repeat=false;
      $('#art-scope').value='one';
      setGroups();showHand();refresh();
    }
    function showHand(){
      strip.replaceChildren();
      fingers.forEach((name,i)=>{
        const b=button(strip,'',()=>switchNail(side,i),finger===i);
        b.title=b.ariaLabel=name;b.style.order=side?4-i:i;
        sample(b,set[side][i]);
        const label=document.createElement('span');label.textContent=name;b.append(label);
      });
    }
    function preview(){
      paintSample(strip.children[finger].firstChild,nail,side);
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
      $('#art-caption').textContent=shapeFor(nail).name+' · '+lengthFor(nail).name+' · '+(nail.scan?'Fotoscan':nail.name||colorName(nail.hex));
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
      if(nail.scan){
        button($('#art-base'),'Fotodetails verwijderen',()=>{delete nail.scan;base=nail.id=0;refresh()});
        $('#art-base').append('Een basiskleur vervangt de foto.');
      }else if(base){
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
        const scanned=nail.scan;
        if(scanned){delete nail.scan;base=nail.id=0}
        nail.hex=color.hex;delete nail.name;delete nail.ref;
        if(scanned)refresh();else{preview();samples()}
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
        <div id="art-layers"></div><div class="art-groups" id="pattern-group"></div><div id="art-patterns" class="art-grid"></div>
        <p>Tik nogmaals op een patroon om het weg te halen.</p>`;
      layers.forEach(([id,color],i)=>{
        const b=button($('#art-layers'),patterns[id],()=>{layer=i;ink=color;patternGroup=Math.floor(id/12);refresh()},layer===i);
        b.style.setProperty('--dot',color);
      });
      ['Klassiek','Lijnwerk','Vormen & prints',marineTitle].forEach((label,i)=>
        button($('#pattern-group'),label,()=>{patternGroup=i;refresh()},patternGroup===i));
      const grid=$('#art-patterns');
      function thumbnails(){
        grid.replaceChildren();
        patterns.forEach((name,id)=>{
          if(Math.floor(id/12)!==patternGroup)return;
          const index=layers.findIndex(p=>p[0]===id);
          const color=id>=36&&!inkChosen?marineInk(id):ink;
          const b=button(grid,name,()=>{
            if(index>=0){
              layers.splice(index,1);layer=layers.length-1;
              if(layer>=0)ink=layers[layer][1];
            }else{
              if(layers.length>=patternLimit)return message('Haal eerst een patroon weg om een ander toe te voegen.');
              ink=color;inkChosen=false;layer=layers.push([id,ink])-1;
            }
            refresh();
          },index>=0);
          sample(b,{...nail,art:{patterns:[layers[index]||[id,color]],charms:[]}});
        });
      }
      colorPicker(ink,color=>{
        ink=color.hex;inkChosen=!layers[layer];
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
        <div class="art-groups" id="charm-group"></div>
        <div id="art-charms" class="art-grid"></div>
        <div class="art-label">${current?'<button class="link" id="art-detail">Grootte en draaihoek</button>':'<strong>Kies een versiering</strong>'}<span>${list.length} / ${charmLimit}</span></div>
        <p>${current?'Tik of sleep op de nagel om te verplaatsen.':'Kies hierboven een detail en sleep het op zijn plek.'}</p>
        ${current?`<div class="art-adjust">
          <select aria-label="Versiering" id="art-piece"></select>
          ${current[0]>=32?'<input id="stamp-ink" type="color" aria-label="Kleur versiering">':''}
          <button class="link" id="art-copy">Kopie</button>
          <button class="link" id="art-remove">Verwijder</button>
        </div>
        <label class="art-size">Grootte <input id="art-size" type="range" min="2" max="22" value="${current[3]}"></label>
        <label class="art-size">Draaien <input id="art-angle" type="range" min="-180" max="180" value="${current[4]||0}"></label>
        <label class="art-repeat"><input id="art-stamp" type="checkbox" ${repeat?'checked':''}> Bij elke tik dezelfde versiering plaatsen</label>`:''}`;
      ['Mix','Parels','Stenen','Sieraden','Vormen','Lijntjes',marineTitle].forEach((label,i)=>
        button($('#charm-group'),label,()=>{charmGroup=i;refresh()},charmGroup===i));
      function add(item){
        if(list.length>=charmLimit)return full();
        const point=positions.find(([x,y])=>list.every(([,u,v,r])=>Math.hypot(u-x,v-y)>r+item[3]-1))||positions[list.length%positions.length];
        [item[1],item[2]]=point;
        selected=list.push(item)-1;
        fitCharms(nail);refresh();
      }
      charms.forEach((name,id)=>{
        if(Math.floor(id/8)!==charmGroup)return;
        const shade=id>=48?(id>=51&&id<=53?'#586E8D':'#D4A250'):stampInk;
        const radius=id>=48?[5,8,7,12,14,18,8,20][id-48]:id>=40?20:11;
        const b=button($('#art-charms'),name,()=>add(id>=32?[id,0,0,radius,0,shade]:[id,0,0,10]),current?.[0]===id);
        const cv=document.createElement('canvas');cv.width=cv.height=80;
        const c=cv.getContext('2d');c.scale(2,2);drawCharm(c,[id,20,20,14,0,shade]);b.prepend(cv);
      });
      if(!current)return;
      $('#art-detail').onclick=()=>{
        options.scrollTop=options.scrollHeight;
        $('#art-size').focus({preventScroll:true});
      };
      const picker=$('#art-piece');
      list.forEach(([id],i)=>picker.add(new Option((i+1)+' · '+charms[id],i)));
      picker.value=selected;
      picker.onchange=()=>{selected=Number(picker.value);refresh()};
      $('#art-remove').onclick=()=>{list.splice(selected,1);selected=list.length-1;refresh()};
      $('#art-copy').onclick=()=>add([...current]);
      $('#art-size').oninput=e=>{current[3]=Number(e.target.value);fitCharms(nail);preview()};
      $('#art-angle').oninput=e=>{current[4]=Number(e.target.value);preview()};
      $('#art-stamp').onchange=e=>repeat=e.target.checked;
      if($('#stamp-ink')){
        $('#stamp-ink').value=current[5]||stampInk;
        $('#stamp-ink').oninput=e=>{
          stampInk=e.target.value.toUpperCase();current[4]??=0;current[5]=stampInk;preview();
        };
        $('#stamp-ink').onchange=refresh;
      }
    }
    function full(){message('Maximaal '+charmLimit+' details per nagel. Verwijder er eerst eentje.')}
    const coords=e=>{
      const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width;
      return [(side?1-x:x)*100,(e.clientY-rect.top)/rect.height*190];
    };
    canvas.onpointerdown=e=>{
      if(!e.isPrimary||tab!==2||selected<0)return;
      const [x,y]=coords(e),list=nail.art.charms;
      const found=list.findLastIndex(([,u,v,r])=>Math.hypot(u-x,(v-y)*lengthScale(nail))<r+5);
      if(repeat){
        if(list.length>=charmLimit)return full();
        selected=list.push([...list[selected]])-1;
        placeCharm(nail,list[selected],x,y);
      }else if(found!==-1)selected=found;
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
          ink=nail.art.patterns[layer]?.[1]||'#FFF6E7';setGroups();switchTab(0);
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
      remember();
      edit(()=>{
        state.set=set.map((row,s)=>row.map(old=>
          scope==='all'||(side===s&&scope==='hand')?value():old));
        state.side=side;state.finger=finger;
      });
      dialog.close();window.scrollTo(0,0);
      toast(scope==='all'?'Ontwerp op beide handen aangebracht':scope==='hand'?'Ontwerp op de hele hand aangebracht':'Je set is bijgewerkt');
    };
    showHand();refresh();
  };
}
