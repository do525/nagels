import {test} from 'node:test';
import assert from 'node:assert/strict';
import {completeSets,handsForSet,matchesHand} from '../public/sets.js';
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
