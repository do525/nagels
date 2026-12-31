import {drawModel,handReady} from './preview.js';
import {toast} from './ui.js';
import {fingers,hands,designs,colorName} from './catalog.js';
import {shapeFor,lengthFor} from './shapes.js';
import {artSummary} from './art-data.js';
export async function exportSet(state,title){
  if(!await handReady){
    toast('De voorbeeldhand ontbreekt. Tik op Model om de hand opnieuw te laden.');
    return;
  }
  const logo=document.querySelector('.brand img');
  await Promise.all([document.fonts.ready,logo.decode().catch(()=>{})]);
  const cv=document.createElement('canvas');cv.width=1620;cv.height=1480;
  const c=cv.getContext('2d');
  c.fillStyle='#fffbfc';c.fillRect(0,0,cv.width,cv.height);
  c.fillStyle='#4c1829';c.font='500 65px Bodoni, Georgia';c.fillText(title||'Mijn set',60,105,1110);
  c.save();
  c.letterSpacing='-3px';
  const upright='550 54px Bodoni, Georgia',italic='italic 500 54px Bodoni, Georgia';
  c.font=italic;
  const second=1560-c.measureText('Miro').width;
  c.font=upright;
  const first=second-c.measureText('Mani').width;
  if(logo.naturalWidth)c.drawImage(logo,first-122,28,104,104);
  c.fillStyle='#321921';c.fillText('Mani',first,90);
  c.fillStyle='#b50832';c.font=italic;c.fillText('Miro',second,90);
  c.fillStyle='#755761';c.font='550 18px DM, Arial';c.letterSpacing='1.5px';
  c.textAlign='center';c.fillText('by Studio Thuddo',(first+1560)/2,121);
  const gold=c.createLinearGradient(60,0,1560,0);
  gold.addColorStop(0,'#c68670');gold.addColorStop(.4,'#f3d9cc');gold.addColorStop(1,'#c28068');
  c.fillStyle=gold;c.fillRect(60,145,1500,2);
  c.restore();
  for(const [side,nails] of state.set.entries()){
    const x=60+side*770;
    const sample=document.createElement('canvas');sample.width=1254;sample.height=1322;
    drawModel(sample.getContext('2d'),nails,side,state.skin);
    c.drawImage(sample,x,161,730,770);
    c.fillStyle='#8c0c2e';c.font='600 40px DM';c.fillText(hands[side],x,1010);
    nails.forEach((n,i)=>{
      const y=1080+76*i;
      c.beginPath();c.arc(x+19,y,19,0,Math.PI*2);c.fillStyle=n.hex;c.fill();c.strokeStyle='#49123144';c.stroke();
      c.fillStyle='#341d26';c.font='600 25px DM';c.fillText(fingers[i],x+54,y+8);
      c.font='400 19px DM';c.fillStyle='#755761';c.fillText(shapeFor(n).name+' · '+lengthFor(n).name,x+54,y+33,174);
      c.fillStyle='#341d26';c.font='500 26px DM';c.fillText([n.scan?'Fotoscan':'',n.art?artSummary(n.art):n.scan?'':designs[n.id].name].filter(Boolean).join(' · '),x+238,y-4,486);
      c.fillStyle='#755761';c.font='400 21px DM';
      c.fillText([n.name||colorName(n.hex),n.ref,n.hex].filter((v,j,arr)=>v&&arr.indexOf(v)===j).join(' · '),x+238,y+24,480);
    });
  }
  const link=document.createElement('a');link.download=(title||'ManiMiro')+'.png';link.href=cv.toDataURL();link.click();
}
