const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process'),{once}=require('node:events');
const server=spawn(process.execPath,['server.mjs'],{windowsHide:true,env:{...process.env,PORT:'0',HOST:'127.0.0.1',NAIL_DB:':memory:'}});
let browser,page;
(async()=>{
const url=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0];
browser=await chromium.launch({channel:'chrome',headless:true});
const errors=[];
page=await browser.newPage({viewport:{width:1366,height:900}});
page.setDefaultTimeout(16000);
page.on('pageerror',err=>{errors.push(err.message);console.error(err)});
const snap=async name=>page.screenshot({path:'tests/output/'+name+'.png'});
const click=s=>page.locator(s).first().click();
await page.goto(url);await page.waitForSelector('.target.selected');
const first='.blog-card:first-child',file='public/assets/hand.png';
async function login(tab,username,create){
  await tab.waitForSelector('#member-form');
  if(create)await tab.click('#member-register');
  await tab.fill('#member-form [name=username]',username);
  await tab.fill('#member-form [name=password]','only-local-test-001');
  if(create)await tab.fill('#member-form [name=repeat]','only-local-test-001');
  await tab.click('#member-form .primary');
  if(create){
    await tab.waitForSelector('.recovery-code');
    assert.equal((await tab.textContent('.recovery-code')).length,39);
    await tab.click('#finish-member');
  }
}
const addPhoto=async()=>{
  await page.setInputFiles('#post-file',file);
  await page.waitForSelector('#post-photo img');
  assert.equal(await page.isChecked('[name=agree]'),false);
};
async function publish(count){
  await page.check('[name=agree]');
  const result=page.waitForResponse(r=>r.url()===url+'/api/blog'&&r.request().method()==='POST');
  await click('#publish-post');
  const response=await result;
  assert.equal(response.status(),201,(await response.text()).slice(0,200));
  await page.waitForSelector('#post-feed article:nth-child('+count+')');
  return (await response.json()).id;
}
await click('#pick-shape');await click('[data-shape=almond]');
await click('#save');
await page.fill('[name=title]','Privénaam');
await click('dialog .primary');
await click('#open-menu');await click('#blog-link');
await page.waitForSelector('.blog-empty canvas');
await page.waitForFunction(()=>document.querySelector('.blog-empty canvas').getContext('2d').getImageData(280,280,1,1).data[3]>0);
await snap('blog-empty');
for(const width of [320,375,420,453,520,600,820,821,990,1024,1181,1440]){
  await page.setViewportSize({width,height:820});
  assert.equal(await page.evaluate(()=>document.body.scrollWidth>innerWidth),false,'overflow at '+width);
}
await page.setViewportSize({width:390,height:844});
await snap('blog-mobile');
await click('#new-post');
await page.waitForSelector('#member-form');
assert.equal(await page.locator('#blog-form').count(),0);
await snap('blog-guest');
await login(page,'noor',true);
await page.fill('[name=nickname]','Noor <3');
await page.fill('[name=caption]','Mijn eerste set! <b>Rozenhout</b>');
await click('#publish-post');
assert.ok(await page.isVisible('#blog-form'));
await addPhoto();
await snap('blog-create');
const id=await publish(1);
await page.waitForFunction(()=>document.querySelector('.post-visual img')?.naturalWidth>0);
await snap('blog-card');
const reader=await browser.newPage({viewport:{width:1200,height:800}});
reader.setDefaultTimeout(14000);
reader.on('pageerror',err=>errors.push(err.message));
await reader.goto(url+'/#blog/'+id);
await reader.waitForSelector('.blog-card');
assert.equal(await reader.textContent('.post-caption'),'Mijn eerste set! <b>Rozenhout</b>');
assert.equal(await reader.locator('.post-caption b').count(),0);
await reader.click('.post-visual');
await reader.waitForSelector('#post-detail img');
await reader.click('#post-detail .hand-switch button:last-child');
assert.equal(await reader.getAttribute('#post-detail .hand-switch button:last-child','aria-pressed'),'true');
assert.equal(await reader.locator('dialog').getByText('Verwijderen').count(),0);
await reader.click('#post-detail .primary');
await reader.waitForSelector('#workspace');
assert.equal(await reader.evaluate(()=>JSON.parse(localStorage.getItem('nm:draft')).set[0][2].shape),'almond');
await reader.click('#undo');
assert.equal(await reader.evaluate(()=>JSON.parse(localStorage.getItem('nm:draft')).set[0][2].shape),'oval');
await click('#new-post');
await page.selectOption('#post-source','photo');
assert.ok(await page.isDisabled('#publish-post'));
await page.fill('[name=nickname]','Mila');
await addPhoto();
await click('#remove-photo');
assert.ok(await page.isDisabled('#publish-post'));
await addPhoto();
await publish(2);
assert.equal(await page.locator(first+' canvas').count(),0);
await click('#open-menu');await click('#sets');
await click('[aria-label="Deel op de nagelblog"]');
await page.waitForSelector('#post-source');
assert.equal(await page.inputValue('#post-source'),'0');
assert.equal(await page.locator('#post-photo img').count(),0);
await page.fill('[name=nickname]','Noor');
const designId=await publish(3);
await page.waitForSelector(first+' canvas');
assert.ok(!(await (await reader.request.get(url+'/api/blog/'+designId)).text()).includes('Privénaam'));
await page.setViewportSize({width:1366,height:900});
await snap('blog-posts');
await reader.click('#open-menu');await reader.click('#blog-link');
await reader.waitForSelector('#post-feed article:nth-child(3)');
await reader.click('.post-visual');
await reader.getByText('Melden',{exact:true}).click();
await login(reader,'sara',true);
await reader.getByText('Melden',{exact:true}).click();
await reader.waitForFunction(()=>document.querySelectorAll('.blog-card').length===2);
await reader.click('#my-posts');
await reader.waitForSelector('.blog-empty');
await reader.click('#blog-logout');
await reader.waitForSelector('#post-feed .blog-card');
await reader.click('#my-posts');
await login(reader,'noor',false);
await reader.waitForSelector('#post-feed article:nth-child(3)');
assert.equal(await reader.locator('.blog-card').count(),3);
await reader.click('#blog-logout');
await reader.waitForSelector('#post-feed .blog-card');
await reader.click('#new-post');
await reader.waitForSelector('#member-form');
assert.equal(await reader.locator('#blog-form').count(),0);
await click('#my-posts');
await page.waitForSelector('.blog-card .post-actions :nth-child(3)');
for(let count=3;count>0;count--){
  await page.locator(first).getByText('Verwijderen',{exact:true}).click();
  await click('dialog .primary');
  await page.waitForFunction(n=>document.querySelectorAll('.blog-card').length===n,count-1);
}
await page.waitForSelector('.blog-empty');
assert.equal((await reader.request.get(url+'/api/blog/'+id+'/photo')).status(),404);

// Both origins are intercepted here. This checks the sign-in round trip
// without visiting an identity provider or writing to the public blog.
const guest=await browser.newPage({viewport:{width:390,height:844}});
guest.setDefaultTimeout(15000);
guest.on('pageerror',err=>errors.push(err.message));
const github='https://do525.github.io/nagels/';
const site='https://nailmuse-nagels.cleanbeech16384.chatgpt.site';
let signedIn=false,posted;
await guest.route('**/*',async route=>{
  const req=route.request(),u=new URL(req.url());
  const asset=u.pathname.replace(/^\/nagels\//,'/');
  if(asset==='/api/account')return route.fulfill({json:{username:null}});
  if(asset==='/api/blog/session')return route.fulfill({json:{hosted:true,signedIn}});
  if(asset==='/api/me')return route.fulfill({json:{hosted:true,signedIn,account:null}});
  if(asset==='/api/blog'){
    if(req.method()==='POST'){
      posted=req.postDataJSON();
      return route.fulfill({json:{id:'a'.repeat(32)},status:201});
    }
    return route.fulfill({headers:{'Access-Control-Allow-Origin':new URL(github).origin},json:{signedIn,posts:[],next:null}});
  }
  if(asset.startsWith('/api/'))return route.fulfill({status:401,json:{error:'Inloggen'}});
  const response=await guest.request.get(url+asset);
  return route.fulfill({response});
});
await guest.goto(github);
await guest.click('#pick-shape');await guest.click('[data-shape=almond]');
await guest.click('#save');
await guest.fill('[name=title]','Privénaam');
await guest.click('dialog .primary');
await guest.click('[data-shape=square]');
await guest.click('#open-menu');await guest.click('#blog-link');
await guest.click('#new-post');
await guest.selectOption('#take-set','0');
await guest.click('#take-account');
await guest.waitForSelector('#blog-signin');
assert.equal(guest.url(),site+'/#blog');
assert.equal(await guest.locator('#blog-form').count(),0);
const redirect=new URL(await guest.getAttribute('#blog-signin','href'),site);
assert.equal(redirect.pathname,'/signin-with-chatgpt');
assert.equal(redirect.searchParams.get('return_to'),'/?blog=nieuw');
assert.equal(await guest.getAttribute('#blog-signin','target'),'_top');
await guest.evaluate(()=>document.querySelector('#blog-signin').addEventListener('click',e=>e.preventDefault(),{once:true}));
await guest.click('#blog-signin');
assert.equal(await guest.evaluate(()=>atob(sessionStorage.getItem('nm:blog-transfer')).includes('Privénaam')),false);
await guest.screenshot({path:'tests/output/blog-login.png'});
signedIn=true;
await guest.goto(site+redirect.searchParams.get('return_to'));
await guest.waitForSelector('#blog-form');
assert.equal(await guest.inputValue('#post-source'),'chosen');
assert.equal(await guest.evaluate(()=>sessionStorage.getItem('nm:blog-transfer')),null);
await guest.fill('[name=nickname]','Noor');
await guest.check('[name=agree]');
await guest.click('#publish-post');
await guest.waitForSelector('dialog',{state:'hidden'});
assert.equal(posted.manicure.set[0][2].shape,'almond');
assert.equal(posted.photo,null);
assert.equal(posted.key,undefined);
await guest.goto(github+'#blog');
await guest.click('#new-post');
await guest.selectOption('#take-set','photo');
await guest.click('#take-account');
await guest.waitForSelector('#blog-form');
assert.equal(await guest.inputValue('#post-source'),'photo');
assert.equal(await guest.isDisabled('#publish-post'),true);
assert.deepEqual(errors,[]);
console.log('Nagelblog OK: account verplicht, gast kan lezen, inloggen op tweede apparaat, uitloggen, publiceren, melden en verwijderen.');
})().catch(async e=>{console.error(e);await page?.screenshot({path:'tests/output/blog-error.png'});process.exitCode=1}).finally(async()=>{await browser?.close();server.kill()})
