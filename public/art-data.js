// IDs are persisted in saved sets and shared designs. Append new items.
export const patterns=['French','Golven','Stippen','Bloemen','Hartjes','Ombré','Ruitjes','Sterren','Lijntjes','Luipaard','Glitter','Strikjes'];
export const charms=['Parel','Kristal','Hart','Bloem','Ster','Strik','Vlinder','Robijn'];
export const patternLimit=3,charmLimit=6;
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
    if(!Array.isArray(entry)||entry.length!==4)return null;
    const [id,x,y,r]=entry;
    if(!valid(id,0,charms.length-1)||!valid(x,0,100)||!valid(y,0,190)||!valid(r,5,18))return null;
    result.charms.push([id,x,y,r]);
  }
  return result;
}
export function artSummary(art,colors=false){
  const amounts=new Map();
  for(const [id] of art.charms)amounts.set(id,(amounts.get(id)||0)+1);
  return [...art.patterns.map(([i,hex])=>patterns[i]+(colors?' '+hex:'')),
    ...Array.from(amounts,([i,n])=>(n>1?n+'× ':'')+charms[i])].join(' · ');
}
