// IDs are persisted in saved sets and shared designs. Append new items.
export const patterns=['French','Golven','Stippen','Bloemen','Hartjes','Ombré','Ruitjes','Sterren','Lijntjes','Luipaard','Glitter','Strikjes',
  'Fijn randje','Dubbel','Kruislijn','Contour','Boogjes','Zijde','Slinger','Golfjes','Waaier','Visgraat','Kant','Raster',
  'Bolletjes','Ringen','Driehoek','Ruiten','Schubben','Sterretjes','Maantjes','Twijgjes','Schelpjes','Tulpjes','Confetti','Mozaïek',
  'Bretons','Diepe French','Tiprand','Schotse ruit','Ruitlijntjes','Zoom','Schuine tip','Dubbele rand','Wilgenblad','Ivoortak','Bladgoud','Krijtstreep'];
export const charms=['Parel','Kristal','Hart','Bloem','Ster','Strik','Vlinder','Robijn',
  'Roséparel','Zilverparel','Goudparel','Zwarte parel','Trio','Parelboog','Krans','Druppel',
  'Smaragd','Saffier','Amethist','Citrien','Rozenkwarts','Opaal','Granaat','IJsblauw',
  'Maan','Zon','Schelp','Twijg','Kroon','Zeester','Ketting','Lotus',
  'Hartje','Cirkel','Vierkant','Ruit','Sterretje','Madelief','Driehoekje','Kus',
  'Streep','Duo','Golf','Boog','Stippellijn','Kruis','V-lijn','Lus',
  'Goudknopje','Goudtrio','Solitair','Blaadje','Bladpaar','Wilgentak','Folie','Gouddraad'];
export const patternLimit=3,charmLimit=20;
export function cleanArt(value){
  const valid=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
  if(!Array.isArray(value?.patterns)||!Array.isArray(value?.charms)||
    value.patterns.length>patternLimit||value.charms.length>charmLimit)return null;
  const result={patterns:[],charms:[]};
  for(const entry of value.patterns){
    if(!Array.isArray(entry)||entry.length!==2)return null;
    const [id,ink]=entry;
    if(!valid(id,0,patterns.length-1)||typeof ink!=='string'||!/^#[0-9a-f]{6}$/i.test(ink))return null;
    result.patterns.push([id,ink.toUpperCase()]);
  }
  for(const entry of value.charms){
    if(!Array.isArray(entry)||entry.length<4||entry.length>6)return null;
    const [id,x,y,r,angle,ink]=entry;
    if(!valid(id,0,charms.length-1)||!valid(x,0,100)||!valid(y,0,190)||!valid(r,2,22))return null;
    if(entry.length>=5&&!valid(angle,-180,180))return null;
    if(entry.length===6&&(id<32||typeof ink!=='string'||!/^#[0-9a-f]{6}$/i.test(ink)))return null;
    const item=[id,x,y,r];
    if(entry.length>=5)item.push(angle);
    if(entry.length===6)item.push(ink.toUpperCase());
    result.charms.push(item);
  }
  return result;
}
export function artSummary(art,colors=false){
  const amounts=new Map();
  for(const [id] of art.charms)amounts.set(id,(amounts.get(id)||0)+1);
  return [...art.patterns.map(([i,hex])=>patterns[i]+(colors?' '+hex:'')),
    ...Array.from(amounts,([i,n])=>{
      const inks=colors?[...new Set(art.charms.filter(c=>c[0]===i&&c[5]).map(c=>c[5]))]:[];
      return [(n>1?n+'× ':'')+charms[i],...inks].join(' ');
    })].join(' · ');
}
