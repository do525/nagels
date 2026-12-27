import {test} from 'node:test';
import assert from 'node:assert/strict';
import {completeSets,handsForSet,matchesHand,filterSets,setColors} from '../public/sets.js';
import {designs} from '../public/catalog.js';

test('1.000 unieke combinaties met tien apart bewerkbare nagels',()=>{
  assert.equal(completeSets.length,1000);
  assert.equal(new Set(completeSets.map(s=>s.name)).size,1000);
  assert.equal(new Set(completeSets.map(s=>s.nails.map(n=>n.id).join('/'))).size,1000);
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

test('Kleurfilter gebruikt de lak van de set en combineert meerdere kleuren',()=>{
  assert.equal(setColors.length,15);
  assert.equal(filterSets({}).length,1000);
  for(const {name} of setColors){
    const results=filterSets({colors:[name]});
    assert.ok(results.length>0);
    assert.ok(results.every(s=>s.colors.includes(name)));
  }
  assert.deepEqual(completeSets[0].colors,['Rood']);
  assert.deepEqual(completeSets[1].colors,['Wit','Roze','Goud']);
  const colors=['Roze','Goud'];
  assert.equal(filterSets({colors:['Roze']}).length,174);
  assert.equal(filterSets({colors}).length,23);
  assert.equal(filterSets({colors,search:'glitter'}).length,10);
  assert.equal(filterSets({colors,category:'Glitter',finish:2}).length,10);
  assert.equal(filterSets({colors,search:'set #2'})[0].name,'Pearl Bride');
  assert.equal(filterSets({colors,search:'#1'}).length,0);
  assert.equal(filterSets({colors,liked:true},new Set(['Cherry Amour','Pearl Bride'])).length,1);
  assert.equal(filterSets({search:'#1000'})[0].number,1000);
  assert.equal(filterSets({search:'roze glitter'}).length>0,true);
});
