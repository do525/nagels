import {drawModel,handReady} from './preview.js';
import {toast} from './ui.js';
import {fingers,hands,designs,colorName} from './catalog.js';
import {shapeFor} from './shapes.js';
export async function exportSet(state,title){
  if(!await handReady){
    toast('De voorbeeldhand ontbreekt. Tik op Model om de hand opnieuw te laden.');
    return;
  }
  await document.fonts.ready;
  const cv=document.createElement('canvas');cv.width=1620;cv.height=1480;
  const c=cv.getContext('2d');
  c.fillStyle='#fffbfa';c.fillRect(0,0,cv.width,cv.height);
  c.fillStyle='#52152e';c.font='500 65px Bodoni, Georgia';c.fillText(title||'Mijn set',60,105,1170);
  c.font='italic 52px Bodoni, Georgia';c.fillText('NailMuse',1300,105);
  for(const [side,nails] of state.set.entries()){
    const x=60+side*770;
    const sample=document.createElement('canvas');sample.width=1254;sample.height=1322;
    drawModel(sample.getContext('2d'),nails,side,state.skin);
    c.drawImage(sample,x,161,730,770);
    c.fillStyle='#42192b';c.font='600 40px DM';c.fillText(hands[side],x,1010);
    nails.forEach((n,i)=>{
      const y=1080+76*i;
      c.beginPath();c.arc(x+19,y,19,0,Math.PI*2);c.fillStyle=n.hex;c.fill();c.strokeStyle='#49123144';c.stroke();
      c.fillStyle='#322128';c.font='600 25px DM';c.fillText(fingers[i],x+54,y+8);
      c.font='400 20px DM';c.fillStyle='#78626a';c.fillText(shapeFor(n).name,x+54,y+33,170);
      c.fillStyle='#322128';c.font='500 26px DM';c.fillText(designs[n.id].name,x+238,y-4,486);
      c.fillStyle='#78626a';c.font='400 21px DM';
      c.fillText([n.name||colorName(n.hex),n.ref,n.hex].filter((v,j,arr)=>v&&arr.indexOf(v)===j).join(' · '),x+238,y+24,480);
    });
  }
  const link=document.createElement('a');link.download=(title||'NailMuse')+'.png';link.href=cv.toDataURL();link.click();
}
