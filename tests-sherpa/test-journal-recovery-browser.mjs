import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import {once} from 'node:events';
import {chromium} from 'playwright';
const root=new URL('../',import.meta.url).pathname;
const types={'journal.html':'text/html','journal.js':'application/javascript','journal-chevaux.webp':'image/webp'};
const server=http.createServer(async(req,res)=>{
 const name=req.url.split('?')[0].slice(1);
 if(!(name in types)){res.writeHead(404).end();return}
 res.writeHead(200,{'content-type':types[name]});res.end(await fs.readFile(path.join(root,name)));
});
server.listen(0,'127.0.0.1');await once(server,'listening');
let browser;
try{
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 const key='Abc_-'.repeat(8)+'abc';
 for(const viewport of [{width:360,height:640},{width:640,height:360},{width:1024,height:600}]){
  const page=await browser.newPage({viewport});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(({key})=>{
   const f=window.fixture={parent:null,pin:'1357',reads:0};
   Object.defineProperty(navigator,'clipboard',{value:{readText:async()=>key.match(/.{1,4}/g).join(' ')}});
   window.StitchJournal={postMessage(raw){
    const q=JSON.parse(raw),r={id:q.id,status:'ok'};
    if(q.action==='status'){r.exists=true;r.parentConfigured=Boolean(f.parent)}
    else if(q.action==='recover'){if(q.recovery!==key)r.status='denied';else{f.pin=q.pin;r.parentConfigured=Boolean(f.parent)}}
    else if(q.action==='configure_parent'){f.parent=q.parentPin;r.parentConfigured=true}
    else if(q.action==='recover_parent'){if(q.parentPin!==f.parent)r.status='denied';else{f.pin=q.pin;r.parentConfigured=true}}
    else if(q.action==='get'){f.reads++;r.value='{"date":"test","strokes":[]}'}
    queueMicrotask(()=>window.StitchJournal.onmessage({data:JSON.stringify(r)}));
   }};
  },{key});
  await page.goto('http://127.0.0.1:'+server.address().port+'/journal.html?p=0');
  await page.locator('#openBtn').click();
  const pinDialog=page.locator('#auth .dialog');
  for(let n=0;n<3;n++){
   const b=await pinDialog.boundingBox();assert.ok(b&&Math.abs(b.x+b.width/2-viewport.width/2)<2&&Math.abs(b.y+b.height/2-viewport.height/2)<2,'dialogue centré '+JSON.stringify({b,viewport}));
   for(const selector of ['#pin','#validate','#keypad']){const k=await page.locator(selector).boundingBox();assert.ok(k&&k.y>=b.y&&k.y+k.height<=b.y+b.height+1,selector+' clipped '+JSON.stringify({k,b,viewport}));}
   await page.locator('#cancel').click();await page.locator('#openBtn').click();
  }
  await page.locator('#forgot').click();
  assert.equal(await page.locator('#pinArea').isVisible(),false);
  const eye=await page.locator('#showRecovery').boundingBox();
  assert.ok(eye&&eye.width>=44&&eye.y>=0&&eye.y+eye.height<=viewport.height,'visible eye in '+JSON.stringify(viewport));
  await page.locator('#pasteRecovery').click();
  await page.waitForFunction(()=>document.querySelector('#recoveryLength').textContent==='43 / 43');
  await page.locator('#showRecovery').click();
  assert.equal(await page.locator('#recoveryInput').getAttribute('type'),'text');
  await page.locator('#validate').click();
  async function pin(value){
   for(const digit of value)await page.locator('#keypad button').filter({hasText:new RegExp('^'+digit+'$')}).click();
   await page.locator('#validate').click();
  }
  await pin('2468');await pin('2468');
  await page.locator('#parentSetup').waitFor();
  assert.equal(await page.locator('#book').isVisible(),false);
  await page.locator('#parentPin').fill('629413');await page.locator('#parentConfirm').fill('629413');
  await page.locator('#showParent').click();assert.equal(await page.locator('#parentPin').getAttribute('type'),'text');
  await page.locator('#saveParent').click();
  await page.locator('#parentSetup').waitFor({state:'hidden'});
  assert.equal(await page.evaluate(()=>fixture.reads),0);
  await page.locator('#openBtn').click();await page.locator('#forgot').click();
  assert.match(await page.locator('#credentialLabel').textContent(),/six chiffres/);
  await page.locator('#recoveryInput').fill('629413');await page.locator('#validate').click();
  await pin('3579');await pin('3579');
  await page.locator('#auth').waitFor({state:'hidden'});
  assert.equal(await page.evaluate(()=>fixture.pin),'3579');
  assert.equal(await page.evaluate(()=>fixture.reads),0);
  assert.deepEqual(errors,[]);
  await page.close();
 }
 console.log('OK : interface Chromium portrait, paysage court et tablette ; œil visible, collage, formulaire de secours et réinitialisation sans lecture des pages.');
}finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
