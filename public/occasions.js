// The last column refers to the set numbers in the studio and the catalogue.
export const occasions=[
  ['winter','Winter','IJsblauw, parelmoer en zilver','12-01','02-28',[23,28,969,74,7]],
  ['carnaval','Carnaval','Neon, confetti en glitter','easter',[-64,-47],[26,4,385,175,325]],
  ['valentijn','Valentijnsdag','Rode hartjes en zachte roze accenten','02-14',[-21,0],[1,41,911,100,36]],
  ['lente','Lente','Saliegroen en veldbloemen','03-01','05-31',[6,14,702,882,522]],
  ['pasen','Pasen','Pastel, botergeel en kleine bloemen','easter',[-14,1],[6,9,22,38,762]],
  ['koning','Koningsdag','Oranje met goud of rood, wit en blauw','king',[-14,0],[12,20,922,485,333]],
  ['vrijheid','Bevrijdingsdag','Rood, wit, blauw en zilver','05-05',[-7,0],[1,16,28,632,39]],
  ['moeder','Moederdag','Rozen, bloemen en parelglans','mother',[-14,0],[2,13,27,116,506]],
  ['bruiloft','Bruiloft','French, fijne parels en champagne','05-01','09-30',[2,19,30,847,598]],
  ['pride','Pride','Kleurrijke details en opvallende glans','06-01','06-30',[26,36,4,385,175]],
  ['zomer','Zomer','Koraal, tropische tinten en zeegroen','06-01','08-31',[10,12,32,38,153]],
  ['festival','Festivalseizoen','Chrome, neon en glitters','06-15','08-31',[4,26,34,385,922]],
  ['herfst','Herfst','Kaneel, koffie en bladmotieven','09-01','11-30',[5,25,33,81,437]],
  ['halloween','Halloween','Nachtzwart, paars en oranje','10-31',[-21,0],[704,817,674,34,11]],
  ['sint','Sinterklaas','Robijn, chocolade en goud','12-05',[-18,0],[15,17,40,645,397]],
  ['kerst','Kerst','Dennengroen, rode ruitjes en strikken','12-25',[-28,1],[830,200,555,367,21,23]],
  ['nieuwjaar','Oud en nieuw','Vuurwerk, sterren en champagne','12-31',[-14,1],[819,352,609,28,11]],
  ['verjaardag','Verjaardag','Feestelijke glitter en bonte confetti',null,null,[4,36,385,175,325]],
  ['gala','Gala','Diepzwart, fluweelrood en glans',null,null,[11,15,21,258,598]],
  ['naturel','Naturel','Zachte koffietinten en subtiele French',null,null,[19,25,30,33,40]]
].map(([id,name,detail,start,end,sets])=>({id,name,detail,start,end,sets}));
export const localDay=(now=new Date())=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Amsterdam',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
const iso=date=>date.toISOString().slice(0,10);
const shift=(day,offset)=>iso(new Date(Date.parse(day+'T00:00:00Z')+offset*86400000));
function easter(year){
  const a=year%19,b=Math.floor(year/100),c=year%100;
  const h=(19*a+b-Math.floor(b/4)-Math.floor((b-Math.floor((b+8)/25)+1)/3)+15)%30;
  const l=(32+2*(b%4)+2*Math.floor(c/4)-h-c%4)%7;
  const code=h+l-7*Math.floor((a+11*h+22*l)/451)+114;
  return iso(new Date(Date.UTC(year,Math.floor(code/31)-1,code%31+1)));
}
function windowFor(t,year){
  let anchor=year+'-'+t.start;
  if(t.start==='easter')anchor=easter(year);
  if(t.start==='king'){
    anchor=year+'-04-27';
    if(new Date(anchor).getUTCDay()===0)anchor=shift(anchor,-1);
  }
  if(t.start==='mother'){
    anchor=year+'-05-08';
    anchor=shift(anchor,(7-new Date(anchor).getUTCDay())%7);
  }
  if(Array.isArray(t.end))return t.end.map(days=>shift(anchor,days));
  const until=year+Number(t.start>t.end);
  const end=t.id==='winter'?iso(new Date(Date.UTC(until,2,0))):until+'-'+t.end;
  return [anchor,end];
}
export function season(t,day){
  if(!t.start)return null;
  const y=Number(day.slice(0,4));
  return [y-1,y,y+1].map(year=>windowFor(t,year)).find(([,end])=>end>=day);
}
export function enabled(t,config,day){
  if(config?.mode==='on')return true;
  const range=config?.mode==='auto'?season(t,day):config?.mode==='plan'?[config.from,config.to]:null;
  return !!range&&range[0]<=day&&range[1]>=day;
}
