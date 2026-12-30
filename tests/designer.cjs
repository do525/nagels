const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const server=spawn(process.execPath,['server.mjs'],{windowsHide:true,env:{...process.env,PORT:'0',HOST:'127.0.0.1',NAIL_DB:':memory:'}});
let browser;
(async()=>{
  const url=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0];
  browser=await chromium.launch({channel:'chrome',headless:true});
  const page=await browser.newPage({viewport:{width:1366,height:900}});
  page.setDefaultTimeout(15000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  const read=key=>page.evaluate(k=>JSON.parse(localStorage.getItem('nm:'+k)),key);
  const click=s=>page.locator(s).first().click();
  const press=(sel,name)=>page.locator(sel).getByRole('button',{name,exact:true}).click();
  const tab=name=>press('.art-tabs',name);
  const snap=name=>page.screenshot({path:'tests/output/'+name+'.png'});
  await page.goto(url);await page.waitForSelector('.target.selected');
  await click('.target[aria-label^="Pink"]');
  const before=await read('draft');
  await click('#open-designer');await press('#art-base','Effen basis');
  await press('#art-lengths','Lang');await press('#art-shapes','Amandel');
  await press('#art-colors','Kers');
  await tab('Patronen');await press('#art-patterns','French');await press('#art-patterns','Bloemen');
  await press('#art-colors','Rozenwater');
  await tab('Charms');await press('#art-charms','Strik');await press('#art-charms','Parel');
  const box=await page.locator('#art-nail').boundingBox();
  await page.mouse.move(box.x+box.width/2,box.y+box.height*68/190);
  await page.mouse.down();
  await page.mouse.move(box.x+box.width*.34,box.y+box.height*.65,{steps:10});
  await page.mouse.up();
  await page.locator('#art-size').press('ArrowRight');
  await snap('designer-desktop');await click('#art-keep');
  const [stored]=await read('creations');
  assert.equal(stored.shape,'almond');assert.equal(stored.length,'long');assert.equal(stored.hex,'#812F39');
  assert.deepEqual(stored.art.patterns,[[0,'#FFF6E7'],[3,'#E9BDB6']]);
  const [id,x,y,r]=stored.art.charms[1];
  assert.ok(id===0&&Math.abs(x-34)<2&&Math.abs(y-124)<2&&r===11);
  await click('#dismiss');assert.deepEqual(await read('draft'),before);
  await page.reload();await click('#open-designer');await tab('Bewaard');await press('#art-collection','Nagel 1');
  await click('#art-apply');
  const after=await read('draft');
  assert.deepEqual(after.set[0][0],stored);
  assert.deepEqual(after.set[0].slice(1),before.set[0].slice(1));
  assert.deepEqual(after.set[1],before.set[1]);
  await click('#undo');assert.deepEqual(await read('draft'),before);
  await click('#redo');assert.deepEqual(await read('draft'),after);
  await click('#open-designer');
  for(const [width,height] of [[320,568],[375,812],[430,932],[812,375],[1024,768]]){
    await page.setViewportSize({width,height});
    for(const caption of ['Basis','Patronen','Charms','Bewaard']){
      await tab(caption);
      const issues=await page.evaluate(()=>{
        const selectors=['#dialog','#art-nail','.art-tabs','#art-options','#art-scope','#art-apply'];
        return selectors.filter(sel=>{
          const el=document.querySelector(sel),b=el.getBoundingClientRect();
          return b.left<0||b.top<0||b.bottom>innerHeight+1||b.right>innerWidth+1||b.height<25||el.scrollWidth>el.clientWidth+1;
        });
      });
      assert.deepEqual(issues,[],width+' '+caption+' '+issues.join(','));
      if(width===375&&caption==='Charms')await snap('designer-mobile');
    }
  }
  await tab('Charms');await click('#art-remove');
  await page.selectOption('#art-scope','hand');await click('#art-apply');
  const half=await read('draft');
  assert.ok(half.set[0].every(n=>n.art.charms.length===1));assert.deepEqual(half.set[1],before.set[1]);
  await click('#choose-hand');await click('[data-hand="1"]');await click('.target[aria-label^="Duim"]');
  await click('#open-designer');await tab('Bewaard');await press('#art-collection','Nagel 1');
  await tab('Patronen');await press('#art-patterns','Stippen');await press('#art-patterns','Ruitjes');
  assert.ok((await page.textContent('#art-message')).length);
  await tab('Charms');
  for(const name of ['Kristal','Hart','Vlinder','Robijn','Ster'])await press('#art-charms',name);
  assert.ok((await page.textContent('#art-message')).length);
  await page.selectOption('#art-scope','all');await click('#art-apply');
  const all=await read('draft');
  assert.ok(all.set.flat().every(n=>n.art.charms.length===6&&n.art.patterns.length===3));
  assert.ok(await page.evaluate(async()=>{
    const {decodeSet,design}=await import('./blog-account.js');
    const original=design(JSON.parse(localStorage.getItem('nm:draft')));
    const code=btoa(JSON.stringify(original));
    return JSON.stringify(decodeSet(code))===JSON.stringify(original);
  }));
  await click('#save');await click('#dialog button.primary');
  assert.deepEqual((await read('sets'))[0].set,all.set);
  await page.reload();await page.waitForSelector('.target.selected');
  assert.deepEqual(await read('draft'),all);
  await click('#designs .card .sample');assert.ok(!(await read('draft')).set[1][4].art);
  await click('#sets');await click('#saved-list button');assert.deepEqual((await read('draft')).set,all.set);
  console.log('Nagelstudio, saved art, layout and set transfer OK');
  const nails=await page.evaluate(async()=>{
    const {locateNails}=await import('./preview.js');
    const photo=new Image();photo.src='./assets/hand.png';await photo.decode();
    return locateNails(photo);
  });
  // The square photograph is centred in a 1254 x 1322 preview.
  for(const [i,x,y,w,a] of [[0,241,391,49,-.26],[4,1028,661,61,.585]]){
    const nail=nails[i];
    assert.ok(Math.hypot(nail.x-x,nail.y-y-34)<14&&Math.abs(nail.w-w)<10&&Math.abs(nail.a-a)<.2,JSON.stringify(nail));
  }
  assert.deepEqual(errors,[]);
  console.log('Thumb and pinky alignment OK');
})().catch(err=>{console.error(err);process.exitCode=1}).finally(async()=>{await browser?.close();server.kill()});
