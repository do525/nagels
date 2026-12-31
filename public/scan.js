// A small upright colour sample is kept locally with the nail. No source
// photograph or pixel data is included in a blog post or salon transfer.
const W=64,H=112;
const samples=new Map();
export function sampleNail(image,frame,p){
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;
  const g=cv.getContext('2d',{willReadFrequently:true});
  g.translate(W/2,H/2);g.scale(W/p.w,H/p.h);g.rotate(-p.a);
  g.drawImage(image,frame.x-p.x,frame.y-p.y,frame.w,frame.h);
  const pixels=g.getImageData(0,0,W,H);
  let packed='',visible=0;
  for(let y=0;y<H;y++){
    // The polish curves away at both sides. Take the inner area and
    // extend it under the edge of the destination silhouette.
    const v=Math.round(4+y*.91);
    const width=.83-.22*Math.max(0,1-y/26);
    for(let x=0;x<W;x++){
      const u=Math.round(W/2+(x-W/2)*width),i=(v*W+u)*4;
      const [r,g,b,a]=pixels.data.subarray(i,i+4);
      if(a>180)visible++;
      packed+=String.fromCharCode((r&248)|(g>>5),((g&28)<<3)|(b>>3));
    }
  }
  return {pixels,scan:visible>=.975*W*H?btoa(packed):null};
}
export function texture(s){
  if(typeof s!=='string'||s.length!==Math.ceil(W*H*2/3)*4)return null;
  if(samples.has(s))return samples.get(s);
  let bytes;
  try{bytes=atob(s)}catch{return null}
  if(bytes.length!==W*H*2)return null;
  const cv=document.createElement('canvas');cv.width=W;cv.height=H;
  const g=cv.getContext('2d'),img=g.createImageData(W,H);
  for(let i=0;i<W*H;i++){
    const a=bytes.charCodeAt(2*i),b=bytes.charCodeAt(2*i+1);
    img.data[4*i]=(a&248)+4;img.data[4*i+1]=((a&7)<<5)+((b>>3)&28)+2;
    img.data[4*i+2]=((b&31)<<3)+4;img.data[4*i+3]=255;
  }
  g.putImageData(img,0,0);
  if(samples.size>=24)samples.delete(samples.keys().next().value);
  samples.set(s,cv);
  return cv;
}
