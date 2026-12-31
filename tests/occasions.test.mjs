import test from 'node:test';
import assert from 'node:assert/strict';
import {occasions,season,enabled,localDay} from '../public/occasions.js';
import {completeSets} from '../public/sets.js';
const get=id=>occasions.find(t=>t.id===id);
test('Thema’s gebruiken echte setnummers en blijven uit tot publicatie',()=>{
  assert.equal(new Set(occasions.map(t=>t.id)).size,20);
  for(const t of occasions){
    assert.ok(t.sets.every(n=>completeSets[n-1]?.number===n));
    assert.ok(!enabled(t,undefined,'2027-01-01'));
    assert.ok(enabled(t,{mode:'on'},'2027-01-01'));
    assert.ok(!enabled(t,{mode:'plan',from:'2027-02-01',to:'2027-02-02'},'2027-01-31'));
    assert.ok(enabled(t,{mode:'plan',from:'2027-02-01',to:'2027-02-02'},'2027-02-02'));
  }
});
test('Nederlands jaarrooster volgt Pasen, Koningsdag, Moederdag, winter en de jaargrens',()=>{
  assert.deepEqual(season(get('pasen'),'2027-01-01'),['2027-03-14','2027-03-29']);
  assert.deepEqual(season(get('pasen'),'2028-01-01'),['2028-04-02','2028-04-17']);
  assert.equal(season(get('koning'),'2025-01-01')[1],'2025-04-26');
  assert.equal(season(get('moeder'),'2027-01-01')[1],'2027-05-09');
  assert.deepEqual(season(get('winter'),'2028-01-31'),['2027-12-01','2028-02-29']);
  assert.ok(enabled(get('nieuwjaar'),{mode:'auto'},'2027-01-01'));
  assert.ok(!enabled(get('nieuwjaar'),{mode:'auto'},'2027-01-02'));
  assert.equal(localDay(new Date('2027-07-14T22:05:00Z')),'2027-07-15');
});
