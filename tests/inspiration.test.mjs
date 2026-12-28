import {test} from 'node:test';
import assert from 'node:assert/strict';
import {paletteFrom,photoSets,polishFrom} from '../public/inspiration.js';
import {designs} from '../public/catalog.js';
import {handsForSet} from '../public/sets.js';

function patch(base,tip=base){
  const width=36,height=64,data=new Uint8ClampedArray(width*height*4);
  for(let i=0;i<width*height;i++)data.set([...(i<width*22?tip:base),255],4*i);
  return {data,width,height};
}
test('Transparante delen en een witte marge verdringen de fotokleuren niet',()=>{
  const pink=[191,32,97,255],blue=[10,99,199,255];
  const photo=[...Array(60).fill([247,247,247,255]),...Array(160).fill([0,0,0,0]),...Array(22).fill(pink),...Array(8).fill(blue)].flat();
  const palette=paletteFrom(photo);
  assert.deepEqual(palette.slice(0,2),['#BF2061','#0A63C7']);
  assert.equal(photoSets([]),null);
  assert.deepEqual(paletteFrom([0,0,0,0]),[]);
  assert.deepEqual(paletteFrom([0,0,0,255]),['#000000']);
});
test('Een afbeelding geeft drie bewerkbare opties met echte kleuren, ook bij één tint',()=>{
  for(const palette of [['#603080'],['#1A41FF','#CD2D41','#614011']]){
    const result=photoSets(palette);
    assert.equal(result.hand,false);
    assert.equal(result.options.length,3);
    assert.equal(new Set(result.options.map(s=>s.nails.map(n=>n.id).join('/'))).size,3);
    for(const option of result.options){
      const nails=handsForSet(option).flat();
      assert.equal(nails.length,10);
      assert.equal(new Set(nails).size,10);
      assert.ok(nails.every(n=>designs[n.id]&&n.custom&&palette.includes(n.hex)));
    }
  }
});
test('Handfoto gebruikt de vijf nagelkleuren in de juiste volgorde en schat French tips',()=>{
  const patches=[[180,12,44],[83,175,155],[53,63,151],[224,179,48],[233,201,211]].map(c=>patch(c));
  const result=photoSets(['#665544'],patches);
  assert.ok(result.hand);
  assert.deepEqual(result.options[0].nails.map(n=>n.hex),['#B40C2C','#53AF9B','#353F97','#E0B330','#E9C9D3']);
  const french=polishFrom(patch([223,157,150],[249,249,249]));
  assert.equal(designs[french.id].motif,'french');
  assert.equal(french.hex,'#F9F9F9');
  const thin=patch([235,188,177]);
  for(let i=0;i<36*10;i++)thin.data.set([49,149,100,255],i*4);
  assert.equal(designs[polishFrom(thin).id].motif,'french');
  assert.equal(polishFrom(thin).hex,'#319564');
  const blank=patch([11,21,31]);blank.data.fill(0);
  assert.equal(photoSets(['#765678'],Array(5).fill(blank)).hand,false);
});
