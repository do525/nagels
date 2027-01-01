// The studio stores these looks as regular editable layers on a solid base.
// The five positions always run from the pinky to the thumb.
export const marineTitle='Blauw & goud';
export const marineColors=[
  ['Marineblauw','#0C2259'],['Nachtblauw','#102341'],['Mistblauw','#94A9C3'],
  ['Leisteenblauw','#586E8D'],['Porselein','#FFFDF4'],['Rosénude','#EDC5B9'],['Zacht goud','#D4A250']
].map(([name,hex])=>({name,hex}));
const [navy,night,sky,slate,white,nude,gold]=marineColors.map(c=>c.hex);
const style=(hex,patterns=[],charms=[],shape='almond',length='medium')=>({
  id:0,hex,custom:true,shape,length,...(patterns.length||charms.length?{art:{patterns,charms}}:{})
});
const french=(ink,trim=false)=>style(nude,trim?[[37,ink],[38,gold]]:[[37,ink]],[],'almond',trim?'medium':'long');
const stud=(size=5)=>[48,50,172,size,0,gold];
const breton=style(white,[[36,navy]],[],'almond','long');
const darkTip=french(navy),milkTip=french(white);
const tartan=style(white,[[39,night],[40,gold]]);
const goldTip=french(night,true),hem=style(sky,[[41,gold]]);
const rivet=style(slate,[],[stud(5)],'oval');
const willow=style(nude,[[44,slate],[45,white],[46,gold]],[[54,72,151,7,32,gold]],'oval');
const crossover=style(nude,[[42,slate],[43,gold]],[[54,29,105,6,-24,gold],stud(3)],'oval');
const frost=style(slate,[[47,white]],[[54,68,132,7,23,gold]],'oval');

export const marineSingles=[
  ['Bretonse streep',breton,'Grafisch',0,'marineblauw strepen wit verticaal'],
  ['Marine French',darkTip,'French',0,'blauwe tip rosénude amandel'],
  ['Ivoren French',milkTip,'French',0,'wit tip rosénude amandel'],
  ['Schotse ruit',tartan,'Grafisch',1,'ruitjes tartan wit nachtblauw goud plaid'],
  ['French met goud',goldTip,'French',1,'marineblauw goudlijn rosénude'],
  ['Mistblauwe zoom',hem,'Effen',1,'lichtblauw goudrand'],
  ['Gouden knopje',rivet,'Nail art',1,'stud parel leisteenblauw'],
  ['Wilgentak',willow,'Bloemen',1,'blaadjes bladeren blauw wit bladgoud bloemen'],
  ['Schuine French',crossover,'French',1,'blauw dubbele goudlijn goudfolie'],
  ['Porseleindraad',frost,'Grafisch',1,'krijtstreep blauw wit goudfolie']
].map(([name,recipe,category,finish,keywords])=>({name,recipe,category,finish,keywords,collection:marineTitle}));

const deep=style(navy,[],[],'almond','long'),midnight=style(night);
export const marineSets=[
  ['Marine & ivoor',[deep,breton,darkTip,milkTip,deep],['Blauw','Wit','Nude'],'marineblauw strepen gestreept bretonse streep witte french lange amandel'],
  ['Ruit & goud',[hem,tartan,goldTip,midnight,midnight],['Blauw','Wit','Goud','Nude'],'lichtblauw nachtblauw marineblauw tartan plaid ruitjes schotse ruit french goudlijn amandel'],
  ['Blauwe wilg',[rivet,crossover,willow,rivet,style(slate,[],[],'oval')],['Blauw','Wit','Goud','Nude'],'leisteenblauw takje bladgoud blaadjes bladeren bloemen goudfolie knopje stud schuine french ovaal']
].map(([name,nails,colors,keywords],i)=>({
  name,nails,colors,keywords,number:1001+i,collection:marineTitle,
  details:nails.map(n=>marineSingles.find(d=>d.recipe===n)||{category:'Effen',finish:0})
}));
