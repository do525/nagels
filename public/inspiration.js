import {designs} from './catalog.js';

const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
const toHex=rgb=>'#'+rgb.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('').toUpperCase();
const average=(sum,n)=>sum.map(v=>v/n);
const chroma=rgb=>Math.max(...rgb)-Math.min(...rgb);

// Quantize first so repeated colors, not individual bright pixels, drive the set.
// Ignore transparent pixels. In a scene, downweight blank white/black margins.
function clusters(pixels,scene=false){
  const bins=new Map();
  for(let i=0;i<pixels.length;i+=4){
    if(pixels[i+3]<128)continue;
    const r=pixels[i],g=pixels[i+1],b=pixels[i+2];
    const key=(r>>4)*256+(g>>4)*16+(b>>4);
    if(!bins.has(key))bins.set(key,{sum:[0,0,0],count:0});
    const bin=bins.get(key);
    bin.sum[0]+=r;bin.sum[1]+=g;bin.sum[2]+=b;bin.count++;
  }
  const colors=[];
  for(const bin of [...bins.values()].sort((a,b)=>b.count-a.count)){
    const rgb=average(bin.sum,bin.count);
    const close=colors.find(c=>distance(rgb,c.rgb)<(scene?44:32));
    if(close){
      close.count+=bin.count;
      for(let j=0;j<3;j++)close.sum[j]+=bin.sum[j];
      close.rgb=average(close.sum,close.count);
    }else if(colors.length<64)colors.push({...bin,rgb});
  }
  for(const c of colors){
    const blank=Math.min(...c.rgb)>238||Math.max(...c.rgb)<17;
    c.score=c.count*(scene&&blank ? .09 : 1)*(1+chroma(c.rgb)/(scene?90:250));
  }
  return colors.sort((a,b)=>b.score-a.score);
}

export function paletteFrom(pixels){
  const colors=clusters(pixels,true);
  if(!colors.length)return [];
  const chosen=[];
  for(const c of colors){
    if(c.score<colors[0].score*.04||chosen.length===5)break;
    if(chosen.every(rgb=>distance(c.rgb,rgb)>56))chosen.push(c.rgb);
  }
  return chosen.map(toHex);
}

function polish(rgb,motif='solid',finish=0,layout=0){
  const d=designs.find(d=>d.motif===motif&&d.finish===finish&&d.layout===layout);
  return {id:d.id,...(d.edition?{edition:d.edition}:{}),hex:typeof rgb==='string'?rgb:toHex(rgb),custom:true};
}

// A sample is aligned to the finger, free edge at the top. Keep the centre
// of the nail and compare the tip with the bed, avoiding skin and cuticles.
export function polishFrom({width,height,data}){
  const edge=[],tip=[],bed=[],all=[];
  let jumps=0,pairs=0;
  for(let y=Math.ceil(height*.06);y<height*.79;y++){
    const inset=Math.ceil(width*(y<height*.25 ? .30 : .21));
    for(let x=inset;x<width-inset;x++){
      const i=4*(y*width+x);
      if(data[i+3]<160)continue;
      const rgb=[data[i],data[i+1],data[i+2]];
      if(y<height*.16)edge.push(...rgb,255);
      if(y<height*.10)continue;
      all.push(...rgb,255);
      if(y<height*.245)tip.push(...rgb,255);
      if(y>height*.43)bed.push(...rgb,255);
      if(x>inset&&data[i-1]>=160){
        if(Math.abs(rgb[0]-data[i-4])+Math.abs(rgb[1]-data[i-3])+Math.abs(rgb[2]-data[i-2])>145)jumps++;
        pairs++;
      }
    }
  }
  if(all.length<width*height*.65||!tip.length||!bed.length)return null;
  const top=clusters(tip)[0],base=clusters(bed)[0],colors=clusters(all);
  const main=colors[0].rgb;
  const speckled=pairs>0&&jumps/pairs>.085;
  if(speckled)return polish(main,'solid',2);
  if(base.count*4>bed.length*.36){
    const [r,g,b]=base.rgb;
    const nude=r>=g&&r>=b&&g>102&&Math.abs(g-b)<58;
    const isFrench=rgb=>nude&&distance(rgb,base.rgb)>62&&
      (chroma(rgb)>45||Math.min(...rgb)>195||Math.max(...rgb)<90);
    // Thin French tips can end before the wider tip band reaches the bed.
    const rim=clusters(edge)[0];
    if(rim&&rim.count>width*height*.014&&rim.count*4>edge.length*.48&&isFrench(rim.rgb))
      return polish(rim.rgb,'french');
    if(top.count*4>tip.length*.32){
      if(isFrench(top.rgb))return polish(top.rgb,'french');
      if(distance(top.rgb,base.rgb)>98)return polish(top.rgb,'fade');
    }
  }
  const accent=colors.find(c=>distance(main,c.rgb)>105&&chroma(c.rgb)>75&&c.count*4>all.length*.028);
  if(accent&&chroma(main)<85&&main[0]>156&&jumps>=5)return polish(accent.rgb,'dot',0,3);
  return polish(main);
}

export function photoSets(palette,samples=[]){
  const measured=samples.map(polishFrom);
  const hand=measured.length===5&&measured.filter(Boolean).length>=3;
  if(!hand&&!palette.length)return null;
  let first;
  if(hand){
    const fallback=measured.find(Boolean);
    first=measured.map(n=>({...n||fallback}));
  }else{
    const [a,b=a,c=a,d=b,e=a]=palette;
    first=[polish(a),polish(b,'solid',2),polish(c,'swirl',0,1),polish(d,'french'),polish(e)];
  }
  const variant=(name,art)=>({name,nails:first.map((n,i)=>polish(n.hex,...art[i]))});
  return {hand,options:[
    {name:hand?'Fotomatch':'Kleurenmix',nails:first},
    variant('French',[['french'],['side',1],['french'],['french',0,1],['french']]),
    variant('Nail art',[['solid'],['heart'],['solid',2],['wave',1,3],['solid']])
  ]};
}

function surface(width,height){
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=height;
  return canvas.getContext('2d',{willReadFrequently:true});
}
export function suggestFromImage(image,places,frame){
  const ratio=192/Math.max(image.width,image.height);
  const scene=surface(Math.max(1,Math.round(image.width*ratio)),Math.max(1,Math.round(image.height*ratio)));
  const {width,height}=scene.canvas;
  scene.drawImage(image,0,0,width,height);
  const palette=paletteFrom(scene.getImageData(0,0,width,height).data);
  const patch=surface(36,64);
  const samples=(places||[]).map(p=>{
    patch.resetTransform();
    patch.clearRect(0,0,36,64);
    patch.translate(18,32);
    patch.scale(36/p.w,64/p.h);
    patch.rotate(-p.a);
    patch.drawImage(image,frame.x-p.x,frame.y-p.y,frame.w,frame.h);
    return patch.getImageData(0,0,36,64);
  });
  return photoSets(palette,samples);
}
