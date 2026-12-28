// Tips run from left to right. Keep the same rounded cuticle on every shape.
const root=' C100 176 91 189 50 189 C9 189 0 176 0 143 Z';
const shape=(id,name,extra,tip,description)=>({
  id,name,extra,path:'M0 143 '+tip+' L100 143'+root,description
});
export const shapes=[
  shape('round','Rond',0,'L0 51 A50 50 0 0 1 100 51','Rechte zijkanten en een ronde top'),
  shape('oval','Ovaal',0,'C0 72 5 1 50 1 C95 1 100 72 100 143','Zacht gebogen zijkanten en een ovale top'),
  shape('almond','Amandel',.26,'C0 81 20 18 50 1 C80 18 100 81 100 143','Taps met een zachte punt'),
  shape('square','Vierkant',.06,'L0 5 Q0 1 4 1 H96 Q100 1 100 5','Rechte zijkanten en een vlakke top'),
  shape('squoval','Squoval',.03,'L0 35 Q0 1 32 1 H68 Q100 1 100 35','Vierkant met afgeronde hoeken'),
  shape('coffin','Ballerina',.33,'L0 108 L22 4 Q23 1 26 1 H74 Q77 1 78 4 L100 108','Coffin · taps met een smalle, vlakke top'),
  shape('stiletto','Stiletto',.56,'C0 95 17 61 50 0 C83 61 100 95 100 143','Lange, scherpe punt'),
  shape('lipstick','Lipstick',.34,'L0 62 Q0 57 5 54 L94 2 Q100 -1 100 6','Schuin aflopende top')
];
const byId=new Map(shapes.map(s=>[s.id,s]));
export const shapeFor=nail=>byId.get(nail?.shape)||byId.get('oval');

// Extend along the finger axis, preserving the position of the nail base.
export function nailBounds(p,nail){
  const delta=p.h*shapeFor(nail).extra;
  if(!delta)return p;
  return {...p,x:p.x+Math.sin(p.a)*delta/2,y:p.y-Math.cos(p.a)*delta/2,h:p.h+delta};
}
