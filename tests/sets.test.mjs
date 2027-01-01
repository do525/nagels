import {test} from 'node:test';
import assert from 'node:assert/strict';
import {completeSets,handsForSet,matchesHand,filterSets,setColors} from '../public/sets.js';
import {designs,motifSelection,spreadDesigns,displayOrder,inCategory} from '../public/catalog.js';
import {shapes,shapeFor,nailBounds,lengths,lengthFor} from '../public/shapes.js';

test('Alle lengtes veranderen de top, houden het nagelbed op zijn plaats en blijven bij een setwissel',()=>{
  assert.equal(lengthFor({}).id,'medium');
  assert.equal(lengthFor({length:'unknown'}).id,'medium');
  for(const shape of shapes)for(const onModel of [false,true])for(const a of [-.585,0,.585,2.1]){
    const p={x:327,y:127,a,w:58,h:114};
    let height=0;
    for(const size of lengths){
      const b=nailBounds(p,{shape:shape.id,length:size.id},onModel);
      assert.ok(b.h>height);
      height=b.h;
      assert.equal(b.w,p.w);
      assert.ok(Math.abs((b.x-p.x)-Math.sin(a)*(b.h-p.h)/2)<1e-8);
      assert.ok(Math.abs((b.y-p.y)+Math.cos(a)*(b.h-p.h)/2)<1e-8);
      if(size.id==='medium')assert.deepEqual(b,nailBounds(p,{shape:shape.id},onModel));
    }
  }
  const saved=handsForSet(completeSets[0]);
  saved[0][1].length='xl';
  saved[1][2].length='short';
  const result=handsForSet(completeSets[123],saved);
  assert.deepEqual(result.flat().map(n=>n.length),saved.flat().map(n=>n.length));
});

test('Acht nagelvormen blijven bij de nagelriem en behouden elke vinger bij een andere set',()=>{
  assert.equal(new Set(shapes.map(s=>s.path)).size,8);
  assert.equal(shapeFor({id:0}).id,'oval');
  const cuticle=p=>[p.x-Math.sin(p.a)*p.h/2,p.y+Math.cos(p.a)*p.h/2];
  for(const shape of shapes){
    for(const a of [-1.4,-.23,0,.68,2.1]){
      const base={x:170,y:325,w:56,h:116,a};
      for(const onModel of [false,true]){
        const bounds=nailBounds(base,{shape:shape.id},onModel);
        assert.ok(cuticle(base).every((v,i)=>Math.abs(v-cuticle(bounds)[i])<1e-8));
        if(['square','squoval'].includes(shape.id)){
          if(onModel)assert.ok(bounds.h<base.h&&bounds.h>.8*base.h);
          else assert.equal(bounds.h,base.h);
        }
      }
    }
  }
  const original=handsForSet(completeSets[0]);
  original[0][1].shape='coffin';
  original[1][3].shape='square';
  const pair=handsForSet(completeSets[999],original);
  assert.deepEqual(pair.flat().map(n=>n.shape),original.flat().map(n=>n.shape));
  assert.ok(pair.every(hand=>matchesHand(hand,completeSets[999])));
  assert.ok(completeSets.slice(0,1000).every(s=>s.nails.every(n=>n.shape==='oval')));
  assert.deepEqual(completeSets.slice(1000,1003).map(s=>s.nails[2].shape),['almond','almond','oval']);
});

test('1.023 unieke combinaties met tien apart bewerkbare nagels',()=>{
  assert.equal(completeSets.length,1023);
  const recipe=n=>JSON.stringify([n.id,n.art?.patterns.map(([id])=>id),n.art?.charms.map(c=>c.slice(0,5))]);
  assert.equal(new Set(completeSets.map(s=>s.nails.map(recipe).sort().join('/'))).size,1023);
  assert.equal(new Set(completeSets.map(s=>s.name)).size,1023);
  assert.equal(new Set(completeSets.map(s=>s.nails.map(recipe).join('/'))).size,1023);
  assert.equal(completeSets[0].name,'Cherry Amour');
  assert.equal(completeSets[35].name,'Candy Hearts');
  assert.ok(completeSets.every((s,i)=>s.number===i+1));
  for(const preset of completeSets){
    const pair=handsForSet(preset);
    assert.deepEqual(pair.map(hand=>hand.length),[5,5]);
    assert.equal(new Set(pair.flat()).size,10);
    for (const n of pair.flat()){
      assert.ok(designs[n.id]);
      assert.match(n.hex,/^#[0-9A-F]{6}$/i);
    }
    pair[0][0].hex='#000000';
    assert.equal(matchesHand(pair[0],preset),false);
    assert.equal(matchesHand(pair[1],preset),true);
  }
});

test('Blauw & goud bewaart de vingervolgorde en de bewerkbare lagen op beide handen',()=>{
  const results=filterSets({category:'Blauw & goud'});
  assert.deepEqual(results.map(s=>s.number),[1001,1002,1003]);
  assert.equal(filterSets({search:'1.003'})[0].name,'Blauwe wilg');
  assert.equal(filterSets({search:'ruitjes',colors:['Blauw','Goud']})[0].number,1002);
  assert.equal(results[0].nails[1].art.patterns[0][0],36);
  assert.equal(results[1].nails[1].art.patterns[0][0],39);
  assert.equal(results[1].nails[2].art.patterns[1][0],38);
  const pair=handsForSet(results[2]);
  assert.equal(pair[0][0].art.charms[0][0],48);
  pair[0][0].art.charms[0][1]=25;
  assert.equal(pair[0][3].art.charms[0][1],50);
  pair[0][2].art.patterns.pop();
  assert.equal(matchesHand(pair[0],results[2]),false);
  assert.equal(pair[1][2].art.patterns.length,3);
  assert.equal(results[2].nails[2].art.patterns.length,3);
});

test('Effectfilters vinden losse nagels én sets met een bijpassende nagel',()=>{
  for(const category of ['Cat-eye','Jelly','Kant','Schildpad']){
    const matching=displayOrder.filter(d=>inCategory(d,category));
    assert.ok(matching.length>0);
    assert.ok(matching.every(d=>d.effect===category));
    const sets=filterSets({category});
    assert.ok(sets.length>0);
    assert.deepEqual(sets,completeSets.filter(s=>s.nails.some(n=>designs[n.id].effect===category)));
  }
});

test('De afwisseling binnen een pagina bewaart alle nagels en hun nummers',()=>{
  for(let i=0;i<displayOrder.length;i+=60){
    const page=displayOrder.slice(i,i+60);
    const original=[...page],arranged=spreadDesigns(page);
    assert.deepEqual(page,original);
    assert.deepEqual(arranged,spreadDesigns(page));
    assert.deepEqual(arranged.map(d=>d.id).sort(),original.map(d=>d.id).sort());
  }
});

test('Een motief per groep, ook nadat de eerste variant is weggefilterd',()=>{
  const selected=motifSelection([...displayOrder,...designs.slice(1180)]);
  assert.equal(selected.length,141);
  const old=selected.filter(n=>!n.draw&&n.motif!=='solid');
  assert.equal(new Set(old.map(n=>n.motif)).size,old.length);
  const bow=designs.filter(d=>d.motif==='bow');
  assert.equal(motifSelection(bow).length,1);
  assert.equal(motifSelection(bow.slice(8)).length,1);
  assert.equal(motifSelection(bow.slice(8))[0].id,bow[8].id);
  assert.equal(selected.filter(n=>n.draw).length,105);
  assert.equal(new Set(selected.slice(0,20).filter(n=>n.draw).map(d=>d.group)).size,selected.slice(0,20).filter(n=>n.draw).length);
  assert.equal(filterSets({category:'Nieuw'}).length,20);
  assert.equal(filterSets({search:'koi'})[0].number,1006);
  assert.ok(completeSets.slice(1003).every(s=>s.nails.every(n=>designs[n.id].draw)));
  assert.equal(new Set(completeSets.slice(1003).flatMap(s=>s.nails.map(n=>n.id))).size,100);
});

test('Kleurfilter gebruikt de lak van de set en combineert meerdere kleuren',()=>{
  assert.equal(setColors.length,15);
  assert.equal(filterSets({}).length,1023);
  for(const {name} of setColors){
    const results=filterSets({colors:[name]});
    assert.ok(results.length>0);
    assert.ok(results.every(s=>s.colors.includes(name)));
  }
  assert.deepEqual(completeSets[0].colors,['Rood']);
  assert.deepEqual(completeSets[1].colors,['Wit','Roze','Goud']);
  const colors=['Roze','Goud'];
  assert.equal(filterSets({colors:['Roze']}).length,224);
  assert.equal(filterSets({colors}).length,29);
  assert.equal(filterSets({colors,search:'glitter'}).length,5);
  assert.equal(filterSets({colors,category:'Glitter',finish:2}).length,5);
  assert.equal(filterSets({colors,search:'set #2'})[0].name,'Pearl Bride');
  assert.equal(filterSets({colors,search:'#1'}).length,0);
  assert.equal(filterSets({colors,liked:true},new Set(['Cherry Amour','Pearl Bride'])).length,1);
  assert.equal(filterSets({search:'#1000'})[0].number,1000);
  assert.equal(filterSets({search:'roze glitter'}).length>0,true);
});
