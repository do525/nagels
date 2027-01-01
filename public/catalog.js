import {paintedLooks} from './illustrations.js';
import {treatment} from './atelier.js';
import {marineColors,marineTitle} from './marine.js';
export const swatches = [
 ['Vanille','#F3E2CB'],['Ballet Slipper','#F5CBC8'],['Rosé','#ECA7B5'],['Dusty Rose','#BA7884'],['Hot Pink','#E3447C'],['Poppy Red','#D52636'],['Cherry Wine','#8A0D2C'],['Aubergine','#471735'],['Lilac','#B89AD9'],['Sky Blue','#8BB4DF'],['Pistache','#99B19A'],['Espresso','#51312B'],
 ['Pearl','#FFFCF5'],['Almond Milk','#EBC6B0'],['Caramel','#C08C65'],['Tan','#9E6347'],['Chocolate','#6B382D'],['Toffee','#955B3C'],
 ['Baby Pink','#F8DBE5'],['Candy','#F294BD'],['Peach','#F79D83'],['Bubblegum','#F46D9E'],['Magenta','#C80D68'],['Orchid','#BC64AE'],
 ['Coral','#EB5646'],['Scarlet','#F01430'],['Ruby','#AE0A27'],['Merlot','#660B22'],['Black Cherry','#3A101D'],['Cinnamon','#A4382C'],
 ['Sunshine','#FFDF4E'],['Butter','#FFF0AC'],['Tangerine','#FF722B'],['Pumpkin','#D96438'],['Bronze','#BD7959'],['Champagne','#D6AF7C'],
 ['Mint','#AFDBBD'],['Matcha','#859865'],['Olive','#505B37'],['Jade','#258D77'],['Forest','#184638'],['Teal','#136469'],
 ['Ocean','#60C9DF'],['Periwinkle','#8C97EC'],['Cobalt','#2147EA'],['Denim','#406792'],['Navy','#152449'],['Midnight','#15142F'],
 ['Iris','#CFC4EB'],['Amethyst','#8754AD'],['Violet','#6C2DBF'],['Grape','#552267'],['Plum','#7C3A5E'],['Mauve','#A0799E'],
 ['Frost','#EDF0F1'],['Silver','#BCBFC6'],['Stone','#A39A93'],['Ash','#696575'],['Graphite','#3F3F4A'],['Onyx','#16131A'],
].map(([name,hex])=>({name,hex}));

export const studioColors=[
  ['Ivoor','#FFF6E7'],['Amandel','#E7BF9E'],['Perzikthee','#E5A98B'],['Rozenwater','#E9BDB6'],
  ['Rozenhout','#C88C80'],['Klei','#B96B50'],['Kaneel','#9B5041'],['Kers','#812F39'],
  ['Koffie','#694138'],['Salie','#989E81'],['Zand','#C6AB91'],['Mokka','#976E59']
].map(([name,hex])=>({name,hex}));

// Each layout changes the geometry. The five finishes add different optical effects or embellishments.
const families = [
 ['french','French Kiss','French',0],['side','French Twist','French',6],['v','French V','French',5],
 ['swirl','Sweet Swirl','Abstract',8],['wave','Satin Waves','Abstract',4],['marble','Marmer','Abstract',10],
 ['leopard','Wild Cat','Animal',11],['zebra','Zebra','Animal',53],['cow','Cow Print','Animal',16],
 ['heart','Love Story','Nail art',6],['daisy','Daisy Dream','Bloemen',0],['petal','Blossom','Bloemen',4],
 ['leaf','Botanica','Bloemen',10],['star','Stardust','Nail art',35],['moon','Moonlight','Nail art',46],
 ['dot','Polka Dot','Grafisch',6],['check','Schaakbord','Grafisch',8],['plaid','Tartan','Grafisch',7],
 ['bow','Bonbon','Nail art',4],['cherry','Chérie','Nail art',6],['gem','Diamond','Nail art',35],
 ['aura','Soft Aura','Ombré',4],['fade','Ombré','Ombré',2],['burst','Sunbeam','Grafisch',30],
 ['iris','Florale','Bloemen',8],['milk','Marble Mist','Abstract',13]
];
const finishes = ['Original','Goudlijn','Glitter','Chrome','Parels'];
const layouts = ['Classic','Mini','Bold','Duo','Twist','Muse','Luxe','Midi','Maxi'];
export const designs=[];
const extra = [
 ['solid',0,0,'Cherry Glaze',6,'Effen'],['solid',0,2,'Rosé Glitter',3,'Glitter'],
 ['solid',0,3,'Pink Chrome',2,'Chrome'],['solid',0,4,'Pearl Nude',1,'Nail art'],
 ['solid',0,1,'Gold Frame',7,'Nail art']
];
for(const [motif,layout,finish,name,c,category] of extra){
  designs.push({motif,layout,finish,name,category,hex:swatches[c].hex});
}
for(const [motif,base,category,c] of families) {
  for(let finish=0;finish<5;finish++) for(let layout=0;layout<9;layout++) {
    designs.push({motif,layout,finish,category,hex:swatches[layout? (c+layout*7+finish*3)%swatches.length:c].hex,
      name:base+(layout?' '+layouts[layout]:'')+(finish?' · '+finishes[finish]:'')});
  }
}
const featured=[
 ['solid',0,0],['french',0,0,'Soft French','#FFFCF9'],['solid',0,2],['leopard',0,0,'Leopard','#432017'],
 ['heart',0,0,'Little Love'],['solid',0,3],['swirl',0,1,'Golden Swirl','#85112C'],['daisy',0,0,'Daisy Dream','#FFFCF8'],
 ['aura',0,0,'Pink Aura'],['marble',0,1,'Jade Marble','#609B8F'],['cherry',1,0,'Mon Chéri'],['star',2,0,'Starry Night','#53274C'],
 ['side',0,1,'Rouge French'],['check',2,0],['solid',0,4],['fade',4,0,'Sunset','#F8915C'],
 ['bow',1,0],['petal',2,1],['french',4,2],['zebra',0,0]
];
const ordered=featured.map(([m,l,f,n,h])=>{
  const d=designs.find(x=>x.motif===m && x.layout===l && x.finish===f);
  if(n)d.name=n;
  if(h)d.hex=h;
  return d;
});
const rest = designs.filter(d=>!ordered.includes(d));
let seed=39;
for(let i=rest.length-1;i>0;i--){
  seed=(seed*16807)%2147483647;
  const j=seed%(i+1);
  [rest[i],rest[j]]=[rest[j],rest[i]];
}
designs.splice(0,designs.length,...ordered,...rest);
// Append to the stable ID list so older sets and favourites keep their art.
const studioDesigns=[
  ['veil','Zachte gloed','Effen',4],
  ['rim','Fijne French','French',0],
  ['sprig','Duinbloem','Bloemen',8],
  ['ribbon','Zijde','Abstract',5],
  ['foil','Bladgoud','Nail art',11]
].map(([motif,name,category,color])=>({motif,name,category,hex:studioColors[color].hex,layout:0,finish:0}));
export const displayOrder=[...studioDesigns,...designs];
designs.push(...studioDesigns);
designs.forEach((d,i)=>{
  d.id=i;
  if(i>=featured.length&&i<designs.length-studioDesigns.length&&d.motif!=='solid'){
    d.edition=3;
    d.effect=treatment(d);
  }
});
// Append only. Existing nail IDs live in saved designs, blog posts and salon cards.
for(const d of paintedLooks){d.id=designs.length;designs.push(d)}
export const categories=['Alles','Nieuw','French','Aan zee','Bloemen','Fruit','Landschap',marineTitle,'Cat-eye','Jelly','Kant','Schildpad','Glitter','Chrome','Nail art','Abstract','Ombré','Animal','Grafisch','Effen'];
export function inCategory(d,c){
  return c==='Alles'||d.collection===c||d.effect===c||d.category===c||(c==='Glitter'&&d.finish===2)||(c==='Chrome'&&d.finish===3);
}
export const fingers=['Pink','Ringvinger','Middelvinger','Wijsvinger','Duim'];
export const hands=['Linkerhand','Rechterhand'];
export const asNail=(id,hex=designs[id].hex,shape='oval',length='medium')=>({id,hex,custom:false,shape,length,...(designs[id].edition?{edition:designs[id].edition}:{})});
export const studioSet={name:'Rozenhout',nails:[0,2,0,0,0].map(i=>asNail(studioDesigns[i].id))};
// Pair warm base colours with one small accent. Keep a custom tint from the
// studio when the user switches the motif on an individual nail.
export function studioVariation(currentHex){
  const pick=items=>items[Math.floor(Math.random()*items.length)];
  const color=pick(studioColors.filter(s=>s.hex!==currentHex));
  const accent=pick(studioDesigns.slice(1));
  const finger=pick([1,2,3]);
  const nails=studioSet.nails.map((_,i)=>i===finger?asNail(accent.id):
    {...asNail(studioDesigns[0].id,color.hex),custom:true});
  return {name:color.name+' met '+accent.name,nails};
}
// Choose after filtering. A hidden design or a filter can change the best
// representative, while recipes from salons always keep their own identity.
export function motifSelection(list){
  const families=new Map(),paintings=[],recipes=[];
  for(const d of list){
    if(d.recipe){recipes.push(d);continue}
    if(d.draw){paintings.push(d);continue}
    const key=d.motif==='solid'?'solid-'+d.finish:d.motif;
    const previous=families.get(key);
    if(!previous||previous.edition&&!d.edition)families.set(key,d);
  }
  // Start with the distinctive nail of each manicure, then mix their details.
  // Never put all five siblings together just because they share an ID range.
  const feature=[2,1,1,1,2,1,2,1,1,2,0,1,1,1,1,2,2,1,3,3,1];
  const rank=d=>((d.finger-feature[d.group]+5)%5)*feature.length+d.group;
  paintings.sort((a,b)=>rank(a)-rank(b));
  const classic=[...families.values()];
  const rows=recipes.filter(d=>d.key?.startsWith('X'));
  const marine=recipes.filter(d=>!d.key?.startsWith('X'));
  if(!paintings.length)return [...rows,...classic,...marine];
  let nextRecipe=12;
  if(classic.length)rows.push(...classic.splice(0,3));
  while(classic.length||paintings.length||marine.length){
    rows.push(...paintings.splice(0,2),...classic.splice(0,1),...paintings.splice(0,1),...classic.splice(0,1));
    if(rows.length>=nextRecipe&&marine.length){rows.push(marine.shift());nextRecipe+=13}
    if(!classic.length&&!paintings.length)rows.push(...marine.splice(0));
  }
  return rows;
}
// Preserve catalogue numbers and the first studio suggestions. On each page,
// space out repeated motifs, close shades and related prints horizontally
// and vertically for both the five- and ten-column grids.
export function spreadDesigns(page){
  const family=m=>['marble','milk'].includes(m)?'stone':['wave','swirl'].includes(m)?'wave':
    ['daisy','iris','petal'].includes(m)?'petals':['v','side','french'].includes(m)?'tip':m;
  const result=[],remaining=[...page];
  while(remaining.length){
    const first=remaining[0];
    if(first.recipe||!first.edition){result.push(remaining.shift());continue}
    const score=d=>{
      let value=0;
      for(const gap of [1,2,3,4,5,6,9,10,11]){
        const last=result.at(-gap);
        if(!last||last.recipe)continue;
        const weight=gap===1?10:gap===5||gap===10?5:2;
        if(family(last.motif)===family(d.motif))value+=weight*4;
        if(last.hex===d.hex)value+=weight*3;
        if(last.category===d.category)value+=weight;
        if(last.finish&&last.finish===d.finish)value+=weight;
      }
      return value;
    };
    let best=0,cost=score(first);
    for(let i=1;i<Math.min(remaining.length,14)&&cost;i++){
      const d=remaining[i];
      if(!d.edition||d.recipe)break;
      const penalty=score(d);
      if(penalty<cost){best=i;cost=penalty}
    }
    result.push(remaining.splice(best,1)[0]);
  }
  return result;
}
export function initialSet(){
  return [0,1].map(()=>studioSet.nails.map(n=>({...n})));
}
export const allColors=[...studioColors,...swatches,...marineColors];
const paintNames={
  '#701129':'Kersenwijn','#A3CEE8':'Poederblauw','#FFF1D6':'Room','#19387B':'Kobaltblauw',
  '#174841':'Dennengroen','#80B5AB':'Watermunt','#568C81':'Lagune','#A8C5AE':'Jadegroen',
  '#F4CCC5':'Poederroze','#5DA9B3':'Zeebries','#60A4B1':'Zeeglas','#C6AFE8':'Lavendel',
  '#A1B792':'Weidegroen','#E1C6EC':'Sering','#201C2A':'Zwarte inkt','#101C43':'Sterrennacht',
  '#172243':'Maanblauw','#0F244C':'Poolnacht','#E1B786':'Duinzand','#985936':'Kastanjebruin',
  '#A4B4A6':'Eucalyptus','#FFFCF5':'Melkwit','#E4B08F':'Zandsteen','#D17449':'Koperoranje',
  '#B85F43':'Terracotta','#EFA3A1':'Bloesemroze','#EAA830':'Honinggeel','#CD2F38':'Klaproos',
  '#99B943':'Kiwi','#BF6927':'Amber','#8B9F76':'Olijfblad','#62382C':'Cacao',
  '#735142':'Notenhout','#49637B':'Leisteen','#C7DDDE':'IJsblauw','#6B8C99':'Winterlucht',
  '#2A5145':'Mosgroen','#CD8643':'Kaneelstok','#8B4F38':'Koffieboon','#542F26':'Fondant','#D35D76':'Framboos'
};
export const colorName=hex=>allColors.find(s=>s.hex===hex)?.name||paintNames[hex?.toUpperCase()]||hex;
