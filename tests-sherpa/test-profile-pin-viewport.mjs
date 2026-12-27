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
 browser=await chromium.launch({headless:true});
 const page=await browser.newPage({viewport:{width:1024,height:600}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(({config})=>{localStorage.setItem('carnetCM2.locks.v1',JSON.stringify(config))},{config});
 await page.goto('http://127.0.0.1:'+server.address().port);
 await page.evaluate(()=>profileLockTest.enter(0,true));
 const dialog=page.locator('#pinPanel');
 await dialog.waitFor();
 const stayIn=async(rect,{all=true}={})=>{
  const box=await dialog.boundingBox();assert.ok(box,'PIN modal exists');
  assert.ok(box.x>=rect.left-1&&box.y>=rect.top-1&&box.x+box.width<=rect.left+rect.width+1&&box.y+box.height<=rect.top+rect.height+1,JSON.stringify({box,rect}));
  if(all)for(const selector of ['#pinTitle','#access','.pinActions button[type=submit]','.pinActions button[type=button]']){
   const b=await page.locator(selector).boundingBox();assert.ok(b&&b.y>=box.y-1&&b.y+b.height<=box.y+box.height+1&&b.x>=box.x-1&&b.x+b.width<=box.x+box.width+1,selector+' clipped '+JSON.stringify({b,box,rect}));
  }
 };
 const resized=async(w,h)=>{await page.setViewportSize({width:w,height:h});await page.waitForFunction(h=>document.querySelector('#pinPanel').style.getPropertyValue('--pin-vh')===h+'px',h);await stayIn({left:0,top:0,width:w,height:h},{all:h>=150||w<580});};
 await stayIn({left:0,top:0,width:1024,height:600});
 // Actual layout viewport shrinks as if the IME has opened, then closes/rotates.
 await resized(1024,245);await resized(1024,150);await resized(1024,600);await resized(390,400);
 await page.locator('#access').fill('0000');await page.locator('#pinPanel .go').click();
 await page.waitForFunction(()=>document.querySelector('#pinPanel [role=alert]').textContent.includes('incorrect'));
 assert.equal(await page.evaluate(()=>openedCount),0);
 await page.locator('#access').fill('2468');await page.locator('#pinPanel .go').click();
 await dialog.waitFor({state:'hidden'});assert.equal(await page.evaluate(()=>openedCount),1);
 // Parent manage dialogs have more fields and must scroll internally, including the last field.
 await page.evaluate(()=>profileLockTest.manage(0));await dialog.waitFor();
 await page.setViewportSize({width:1024,height:180});await page.waitForFunction(()=>document.querySelector('#pinPanel').style.getPropertyValue('--pin-vh')==='180px');
 await stayIn({left:0,top:0,width:1024,height:180},{all:false});
 await page.locator('#confirm').focus();
 await page.waitForFunction(()=>{const b=document.querySelector('#pinPanel').getBoundingClientRect(),a=document.querySelector('#confirm').getBoundingClientRect();return a.top>=b.top-1&&a.bottom<=b.bottom+1});
 await page.locator('#pinPanel button[type=button]').click();await dialog.waitFor({state:'hidden'});
 await page.evaluate(()=>profileLockTest.enter(0,true));await dialog.waitFor();
 await page.locator('#pinPanel button[type=button]').click();await dialog.waitFor({state:'hidden'});
 assert.deepEqual(errors,[]);
 await page.close();
 // Emulate WebView where the visual viewport moves/shrinks but the layout viewport remains.
 const visual=await browser.newPage({viewport:{width:1024,height:600}});
 await visual.addInitScript(({config})=>{
  localStorage.setItem('carnetCM2.locks.v1',JSON.stringify(config));
  const vp=new EventTarget();Object.assign(vp,{width:1024,height:600,offsetTop:0,offsetLeft:0});
  Object.defineProperty(window,'visualViewport',{value:vp,configurable:true});
  window.ime=(height,top=0)=>{vp.height=height;vp.offsetTop=top;vp.dispatchEvent(new Event('resize'));vp.dispatchEvent(new Event('scroll'))};
 },{config});
 await visual.goto('http://127.0.0.1:'+server.address().port);await visual.evaluate(()=>profileLockTest.enter(0,true));
 await visual.locator('#pinPanel').waitFor();
 for(const [h,y] of [[230,0],[150,80],[245,70],[600,0]]){
  await visual.evaluate(([h,y])=>ime(h,y),[h,y]);
  await visual.waitForFunction(([h,y])=>document.querySelector('#pinPanel').style.getPropertyValue('--pin-vh')===h+'px'&&document.querySelector('#pinPanel').style.getPropertyValue('--pin-cy')===(y+h/2)+'px',[h,y]);
  const b=await visual.locator('#pinPanel').boundingBox();assert.ok(b.y>=y-1&&b.y+b.height<=y+h+1,JSON.stringify({h,y,b}));
  for(const selector of ['#pinTitle','#access','.pinActions button[type=submit]','.pinActions button[type=button]']){
   const q=await visual.locator(selector).boundingBox();assert.ok(q.y>=b.y-1&&q.y+q.height<=b.y+b.height+1,selector+' clipped in panned viewport');
  }
 }
 await visual.locator('#pinPanel button[type=button]').click();
 await visual.locator('#pinPanel').waitFor({state:'hidden'});
 // PINs and PBKDF2 metadata unchanged by all geometry/cancel operations.
 assert.equal(await visual.evaluate(()=>localStorage.getItem('carnetCM2.locks.v1')),JSON.stringify(config));
 await visual.close();
 console.log('OK: écran paysage réduit (150 px), portrait, viewport Android simulé avec décalage, champ multi-code défilable, retour du clavier, refus du mauvais PIN, ouverture valide et métadonnées intactes.');
}finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
