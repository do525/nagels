const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const server=spawn(process.execPath,['server.mjs'],{windowsHide:true,env:{...process.env,PORT:'0',HOST:'127.0.0.1',NAIL_DB:':memory:'}});
let browser,page;
(async()=>{
const url=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0];
browser=await chromium.launch({channel:'chrome',headless:true});
const errors=[];
async function tab(width){
 const p=await browser.newPage({viewport:{width,height:900}});
 p.setDefaultTimeout(11000);
 p.on('pageerror',err=>{errors.push(err.message);console.error(err)});
 p.on('response',r=>{if(r.status()>=400)console.log(r.status(),new URL(r.url()).pathname)});
 return p;
}
page=await tab(1280);
const snap=async name=>page.screenshot({path:'tests/output/'+name+'.png'});
const click=s=>page.locator(s).first().click(),fill=(n,v)=>page.fill('[name='+n+']',v);
const wait=s=>page.waitForSelector(s);
const post=async(path,data)=>{const r=await page.request.post(url+'/api/'+path,{headers:{origin:url},data});assert.equal(r.status(),200);return r.json()};
const reg=username=>post('account/register',{username,password:'only-for-this-test'});
const save=async()=>{await click('#plan-save');await page.waitForSelector('dialog[open]',{state:'hidden'})};
const section=async key=>{await click('.office-tabs [data-tab='+key+']')};
const add=async(key,name)=>{await section(key);await click('#create-entry');await fill('name',name)};
await reg('atelier');
const {code}=await post('register',{name:'Atelier Noor'});
await post('colors',{colors:[{name:'Rozenhout',ref:'07',hex:'#894136'}]});
const owner=page;
page=await tab(390);await reg('stylist');const staff=page;
page=owner;
await page.goto(url+'/salon.html?beheer');await click('#publish-page');
assert.equal(await page.textContent('.brand span'),'ManiMiro');
assert.equal(await page.textContent('.brand small'),'by Studio Thuddo');
assert.ok(await page.locator('.brand img').evaluate(image=>image.naturalWidth>=180));
await fill('about','Met aandacht voor jouw handen.');await fill('address','Havenstraat 8');
await page.setInputFiles('[name=logo]','public/assets/hand.png');
await page.check('[name=published]');await save();await wait('[href*="?code="]');
await add('aanbod','Gellak met manicure');await fill('price','42.50');await save();await wait('#rows .edit-entry');
await add('team','Noor');await fill('username','stylist');
await page.locator('.days label').nth(5).click();await page.locator('.days label').nth(6).click();
await save();await wait('#rows .edit-entry');
await add('voorraad','Lak');await page.selectOption('#choose-colour','0');await save();await wait('#rows .edit-entry');
await click('[data-amount="1"]');await page.waitForSelector('#rows .tag',{state:'hidden'});
await add('klanten','Mila');await fill('preferences','Kort');await fill('points','4');await save();await wait('#rows .edit-entry');
await snap('salon-admin');
page=await tab(390);
const client=page;
await page.goto(url+'/salon.html?code='+code);
await wait('#make-booking');await snap('salon-page');
await click('.public-tools a');await wait('.target.selected');
await click('#pick-shape');await click('[data-shape=almond]');
await click('#send-salon');assert.equal(await page.inputValue('[name=code]'),code);
await click('#choose-salon .primary');await click('#member-register');
await fill('username','klant');await fill('password','only-for-this-test');await fill('repeat','only-for-this-test');
await click('#member-form .primary');await click('#finish-member');
await wait('#design-preview canvas');await page.selectOption('[name=staff]',{label:'Noor'});
await fill('contact','test');await page.check('[name=agree]');await click('#plan-save');
await wait('[data-visit]');await snap('salon-client');
await page.goto(url+'/');await click('#visit-salon');await click('#choose-salon .primary');
await click('[data-time]');await snap('salon-book');await fill('contact','test');
await page.check('[name=agree]');await click('#plan-save');
await wait('.tag.booked');await click('[data-visit]');await wait('.spec');
assert.ok((await page.textContent('#visit-set')).includes('Amandel'));
const dl=page.waitForEvent('download');await click('#calendar');
const file=await dl;const calendar=require('node:fs').readFileSync(await file.path(),'utf8');
assert.equal(file.suggestedFilename(),'ManiMiro-afspraak.ics');
assert.ok(calendar.includes('PRODID:-//ManiMiro//Salon//NL'));
assert.equal((calendar.match(/BEGIN:VALARM/g)||[]).length,2);
await click('#dismiss');
page=staff;await page.goto(url+'/salon.html?afspraken');await wait('[data-type=staff]');
assert.equal(await page.locator('[data-type=staff]').count(),2);
page=owner;await section('agenda');await click('#refresh');await wait('[data-visit]');await snap('salon-agenda');
await click('[data-visit]');await wait('#visit-set');await snap('salon-visit');
await click('#visit-card');await wait('[name=points]');assert.equal(await page.locator('dialog [data-visit]').count(),2);
await click('#dismiss');
for(const w of [320,375,500,700,1100]){
 await page.setViewportSize({width:w,height:820});
 for(const key of ['agenda','voorraad','ontwerpen','team','pagina']){
  await section(key);
  assert.equal(await page.evaluate(()=>document.body.scrollWidth>innerWidth),false,'overflow at '+key+' '+w);
 }
}
page=client;
await click('[data-visit]');await click('#cancel');await click('#plan-save');await wait('.tag.cancelled');
assert.deepEqual(errors,[]);
console.log('Salon test passed: management, design transfer, team, customer cards, appointment, reminders, inventory & cancellation.');
})().catch(async e=>{console.error(e);await page?.screenshot({path:'tests/output/business-error.png'});process.exitCode=1}).finally(async()=>{await browser?.close();server.kill()})
