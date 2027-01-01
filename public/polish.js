// All artwork is drawn in the same 100 × 190 space. The photo and the
// sample nails have separate silhouettes, with the same paint inside.
import {paintIllustration} from './illustrations.js';
import {designs} from './catalog.js';
import {shapeFor,lengthScale} from './shapes.js';
import {drawPattern,drawCharm} from './artwork.js';
import {ground,placement,lace,luminosity} from './atelier.js';
import {texture} from './scan.js';
const tau=2*Math.PI;
const cache=new Map();
const previews=new Map();
function mix(a,b,t){
  const rgb=[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t));
  return '#'+rgb.map(x=>x.toString(16).padStart(2,'0')).join('');
}
const light=(x,t)=>mix(x,'#ffffff',t), dark=(x,t)=>mix(x,'#18050e',t);
const jelly='#efb7ad',white='#fffcf8';
const fade=(c,...colors)=>{colors.forEach((v,i)=>c.addColorStop(i/(colors.length-1),v));return c};
// Centre, length and angle of the reflected window on each model nail.
const reflections=[[37,58,37,.04],[36,54,46,.065],[33,56,48,.09],[29,65,41,.12],[20,91,54,.07]];
function render(c,d,tint,path,profile,finger,stretch,art,scan,edition){
  const modern=edition>=2&&d.edition>=2,studio=modern&&edition===3;
  const effect=studio?d.effect:'',pale=luminosity(tint)>182;
  let seed=127;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const {motif:m,layout:k,finish:f}=d;
  const angle=k*.63;
  if(modern)seed+=k*379+f*677+d.id*53;
  const gold=fade(c.createLinearGradient(0,0,85,110),'#995c17','#ffe9ac','#c68732','#ffeba6','#af7129',white,'#c38130');
  const box=fill=>{c.fillStyle=fill;c.fillRect(-120,-120,380,460)};
  const line=(p,stroke,w)=>{c.strokeStyle=stroke;c.lineWidth=w;c.stroke(new Path2D(p))};
  const shape=(p,fill)=>{c.fillStyle=fill;c.fill(new Path2D(p))};
  const oval=(x,y,w,h,fill,rot=0)=>{c.beginPath();c.ellipse(x,y,w,h,rot,0,tau);c.fillStyle=fill;c.fill()};
  const disk=(x,y,r,fill)=>oval(x,y,r,r,fill);
  const vertical=(...colors)=>fade(c.createLinearGradient(0,0,0,190),...colors);
  const base=vertical(light(jelly,.49),light(jelly,.26),jelly,light(jelly,.14));
  const color=vertical(light(tint,.07),tint,dark(tint,.08));
  function spark(x,y,r,ink){
    c.save();c.translate(x,y);c.scale(r/10,r/10);
    shape('M0 -13 Q1 -1 10 0 Q1 1 0 13 Q-1 1 -10 0 Q-1 -1 0 -13',ink);
    c.restore();
  }
  function gem(x,y,r){
    disk(x+1,y+1,r+.7,'#6f3a2680');
    disk(x,y,r,fade(c.createRadialGradient(x-.32*r,y-.32*r,.1,x,y,r),white,'#fff6e9','#d5b9ab','#9c736a',white));
    disk(x-.25*r,y-.25*r,.24*r,'white');
  }
  function flecks(n,s,dy=0){
    const tones=[white,'#fff4d8','#ffce97','#feeedb','#bd6a3b',light(tint,.5),dark(tint,.32),tint,'#ffe7ca'];
    c.save();
    for(let i=0;i<n;i++){
      const x=rand()*102, y=rand()*194;
      if(dy && rand()*dy<y)continue;
      c.globalAlpha=rand()*.65+.35;
      const r=rand()**3*s+.23;
      oval(x,y,r,.3+r*rand(),tones[Math.floor(rand()*tones.length)],rand()*tau);
    }
    c.restore();
    for(let j=0;j<7;j++) spark(rand()*92+4,rand()*160+5,rand()*4+1,white);
  }
  c.save();
  c.clip(path); c.lineCap='round'; c.lineJoin='round';
  box(base);
  const motifInk=studio?ground(c,d,tint,{mix,light,dark,fade,box,shape,line,disk,rand,gold}):tint;
  const contrast=studio&&pale?dark(tint,.54):tint;
  if(d.draw)paintIllustration(c,d,tint,path,stretch,{box,shape,line,oval,disk,spark,gold,gem,vertical,light,dark});
  else if(m==='solid')box(color);
  else if(m==='veil'){
    box(vertical(light(tint,.21),light(tint,.08),tint,mix(tint,'#f2c8bc',.19)));
    shape('M-3 171 Q50 151 105 170 L105 195 H-3Z','#fff2dc16');
  }else if(m==='rim'){
    shape('M-4 42 Q49 -7 104 42 V-5 H-4Z',color);
  }else if(m==='sprig'){
    box(vertical('#f9e3d3','#ebc4b4','#d9a695','#e4b7a9'));
    line('M24 176 C33 125 71 115 68 52 M43 133 Q42 113 31 102 M59 106 Q70 97 82 96',tint,2.4);
    shape('M46 129 Q47 99 40 95 Q34 112 46 129 M57 110 Q53 89 44 87 Q42 97 57 110 M32 154 Q48 132 62 136 Q56 146 32 154 M66 85 Q65 74 79 66 Q78 80 66 85',light(tint,.14));
    for(const [x,y,size] of [[68,50,1],[29,102,.72],[82,94,.54]]){
      c.save();c.translate(x,y);c.scale(size,size/stretch);
      for(const a of [-.23,1.04,2.26,3.55,4.89]){
        c.save();c.rotate(a);
        shape('M0 0 C-9 -5 -8 -15 0 -13 C9 -17 8 -4 0 0','#fffaf0ed');
        c.restore();
      }
      disk(0,0,3.9,gold);disk(-1,1,1.9,tint);
      c.restore();
    }
  }else if(m==='ribbon'){
    shape('M-4 176 C75 143 5 31 112 19 L114 32 C21 43 90 156 -4 176',color);
    line('M-4 161 C58 127 -2 28 112 9',white,3);
    line('M0 183 C98 155 32 69 102 39',gold,1.9);
  }else if(m==='foil'){
    box(vertical(light(tint,.47),light(tint,.22),tint,light(tint,.16)));
    for(const [x,y,size] of [[13,105,4],[22,136,9],[31,149,3],[43,153,6],[67,164,5],[74,146,3],[81,156,2]]){
      c.save();c.translate(x,y);c.scale(1,1/stretch);c.rotate(y);c.scale(size,size);
      shape('M-1 0 L-.58 -1 L.2 -.63 L.73 -.81 L1 .38 L.43 .4 L-.27 1 L-.38 .32Z',fade(c.createLinearGradient(-1,0,1,.6),'#ba812f','#fff2ba','#d19748','#ffecad'));
      c.restore();
    }
  }
  else if(['french','side','v'].includes(m)){
    const y=[48,26,75,38,61,23,54,32,70][k];
    const bend=[48,67,26,44,74,16,96,36,55][k];
    let edge='M-10 '+(y+bend)+' Q50 '+(y-bend)+' 110 '+(y+bend);
    if(m==='side')edge='M-10 '+(y+70)+' C23 '+y+' 55 '+(y+40)+' 115 '+(y-49);
    if(m==='v')edge='M-4 '+(y+bend)+' L50 '+y+' L104 '+(y+bend);
    if(modern&&m==='french'&&k===5)edge='M-10 66Q20 4 50 46Q80 4 110 66';
    if(modern&&m==='v'&&k===5)edge='M-10 26L26 58L50 24L74 58L110 26';
    if(modern&&m==='side'&&k===5)edge='M-10 112Q9 39 62 37Q83 35 110 -8';
    if(modern&&m==='v'&&k===6)edge='M-10 141L36 66L50 83L64 66L110 141';
    if(modern&&m==='side'&&k===6)edge='M-10 155C69 144 54 46 110 21';
    if(modern&&m==='french'&&k===6)edge='M-10 101Q16 113 27 68T76 41Q86 46 110 16';
    if(studio&&k===0&&f>0){
      const offset=[0,23,10,31,16][f];
      edge=m==='french'?'M-6 125C11 '+offset+' 91 '+offset+' 106 125':
        m==='side'?'M-10 150Q26 '+offset+' 105 27':'M-6 129L'+(21+f*10)+' '+(offset+32)+'L106 131';
    }
    if(studio&&f===4)box(vertical(light(tint,.56),light(tint,.83),'#f2c8bc'));
    if(studio&&k===8&&m==='french')edge='M-10 89Q10 10 50 42Q90 10 110 89';
    if(studio&&k===7&&m==='v')edge='M-10 60L17 98L50 39L83 98L110 60';
    if(studio&&f===2&&k<3&&m!=='side')edge=m==='v'?'M-4 144L54 58L104 111':
      k===2?'M-5 34C22 85 64 6 105 85':'M-5 138Q55 -7 105 78';
    if(studio&&m==='french'&&k===0&&f===3)edge='M-5 68C20 144 77 25 105 84';
    if(studio&&f===2)box(vertical('#FAE6D8',mix(tint,'#F9E4DC',.4),'#E6BEB1'));
    if(modern)c.save();
    if(k===4||k===7){c.translate(100,0);c.scale(-1,1)}
    shape(edge+' L120 -8 H-12 Z',color);
    if(studio&&(pale||k===4||effect==='Kant'||k===7)){
      line(edge,pale?dark(tint,.46):white,2.4);
      if(k===4)for(let i=0;i<5;i++)disk(22+i*14,22+(2-i)**2*4,2.9,pale?dark(tint,.55):white);
    }
    if(f===1 || k===3 || k===7){
      c.save();c.translate(0,7);line(edge,f===1?gold:tint,3.8);c.restore();
    }
    if(modern)c.restore();
  } else if(m==='swirl'||m==='wave'){
    if(studio&&f%2===0&&f!==0){c.save();c.translate(100,0);c.scale(-1,1)}
    if(studio&&!effect)box(k%3===0?vertical(light(tint,.78),'#fbebdb'):k%3===2?vertical(dark(tint,.52),dark(tint,.22)):base);
    for(let i=-1;i<=(m==='wave'?4:1);i++){
      c.save();c.translate(0,i*(m==='wave'?49:93)+k*5-17);
      const curve=studio&&k===0&&f>0?[
        '', 'M-10 75C59 149 42 -27 111 103','M-9 49Q30 99 59 63T107 93',
        'M-10 112C46 -37 94 163 120 22','M-23 95Q25 123 61 46Q101 -10 130 74'
      ][f]:'M-20 '+(105+k*3)+' C18 '+(156-k*12)+' 63 '+(18-k*4)+' 122 '+(45+k*3);
      line(curve,studio&&k%3!==2?contrast:color,23-k*1.6);c.translate(0,18-k*.7);
      line(curve,f===1?gold:white,4);
      c.restore();
    }
    if(studio&&f%2===0&&f!==0)c.restore();
  } else if(m==='leopard'||m==='cow'){
    if(!effect)box(studio&&pale?dark(tint,.55):m==='leopard'?vertical('#f7dec5','#e7b592','#d59d75'):white);
    const density=modern?[1,.61,1.42,.88,1.18,.72,1.55,.56,1.29][k]:1;
    c.save();c.scale(density,density);
    for(let j=-1;j<Math.ceil(6/density)+1;j++)for(let i=-1;i<Math.ceil(3/density)+1;i++){
      let x=i*37+(j%2)*18+rand()*12,y=j*32+rand()*15;
      c.save();c.translate(x,y);c.rotate(rand()*tau+angle);
      const sz=(.68+rand()*.43)*(1+(k%4)*.08);
      c.scale(sz,sz);
      if(effect==='Schildpad'){
        const blemish=fade(c.createRadialGradient(2,-1,.3,0,0,17),dark(tint,.8),dark(tint,.63),'#6828117c','#6d201205');
        shape('M-16 4 Q-16 -17 1 -11 Q13 -19 16 -1 C16 9 9 18 2 9 C-4 14 -14 14 -16 4Z',blemish);
        disk(-11,9,2.3,dark(tint,.61));
      }else if(m==='leopard'){
        shape('M-10 -4 Q-3 -14 6 -7 Q19 2 4 9 Q-11 13 -10 -4',mix(tint,'#cf763c',.48));
        line('M-9 5 Q-17 -2 -9 -9 L-5 -8',tint,5.4);
        line('M5 -8 Q14 -6 11 4 L8 7',tint,5.9);
        if(rand()>.36)oval(0,10,3.5,2,tint);
        oval(16,14,2.4,4,tint);
      }else shape('M-11 11 Q-19 0 -8 -9 C-3 -18 13 -11 9 -3 Q7 3 14 9 Q15 19 -1 13 Q-6 10 -11 11',tint);
      c.restore();
    }
    c.restore();
  }else if(m==='zebra'){
    box(studio&&pale?dark(tint,.57):white);
    for(let i=0;i<16;i++){
      c.save();c.translate(i%2?108:-8,-30+i*16);c.scale(i%2?-1:1,1);
      c.rotate(.28*Math.cos(angle+i));
      if(modern)c.scale(.65+.44*rand(),.55+.87*rand());
      shape('M0 -8 C22 -12 54 14 88 -6 C48 24 31 4 0 12Z',tint);
      c.restore();
    }
  } else if(m==='aura'||m==='fade'){
    if(effect==='Cat-eye'){
      if(m==='aura'){
        c.save();c.globalAlpha=.7;
        disk(50,96,39,fade(c.createRadialGradient(50,96,0,50,96,39),dark(tint,.54),tint+'00'));
        c.restore();
      }else{
        box(fade(c.createLinearGradient(0,0,0,190),'#fee6db00','#fee6db11','#fee6dbff'));
      }
    }else if(m==='fade'){
      const y=25+k*17;
      const from=studio&&k===0?[[0,24,0,162],[0,152,34,52],[0,0,100,83],[96,3,12,119],[0,166,100,23]][f]:modern?[[0,24,0,162],[0,30,97,96],[100,99,0,32],[50,142,50,45],[100,20,0,173],
        [0,170,100,39],[0,80,100,80],[90,155,30,91],[55,88,55,184]][k]:[0,y-76,22,y+72];
      const baseTone=studio&&Math.abs(luminosity(tint)-203)<56?dark(tint,.54):light(jelly,.33);
      box(fade(c.createLinearGradient(...from),tint,light(tint,.27),baseTone));
    }else{
      const x=50+Math.sin(angle)*19,y=95+Math.sin(2*angle)*43+(studio?(f-2)*18:0);
      box(studio&&pale?dark(tint,.53):light(tint,.78));
      c.save();c.translate(x,y);
      if(modern){c.rotate((k-4)*.26);c.scale([1,.66,1.28,.72,1.34,.59,1.16,.83,.94][k],[1.58,.85,1.65,1.42,.73,1.78,1.15,.88,2][k])}
      else c.scale(1,1.58);
      box(fade(c.createRadialGradient(0,0,1,0,0,63),tint,light(tint,.31),studio&&pale?dark(tint,.53):light(tint,.78)));c.restore();
    }
  } else if(['check','plaid','burst'].includes(m)){
    const step=[25,17,34,32,19,23,28,12,39][k];
    c.save();c.translate(50,90);c.rotate(angle+(studio?f*.21:0));
    if(!effect)box(studio&&pale?dark(tint,.43):light(tint,.82));
    c.fillStyle=effect?motifInk:tint;
    if(m==='burst'){
      const n=k+5+(studio?f:0);
      for(let i=0;i<n;i++){c.rotate(tau/n);shape('M0 0 L150 0 L150 '+(150*Math.tan(Math.PI/n))+'Z',tint)}
    }else for(let i=-11;i<12;i++){
      if(m==='check'){
        for(let j=-11;j<12;j++)if((i+j)%2)c.fillRect(i*step,j*step,step+.35,step+.35);
      }else{
        c.globalAlpha=.6;
        c.fillRect(-150,i*step,300,step*.42);c.fillRect(i*step,-150,step*.42,300);
        c.fillRect(-150,i*step-4,300,1.2);c.fillRect(i*step-4,-150,1.2,300);
      }
    }
    c.restore();
  } else if(m==='marble'||m==='milk'){
    if(!effect)box(m==='milk'?light(tint,.57):color);
    for(let i=0;i<10;i++){
      c.save();c.translate(0,i*29-48);c.rotate(Math.sin(i+angle)*.42);
      const p='M-22 5 C12 '+(rand()*56)+' 32 -17 44 -2 Q64 9 75 -5 T129 0';
      line(p,'#fffcf12e',rand()*23);line(p,'#fffcf155',rand()*9);
      line(p,i%2===0&&f===1?gold:studio&&pale?contrast:m==='milk'?tint:white,.5+rand()*(studio?3.4:2.2));
      c.restore();
    }
  }else{
    // Repeated motifs, scattered accents and centerpieces
    const layouts=[
      [[23,47,10,-.3],[70,72,8,.35],[37,115,11,.2],[73,151,7,-.3],[58,19,6,0]],
      [[50,103,23,-.16]],[[17,49,26,-.5],[86,122,29,.45],[24,174,18,0]],
      [[32,67,15,-.36],[64,117,18,.3]],[[25,123,12,.4],[50,89,13,-.11],[75,55,14,-.3]],
      [[50,39,9,0],[50,90,17,0],[50,144,9,0]],
      [[50,127,23,.28],[23,72,10,0],[78,48,13,.4]],
      [[48,149,14,0]],[[50,93,40,0]]
    ];
    let points=layouts[k];
    if(k===0 && m!=='heart'){
      points=[];
      for(let y=0;y<7;y++)for(let x=0;x<3;x++)points.push([8+35*x+17*(y%2),6+y*29,m==='dot'?6:12,rand()*.7-.35]);
    }
    if(m==='dot'&&k===1){
      points=[];
      for(let y=0;y<10;y++)for(let x=0;x<5;x++)points.push([5+21*x+10*(y%2),9+y*20,3.8,0]);
    }
    if(studio){
      points=placement(d);
      if(f===2&&k%3!==2)points=points.map(([x,y,r,a])=>[100-x,189-y,r*.82,a-.23]);
      if(f===4&&k%3===0)points=points.slice(0,3).map(([x,y,r,a])=>[x,160-y*.75,r*1.12,a+.45]);
    }
    else if(m==='star'||m==='moon'||m==='gem')box(color);
    const ink=studio?motifInk:tint;
    for(const [x,y,r,rot] of points){
      c.save();c.translate(x,y);c.scale(1,1/stretch);c.rotate(rot);c.scale(r/10,r/10);
      if(studio&&!['moon','star','gem'].includes(m)){
        c.shadowBlur=2;c.shadowColor=luminosity(ink)>170?'#4c1c3155':'#fff3df88';
      }
      if(m==='heart'){
        const path='M0 9 C-23 -6 -5 -16 0 -6 C6 -16 22 -6 0 9Z';
        if(studio&&k%3===2)line(path,ink,2.1);else shape(path,ink);
        if(studio&&k%3===1)line('M-6 0Q-7 -4 -4 -5',white,.9);
      }
      if(m==='dot'){
        disk(0,0,7,ink);
        if(studio&&k%2)disk(0,0,4.2,light(ink,.67));
        if(studio&&k%3===2)for(let i=0;i<8;i++){c.rotate(tau/8);disk(0,-9,1,ink)}
      }
      if(m==='star'){spark(0,0,10,gold);spark(10,-10,5,white)}
      if(m==='moon')shape('M5 -10 A10 10 0 1 0 7 9 Q-6 3 5 -10',gold);
      if(m==='gem')gem(0,0,8);
      if(['daisy','petal','iris'].includes(m)){
        const n=m==='petal'?5:m==='iris'?9:6;
        for(let i=0;i<n;i++){
          c.rotate(tau/n);oval(0,6,m==='iris'?1.9:3,5,i%2===0&&m!=='daisy'?light(ink,.48):ink);
        }
        disk(0,0,2.9,'#d99626');disk(-.5,-.4,1.7,'#ffda80');
      }
      if(m==='cherry'){
        line('M-5 4 Q0 0 2 -9 L5 4','#425526',1.25);
        oval(-2,-8,4,1.6,'#626b32',-.5);
        for(const a of [-5,5]){disk(a,5,4.7,ink);disk(a-1,3,1,'#ffded3')}
      }
      if(m==='leaf'){
        line('M-5 10 Q0 8 4 -11',ink,1.3);
        for(let i=0;i<5;i++)oval((i-2)*1.45+(i%2?3:-3),5-i*3.4,2,5,studio&&i%2?light(ink,.52):ink,i%2?.94:-.6);
      }
      if(m==='bow'){
        line('M0 0 Q-12 -12 -10 -1 Q-10 4 0 0 Q12 -12 10 -1 Q10 4 0 0 Q-3 7 -8 10 M0 0 Q1 6 6 11',ink,studio?2.45:1.7);gem(0,0,1.6);
      }
      c.restore();
    }
  }
  // Pair each placement with its own framing, instead of hiding the
  // drawing beneath a full layer of chrome. Older saved work retains its finish.
  if(effect==='Kant')lace(c,d,pale?contrast:white);
  if(!d.draw&&modern&&f){
    const frame=studio?(k+d.id%7)%9:k;
    const accents=[
      'M-2 142Q50 206 102 142','M-5 78Q50 -17 105 78','M-8 131Q52 114 105 34',
      'M22 -5C-21 94 99 68 70 200','M-5 106L50 158L105 106',
      'M13 -5Q57 102 12 193','M100 48Q28 65 34 197',
      'M-10 106Q49 164 116 87','M-5 103C34 200 93 183 106 88'
    ];
    const accent=accents[frame];
    if(f===1){
      c.save();
      line(accent,gold,3.8);
      c.translate(frame===5?7:0,frame===5?0:-7);
      line(accent,gold,1.3);
      c.restore();
      const [x,y]=[[49,174],[49,31],[57,97],[39,78],[50,157],[34,104],[50,109],[48,130],[69,157]][frame];
      spark(x,y,7,gold);spark(x+8,y-8,3,white);
    }
    if(f===2||f===3){
      // These regions fill the opposite side of the main motif where possible.
      const fields=[
        'M-5 151Q44 106 105 151V201H-5Z','M-5 76Q50 3 105 76V-5H-5Z',
        'M-5 90Q70 126 107 -3H-5Z','M-5 191C79 148 2 80 105 28V67C27 96 107 164 23 200Z',
        'M-5 99L50 144L105 99V126L50 171L-5 126Z','M12 -5Q66 96 8 197H-5V-5Z',
        'M-5 44Q31 111 108 140V172Q39 151 -5 82Z',
        'M-5 102Q64 167 107 79V130Q56 213 -5 144Z','M-5 92Q49 224 105 92V197H-5Z'
      ];
      c.save();c.clip(new Path2D(fields[frame]));
      if(f===2)flecks(2800,2.1);
      else {
        c.globalAlpha=studio?.61:.91;
        box(fade(c.createLinearGradient(9,161,103,127),dark(tint,.34),light(tint,.45),tint,'#f9dff5','#fffced',light(tint,.17),dark(tint,.26),light(tint,.36)));
      }
      c.restore();
      if(f===3)line(fields[frame],'#fff4e8cc',1.4);
    }
    if(f===4){
      const clusters=[
        [[24,149,3],[35,157,4],[50,161,7],[65,157,4],[76,149,3]],
        [[50,41,7],[50,55,4],[50,65,2.4],[50,147,4]],
        [[51,85,4],[64,72,6],[76,58,4],[43,94,2.3]],
        [[38,166,4],[50,168,5],[62,166,4],[38,27,3],[50,23,5],[62,27,3]],
        [[24,58,6],[36,49,3],[25,71,3],[76,131,6],[64,140,3],[75,118,3]],
        [[21,88,3],[27,73,4],[36,62,5],[49,58,3],[58,124,3],[70,117,4],[78,101,5]],
        [[33,38,3],[43,46,6],[31,55,4],[40,64,3],[74,155,4]],
        [[37,100,3],[50,110,5],[63,100,3],[50,126,3],[50,77,2]],
        [[20,125,4],[23,140,5],[32,152,6],[46,160,4],[61,160,3],[72,154,2]]
      ];
      for(const [x,y,r] of clusters[frame]){
        c.save();c.translate(x,y);c.scale(1,1/stretch);gem(0,0,1.18*r);c.restore();
      }
    }
  }else if(!d.draw){
    if(f===1){c.strokeStyle=gold;c.lineWidth=5;c.stroke(path);spark(69,130,7,gold);spark(60,139,3,white)}
    if(f===2)flecks(m==='solid'?3900:1400,m==='solid'?3:1.75,m==='solid'?0:142);
    if(f===3){
      c.save();c.globalAlpha=.82;
      box(fade(c.createLinearGradient(8,21,96,142),dark(tint,.32),light(tint,.5),tint,'#f9dff5','#fffced',light(tint,.17),dark(tint,.24),light(tint,.36)));
      c.restore();
    }
    if(f===4)for(let i=-3;i<=3;i++)gem(50+i*11,166-i*i*1.65,5-Math.abs(i)*.45);
  }
  const sample=scan&&texture(scan);
  if(sample)c.drawImage(sample,0,0,100,190);
  for(const layer of art?.patterns||[])drawPattern(c,layer,stretch);
  // Curvature, rim and softbox reflections
  const shade=c.createLinearGradient(0,0,100,0);
  for(const [stop,col] of [[0,'#2f050d70'],[.07,'#28050826'],[.19,'#ffffff0d'],[.35,'#ffffff14'],[.6,'#ffffff00'],[.81,'#27020f1c'],[.95,'#25030d55'],[1,'#2f040e77']])shade.addColorStop(stop,col);
  box(shade);
  box(fade(c.createLinearGradient(0,149,0,191),'#34000300','#43010f08','#470f1630'));
  c.lineWidth=3.5;c.strokeStyle='#4f1b1f26';c.stroke(path);
  // Keep the reflection on the curved surface below the filed edge.
  const flat=profile==='square'||profile==='squoval';
  const offset=({coffin:16,stiletto:37,almond:12,lipstick:46})[profile]||0;
  const [cx,cy,len,rotation]=reflections[finger]||[29,54,43,.09];
  const x=flat?cx-3:cx;
  const y=cy+offset*.74;
  box(fade(c.createRadialGradient(x,y,0,x,y,44),'#ffffff54','#ffffff17','#ffffff00'));
  c.save();
  if(flat){
    box(fade(c.createLinearGradient(0,0,0,22),'#ffd9dc40','#fff4eb0e','#fffeff00'));
  }
  c.translate(x,y);c.rotate(rotation);c.scale(1,len/(44*Math.sqrt(stretch)));
  oval(0,0,8,46,fade(c.createLinearGradient(0,-46,0,46),'#ffffff00','#ffffff66','#ffffff00'));
  shape('M-2 26 C-6 10 -4 -28 0 -36 C5 -29 4 22 -2 26',fade(c.createLinearGradient(0,-37,0,27),'#ffffff00','#ffffffdc','#ffffff00'));
  c.restore();
  shape('M14 157 Q21 178 47 181 Q18 183 14 157Z','#ffffff28');
  for(const charm of art?.charms||[])drawCharm(c,charm,stretch);
  c.restore();
}
const contours=[
 'M48 1 C13 1 0 42 1 93 L3 141 C3 170 17 185 44 185 C76 185 96 165 98 134 C102 71 98 1 48 1 Z',
 'M48 1 C14 1 0 37 1 95 L3 151 C6 197 93 204 96 155 Q106 45 76 13 Q64 1 48 1Z',
 'M49 1 C17 1 0 34 1 89 Q1 152 6 162 C17 198 88 199 95 161 C101 123 112 0 49 1Z',
 'M50 1 C14 1 0 51 1 107 C1 168 5 186 45 188 Q94 191 96 158 C101 100 110 0 50 1Z',
 'M51 2 C24 2 2 38 1 103 C0 142 6 160 25 170 C42 179 69 181 85 178 C97 175 100 153 99 103 C98 43 83 2 51 2Z'
];
// The photographed cuticles differ, especially at the pinky and thumb.
// Reuse the same base for every filed tip and its selection outline.
const beds=[
 ' C97 168 75 185 44 185 C17 185 2 170 0 143 Z',
 ' C100 176 85 190 49 190 C15 190 0 174 0 143 Z',
 ' C100 176 85 190 52 190 C16 190 0 177 0 143 Z',
 ' C100 176 85 189 55 189 C14 189 1 176 0 143 Z',
 ' C99 165 95 177 84 179 C66 181 40 178 24 170 Q6 161 0 143 Z'
];
export function nailPath(nail,outline=-1){
  const shape=shapeFor(nail);
  if(!beds[outline])return shape.path;
  return shape.id==='oval'?contours[outline]:shape.tip+beds[outline];
}
// Fit a circular charm inside the silhouette, including the angled tip.
// The stored position is in nail coordinates, independent of screen size.
const hitTest=document.createElement('canvas').getContext('2d');
export function placeCharm(nail,charm,x,y){
  const path=new Path2D(nailPath(nail)),r=charm[3],stretch=Math.max(.87,lengthScale(nail));
  const fits=(u,v)=>{
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      if(!hitTest.isPointInPath(path,u+r*Math.cos(a),v+r*Math.sin(a)/stretch))return false;
    }
    return true;
  };
  for(let i=0;i<=40;i++){
    const u=Math.round(x+(50-x)*i/40),v=Math.round(y+(108-y)*i/40);
    if(fits(u,v)){charm[1]=u;charm[2]=v;return}
  }
}
export function fitCharms(nail){
  for(const item of nail.art?.charms||[])placeCharm(nail,item,item[1],item[2]);
  return nail;
}
export function paint(nail,outline=-1,small=false){
  const path=nailPath(nail,outline);
  // Keep individual flowers and small painted details in proportion as
  // the nail extends. Long strokes and the polish still cover the full nail.
  const stretch=Math.max(.87,lengthScale(nail,outline>=0));
  const key=(nail.edition||1)+':'+nail.id+':'+nail.hex+':'+path+':'+stretch+(nail.art?JSON.stringify(nail.art):'')+(nail.scan||'');
  const store=small?previews:cache;
  if(store.has(key))return store.get(key);
  const canvas=document.createElement('canvas');
  const scale=small?1:2;
  canvas.width=100*scale;canvas.height=190*scale;
  const c=canvas.getContext('2d');
  c.scale(scale,scale);
  render(c,designs[nail.id],nail.hex,new Path2D(path),shapeFor(nail).id,outline,stretch,nail.art,nail.scan,nail.edition);
  if(store.size>=(small?360:100))store.delete(store.keys().next().value);
  store.set(key,canvas);
  return canvas;
}
export function paintSample(canvas,nail,mirror=false){
  const ctx=canvas.getContext('2d'),width=canvas.width,height=canvas.height;
  const scale=lengthScale(nail);
  const w=width/(1+Math.max(0,scale-1)*.65),h=height*Math.min(1,scale);
  ctx.clearRect(0,0,width,height);
  ctx.save();
  ctx.translate(width/2,0);
  if(mirror)ctx.scale(-1,1);
  ctx.drawImage(paint(nail,-1,width<=100),-w/2,(height-h)/2,w,h);
  ctx.restore();
}
