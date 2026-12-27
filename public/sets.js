import {asNail,designs,swatches} from './catalog.js';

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
  ['Candy Hearts',gloss(25),art('heart',4,4),art('heart',25,1),art('heart',4,3),gloss(4)]
];
export const completeSets=combinations.map(([name,...nails])=>({name,nails}));
export function handsForSet(preset){
  return [structuredClone(preset.nails),structuredClone(preset.nails)];
}
export function matchesHand(nails,preset){
  return preset.nails.every(({id,hex},i)=>nails[i].id===id && nails[i].hex===hex);
}
