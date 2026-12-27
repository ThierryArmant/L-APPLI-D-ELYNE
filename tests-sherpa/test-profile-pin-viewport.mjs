import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import {once} from 'node:events';
import crypto from 'node:crypto';
import {chromium} from 'playwright';
const root=new URL('../',import.meta.url).pathname;
const index=await fs.readFile(path.join(root,'index.html'),'utf8');
const css=index.match(/<style>([\s\S]*?)<\/style>/)?.[1];
assert.ok(css,'real carnet styles');
const script=await fs.readFile(path.join(root,'profile-lock.js'),'utf8');
const native=await fs.readFile(path.join(root,'tests-sherpa/PilotActivity.kt'),'utf8');
assert.match(native,/setSoftInputMode\(android.view.WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE\)/);
assert.match(native,/WindowInsetsCompat.Type.ime\(\)/);
const derive=(pin,salt)=>({salt,hash:crypto.pbkdf2Sync(pin,salt,600000,32,'sha256').toString('hex')});
const config={parent:derive('638251','1234567890abcdef1234567890abcdef'),children:{0:derive('2468','abcdef1234567890abcdef1234567890')}};
const testHtml='<!doctype html><html lang="fr"><head><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style></head><body><header><button id="lockNow" hidden>Verrouiller</button></header><main><h1>Mon carnet</h1></main><script src="/profile-lock.js"></script><script>window.active=0;window.$=q=>document.querySelector(q);window.main=document.querySelector("main");window.stopPen=()=>{};window.silence=()=>{};window.leisure={pause(){}};window.openCarnet=()=>window.openedCount++;window.nameMarkup=i=>"Enfant test";window.profiles=()=>{};window.openedCount=0;profileLock.install();window.profileLockTest=profileLock;</script></body></html>';
const server=http.createServer((req,res)=>{
 if(req.url==='/profile-lock.js'){res.writeHead(200,{'content-type':'application/javascript'});res.end(script)}
 else if(req.url==='/'){res.writeHead(200,{'content-type':'text/html'});res.end(testHtml)}
 else res.writeHead(404).end();
});
server.listen(0,'127.0.0.1');await once(server,'listening');
let browser;
try{
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 const page=await browser.newPage({viewport:{width:1024,height:600}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(({config})=>{localStorage.setItem('carnetCM2.locks.v1',JSON.stringify(config))},{config});
 await page.goto('http://127.0.0.1:'+server.address().port);
 const dialog=page.locator('#pinPanel');
 const open=async()=>{await page.evaluate(()=>profileLockTest.enter(0,true));await dialog.waitFor()};
 const cancel=async()=>{await page.locator('#pinPanel .pinActions button[type=button]').click();await dialog.waitFor({state:'hidden'})};
 const digits=async(pin)=>{for(const digit of pin)await page.locator('.pinPad button').filter({hasText:new RegExp('^'+digit+'$')}).click()};
 const geom=async(w,h,all=true)=>{
  const box=await dialog.boundingBox();assert.ok(box);
  assert.ok(Math.abs(box.x+box.width/2-w/2)<2&&Math.abs(box.y+box.height/2-h/2)<2,JSON.stringify({box,w,h}));
  assert.ok(box.y>=0&&box.y+box.height<=h+1&&box.x>=0&&box.x+box.width<=w+1);
  if(all)for(const selector of ['#pinTitle','#access','.pinPad','.pinActions button[type=submit]']){
   const b=await page.locator(selector).boundingBox();assert.ok(b&&b.y>=box.y-1&&b.y+b.height<=box.y+box.height+1,selector+' clipped '+JSON.stringify({b,box,w,h}));
  }
 };
 for(const [w,h] of [[1024,600],[800,480],[390,640],[390,400],[1024,600]]){
  await page.setViewportSize({width:w,height:h});await open();await geom(w,h);
  assert.equal(await page.locator('#access').getAttribute('inputmode'),'none');
  assert.equal(await page.locator('#access').getAttribute('readonly'),'');
  await digits('12');await page.locator('.pinPad button').last().click();assert.equal(await page.locator('#access').inputValue(),'1');
  await cancel();
 }
 await open();await page.locator('.go').click();await page.waitForFunction(()=>document.querySelector('#pinPanel [role=alert]').textContent.includes('nombre'));
 await digits('0000');await page.locator('.go').click();await page.waitForFunction(()=>document.querySelector('#pinPanel [role=alert]').textContent.includes('incorrect'));assert.equal(await page.evaluate(()=>openedCount),0);
 await page.locator('#access').focus();for(let i=0;i<4;i++)await page.keyboard.press('Backspace');await digits('2468');await page.locator('.go').click();await dialog.waitFor({state:'hidden'});assert.equal(await page.evaluate(()=>openedCount),1);
 await open();await page.locator('#access').focus();await page.keyboard.type('638251');await page.keyboard.press('Enter');await dialog.waitFor({state:'hidden'});assert.equal(await page.evaluate(()=>openedCount),2);
 // In-memory return is available ONLY for a previously authenticated profile.
 const begin=()=>page.evaluate(()=>profileLockTest.beginFamily());
 const end=verified=>page.evaluate(verified=>profileLockTest.endFamily(verified),verified);
 const visibility=hidden=>page.evaluate(hidden=>{
  Object.defineProperty(document,'hidden',{value:hidden,configurable:true});
  document.dispatchEvent(new Event('visibilitychange'));
 },hidden);
 const reopen=async()=>{await digits('2468');await page.locator('.go').click();await dialog.waitFor({state:'hidden'})};
 assert.equal(await begin(),true);await visibility(true);await dialog.waitFor();await visibility(false);
 assert.equal(await end(true),true);await dialog.waitFor({state:'hidden'});assert.equal(await page.evaluate(()=>profileLockTest.canEdit(active)),true);
 // Ordinary exit/Recents, manual lock and expiry cannot be bypassed.
 assert.equal(await begin(),true);await visibility(true);await visibility(false);assert.equal(await end(false),false);
 await dialog.waitFor();assert.equal(await begin(),false);assert.equal(await end(true),false);await reopen();
 assert.equal(await begin(),true);await page.evaluate(()=>profileLockTest.lock());assert.equal(await end(true),false);await dialog.waitFor();await reopen();
 assert.equal(await begin(),true);await visibility(true);await visibility(false);
 await page.evaluate(()=>{window.realDateNow=Date.now;Date.now=()=>realDateNow()+31*60*1000});
 assert.equal(await end(true),false);await page.evaluate(()=>{Date.now=realDateNow;delete window.realDateNow});await dialog.waitFor();await reopen();
 await visibility(true);await visibility(false);assert.equal(await end(true),false);await dialog.waitFor();await reopen();
 // Multiple fields are selectable independently; cancel preserves all verifier data.
 await page.evaluate(()=>profileLockTest.manage(0));await dialog.waitFor();await geom(1024,600,false);
 await page.locator('#parent').click();await digits('638251');await page.locator('#next').click();await digits('3579');await page.locator('#confirm').click();await digits('3579');
 assert.equal(await page.locator('#parent').inputValue(),'638251');assert.equal(await page.locator('#next').inputValue(),'3579');assert.equal(await page.locator('#confirm').inputValue(),'3579');
 await cancel();
 assert.equal(await page.evaluate(()=>localStorage.getItem('carnetCM2.locks.v1')),JSON.stringify(config));
 assert.deepEqual(errors,[]);
 console.log('OK: dialogue PIN centré sur cinq réouvertures, pavé intégré, clavier physique, PIN incorrect/refusé, enfant/parent acceptés, champs multiples, retour famille authentifié, refus après sortie ordinaire, verrou manuel et expiration, métadonnées inchangées.');
}finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
