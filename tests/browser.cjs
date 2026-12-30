const {chromium}=require('playwright');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const http=require('node:http');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const out='tests/output/';
fs.mkdirSync(out,{recursive:true});
const server=spawn(process.execPath,['server.mjs'],{windowsHide:true,env:{...process.env,PORT:'0',HOST:'127.0.0.1',NAIL_DB:':memory:'}});
let browser,page;
async function checkHandLoading(url){
  // Send a real PNG header first. The browser knows the dimensions but cannot
  // draw the hand yet. Other assets still come from the normal test server.
  const png=fs.readFileSync('public/assets/hand.png');
  let finish,fail=false;
  const slow=http.createServer((req,res)=>{
    if(req.url!=='/assets/hand.png'){
      http.get(url+req.url,r=>{res.writeHead(r.statusCode,r.headers);r.pipe(res)});
      return;
    }
    if(fail){res.writeHead(503);res.end();return}
    res.writeHead(200,{'Content-Type':'image/png','Content-Length':png.length});
    res.write(png.subarray(0,32000));
    finish=()=>res.end(png.subarray(32000));
  });
  slow.listen(0,'127.0.0.1');await once(slow,'listening');
  const testPage=await browser.newPage();
  testPage.setDefaultTimeout(7500);
  const palm=()=>testPage.evaluate(()=>[...document.querySelector('#preview').getContext('2d').getImageData(580,940,1,1).data]);
  try{
    await testPage.goto('http://127.0.0.1:'+slow.address().port,{waitUntil:'domcontentloaded'});
    await testPage.evaluate(()=>{window.probe=new Image();window.probe.src='/assets/hand.png'});
    await testPage.waitForFunction(()=>window.probe.naturalWidth&&!window.probe.complete);
    await testPage.click('#pick-color');
    await testPage.click('#quick .swatch:nth-child(6)');
    assert.equal(await testPage.locator('.target:visible').count(),0);
    await testPage.click('#save');
    const download=testPage.waitForEvent('download');
    await testPage.click('#download');
    finish();
    await testPage.waitForSelector('.target.selected');
    const pixel=await palm();
    assert.ok(pixel[0]>150&&pixel[1]>100&&pixel[1]-pixel[2]>20,'hand visible after slow download');
    assert.equal(await (await download).failure(),null);
    fail=true;
    await testPage.reload();
    await testPage.getByText(/Tik op Model/).waitFor();
    await testPage.click('[data-mode=model]');
    await testPage.waitForSelector('.target.selected');
    assert.deepEqual(await palm(),pixel);
    console.log('partial PNG, hand rendering, download and retry OK');
  }finally{
    await testPage.close();slow.close();
  }
}
(async()=>{
  const [data]=await once(server.stdout,'data');
  const url=data.toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0];
  browser=await chromium.launch({channel:'chrome',headless:true});
  await checkHandLoading(url);
  page=await browser.newPage({viewport:{width:1366,height:900}});
  page.setDefaultTimeout(7500);
  const errors=[];
  page.on('pageerror',err=>{errors.push(err.message);console.error(err)});
  const click=async s=>{
    const type=s.startsWith('[data-shape')||s==='#shape-all'?'shape':
      s.startsWith('[data-length')||s==='#length-all'?'length':
      s.startsWith('#quick ')||s==='#all-colors'?'color':null;
    if(type&&!await page.locator('#'+type+'-panel').isVisible())await page.click('#pick-'+type);
    await page.locator(s).first().click();
  };
  const selectHand=async()=>{
    await click('#choose-hand');await click('#select-hand');
    assert.equal(await page.locator('.target.selected').count(),5);
  };
  const text=s=>page.locator(s).textContent();
  const draft=async()=>await page.evaluate(()=>JSON.parse(localStorage.getItem('nm:draft')));
  const snap=async name=>page.screenshot({path:out+name+'.png'});
  await page.goto(url);
  await page.waitForSelector('.target.selected');
  await page.evaluate(()=>document.fonts.ready);
  assert.match(await page.title(),/^ManiMiro · /);
  assert.equal(await text('.brand span'),'ManiMiro');
  assert.equal(await text('.brand small'),'by Studio Thuddo');
  assert.equal(await page.locator('#fingers').count(),0);
  assert.equal(await page.locator('.choices:visible').count(),0);
  assert.equal(await page.locator('#designs .card').count(),60);
  assert.equal(await page.locator('#pages option').count(),20);
  async function checkGallery(){
    await click('#overview');
    for(const [width,height] of [[320,568],[390,844],[844,390],[1366,768]]){
      await page.setViewportSize({width,height});
      const visible=await page.locator('#gallery .sample').evaluateAll(nodes=>nodes.filter(n=>{
        const r=n.getBoundingClientRect();
        return r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1&&r.width>0&&r.height>0;
      }).length);
      assert.equal(visible,60,'60 items in overview at '+width);
    }
    await click('#close-gallery');
  }
  await checkGallery();
  await click('#overview');
  await click('#gallery .sample[title="Rosé Glitter"]');
  assert.ok(!await page.locator('#gallery').isVisible());
  assert.equal((await draft()).set[0][2].id,2);
  await click('#undo');
  const mark=page.locator('.brand img');
  assert.ok(await mark.evaluate(image=>image.naturalWidth>=180));
  assert.equal(await mark.getAttribute('src'),await page.getAttribute('link[rel="icon"]','href'));
  for(const w of [320,343,360,375,390,412,540,768,821,950,1024,1280,1440,1900]){
    await page.setViewportSize({width:w,height:w<800?845:920});
    const overflow=await page.evaluate(()=>['#quick','#shapes','#lengths','body'].filter(s=>{
      const el=document.querySelector(s);
      return el.scrollWidth-el.clientWidth>1;
    }));
    assert.deepEqual(overflow,[],'layout '+w+' '+overflow);
    const wordmark=await page.locator('.brand').boundingBox();
    assert.ok(wordmark.x+wordmark.width<=(await page.locator('nav').boundingBox()).x,'wordmark '+w);
  }
  console.log('layout OK');
  await page.setViewportSize({width:1366,height:900});await snap('desktop');
  const first=(await draft()).set;
  assert.equal(await text('#current-color'),'Rozenhout');
  assert.equal(await text('#total'),'1.180');
  assert.equal(await page.locator('#quick .swatch:not(.rainbow)').count(),12);
  assert.equal(await text('#designs .selected'),'Zachte gloed');
  assert.deepEqual(first[0],first[1]);
  assert.deepEqual(first[0].map(n=>n.id),[1175,1177,1175,1175,1175]);
  await click('#quick .swatch[aria-label="Salie"]');
  await click('#choose-hand');await click('#studio-set');
  assert.deepEqual((await draft()).set,first);
  await click('#undo');assert.equal(await text('#current-color'),'Salie');
  await click('#redo');assert.deepEqual((await draft()).set,first);
  await click('#all-colors');
  assert.equal(await page.locator('#color-list .swatch').count(),72);
  await click('#dismiss');
  await click('#shuffle');
  const surprise=(await draft()).set;
  assert.deepEqual(surprise[1],first[1]);
  assert.notEqual(surprise[0][0].hex,first[0][0].hex);
  assert.equal(surprise[0].filter(n=>n.id===first[0][0].id).length,4);
  await click('#undo');assert.deepEqual((await draft()).set,first);
  const fixture=async pattern=>Buffer.from(await page.evaluate(async pattern=>{
    const cv=document.createElement('canvas'),c=cv.getContext('2d');
    if(pattern==='palette'){
      cv.width=600;cv.height=420;
      ['#517A5E','#F3B588','#944C62'].forEach((col,i)=>{c.fillStyle=col;c.fillRect(i*200,0,200,420)});
    }else{
      const {drawModel}=await import('./preview.js');cv.width=1254;cv.height=1322;
      drawModel(c,['#BE1944','#2E8F64','#2721B3','#F5BC02','#AF299F'].map(hex=>({id:0,hex})),0,1);
    }
    return cv.toDataURL().split(',')[1];
  },pattern),'base64');
  const inspire=async buffer=>page.locator('#inspiration-file').setInputFiles({name:'inspiration.png',mimeType:'image/png',buffer});
  assert.equal(await text('#current-length'),'Medium');
  const heights=[];
  for(const key of ['short','medium','long','xl']){
    await click('[data-length="'+key+'"]');
    const nail=page.locator('.target.selected');
    heights.push((await nail.boundingBox()).height);
    assert.equal((await draft()).set[0][2].length,key);
  }
  assert(heights.every((v,i)=>!i||v>heights[i-1]));
  assert.equal((await draft()).set.flat().filter(n=>n.length==='xl').length,1);
  await selectHand();
  assert.equal(await text('#current-length'),'Gemengd');
  assert(await page.isDisabled('#length-all'));
  await click('[data-length=short]');
  assert((await draft()).set[0].every(n=>n.length==='short'));
  assert.deepEqual((await draft()).set[1],first[1]);
  await click('#length-all');
  assert((await draft()).set.flat().every(n=>n.length==='short'));
  await click('.target[aria-label^="Middelvinger"]');
  assert.equal(await page.locator('.target.selected').count(),1);
  await click('#designs .sample[title="Bladgoud"]');
  await click('#quick .swatch[aria-label="Salie"]');
  assert.equal((await draft()).set[0][2].length,'short');
  await click('#all-colors');await click('#restore');
  assert.equal((await draft()).set[0][2].length,'short');
  await inspire(await fixture('palette'));await click('#apply-photo');
  assert((await draft()).set.flat().every(n=>n.length==='short'));
  await click('#undo');
  await click('#choose-hand');await click('#studio-set');
  await click('[data-length=medium]');await click('#length-all');
  assert.deepEqual((await draft()).set,first);
  console.log('lengths, mixed selection, all fingers, polish and photo sets OK');
  await inspire(await fixture('nails'));
  await page.waitForSelector('#apply-photo',{timeout:20000});
  assert.equal(await text('#photo-styles button:first-child'),'Fotomatch');
  assert.equal(await page.locator('#photo-preview canvas').count(),10);
  assert.deepEqual((await draft()).set,first);
  await click('#apply-photo');
  const match=(await draft()).set;
  assert.deepEqual(match[0],match[1]);
  match[0].forEach(({hex,custom},i)=>{
    assert(custom);
    const wanted=['#BE1944','#2E8F64','#2721B3','#F5BC02','#AF299F'][i];
    for(const k of [1,3,5])assert(Math.abs(parseInt(hex.slice(k,k+2),16)-parseInt(wanted.slice(k,k+2),16))<35,hex+' near '+wanted);
  });
  await click('#undo');assert.deepEqual((await draft()).set,first);
  await inspire(await fixture('palette'));
  await page.waitForSelector('#apply-photo');
  assert.equal(await text('#photo-styles button:first-child'),'Kleurenmix');
  await click('#photo-both');await click('#photo-styles button:nth-child(3)');
  assert.equal(await page.locator('#photo-preview canvas').count(),5);
  await click('#apply-photo');
  const fromPalette=(await draft()).set;
  assert.deepEqual(fromPalette[1],first[1]);
  assert.deepEqual(new Set(fromPalette[0].map(n=>n.hex)),new Set(['#517A5E','#F3B588','#944C62']));
  await click('#undo');
  await inspire(Buffer.from('invalid'));
  await page.waitForSelector('#try-photo');await click('#dismiss');
  assert.deepEqual((await draft()).set,first);
  await page.reload();await page.waitForSelector('.target.selected');
  console.log('photo match, palette, one and both hands, undo and invalid file OK');
  assert.equal(await page.locator('#shapes button').count(),8);
  assert.equal(await text('#current-shape'),'Ovaal');
  const silhouettes=new Set();
  for(const id of ['round','square','almond','squoval','coffin','lipstick','stiletto','oval']){
    await click('[data-shape="'+id+'"]');
    const nail=(await draft()).set[0][2];
    assert.equal(nail.shape,id);
    assert.equal(nail.hex,first[0][2].hex);
    silhouettes.add(await page.locator('.target.selected').getAttribute('data-outline'));
  }
  assert.equal(silhouettes.size,8);
  await click('[data-shape=almond]');
  assert.equal((await draft()).set.flat().filter(n=>n.shape==='almond').length,1);
  await click('#shape-all');
  assert((await draft()).set.flat().every(n=>n.shape==='almond'));
  assert.deepEqual((await draft()).set.flat().map(n=>n.id),first.flat().map(n=>n.id));
  await selectHand();await click('[data-shape=square]');
  assert((await draft()).set[0].every(n=>n.shape==='square'));
  assert((await draft()).set[1].every(n=>n.shape==='almond'));
  // The old oval tip must not poke through above the shorter square pinky.
  const tips=await page.evaluate(async()=>{
    const {drawModel}=await import('./preview.js');
    const cv=document.createElement('canvas');cv.width=1254;cv.height=1322;
    const c=cv.getContext('2d',{willReadFrequently:true});
    const nails=Array.from({length:5},()=>({id:0,hex:'#8A0D2C',shape:'square'}));
    return [0,1].map(side=>{
      drawModel(c,nails,side,1);
      const sample=(x,y)=>Array.from(c.getImageData(side?cv.width-1-x:x,y,1,1).data);
      return {above:sample(229,414),backdrop:sample(229,386),nail:sample(241,459)};
    });
  });
  for(const {above,backdrop,nail} of tips){
    assert.ok(above.every((value,i)=>Math.abs(value-backdrop[i])<12));
    assert.ok(nail[0]>nail[1]+60);
  }
  await click('.target[aria-label^="Middelvinger"]');await click('[data-shape=stiletto]');
  await click('[data-length=xl]');
  await click('#designs .card:nth-child(3) .sample');
  await click('#full-sets');await click('#designs .card:nth-child(4) .sample');
  assert.equal((await draft()).set[0][2].shape,'stiletto');
  assert.equal((await draft()).set[0][2].length,'xl');
  await snap('shapes');
  await click('#save');await click('dialog .primary');await page.reload();
  await click('[data-shape=round]');await click('[data-length=short]');await click('#sets');await click('#saved-list button');
  assert.equal(await text('#current-shape'),'Stiletto');
  assert.equal(await text('#current-length'),'Extra lang');
  await click('#undo');assert.equal(await text('#current-shape'),'Rond');
  assert.equal(await text('#current-length'),'Kort');
  await click('#redo');assert.equal(await text('#current-shape'),'Stiletto');
  await page.evaluate(()=>localStorage.clear());await page.reload();await page.waitForSelector('.target.selected');
  console.log('eight shapes, finger, hand, both hands, presets, saved shapes and undo OK');
  await click('#full-sets');
  assert.equal(await text('#set-total'),'1.000');
  await checkGallery();
  assert.equal(await page.locator('#pages option').count(),17);
  await page.selectOption('#pages select','17');
  assert.equal(await page.locator('#designs .card').count(),40);
  assert.equal(await text('#designs .card:last-child small'),'#1000');
  await click('#set-color');
  assert.equal(await page.locator('.filter-shade').count(),15);
  await click('[data-color="Roze"]');await click('[data-color="Goud"]');
  assert.equal(await text('dialog .primary'),'Toon 23 sets');
  await snap('color-filter');
  await click('dialog .primary');
  assert.equal(await text('#set-total'),'23');
  assert.equal(await page.locator('#designs .card').count(),23);
  assert.ok(await page.locator('#pages').isHidden());
  await click('#filter');
  assert.equal(await page.locator('.filter-shade[aria-pressed=true]').count(),2);
  await page.selectOption('#finish','2');
  assert.equal(await text('dialog .primary'),'Toon 10 sets');
  await click('#dismiss');assert.equal(await text('#set-total'),'23');
  await page.setViewportSize({width:390,height:844});
  await click('#set-color');await click('#clear-colors');
  await click('[data-color="Roze"]');
  await snap('color-filter-mobile');
  await click('dialog .primary');
  assert.equal(await text('#set-total'),'174');
  await click('#filter');await click('dialog .outline');
  assert.equal(await text('#set-total'),'1.000');
  await page.setViewportSize({width:1366,height:900});
  console.log('combined color filters, finish, cancel, paging and mobile reset OK');
  await click('#find');await page.fill('#query','set 850');
  assert.equal(await text('#set-total'),'1');
  assert.equal(await text('#designs small'),'#850');
  await page.fill('#query','roze glitter');assert(Number(await text('#set-total'))>0);
  await page.fill('#query','#1000');await click('#designs .sample');
  assert.deepEqual((await draft()).set[0],(await draft()).set[1]);
  await click('#undo');await click('#clear-query');
  await page.selectOption('#pages select','4');
  await page.evaluate(()=>window.scrollTo(0,0));await snap('new-sets');
  await page.selectOption('#pages select','1');
  await page.evaluate(()=>window.scrollTo(0,0));
  await click('#designs .card:first-child .sample');
  const full=(await draft()).set;
  assert.notDeepEqual(full[0],first[0]);
  assert.deepEqual(full[0],full[1]);await snap('complete');
  await click('#undo');assert.deepEqual((await draft()).set,first);
  await click('#redo');assert.deepEqual((await draft()).set,full);
  await click('#save');
  assert.equal(await page.inputValue('[name=title]'),'Cherry Amour');
  assert.equal(await page.locator('.save-hands canvas').count(),10);
  await click('#dismiss');await click('#one');await click('#designs .card:nth-child(2) .sample');
  const single=(await draft()).set;
  assert.deepEqual(single[1],full[1]);assert.notDeepEqual(single[0],full[0]);
  await click('#designs .card:nth-child(2) .favorite');await click('#favorites');
  assert.equal(await page.locator('#liked-sets .card').count(),1);
  await click('#liked-sets .favorite');await click('#dismiss');
  await click('#find');await page.fill('#query','jade garden');
  assert.equal(await text('#set-total'),'1');await click('#clear-query');
  await click('#both');await click('#choose-hand');await click('#repeat-nail');
  assert((await draft()).set.flat().every(n=>n.id===single[0][2].id&&n.hex===single[0][2].hex));
  await click('#undo');await click('#undo');await click('#undo');
  assert.deepEqual((await draft()).set,first);
  await page.setViewportSize({width:390,height:844});await page.locator('.library').scrollIntoViewIfNeeded();
  await page.evaluate(()=>window.scrollTo(0,480));await snap('complete-mobile');
  await page.setViewportSize({width:1366,height:900});await page.evaluate(()=>window.scrollTo(0,0));
  await click('#singles');
  console.log('complete sets, both hands, one hand, favorites, search and undo OK');
  await click('.target:nth-child(4)');
  await click('#designs .sample[title="Rosé Glitter"]');
  await click('#all-colors');await click('#color-list .swatch[aria-label="Aubergine"]');
  const curr=await draft();
  assert.equal(curr.set[0][3].id,2);
  assert.equal(curr.set[0][3].hex,'#471735');
  assert.deepEqual(curr.set[1],first[1]);
  await click('#undo');assert.notEqual((await draft()).set[0][3].hex,'#471735');
  await click('#redo');assert.equal((await draft()).set[0][3].hex,'#471735');
  await click('#choose-hand');await click('#mirror');
  assert.deepEqual((await draft()).set[1],curr.set[0]);
  await click('#choose-hand');await click('[data-hand="1"]');await selectHand();
  await click('[data-shape=coffin]');
  await click('#quick .rainbow');
  await page.fill('input[name=hex]','#A83DFF');
  await click('dialog button[type=submit]');
  assert((await draft()).set[1].every(n=>n.hex==='#A83DFF'));
  assert((await draft()).set[1].every(n=>n.shape==='coffin'));
  await click('.card .favorite');
  await click('#favorites');assert.equal(await page.locator('#saved-grid .card').count(),1);
  await click('#dismiss');await click('#save');
  await page.fill('[name=title]','Deze set');
  const dl=page.waitForEvent('download');await click('#download');await (await dl).saveAs(out+'export.png');
  await click('dialog .primary');await page.reload();await click('#sets');
  assert((await text('#saved-list')).includes('Deze set'));
  await click('#saved-list button');
  await click('#find');await page.fill('#query','leopard');assert.equal(await text('#total'),'1');
  await click('#clear-query');
  await click('#filter');await page.selectOption('#finish','3');await click('dialog .primary');
  assert(Number(await text('#total'))>100);
  await click('#studio');
  await click('#tones .tone:last-child');await snap('skin');
  console.log('nails, colors, hands, undo, redo, favorites, downloads & sets OK');
  await click('#salons');await click('#register');
  await page.fill('input[name=name]','Salon Test');
  await page.fill('input[name=email]','test@example.test');await page.fill('input[name=password]','salon-test-1234');
  await click('dialog .primary');
  await click('#add-color');await page.fill('input[name=name]','Bordeaux');await page.fill('input[name=ref]','B-789');await click('dialog .primary');
  await click('#import');await page.fill('textarea','Geel, #ffff59, 456\nGroen, #379021, 763');await click('dialog .primary');
  await page.waitForSelector('#inventory .item:nth-child(3)');
  await snap('salon');
  const code=(await text('.palette-info strong')).split(' ').pop();
  await click('#logout');await page.waitForSelector('dialog',{state:'hidden'});
  await page.goto(url+'/?salon='+code);
  await click('#shop-list .item:last-child button');
  assert.equal((await draft()).set[1][1].ref,'B-789');
  console.log('accounts and linked salon palette OK');
  await page.evaluate(()=>{localStorage.clear()});
  await page.goto(url);await page.reload();await page.waitForSelector('.target.selected');
  await page.setViewportSize({width:390,height:844});await snap('mobile');
  await selectHand();
  await click('.target[aria-label^="Middelvinger"]');
  await page.evaluate(()=>window.scrollTo(0,594));
  await page.waitForSelector('#compact:visible');
  await click('#quick-fingers button:nth-child(4)');
  await click('#designs .sample[title="Rosé Glitter"]');
  assert.equal((await draft()).set[0][3].id,2);
  await snap('compact');
  await click('#return-hand');
  await page.waitForFunction(()=>window.scrollY===0);
  await page.locator('#upload').setInputFiles('public/assets/hand.png');
  await page.waitForSelector('#adjust input');
  const beforeSuggestion=(await draft()).set;
  await click('#photo-suggestion');await page.waitForSelector('#apply-photo');
  await snap('mobile-photo-set');await click('#dismiss');
  assert.deepEqual((await draft()).set,beforeSuggestion);
  await page.evaluate(()=>window.scrollTo(0,0));
  assert.equal(await page.locator('.movable:visible').count(),5);
  await click('[data-shape=lipstick]');
  await click('[data-length=long]');
  assert.match(await page.locator('.target.selected').getAttribute('aria-label'),/Lipstick · Lang/);
  assert.match(await page.locator('.target.selected').getAttribute('aria-label'),/Lipstick/);
  await click('[data-shape=stiletto]');
  await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
  await page.waitForFunction(()=>window.scrollY===0);
  await snap('upload');
  const nail=page.locator('.target').first(),box=await nail.boundingBox();
  await page.mouse.move(box.x+box.width*.5,box.y+box.height*.5);await page.mouse.down();await page.mouse.move(box.x+40,box.y+25);await page.mouse.up();
  assert((await nail.boundingBox()).x>box.x+12);
  await click('[data-mode=model]');
  await page.evaluate(async()=>{
    const img=new Image();img.src='/assets/hand.png';await img.decode();
    const cv=document.createElement('canvas');cv.width=1280;cv.height=720;
    const c=cv.getContext('2d');
    window.scene={x:0,show:true};
    navigator.mediaDevices.getUserMedia=async()=>{
      const stream=cv.captureStream(15);
      const timer=setInterval(()=>{
        if(!stream.active){clearInterval(timer);return}
        c.fillStyle='#eee';c.fillRect(0,0,1280,720);
        if(scene.show)c.drawImage(img,320+scene.x,40,640,640);
      },66);
      return stream;
    };
  });
  await click('[data-mode=camera]');await page.waitForSelector('.target:visible');
  const nailX=()=>page.locator('.target').nth(2).evaluate(n=>parseFloat(n.style.left));
  const startX=await nailX();
  await page.evaluate(()=>window.scene.x=135);
  await page.waitForFunction(x=>parseFloat(document.querySelectorAll('.target')[2].style.left)>x+7,startX);
  await page.evaluate(()=>window.scene.show=false);
  await page.waitForSelector('.target:visible',{state:'hidden'});
  await page.evaluate(()=>{window.scene.x=0;window.scene.show=true});
  await page.waitForSelector('.target:visible');
  assert.equal(await page.locator('.target:visible').count(),5);
  assert.ok(Math.abs((await nailX())-startX)<2);
  assert.match(await page.locator('.target:nth-child(4)').getAttribute('aria-label'),/Wijsvinger bewerken · Stiletto · Lang/);
  await click('[data-shape=coffin]');
  assert.match(await page.locator('.target.selected').getAttribute('aria-label'),/Pink bewerken · Ballerina/);
  await snap('camera');
  const beforeFreeze=await page.evaluate(()=>{
    const current=[...document.querySelectorAll('.target')].map(n=>n.style.cssText);
    document.querySelector('#image-tools button').click();
    return current;
  });
  await page.waitForSelector('#adjust input');
  assert.deepEqual(await page.locator('.target').evaluateAll(nodes=>nodes.map(n=>n.style.cssText)),beforeFreeze);
  assert(await page.locator('[data-mode=photo].active').count());
  await click('[data-mode=model]');
  console.log('image, drag + simulated live camera OK');
  const unique=await page.evaluate(async()=>{
    const {paint}=await import('/polish.js'),{designs}=await import('/catalog.js');
    const cv=document.createElement('canvas');cv.width=34;cv.height=62;
    const c=cv.getContext('2d',{willReadFrequently:true});
    const set=new Set();
    for(const d of designs){
      c.clearRect(0,0,34,62);c.drawImage(paint({...d,hex:'#921138'}),0,0,34,62);
      set.add(cv.toDataURL());
    }
    return set.size;
  });
  console.log(unique,'different images with the same base color');
  assert.equal(unique,1180);
  assert.deepEqual(errors,[]);
})().catch(async err=>{console.error(err);await page?.screenshot({path:out+'error.png'});process.exitCode=1}).finally(async()=>{await browser?.close();server.kill()});
