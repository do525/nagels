import {paintedSets} from './illustrations.js';
import {marineSets} from './marine.js';
import {asNail,designs,swatches,inCategory} from './catalog.js';
import {lengthFor} from './shapes.js';

// Every row is in anatomical order, from pinky to thumb. Resolve motifs by
// name and geometry so changing a catalog's display order does not change a set.
const lookup=new Map(designs.map(d=>[[d.motif,d.layout,d.finish].join('/'),d.id]));
function art(motif,color,layout=0,finish=0){
  const id=lookup.get([motif,layout,finish].join('/'));
  if(id===undefined || !swatches[color])throw new Error('Onbekend ontwerp of kleur voor '+motif);
  return asNail(id,swatches[color].hex);
}
const gloss=c=>art('solid',c);
const chrome=c=>art('solid',c,0,3);
const glitter=c=>art('solid',c,0,2);
const pearl=c=>art('solid',c,0,4);
const gold=c=>art('solid',c,0,1);
const french=(c,k=0,f=0)=>art('french',c,k,f);

const combinations=[
  ['Cherry Amour',gloss(6),art('heart',6),art('side',6,0,1),gloss(6),french(6)],
  ['Pearl Bride',french(12),pearl(1),glitter(35),french(12,1,1),chrome(18)],
  ['Jade Garden',gloss(40),art('marble',39,0,1),gold(40),art('leaf',40,4),gloss(39)],
  ['Pink Disco',chrome(4),art('swirl',4,0,1),glitter(2),art('aura',4),chrome(2)],
  ['Latte Leopard',gloss(11),art('leopard',11),gloss(14),art('side',11,0,1),gloss(11)],
  ['Daisy Days',gloss(31),art('daisy',12),french(31),art('daisy',12,4),gloss(31)],
  ['Midnight Sky',gold(47),art('moon',47,1),art('star',46,2),glitter(55),gloss(47)],
  ['Lavender Haze',chrome(48),art('petal',8,2),art('aura',49),french(8),chrome(8)],
  ['Strawberry Milk',gloss(2),art('cherry',5,1),french(5,1),art('bow',5,1),gloss(5)],
  ['Ocean Breeze',art('fade',42,3),art('wave',41,2),chrome(9),art('marble',41,2,1),gloss(41)],
  ['Black Tie',gloss(59),french(59,1,1),glitter(35),art('v',59),gold(59)],
  ['Peach Sorbet',gloss(20),art('iris',24,2),art('fade',20,4),art('side',24,4),gloss(24)],
  ['Rose Quartz',gloss(3),art('milk',3,2,1),chrome(2),art('milk',2),gloss(3)],
  ['Matcha Latte',gloss(37),art('leaf',38,1),art('swirl',37,3),french(37,1),gloss(10)],
  ['Velvet Ruby',gloss(27),art('gem',27,5),chrome(26),gloss(27),gold(27)],
  ['Blue Porcelain',french(44),art('iris',44,0),gloss(12),art('leaf',44,4),chrome(44)],
  ['Honey Glow',gloss(14),glitter(35),art('wave',34,5,1),gold(17),gloss(17)],
  ['Cotton Candy',gloss(19),art('check',48,2),art('aura',19,3),art('heart',43,1),gloss(43)],
  ['Paris Chic',french(12,1),art('bow',59,7),french(12),french(12,1),art('side',12,4)],
  ['Desert Sun',gloss(29),art('burst',33,3),gloss(20),art('wave',29,2),gloss(33)],
  ['Emerald Night',chrome(40),glitter(35),art('star',40,5),gold(40),chrome(39)],
  ['Lilac Picnic',gloss(8),art('plaid',8),art('daisy',12,2),art('check',8,1),gloss(48)],
  ['Snow Queen',gloss(54),art('gem',55,0),chrome(54),glitter(55),french(54,4,4)],
  ['Pink Safari',gloss(4),art('zebra',59),chrome(4),art('leopard',4),gloss(59)],
  ['Boho Nude',gloss(13),art('leaf',17,6),art('side',13,1,1),art('dot',17,1),gloss(14)],
  ['Club Neon',gloss(44),art('swirl',22,4),gloss(22),art('check',44,3),gloss(30)],
  ['Wine & Roses',gloss(28),art('petal',6,8,1),gloss(6),french(28,0,1),gloss(28)],
  ['Silver Lining',chrome(55),art('marble',58,3),glitter(55),art('v',59,1),chrome(58)],
  ['Mint Crush',gloss(36),art('heart',39,5),french(36,2),art('dot',39,0),gloss(39)],
  ['Balletcore',pearl(18),art('bow',3,1),french(12,0,4),art('bow',3,4),chrome(18)],
  ['Denim Day',gloss(45),art('check',45,1),chrome(9),french(45,3),gloss(46)],
  ['Mango Sunset',gloss(32),art('fade',30,5),art('swirl',24,6),gloss(24),art('aura',32,2)],
  ['Mocha Mood',gloss(11),gloss(16),gloss(17),gloss(14),gloss(13)],
  ['Purple Rain',chrome(51),art('star',51,0),glitter(49),art('aura',50,1),gloss(51)],
  ['Wild West',gloss(16),art('cow',16),gold(14),art('cow',11,2),gloss(11)],
  ['Candy Hearts',gloss(25),art('heart',4,4),art('heart',25,1),art('heart',4,3),gloss(4)],
  ['Opal Dream',chrome(54),art('milk',8,3,4),pearl(48),art('aura',42,6),glitter(55)],
  ['Lemon Grove',gloss(31),art('leaf',37,2),art('daisy',30,1),french(37,3),gloss(37)],
  ['Scarlet Silk',gloss(26),art('bow',26,5),chrome(27),art('wave',26,3,1),gloss(28)],
  ['Café Crème',french(16,3),art('milk',14,7),gloss(13),art('swirl',16,4),gold(11)]
];

// Each palette pairs a main polish, a contrasting accent and a softer shade.
const palettes=[
  ['Ruby',26,35,3],['Sage',37,40,10],['Glacier',9,55,54],['Honey',14,11,0],
  ['Lilac',8,51,48],['Coral',24,30,20],['Midnight',47,55,45],['Blush',2,6,18],
  ['Emerald',40,35,39],['Cocoa',16,34,13],['Orchid',23,52,19],['Ocean',41,42,36],
  ['Peony',4,22,2],['Champagne',35,17,0],['Denim',45,46,9],['Cinnamon',29,35,15],
  ['Lime',37,30,31],['Merlot',27,26,3],['Frost',54,43,48],['Caramel',17,35,14],
  ['Plum',7,23,53],['Lagoon',42,41,9],['Sunset',32,24,31],['Onyx',59,55,57],
  ['Ballet',18,3,1],['Olive',38,35,37],['Sapphire',44,46,43],['Apricot',20,33,13],
  ['Violet',50,49,8],['Cherry',6,28,2],['Mint',36,39,10],['Graphite',58,59,55]
];
// Signature motif and complementary detail for each collection.
const themes=[
  ['Valentine','heart','bow'],['Meadow','daisy','leaf'],['Veins','marble','milk'],
  ['Eclipse','moon','star'],['Ribbon','bow','dot'],['Mirage','aura','wave'],
  ['Safari','leopard','side'],['Royale','french','gem'],['Cascade','wave','swirl'],
  ['Tartan','plaid','cherry'],['Petals','petal','iris'],['Fireworks','burst','star'],
  ['Twilight','fade','moon'],['Jungle','leaf','leopard'],['Confetti','dot','heart'],
  ['Bouquet','iris','daisy'],['Gambit','check','plaid'],['Halo','gem','aura'],
  ['Rodeo','cow','v'],['Soufflé','milk','marble'],['Fever','cherry','french'],
  ['Orbit','star','moon'],['Ripple','swirl','fade'],['Edge','v','check'],
  ['Savanna','zebra','wave'],['Twist','side','swirl'],['Lace','french','bow'],
  ['Bloom','petal','leaf'],['Constellation','star','gem'],['Kiss','heart','cherry']
];

// Give every theme a recurring, small detail and leave quiet nails around
// the two illustrated fingers. All placements are editable studio pieces.
const ornaments=[32,37,54,24,5,55,48,50,42,47,51,36,24,52,49,37,35,48,4,0,32,36,43,46,41,43,5,52,36,39];
const borders=[12,42,47,0,41,13,38,43,36,37];
function arrange(theme,variation){
  const [shade,main,accent,soft]=palettes[(variation+theme*11)%palettes.length];
  const [title,hero,detail]=themes[theme];
  const layout=(variation+theme*2)%9;
  const finish=[0,1,0,3,2,4,0,1][(Math.floor(variation/4)+theme)%8];
  const feature=art(hero,main,layout,finish);
  const base=gloss(main),light=gloss(soft);
  const style=(variation+theme*3)%10;
  const ornament=ornaments[theme];
  const a=swatches[accent].hex,m=swatches[main].hex;
  const bead=(id,x,y,r,turn,ink)=>id>=32?[id,x,y,r,turn,ink]:[id,x,y,r,turn];
  const location=[[50,141],[71,82],[40,109],[31,112],[55,130],[65,148],[50,66],[37,127],[51,147],[49,85]][style];
  const motif=bead(ornament,...location,ornament===48?5:ornament>=40?15:12,(style%3-1)*21,a);
  const echo={...light,art:{patterns:style===9?[[12,m]]:[],charms:[motif]}};
  const line=borders[(theme+Math.floor(variation/3))%borders.length];
  const tip={...light,art:{patterns:[[line,m]],charms:[]}};
  const detailInk=accent===35||accent===55?accent:main;
  const companion=art(detail,detailInk,(variation*5+theme)%9,0);
  const rim={...base,art:{patterns:[[41,a]],charms:[]}};
  const jewel={...base,art:{patterns:[],charms:[bead(48,50,168,4,0,a)]}};
  const silk=finish===2?glitter(accent):finish===3?chrome(soft):gloss(accent);
  const arrangements=[
    [base,feature,echo,light,base],
    [rim,light,feature,tip,base],
    [light,companion,base,feature,light],
    [base,tip,feature,jewel,base],
    [light,feature,echo,base,rim],
    [base,silk,feature,tip,base],
    [base,feature,companion,light,jewel],
    [light,tip,echo,feature,base],
    [jewel,base,feature,light,tip],
    [base,echo,feature,tip,light]
  ];
  return [shade+' '+title,...arrangements[style]];
}
// Group the actual polishes used on the nails, independently of design names.
// The first shade in each family is its sample in the filter.
const families=[
  ['Roze',[4,1,2,3,18,19,21,22],'pink'],
  ['Rood',[5,6,25,26,27,28],'red'],
  ['Oranje',[32,20,24,33],'perzik koraal'],
  ['Geel',[30,31]],['Groen',[39,10,36,37,38,40,41]],
  ['Blauw',[44,9,42,43,45,46,47]],['Paars',[49,7,8,23,48,50,51,52,53],'lila'],
  ['Nude',[13,0,56],'beige crème'],['Bruin',[17,11,14,15,16,29]],
  ['Brons',[34]],['Goud',[35]],['Zilver',[55]],
  ['Wit',[12,54]],['Grijs',[57,58]],['Zwart',[59]]
];
export const setColors=families.map(([name,ids])=>({name,hex:swatches[ids[0]].hex}));
const shades=new Map();
for(const [name,ids,aliases=''] of families){
  for(const id of ids){
    const color=swatches[id];
    shades.set(color.hex,{name,terms:[color.name,name,aliases,color.hex].join(' ')});
  }
}
// Keep the first 40 entries stable. Names are also the existing favorite keys.
for(let variation=0;variation<palettes.length;variation++){
  for(let theme=0;theme<themes.length;theme++)combinations.push(arrange(theme,variation));
}
const inks=n=>[n.hex,...(n.art?.patterns||[]).map(p=>p[1]),...(n.art?.charms||[]).map(c=>c[5])].filter(hex=>shades.has(hex));
export const completeSets=combinations.map(([name,...nails],index)=>({
  name,number:index+1,nails:nails.map(n=>({...n})),
  colors:[...new Set(nails.flatMap(inks).map(hex=>shades.get(hex).name))]
}));
completeSets.push(...marineSets);
for(const {name,looks,colors,keywords,shape,length} of paintedSets){
  completeSets.push({name,keywords,colors,collection:'Nieuw',number:completeSets.length+1,
    nails:looks.map(d=>asNail(d.id,d.hex,shape,length))});
}
// Surface the recent sets among the classics without renumbering catalogue entries.
export function studioSetOrder(list){
  const front=[1,2,1004,1001,1006,1005,3,1007,1008,4,1002,1010,1009,1011,5,1012,1013,1003,1014,6,1015,1016,1017,1018,7,1019,1020,1021,1022,1023];
  const wanted=new Map(list.map(d=>[d.number,d]));
  const first=front.map(n=>wanted.get(n)).filter(Boolean);
  for(const n of front)wanted.delete(n);
  return [...first,...wanted.values()];
}
const plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const setTerms=completeSets.map(s=>plain([s.name,s.collection,s.keywords,...s.colors,...s.nails.map(n=>{
  const d=designs[n.id];
  return [d.name,d.category,d.keywords,d.effect,d.effect==='Cat-eye'?'cat eye cateye velvet':'',['','goud','glitter','chrome','parels'][d.finish],...inks(n).map(hex=>shades.get(hex).terms)].join(' ');
})].join(' ')));
export function filterSets({colors=[],search='',category='Alles',finish=-1,liked=false},favorites=new Set()){
  const q=plain(search.trim());
  const number=q.match(/^(?:set\s*)?#?(\d+|1\.\d{3})$/)?.[1];
  const words=q.split(/\s+/);
  return completeSets.filter((s,i)=>{
    if(liked&&!favorites.has(s.name))return false;
    if(!colors.every(color=>s.colors.includes(color)))return false;
    if(number ? s.number!==Number(number.replace('.','')) : q&&!words.every(w=>setTerms[i].includes(w)))return false;
    return s.nails.some((n,index)=>{
      const d=s.details?.[index]||designs[n.id];
      return (s.collection===category||inCategory(d,category))&&(finish===-1||d.finish===finish);
    });
  });
}
export function fitSet(preset,hand){
  // The curated manicures include their silhouette. Always copy the editable layers.
  if(preset.collection)return preset.nails.map(n=>structuredClone(n));
  return preset.nails.map((n,i)=>({...n,...(n.art?{art:structuredClone(n.art)}:{}),shape:hand?.[i].shape||'oval',length:lengthFor(hand?.[i]).id}));
}
export function handsForSet(preset,current){
  return [fitSet(preset,current?.[0]),fitSet(preset,current?.[1])];
}
export function matchesHand(nails,preset){
  return preset.nails.every((p,i)=>{
    const n=nails[i];
    return !n.scan&&n.id===p.id&&n.edition===p.edition&&n.hex===p.hex&&
      JSON.stringify(n.art)===JSON.stringify(p.art);
  });
}
