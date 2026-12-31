import {paint,nailPath} from './polish.js';
import {nailBounds,shapeFor,lengthFor} from './shapes.js';
import {fingers,hands} from './catalog.js';
import {icon} from './icons.js';
import {read,save} from './ui.js';
const $=s=>document.querySelector(s);
const preview=$('#preview'),video=$('#webcam'),c=preview.getContext('2d',{alpha:false});
const W=preview.width,H=preview.height;
const hand=new Image();
let handStatus;
async function loadHand(retry=false){
  handStatus='loading';
  const url=new URL('./assets/hand.png',import.meta.url);
  if(retry)url.searchParams.set('retry',Date.now());
  hand.src=url.href;
  // The PNG header supplies naturalWidth before drawImage can draw the pixels.
  try{
    await hand.decode();
    handStatus='ready';
    return true;
  }catch{
    handStatus='error';
    return false;
  }
}
export let handReady=loadHand();
const tones=['#ffe2ce','#efbc98','#cb895e','#945d42','#583122'];
const model=[
  [241,391,49,105,-.26],[409,220,61,121,-.134],[563,139,68,126,-.116],[757,243,62,114,.105],[1028,661,61,146,.585]
].map(([x,y,w,h,a])=>({x,y:y+68,w,h,a}));
const buffers=[];
// The photo has long, bare oval nails. Fill the space underneath the
// polish once per skin tone so a shorter or tapered tip can reveal skin.
// Each curve meets the visible sides of that finger on the studio photo.
const edges=[
  [33,-31,19,25,15,26],[28,-27,14,25,13,29],[29,-26,13,25,11,31],
  [36,-34,18,24,12,31],[22,-11,11,41,9,47]
];
function prepareTips(g){
  const sample=(x,y)=>{
    const p=g.getImageData(Math.round(x),Math.round(y),1,1).data;
    return 'rgb('+p[0]+','+p[1]+','+p[2]+')';
  };
  model.forEach(({x,y,w,h,a},i)=>{
    const [left,x1,y1,x2,y2,right]=edges[i];
    const background=sample(x+Math.sin(a)*h*.57,y-Math.cos(a)*h*.57);
    const skin=(dx,dy)=>sample(x+Math.cos(a)*w*dx-Math.sin(a)*h*(dy-.5),
                               y+Math.sin(a)*w*dx+Math.cos(a)*h*(dy-.5));
    const leftSkin=skin(-.55,left/100+.08);
    const rightSkin=skin(i===4?-.6:.56,i===4?.38:right/100+.1);
    g.save();
    g.translate(x,y);g.rotate(a);g.scale(w/100,h/100);g.translate(0,-50);
    g.beginPath();
    g.moveTo(-51,59);g.lineTo(-51,32);
    g.bezierCurveTo(-47,8,-27,-3,0,-3);
    g.bezierCurveTo(27,-3,48,8,51,32);
    g.lineTo(51,59);g.closePath();g.clip();
    const tip=()=>{g.beginPath();g.moveTo(-51,left);g.bezierCurveTo(x1,y1,x2,y2,51,right)};
    tip();g.lineTo(51,-4);g.lineTo(-51,-4);g.closePath();
    g.fillStyle=background;g.fill();
    tip();
    g.lineTo(51,60);g.lineTo(-51,60);g.closePath();
    const fill=g.createLinearGradient(-50,25,50,25);
    fill.addColorStop(0,leftSkin);fill.addColorStop(.32,leftSkin);fill.addColorStop(1,rightSkin);
    g.fillStyle=fill;g.fill();
    const shade=g.createLinearGradient(-40,16,50,32);
    shade.addColorStop(0,'#fff0d400');shade.addColorStop(.4,'#ffecdb14');
    shade.addColorStop(1,i===4?'#5c240e60':'#752c1700');
    g.fillStyle=shade;g.fill();
    g.restore();
  });
}
function modelImage(t){
  if(buffers[t])return buffers[t];
  const canvas=document.createElement('canvas');
  canvas.width=W;canvas.height=H;
  const g=canvas.getContext('2d',{willReadFrequently:true});
  g.save();g.translate(0,68);g.scale(1,-1);g.drawImage(hand,0,0,W,68,0,0,W,68);g.restore();
  g.drawImage(hand,0,68);
  // Only the built-in model gets a blush backdrop. Use the original
  // lighting for the cast shadows and preserve the highlights on the hand.
  const pic=g.getImageData(0,0,W,H),p=pic.data;
  const gains=[[1.03,1.10,1.15],[1,1,1],[.865,.81,.76],[.664,.562,.538],[.435,.353,.36]][t];
  const blush=[1.078,.945,.971];
  for(let i=0;i<p.length;i+=4){
    const warmth=p[i+1]-p[i+2];
    const skin=Math.max(0,Math.min(1,(warmth-9)/13));
    const light=p[i]*.42+p[i+1]*.58;
    const shadow=Math.max(0,225-light);
    const shine=Math.max(0,(p[i+1]-193)/62)**2;
    for(let j=0;j<3;j++){
      const v=p[i+j];
      const toned=v+(gains[j]-1)*v*(1-shine)+(t===0?11:0);
      const backdrop=light*blush[j]+shadow*(.23-.065*j);
      p[i+j]=backdrop+(toned-backdrop)*skin;
    }
  }
  g.putImageData(pic,0,0);
  prepareTips(g);
  buffers[t]=canvas;
  return canvas;
}
const samplePositions=side=>model.map(p=>side?{...p,x:W-p.x,a:-p.a}:{...p});
function stamp(ctx,nails,places,side,onModel=false){
  places.forEach((place,i)=>{
    const {x,y,w,h,a}=nailBounds(place,nails[i],onModel);
    ctx.save();ctx.translate(x,y);ctx.rotate(a);
    if(side)ctx.scale(-1,1);
    ctx.shadowColor='#46110f50';ctx.shadowBlur=onModel?2.3:3.1;ctx.shadowOffsetY=2;
    if(onModel)ctx.imageSmoothingQuality='high';
    ctx.drawImage(paint(nails[i],onModel?i:-1),-w/2,-h/2,w,h);
    ctx.restore();
  });
}
export function drawModel(ctx,nails,side,skin){
  if(handStatus!=='ready')return false;
  const source=modelImage(skin);
  ctx.save();
  if(side){ctx.translate(W,0);ctx.scale(-1,1)}
  ctx.drawImage(source,0,0);
  ctx.restore();
  stamp(ctx,nails,samplePositions(side),side,true);
  return true;
}
export function fit(source){
  const w=source.videoWidth||source.width,h=source.videoHeight||source.height;
  const ratio=Math.min(W/w,H/h);
  return {x:(W-w*ratio)/2,y:(H-h*ratio)/2,w:w*ratio,h:h*ratio};
}
// Sample a small patch aligned with each distal phalanx. Hand landmarks
// alone describe the bone, so look for the actual outline of the fingertip.
const patch=document.createElement('canvas');
patch.width=120;patch.height=120;
const g=patch.getContext('2d',{willReadFrequently:true});
function contour(src,b,tip,a,w,outer=false,thumbSide=0){
  const scale=(outer?26:36)/w;
  g.resetTransform();
  g.clearRect(0,0,120,120);
  g.translate(60,outer?61:48);g.scale(scale,scale);g.rotate(-a);
  g.drawImage(src,b.x-tip.x,b.y-tip.y,b.w,b.h);
  const data=g.getImageData(0,0,120,120).data;
  const contrast=(x,y,dx,dy)=>{
    const i=4*((y-dy)*120+x-dx),j=4*((y+dy)*120+x+dx);
    if(!data[i+3]||!data[j+3])return 0;
    return Math.hypot(data[i]-data[j],data[i+1]-data[j+1],data[i+2]-data[j+2]);
  };
  if(outer){
    // The thumb and little finger are seen from the side. Search for a curved
    // edge to either side of the landmark instead of assuming it is centred.
    let best=0,offset=0,end=-14;
    const edge=new Float32Array(120*120);
    for(let y=5;y<73;y++)for(let x=3;x<117;x++){
      const i=4*((y-2)*120+x),j=i+1920;
      if(data[i+3]&&data[j+3])edge[120*y+x]=Math.min(1,
        (Math.abs(data[i]-data[j])+Math.abs(data[i+1]-data[j+1])+Math.abs(data[i+2]-data[j+2]))/67);
    }
    for(let y=8;y<=60;y++)for(let x=18;x<=102;x++){
      const k=y*120+x;
      let score=edge[k]+edge[k-3]+edge[k+3]+edge[k+114]+edge[k+126]+edge[k+351]+edge[k+369]+edge[k+708]+edge[k+732];
      if(score<5)continue;
      // Prefer a distinct crown with smooth colour on both sides of the edge.
      score-=(edge[k-600]+edge[k+600]+edge[k-595]+edge[k-605])*.62;
      // The thumb pad casts a second curved edge on its outer side.
      // Prefer the nail on the inward side of the projected thumb.
      if(thumbSide&&(x-60)*thumbSide>5)continue;
      score-=Math.abs(x-60+thumbSide*5)*.035+Math.abs(y-41)*.012;
      if(score>best){best=score;offset=x-60;end=y-61}
    }
    return {offset:offset/scale,end:end/scale};
  }
  const median=arr=>arr.sort((a,b)=>a-b)[Math.floor(arr.length/2)];
  const tips=[];
  for(let x=49;x<=71;x+=2){
    for(let y=9;y<56;y++){
      if(contrast(x,y,0,2)>31&&contrast(x-1,y,0,2)>24){
        tips.push(y+1);break;
      }
    }
  }
  // A patterned background is a poor reference. Only trust an edge shared
  // by a majority of samples across the tip.
  const y0=median(tips);
  const top=tips.filter(y=>Math.abs(y-y0)<7).length>=6?y0:30;
  const centers=[];
  for(let y=top+13;y<=top+39;y+=2){
    let left,right;
    for(let x=20;x<=50;x++)if(contrast(x,y,2,0)>38){left=x+1;break}
    for(let x=100;x>=70;x--)if(contrast(x,y,2,0)>38){right=x-1;break}
    if(right-left>=32&&right-left<=68)centers.push((left+right)/2-60);
  }
  const x0=median(centers);
  const mid=centers.filter(x=>Math.abs(x-x0)<5).length>=4?x0:0;
  return {offset:mid/scale,end:(top-48)/scale};
}
function fromLandmarks(points,src,video=false){
  const b=fit(src);
  const spot=i=>({x:b.x+points[i].x*b.w,y:b.y+points[i].y*b.h});
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  const palm=dist(spot(5),spot(17));
  const handAxis={x:spot(0).x-spot(9).x,y:spot(0).y-spot(9).y};
  const thumbSide=Math.sign((spot(5).x-spot(17).x)*handAxis.y-(spot(5).y-spot(17).y)*handAxis.x);
  return [20,16,12,8,4].map((id,i)=>{
    const tip=spot(id),joint=spot(id-1);
    const base=spot(id-2);
    const axis=Math.atan2(tip.x-joint.x+.23*(joint.x-base.x),joint.y-tip.y+.23*(base.y-joint.y));
    const w=palm*[.131,.163,.18,.164,.166][i];
    const outer=i===0||i===4;
    const {offset,end}=contour(src,b,tip,axis,w,outer,i===4?thumbSide:0);
    if(outer){
      const thumb=i===4;
      const turn=Math.atan2(offset,dist(tip,joint)-end);
      // The video tracker follows the outside of the little finger. Tilt
      // towards the hand and recover the tip lost in the downscaled frame.
      const a=axis+Math.max(-.22,Math.min(.22,turn*.49))+(thumb?thumbSide*.085:video?thumbSide*.04:0);
      const h=Math.max(w*1.35,Math.min(w*(thumb?2.36:2.13),dist(tip,joint)*(thumb?.54:.58)-end*.9));
      const x=tip.x-Math.sin(axis)*end+Math.cos(axis)*offset;
      const y=tip.y+Math.cos(axis)*end+Math.sin(axis)*offset;
      const up=video?w*(thumb?.025:.02):0;
      const inward=video&&thumb?thumbSide*w*.045:0;
      return {x:x-Math.sin(a)*(h*.5-up)-inward*Math.cos(a),
        y:y+Math.cos(a)*(h*.5-up)-inward*Math.sin(a),w,h:h+up,a};
    }
    const a=axis;
    const h=Math.min(w*2.15,Math.max(w*1.4,dist(tip,joint)*.63-end*.78));
    const along=end+h*.47;
    return {x:tip.x-Math.sin(a)*along+Math.cos(a)*offset,y:tip.y+Math.cos(a)*along+Math.sin(a)*offset,w,h,a};
  });
}
// Blend small landmark variations much more than real hand movement.
// Interpolate rotation along the shortest arc when the fingers point down.
function stabilize(next,previous){
  if(!previous.length)return next;
  // Follow motion shared by the hand immediately. Smooth only the residual
  // motion per finger, so the outside nails don't trail a slow translation.
  const shift=key=>next.map((p,i)=>p[key]-previous[i][key]).sort((a,b)=>a-b)[2];
  const dx=shift('x'),dy=shift('y');
  const aligned=next.filter((p,i)=>Math.hypot(p.x-previous[i].x-dx,p.y-previous[i].y-dy)<p.w*.24);
  const moving=aligned.length>=3&&Math.hypot(dx,dy)>next[2].w*.05;
  return next.map((p,i)=>{
    const old={...previous[i]};
    if(moving){old.x+=dx;old.y+=dy}
    const movement=Math.hypot(p.x-old.x,p.y-old.y)/Math.max(old.w,1);
    const turn=Math.atan2(Math.sin(p.a-old.a),Math.cos(p.a-old.a));
    if(movement>1.3||Math.abs(turn)>1.1)return p;
    const follow=Math.min(1,.23+movement*1.9);
    const size=Math.min(.85,.2+Math.abs(p.w-old.w)/old.w*2);
    return {x:old.x+(p.x-old.x)*follow,y:old.y+(p.y-old.y)*follow,
      w:old.w+(p.w-old.w)*size,h:old.h+(p.h-old.h)*size,
      a:old.a+turn*Math.min(1,follow+Math.abs(turn))};
  });
}
async function createTracker(mode){
  const {FilesetResolver,HandLandmarker}=await import('./assets/vision_bundle.mjs');
  const runtime=await FilesetResolver.forVisionTasks(new URL('./assets/wasm',import.meta.url).href);
  return HandLandmarker.createFromOptions(runtime,{
    baseOptions:{modelAssetPath:new URL('./assets/hand_landmarker.task',import.meta.url).href,delegate:'CPU'},
    runningMode:mode,numHands:1,minHandDetectionConfidence:mode==='VIDEO'?.34:.42,
    minHandPresenceConfidence:.4,minTrackingConfidence:.45
  });
}
let loading;
function landmarker(){
  if(!loading)loading=createTracker('IMAGE').catch(e=>{loading=null;throw e});
  return loading;
}
function cameraInput(){
  const buffer=document.createElement('canvas'),size=640;
  buffer.width=buffer.height=size;
  const ctx=buffer.getContext('2d',{alpha:false});
  let padding=0,misses=0;
  return (tracker,frame,time)=>{
    // Keep a consistent field of view while tracking. When detection fails,
    // retry with a margin so closely cropped hands can still be located.
    const scale=(size-padding*2)/Math.max(frame.width,frame.height);
    const w=frame.width*scale,h=frame.height*scale,x=(size-w)/2,y=(size-h)/2;
    ctx.fillStyle='#ccc';ctx.fillRect(0,0,size,size);
    ctx.drawImage(frame,x,y,w,h);
    const points=tracker.detectForVideo(buffer,time).landmarks[0];
    if(!points){
      if(++misses%4===0)padding=padding?0:54;
      return null;
    }
    misses=0;
    return points.map(p=>({x:(p.x*size-x)/w,y:(p.y*size-y)/h}));
  };
}
export async function readPhoto(file){
  const bitmap=await createImageBitmap(file);
  try{
    const img=document.createElement('canvas'),s=Math.min(1,1800/Math.max(bitmap.width,bitmap.height));
    img.width=Math.max(1,Math.round(bitmap.width*s));img.height=Math.max(1,Math.round(bitmap.height*s));
    img.getContext('2d').drawImage(bitmap,0,0,img.width,img.height);
    return img;
  }finally{bitmap.close()}
}
export async function locateNails(img){
  try{
    const tracker=await landmarker();
    let pts=tracker.detect(img).landmarks[0];
    if(!pts){
      // A second pass at a fixed scale helps with tightly cropped manicures.
      // Convert normalized coordinates back before sampling the full-size photo.
      const cv=document.createElement('canvas'),s=640;
      cv.width=cv.height=s;
      const c=cv.getContext('2d');
      const ratio=img.width/img.height;
      const w=s*Math.min(1,ratio*1.1),h=s*Math.min(1,1.1/ratio);
      const x=(s-w)/2,y=(s-h)/2;
      c.fillStyle='#ccc';c.fillRect(0,0,s,s);
      c.drawImage(img,x,y,w,h);
      pts=tracker.detect(cv).landmarks[0]?.map(p=>({x:(p.x*s-x)/w,y:(p.y*s-y)/h}));
    }
    if(pts){
      const positions=fromLandmarks(pts,img);
      if(positions.every(p=>p.w>1&&p.h>1&&Number.isFinite(p.x+p.y+p.a)))return positions;
    }
  }catch{}
  return null;
}
export function initPreview(state,select,notify,refresh,onPhoto){
  let mode='model',places=[],photo=null,media=null,serial=0,frameId,facing='environment',drag=null;
  let liveTracker=null,liveFrame=null;
  let calibrating=false,tracked=[];
  const calibration=read('camera-fit',{})||{};
  const profile=i=>facing+'-'+state.side+'-'+i;
  const limits=[['x','Opzij',-80,80],['y','Omhoog',-90,90],['w','Breedte',60,145],['h','Nagelbed',60,145],['a','Hoek',-40,40]];
  const defaultFit={x:0,y:0,w:100,h:100,a:0};
  function settings(i){
    const data=calibration[profile(i)],fit={...defaultFit};
    for(const [k,,lo,hi] of limits)if(Number.isFinite(data?.[k]))fit[k]=Math.max(lo,Math.min(hi,data[k]));
    return fit;
  }
  function corrected(p,i){
    const item=settings(i),u=item.x*p.w/100,v=item.y*p.w/100;
    return {x:p.x+u*Math.cos(p.a)+v*Math.sin(p.a),y:p.y+u*Math.sin(p.a)-v*Math.cos(p.a),
      a:p.a+item.a*Math.PI/180,w:p.w*item.w/100,h:p.h*item.h/100};
  }
  const targets=$('#targets'), tools=$('#image-tools'),controls=$('#adjust');
  const mini=$('#small-preview'),heading=$('#workspace .heading');
  function showMini(){
    return window.innerWidth<=820&&heading.getBoundingClientRect().bottom<0&&!$('#stage').classList.contains('big');
  }
  function updateMini(){
    const show=showMini();
    mini.hidden=!show;
    if(show)mini.getContext('2d').drawImage(preview,0,0,mini.width,mini.height);
    $('#compact').hidden=!show;
  }
  window.addEventListener('scroll',updateMini,{passive:true});
  window.addEventListener('resize',updateMini);
  $('#return-hand').onclick=()=>window.scrollTo({top:0,behavior:'smooth'});
  const info=msg=>{
    const el=$('#liveinfo');
    el.hidden=!msg;
    if(el.textContent!==msg)el.textContent=msg;
  };
  function position(el,p){
    Object.assign(el.style,{left:p.x/W*100+'%',top:p.y/H*100+'%',width:p.w/W*100+'%',height:p.h/H*100+'%',transform:'translate(-50%, -50%) rotate('+p.a+'rad)'});
  }
  const buttons=fingers.map((name,i)=>{
    const b=document.createElement('button');
    b.className='target';b.ariaLabel=name+' bewerken';
    b.onclick=()=>select(i);
    b.onpointerdown=e=>{
      if(mode==='camera'&&calibrating&&tracked[i]){
        e.preventDefault();select(i);b.setPointerCapture(e.pointerId);
        drag={i,x:e.clientX,y:e.clientY,start:settings(i),tracked:tracked[i]};return;
      }
      if(mode!=='photo')return;
      e.preventDefault();select(i);b.setPointerCapture(e.pointerId);
      drag={i,x:e.clientX,y:e.clientY,start:{...places[i]}};
    };
    b.onpointermove=e=>{
      if(mode==='camera'&&calibrating&&drag?.i===i&&drag.tracked){
        const rect=preview.getBoundingClientRect(),{a,w}=drag.tracked;
        const dx=(e.clientX-drag.x)*W/rect.width*100/w,dy=(e.clientY-drag.y)*H/rect.height*100/w;
        calibration[profile(i)]={...drag.start,x:Math.round(drag.start.x+dx*Math.cos(a)+dy*Math.sin(a)),
          y:Math.round(drag.start.y+dx*Math.sin(a)-dy*Math.cos(a))};
        calibration[profile(i)]=settings(i);draw();adjust();return;
      }
      if(!drag||drag.i!==i||mode!=='photo')return;
      const rect=preview.getBoundingClientRect(),p=places[i];
      p.x=Math.min(W,Math.max(0,drag.start.x+(e.clientX-drag.x)*W/rect.width));
      p.y=Math.min(H,Math.max(0,drag.start.y+(e.clientY-drag.y)*H/rect.height));
      draw();
    };
    b.onlostpointercapture=()=>{if(drag?.tracked)save('camera-fit',calibration);drag=null};
    targets.append(b);
    return b;
  });
  function draw(){
    const onModel=mode==='model';
    if(mode==='camera')places=tracked.map(corrected);
    if(onModel){
      if(drawModel(c,state.set[state.side],state.side,state.skin)){
        places=samplePositions(state.side);
        info('');
      }else{
        places=[];
        c.fillStyle='#f8dce2';c.fillRect(0,0,W,H);
        info(handStatus==='error'?'De hand kon niet laden. Tik op Model om het opnieuw te proberen.':'Voorbeeldhand laden…');
      }
    }else{
      const src=mode==='camera'?liveFrame:photo;
      c.fillStyle='#f8dce2';c.fillRect(0,0,W,H);
      if(src&&(src.width||src.videoWidth)){
        const rect=fit(src);
        c.drawImage(src,rect.x,rect.y,rect.w,rect.h);
        stamp(c,state.set[state.side],places,state.side);
      }
    }
    buttons.forEach((b,i)=>{
      const p=places[i];
      b.hidden=!p;
      if(!p)return;
      const nail=state.set[state.side][i];
      position(b,nailBounds(p,nail,onModel));
      const path=nailPath(nail,onModel?i:-1);
      if(b.dataset.outline!==path){
        b.dataset.outline=path;
        b.innerHTML='<svg class="nail-ring" aria-hidden="true" viewBox="0 0 100 190" preserveAspectRatio="none"><path d="'+path+'" vector-effect="non-scaling-stroke"/><path d="'+path+'" vector-effect="non-scaling-stroke"/></svg><b>'+icon('check',12)+'</b>';
      }
      const label=fingers[i]+' bewerken · '+shapeFor(nail).name+' · '+lengthFor(nail).name;
      if(b.ariaLabel!==label)b.ariaLabel=label;
      b.classList.toggle('long-tip',onModel&&lengthFor(nail).id==='xl');
      b.classList.toggle('mirrored',!!state.side);
      const marked=state.finger===i||state.finger===-1;
      b.classList.toggle('movable',mode==='photo'||calibrating);
      b.classList.toggle('selected',marked);
      b.setAttribute('aria-pressed',marked);
    });
    updateMini();
  }
  function adjust(){
    if(mode==='camera'&&calibrating){
      controls.hidden=false;
      const i=state.finger;
      if(i<0){controls.innerHTML='<p>Kies eerst één nagel op de hand.</p>';return}
      const prefs=settings(i);
      controls.innerHTML='<div class="row"><strong>'+fingers[i]+' · Pasvorm</strong><button class="link">Herstel deze nagel</button></div><p>Sleep de lak of stel hem hieronder af. Je keuze blijft op dit apparaat bewaard.</p>';
      controls.querySelector('button').onclick=()=>{delete calibration[profile(i)];save('camera-fit',calibration);draw();adjust()};
      for(const [k,name,min,max] of limits){
        const label=document.createElement('label');
        label.innerHTML=name+'<input type="range"><output></output>';
        const slider=label.querySelector('input'),out=label.querySelector('output');
        Object.assign(slider,{min,max,value:prefs[k]});slider.dataset.fit=k;
        const show=()=>out.textContent=slider.value+(k==='a'?'°':'%');
        slider.oninput=()=>{prefs[k]=Number(slider.value);calibration[profile(i)]=prefs;show();draw()};
        slider.onchange=()=>save('camera-fit',calibration);show();controls.append(label);
      }
      return;
    }
    controls.hidden=mode!=='photo'||!places.length;
    if(controls.hidden)return;
    const i=state.finger;
    if(i===-1){
      controls.innerHTML='<p>Kies een nagel om de positie, grootte en hoek te wijzigen.</p>';return;
    }
    const p=places[i];
    controls.innerHTML='<p><strong>'+fingers[i]+'</strong> · Sleep de nagel naar de juiste plek.</p>';
    for(const [key,name,min,max,value] of [['w','Breedte',8,260,p.w],['h','Nagelbed',13,440,p.h],['a','Hoek',-180,180,p.a*180/Math.PI]]){
      const label=document.createElement('label');
      label.textContent=name;
      const input=document.createElement('input');
      Object.assign(input,{type:'range',min,max,value:Math.round(value)});
      input.oninput=()=>{p[key]=Number(input.value)*(key==='a'?Math.PI/180:1);draw()};
      label.append(input);controls.append(label);
    }
  }
  function update(){
    draw();adjust();
    $('#choose-hand span').textContent=hands[state.side];
    $('#choose-hand .short-hand').textContent=state.side?'Rechts':'Links';
    $('#choose-hand').ariaLabel=hands[state.side];
    $('#select-hand').classList.toggle('active',state.finger===-1);
    document.querySelectorAll('[data-hand]').forEach(b=>b.classList.toggle('active',Number(b.dataset.hand)===state.side));
    document.querySelectorAll('.tone').forEach((b,i)=>{b.classList.toggle('selected',state.skin===i);b.setAttribute('aria-pressed',state.skin===i)});
    document.querySelectorAll('[data-mode]').forEach(b=>{b.classList.toggle('active',b.dataset.mode===mode);b.setAttribute('aria-pressed',b.dataset.mode===mode)});
    $('#stage').classList.toggle('own',mode!=='model');
    $('#tones').hidden=mode!=='model';
    tools.hidden=mode==='model';
    tools.replaceChildren();
    function tool(label,ico,click){
      const b=document.createElement('button');b.innerHTML=icon(ico,17)+label;b.onclick=click;tools.append(b);
    }
    if(mode==='camera'){
      tool('Vastleggen','camera',freeze);
      tool('Draai','flip',()=>{facing=facing==='user'?'environment':'user';camera()});
      tool(calibrating?'Klaar':'Pasvorm','sliders',()=>{
        calibrating=!calibrating;
        if(calibrating&&state.finger<0)select(4);
        update();
      });
      tools.lastChild.setAttribute('aria-expanded',calibrating);
    }
    if(mode==='photo'){
      tool('Andere foto','image',()=>$('#upload').click());
      tool('Herstel','rotate',()=>loadPhoto(photo));
    }
  }
  function stop(){
    ++serial;cancelAnimationFrame(frameId);
    liveTracker?.close();liveTracker=null;liveFrame=null;
    media?.getTracks().forEach(t=>t.stop());media=null;video.srcObject=null;info('');
    onPhoto(null);
    places=[];tracked=[];calibrating=false;drag=null;
  }
  function back(){
    stop();mode='model';photo=null;update();
  }
  async function camera(){
    stop();mode='camera';photo=null;update();info('Geef toestemming voor de camera…');
    const ticket=serial;
    try{
      const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:facing},width:{ideal:1280},height:{ideal:1280},aspectRatio:{ideal:1}},audio:false});
      if(ticket!==serial){stream.getTracks().forEach(t=>t.stop());return}
      media=stream;video.srcObject=media;await video.play();
      if(ticket!==serial)return;
      const snapshot=document.createElement('canvas');
      const ctx=snapshot.getContext('2d',{alpha:false});
      const mirror=stream.getVideoTracks()[0]?.getSettings?.().facingMode==='user';
      function capture(){
        const w=video.videoWidth,h=video.videoHeight;
        if(!w||!h||video.readyState<2)return false;
        if(snapshot.width!==w||snapshot.height!==h){
          snapshot.width=w;snapshot.height=h;places=[];tracked=[];
        }
        ctx.setTransform(mirror?-1:1,0,0,1,mirror?w:0,0);
        ctx.drawImage(video,0,0,w,h);
        liveFrame=snapshot;
        return true;
      }
      info('Handherkenning laden…');capture();draw();
      const tracker=await createTracker('VIDEO');
      if(ticket!==serial){tracker.close();return}
      liveTracker=tracker;
      const detect=cameraInput();
      let last=-Infinity,lastSeen=-Infinity,previousFrame=-1;
      function frame(t){
        if(ticket!==serial)return;
        try{
          if(t-last>=40&&previousFrame!==video.currentTime&&capture()){
            previousFrame=video.currentTime;last=t;
            const pts=detect(tracker,snapshot,t);
            const tips=pts&&[4,8,12,16,20].map(i=>pts[i]);
            const cropped=tips?.some(p=>p.x<0||p.x>1||p.y<0||p.y>1);
            const small=pts&&Math.hypot((pts[5].x-pts[17].x)*snapshot.width,(pts[5].y-pts[17].y)*snapshot.height)<.115*Math.min(snapshot.width,snapshot.height);
            const next=pts&&!small&&!cropped?fromLandmarks(pts,snapshot,true):null;
            if(next?.every(p=>p.w>2&&Number.isFinite(p.x+p.y+p.a+p.h))){
              tracked=stabilize(next,t-lastSeen<200?tracked:[]);
              lastSeen=t;info('');
            }else if(t-lastSeen>160){
              tracked=[];
              info(cropped?'Houd alle vijf de vingertoppen in beeld.':small?'Breng je hand iets dichterbij.':'Laat de rug van je hand zien en spreid je vingers.');
            }
            draw();
          }
        }catch{back();notify('Herkenning niet beschikbaar. Probeer een foto.');return}
        frameId=requestAnimationFrame(frame);
      }
      frameId=requestAnimationFrame(frame);
    }catch(error){
      if(ticket!==serial)return;
      back();
      notify(error.name==='NotAllowedError'?'Geen cameratoegang. Geef toestemming in je browser of kies Foto.':'Camera niet beschikbaar. Kies Foto om je eigen hand te gebruiken.');
    }
  }
  function freeze(){
    if(!liveFrame)return;
    // Use the same image and nail positions the customer saw on screen.
    loadPhoto(liveFrame,places.length===5?places:null);
  }
  async function loadPhoto(img,frozen=null){
    stop();mode='photo';photo=img;update();info('Hand zoeken…');
    const ticket=serial;
    const detected=frozen||await locateNails(img);
    if(ticket!==serial)return;
    info('');
    places=detected||samplePositions(state.side);
    if(!detected)notify('Geen hand herkend. Sleep de vijf nagels zelf naar de juiste plek.');
    update();
    onPhoto(img,detected);
  }
  $('#upload').onchange=async e=>{
    const file=e.target.files[0];e.target.value='';
    if(!file)return;
    try{
      const ticket=serial;
      const img=await readPhoto(file);
      if(serial===ticket)loadPhoto(img);
    }catch{notify('Kon de foto niet openen. Kies een jpg of png.')}
  };
  function redrawHand(){
    if(mode==='model')draw();
  }
  $('[data-mode=model]').onclick=()=>{
    if(handStatus==='error'){
      handReady=loadHand(true);
      handReady.then(redrawHand);
    }
    back();
  };
  $('[data-mode=camera]').onclick=()=>{if(mode!=='camera')camera()};
  $('[data-mode=photo]').onclick=()=>$('#upload').click();
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='camera')back()});
  window.addEventListener('pagehide',back);
  const expanded=()=>$('#stage').classList.contains('big');
  $('#expand').onclick=()=>{
    $('#stage').classList.toggle('big');
    $('#expand').innerHTML=icon(expanded()?'close':'expand');
    $('#expand').title=$('#expand').ariaLabel=expanded()?'Verkleinen':'Vergroten';
  };
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&expanded())$('#expand').click()});
  const menu=$('#hands');
  function openMenu(open){menu.hidden=!open;$('#choose-hand').setAttribute('aria-expanded',open)}
  $('#choose-hand').onclick=()=>openMenu(menu.hidden);
  $('#select-hand').onclick=()=>select(-1);
  document.addEventListener('click',e=>{if(!e.target.closest('#choose-hand'))openMenu(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')openMenu(false)});
  document.querySelectorAll('[data-hand]').forEach(b=>b.onclick=()=>{
    state.side=Number(b.dataset.hand);refresh();
  });
  tones.forEach((color,i)=>{
    const b=document.createElement('button');b.className='tone';b.style.background=color;
    b.ariaLabel='Huidskleur '+(i+1);b.onclick=()=>{state.skin=i;refresh()};$('#tones').append(b);
  });
  handReady.then(redrawHand);
  return {update,back};
}
