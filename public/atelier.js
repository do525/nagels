// Background and placement treatments for the third collection. Coordinates
// are in the same 100 x 190 nail space as the studio tools.
const jewellery=['moon','star','gem'];
const painted=['heart','dot','petal','daisy','iris','leaf','cherry','bow',...jewellery];
export function treatment({motif:m,layout:k}){
  if(['leopard','cow'].includes(m)&&[1,5,7].includes(k))return 'Schildpad';
  if(['french','side','v','bow','gem'].includes(m)&&[1,8].includes(k))return 'Kant';
  if(['star','moon','gem','heart','dot','aura','swirl','fade'].includes(m)&&[2,4,7].includes(k))return 'Cat-eye';
  if(['heart','bow','cherry','petal','plaid','check','iris','marble','daisy'].includes(m)&&[3,5,8].includes(k))return 'Jelly';
  return '';
}
export function luminosity(hex){
  return .28*parseInt(hex.slice(1,3),16)+.57*parseInt(hex.slice(3,5),16)+.15*parseInt(hex.slice(5,7),16);
}
export function ground(c,d,tint,{mix,light,dark,fade,box,shape,line,disk,rand,gold}){
  const {motif:m,layout:k,finish:f}=d,kind=d.effect;
  const pale=luminosity(tint)>171;
  const soft=mix('#FFF4E8',tint,.21),deep=mix('#28101C',tint,.42);
  const chalk='#FFFAED',accent=pale?deep:chalk;
  if(kind==='Cat-eye'){
    const a=({2:-.62,4:.37,7:1.04})[k]+(f-2)*.13;
    const x=50+(f-2)*5,y=93+(k-4)*4;
    const beam=c.createLinearGradient(x-78*Math.cos(a),y-78*Math.sin(a),x+78*Math.cos(a),y+78*Math.sin(a));
    const glow=mix(tint,k===4?'#FFE5B0':k===2?'#E5ECFF':'#F9D7FB',.69);
    for(const [p,col] of [[0,dark(tint,.72)],[.25,dark(tint,.38)],[.4,tint],[.49,glow],[.53,light(tint,.63)],[.61,tint],[1,dark(tint,.76)]])beam.addColorStop(p,col);
    box(beam);
    c.save();
    for(let i=0;i<1150;i++){
      const u=rand()*100,v=rand()*190;
      const distance=Math.abs((u-x)*Math.cos(a)+(v-y)*Math.sin(a));
      c.globalAlpha=.12+.59*Math.exp(-distance*distance/650);
      disk(u,v,.18+rand()*.65,rand()>.42?chalk:glow);
    }
    c.restore();
  }else if(kind==='Jelly'){
    box(fade(c.createRadialGradient(36,74,7,49,98,105),mix('#FFF6EA',tint,.35),mix('#FFD3CB',tint,.61),dark(tint,.27)));
  }else if(kind==='Schildpad'){
    const honey=mix('#E2A153',tint,.15),amber=mix('#AB4A17',tint,.14);
    box(fade(c.createLinearGradient(0,0,85,173),amber,honey,'#FFD096',honey,amber));
    for(let i=0;i<28;i++){
      const x=rand()*100,y=rand()*190;
      const radius=7+rand()*19;
      disk(x,y,radius,fade(c.createRadialGradient(x,y,0,x,y,radius),'#321117BC','#75321184','#6F281200'));
    }
  }else if(kind==='Kant'){
    box(fade(c.createLinearGradient(0,0,0,190),'#FFE3D9',mix('#FAD5C9',tint,.17),'#E3ABA2'));
  }else if(painted.includes(m)){
    const matte=fade(c.createLinearGradient(0,0,85,193),soft,mix('#F4C9C0',tint,.14),soft);
    const color=fade(c.createLinearGradient(0,0,95,170),light(tint,.19),tint,dark(tint,.21));
    if(jewellery.includes(m))box(color);
    else if(k===0)box(f%2?color:matte);
    else if(k===1){
      box(matte);
      shape('M-3 -5H104V104Q50 -13 -3 104Z',color);
      line('M-3 116Q50 -3 104 116',f===1?gold:accent,2.1);
    }else if(k===2){
      box(color);
      shape('M-2 66Q47 11 103 83V156Q61 105 -4 159Z',matte);
    }else if(k===3){
      box(matte);
      shape('M-5 139C16 50 76 81 105 0V-4H-4Z',color);
    }else if(k===4){
      box(matte);
      shape('M-6 170Q50 122 107 34V-4H77Q54 81 -6 99Z',color);
    }else if(k===5){
      box(color);
      shape('M32 -5Q15 93 35 196H66Q84 89 65 -5Z',matte);
    }else if(k===6){
      box(matte);
      shape('M-5 -3H105V78Q44 51 -5 76Z M-5 134Q62 198 105 111V203H-5Z',color);
    }else if(k===7){
      box(color);
      shape('M-4 188Q53 58 105 188V197H-4Z',matte);
    }else{
      box(fade(c.createRadialGradient(50,90,4,50,94,83),soft,soft,light(tint,.29),tint));
    }
  }
  // Motifs should stay visible on very pale milk bases and dark velvet.
  if(kind==='Cat-eye'||(k===0&&f%2))return pale?deep:chalk;
  if(kind==='Jelly')return pale?deep:dark(tint,.34);
  return pale?dark(tint,.43):tint;
}
export function placement(d){
  const {layout:k,finish:f,motif:m}=d;
  const index=painted.indexOf(m);
  const flip=(f+index)%2===1,scale=1+(index%3)*.06;
  const rows=[
    [[26,42,13,-.31],[69,72,16,.22],[25,118,16,-.32],[70,147,11,.16],[53,20,7,.1]],
    [[49,114,27,.05],[71,82,8,.35]],
    [[17,53,31,-.7],[84,112,34,.5],[28,168,21,.2]],
    [[35,67,22,-.45],[66,133,26,.21]],
    [[22,131,14,.34],[49,85,21,.2],[73,45,12,-.36]],
    [[51,43,12,-.27],[50,96,23,.16],[49,146,11,.13]],
    [[54,115,31,.18],[23,76,15,-.63],[80,64,13,.44]],
    [[49,144,21,.09],[27,73,11,-.33],[67,49,18,.24]],
    [[51,91,40,-.18]]
  ];
  const offset=(index*3+f*7)%13-6;
  return rows[k].map(([x,y,r,a],i)=>[flip?100-x:x,y+offset+(i%2?4:-3),r*scale,(flip?-a:a)+(f-2)*.1]);
}
export function lace(c,d,ink){
  const reverse=d.layout===8;
  c.save();
  if(reverse){c.translate(100,190);c.rotate(Math.PI)}
  c.lineWidth=1.6;c.strokeStyle=ink;c.fillStyle=ink;
  for(let i=-1;i<=5;i++){
    const x=i*20+10,dy=(x-50)**2*.012;
    c.save();c.translate(x,31+dy);c.rotate((x-50)*.017);
    c.stroke(new Path2D('M-10 0Q0 24 10 0 M-10 4Q0 32 10 4 M-5 2Q0 -12 5 2Q0 11 -5 2Z'));
    for(let t=-1;t<=1;t++){c.beginPath();c.arc(t*5,19-Math.abs(t)*3,1.35,0,2*Math.PI);c.fill()}
    c.restore();
  }
  c.restore();
}
