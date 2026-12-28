import {drawModel,handReady} from './preview.js';
import {toast} from './ui.js';
import {fingers,hands,designs,colorName} from './catalog.js';
import {shapeFor,lengthFor} from './shapes.js';
export async function exportSet(state,title){
  if(!await handReady){
    toast('De voorbeeldhand ontbreekt. Tik op Model om de hand opnieuw te laden.');
    return;
  }
  await document.fonts.ready;
  const cv=document.createElement('canvas');cv.width=1620;cv.height=1480;
  const c=cv.getContext('2d');
  c.fillStyle='#fffcf7';c.fillRect(0,0,cv.width,cv.height);
  c.fillStyle='#713923';c.font='500 65px Bodoni, Georgia';c.fillText(title||'Mijn set',60,105,1170);
  c.save();
  c.letterSpacing='-3px';
  const upright='550 54px Bodoni, Georgia',italic='italic 500 54px Bodoni, Georgia';
  c.font=italic;
  const second=1560-c.measureText('Miro').width;
  c.font=upright;
  const first=second-c.measureText('Mani').width;
  c.fillStyle='#302620';c.fillText('Mani',first,90);
  c.fillStyle='#854331';c.font=italic;c.fillText('Miro',second,90);
  c.fillStyle='#77655b';c.font='550 18px DM, Arial';c.letterSpacing='1.5px';
  c.textAlign='center';c.fillText('by Studio Thuddo',(first+1560)/2,121);
  c.restore();
  for(const [side,nails] of state.set.entries()){
    const x=60+side*770;
    const sample=document.createElement('canvas');sample.width=1254;sample.height=1322;
    drawModel(sample.getContext('2d'),nails,side,state.skin);
    c.drawImage(sample,x,161,730,770);
    c.fillStyle='#563425';c.font='600 40px DM';c.fillText(hands[side],x,1010);
    nails.forEach((n,i)=>{
      const y=1080+76*i;
      c.beginPath();c.arc(x+19,y,19,0,Math.PI*2);c.fillStyle=n.hex;c.fill();c.strokeStyle='#49123144';c.stroke();
      c.fillStyle='#372920';c.font='600 25px DM';c.fillText(fingers[i],x+54,y+8);
      c.font='400 19px DM';c.fillStyle='#77655b';c.fillText(shapeFor(n).name+' · '+lengthFor(n).name,x+54,y+33,174);
      c.fillStyle='#372920';c.font='500 26px DM';c.fillText(designs[n.id].name,x+238,y-4,486);
      c.fillStyle='#77655b';c.font='400 21px DM';
      c.fillText([n.name||colorName(n.hex),n.ref,n.hex].filter((v,j,arr)=>v&&arr.indexOf(v)===j).join(' · '),x+238,y+24,480);
    });
  }
  const link=document.createElement('a');link.download=(title||'ManiMiro')+'.png';link.href=cv.toDataURL();link.click();
}
