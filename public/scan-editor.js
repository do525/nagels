import {$,esc} from './ui.js';
import {fingers} from './catalog.js';
import {fit} from './preview.js';
import {polishFrom} from './inspiration.js';
import {sampleNail} from './scan.js';

export function scanEditor(image,places,result,onChange){
  const frame=fit(image),holder=$('#scan-map'),toggle=$('#scan-tune');
  const controls=$('#scan-controls'),detail=$('#use-scan'),labels=$('#scan-fingers');
  const match=result.options[0],original=structuredClone(match.nails);
  const regions=Array.from({length:5},(_,i)=>places?.[i]?{...places[i]}:null);
  const scans=Array(5).fill(null),targets=[];
  let active=0,expanded=false,move=null;
  const toFrame=e=>{
    const rect=holder.getBoundingClientRect();
    return {x:frame.x+(e.clientX-rect.left)*frame.w/rect.width,y:frame.y+(e.clientY-rect.top)*frame.h/rect.height};
  };
  function update(){
    const count=scans.filter(Boolean).length;
    $('#scan-count').textContent=count?count+' van 5 nagels gescand':'Geen duidelijke nagels gevonden';
    $('#scan-info').textContent=count?'Controleer de markeringen. Je kunt elke nagel bijstellen.':'Gebruik het kleurenpalet of wijs zelf de nagels aan.';
    $('#scan-use').hidden=!count;
    $('#scan-warning').hidden=!(count&&detail.checked);
    match.nails=original.map((fallback,i)=>{
      const sample=scans[i];
      if(!sample)return fallback;
      return {...sample.match,...(detail.checked?{scan:sample.scan}:{})};
    });
    if(!result.hand)match.name=count?'Fotomatch':'Kleurenmix';
    $('#photo-styles button').textContent=match.name;
    onChange();
  }
  function mark(i){
    const p=regions[i],target=targets[i];
    target.hidden=!p;
    const label=labels.children[i];
    label.setAttribute('aria-pressed',active===i);
    label.classList.toggle('scanned',!!scans[i]);
    if(!p)return;
    target.classList.toggle('editing',i===active&&expanded);
    target.classList.toggle('outside',!scans[i]);
    Object.assign(target.style,{left:(p.x-frame.x)/frame.w*100+'%',top:(p.y-frame.y)/frame.h*100+'%',
      width:p.w/frame.w*100+'%',height:p.h/frame.h*100+'%',transform:'translate(-50%,-50%) rotate('+p.a+'rad)'});
  }
  function read(i){
    const p=regions[i];
    scans[i]=null;
    if(p){
      const {scan,pixels}=sampleNail(image,frame,p);
      const n=scan&&polishFrom(pixels);
      if(n)scans[i]={scan,match:n};
    }
    mark(i);
  }
  function zoom(){
    if(!expanded||!regions[active])return;
    const cv=$('#scan-closeup'),g=cv.getContext('2d'),p=regions[active];
    g.clearRect(0,0,cv.width,cv.height);g.save();
    g.translate(cv.width/2,cv.height/2);g.scale(cv.width/p.w,cv.height/p.h);g.rotate(-p.a);
    g.drawImage(image,frame.x-p.x,frame.y-p.y,frame.w,frame.h);
    g.restore();
  }
  function select(i){
    active=i;
    regions.forEach((_,j)=>mark(j));
    const p=regions[i];
    $('#scan-clear').hidden=$('#scan-sliders').hidden=!p;
    $('#scan-tip').textContent=!p?'Tik op de '+fingers[i].toLowerCase()+' in de foto.':!scans[i]?'Plaats de hele markering binnen de foto.':'Sleep de rand op de nagel. De witte stip hoort bij de top.';
    if(!p)return;
    zoom();
    for(const slider of controls.querySelectorAll('input')){
      const k=slider.dataset.axis;
      slider.value=k==='a'?p.a*180/Math.PI:p[k];
    }
  }
  function expand(show){
    holder.style.maxWidth=((show?300:198)*image.width/image.height)+'px';
    expanded=show;controls.hidden=!show;
    toggle.textContent=show?'Klaar met bijstellen':regions.some(Boolean)?'Scan bijstellen':'Nagels aanwijzen';
    toggle.setAttribute('aria-expanded',show);
    select(active);
  }
  fingers.forEach((name,i)=>{
    const target=document.createElement('span');target.className='scan-point';target.dataset.index=i;
    holder.append(target);targets.push(target);
    const b=document.createElement('button');b.textContent=name;b.onclick=()=>select(i);
    labels.append(b);read(i);
  });
  const unit=Math.min(frame.w,frame.h);
  for(const [k,label,low,high] of [['w','Breedte',unit*.012,Math.max(unit*.85,frame.w*.5)],['h','Lengte',unit*.02,frame.h*.95],['a','Hoek',-180,180]]){
    const row=document.createElement('label');
    row.innerHTML=esc(label)+'<input type="range" min="'+low+'" max="'+high+'" step="0.5" data-axis="'+k+'">';
    const input=row.lastChild;
    input.oninput=()=>{
      regions[active][k]=Number(input.value)*(k==='a'?Math.PI/180:1);read(active);select(active);update();
    };
    $('#scan-sliders').append(row);
  }
  holder.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    const hit=e.target.dataset.index;
    if(!expanded){if(hit!==undefined)active=Number(hit);expand(true);return}
    if(hit!==undefined)select(Number(hit));
    const point=toFrame(e);
    if(hit===undefined){
      const previous=regions[active]||regions.find(Boolean);
      regions[active]={w:previous?.w||unit*.105,h:previous?.h||unit*.19,a:previous?.a||0,...point};
      read(active);select(active);update();
    }
    const p=regions[active];
    move={dx:p.x-point.x,dy:p.y-point.y};
    holder.setPointerCapture(e.pointerId);
  };
  holder.onpointermove=e=>{
    if(!move||!holder.hasPointerCapture(e.pointerId))return;
    const pt=toFrame(e),p=regions[active];
    p.x=Math.max(frame.x,Math.min(frame.x+frame.w,pt.x+move.dx));
    p.y=Math.max(frame.y,Math.min(frame.y+frame.h,pt.y+move.dy));
    mark(active);zoom();
  };
  holder.onlostpointercapture=()=>{if(move){move=null;read(active);select(active);update()}};
  $('#scan-clear').onclick=()=>{regions[active]=null;read(active);select(active);update()};
  toggle.onclick=()=>expand(!expanded);
  detail.onchange=update;
  expand(false);update();
}
