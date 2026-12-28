// Each tip meets the nail bed at the same two points.
const root=' C100 176 91 189 50 189 C9 189 0 176 0 143 Z';
function shape(id,name,extra,outline,description){
  const tip='M0 143 '+outline+' L100 143';
  return {id,name,extra,tip,path:tip+root,description};
}
export const shapes=[
  shape('round','Rond',0,'L0 51 A50 50 0 0 1 100 51','Rechte zijkanten en een ronde top'),
  shape('oval','Ovaal',0,'C0 72 5 1 50 1 C95 1 100 72 100 143','Zacht gebogen zijkanten en een ovale top'),
  shape('almond','Amandel',.26,'C0 81 20 18 50 1 C80 18 100 81 100 143','Taps met een zachte punt'),
  shape('square','Vierkant',0,'C0 99 4 47 7 11 Q8 3 15 3 Q50 0 85 3 Q92 3 93 11 C96 47 100 99 100 143','Vlakke top met zacht gevijlde hoeken'),
  shape('squoval','Squoval',0,'C0 98 1 66 4 36 Q7 2 36 2 H64 Q93 2 96 36 C99 66 100 98 100 143','Vierkant met afgeronde hoeken'),
  shape('coffin','Ballerina',.33,'L0 108 L22 4 Q23 1 26 1 H74 Q77 1 78 4 L100 108','Coffin · taps met een smalle, vlakke top'),
  shape('stiletto','Stiletto',.56,'C0 95 17 61 50 0 C83 61 100 95 100 143','Lange, scherpe punt'),
  shape('lipstick','Lipstick',.34,'L0 62 Q0 57 5 54 L94 2 Q100 -1 100 6','Schuin aflopende top')
];
const byId=new Map(shapes.map(s=>[s.id,s]));
export const shapeFor=nail=>byId.get(nail?.shape)||byId.get('oval');

// Lengths are relative to the nail bed. The default keeps older sets intact.
// Tapered shapes need more room for their tip, even in the short version.
export const lengths=[
  {id:'short',name:'Kort',base:.78,tip:.54,trim:.3},
  {id:'medium',name:'Medium',base:1,tip:1,trim:1},
  {id:'long',name:'Lang',base:1.25,tip:.89,trim:.8},
  {id:'xl',name:'Extra lang',base:1.52,tip:.75,trim:.55}
];
const lengthById=new Map(lengths.map(l=>[l.id,l]));
export const lengthFor=nail=>lengthById.get(nail?.length)||lengthById.get('medium');
const modelTrim={square:.13,squoval:.095};
export function lengthScale(nail,onModel=false){
  const shape=shapeFor(nail),size=lengthFor(nail);
  return size.base+shape.extra*size.tip-(onModel?(modelTrim[shape.id]||0)*size.trim:0);
}
export function nailBounds(p,nail,onModel=false){
  // Move the centre by half the extension, leaving the cuticle fixed.
  const delta=p.h*(lengthScale(nail,onModel)-1);
  if(!delta)return p;
  return {...p,x:p.x+Math.sin(p.a)*delta/2,y:p.y-Math.cos(p.a)*delta/2,h:p.h+delta};
}
