const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 try{
 const page=await browser.newPage({viewport:{width:1366,height:850}});
 await page.addInitScript(()=>{
  let exists=false,pin='',unlocked=false;const key='Abc_-'.repeat(8)+'abc',values={};window.calls=[];window.savedPages=values;
  window.StitchJournal={onmessage:null,postMessage(raw){
   const o=JSON.parse(raw),r={id:o.id,status:'ok'};window.calls.push(o.action);
   if(o.action==='status')r.exists=exists;
   else if(o.action==='create'){exists=true;pin=o.pin;unlocked=true;r.recovery=key}
   else if(o.action==='unlock'){unlocked=o.pin===pin;if(!unlocked)r.status='denied'}
   else if(o.action==='recover'){if(o.recovery===key){pin=o.pin;unlocked=true}else r.status='denied'}
   else if(o.action==='lock')unlocked=false;
   else if(!unlocked)r.status='error';
   else if(o.action==='change'){if(o.oldPin!==pin)r.status='denied';else{pin=o.pin;unlocked=false}}
   else if(o.action==='get')r.value=values[o.page]||'{"date":"","strokes":[]}';
   else if(o.action==='put')values[o.page]=o.value;
   setTimeout(()=>window.StitchJournal.onmessage?.({data:JSON.stringify(r)}),10);
  }};
 });
 await page.goto(pathToFileURL(path.resolve(__dirname,'../journal.html')).href+'?p=0');
 await page.locator('#openBtn').click();
 const enter=async(code)=>{for(const n of code)await page.locator('#keypad').getByRole('button',{name:n,exact:true}).click();await page.locator('#validate').click()};
 await enter('1357');await enter('1357');await page.locator('#recoveryDone').click();
 await page.locator('#parentSetup').waitFor();await page.locator('#cancelParent').click();
 const canvas=page.locator('canvas').first();await canvas.waitFor();
 let r=await canvas.boundingBox();await page.mouse.move(r.x+80,r.y+80);await page.mouse.down();await page.mouse.move(r.x+180,r.y+100,{steps:10});await page.mouse.up();
 await page.waitForFunction(()=>document.querySelector('#saveStatus').textContent==='Enregistré');
 await page.locator('#keyboard').click();
 const typed=page.locator('textarea').first();await typed.fill('Ma journée à cheval.\nUne deuxième ligne.');
 await page.waitForFunction(()=>document.querySelector('#saveStatus').textContent==='Enregistré');
 await page.locator('#pen').click();assert.equal(await typed.inputValue(),'Ma journée à cheval.\nUne deuxième ligne.');
 await page.locator('#closeBook').click();await page.locator('#openBtn').waitFor();
 assert.equal(await page.locator('#spread canvas').count(),0);
 await page.locator('#openBtn').click();await enter('0000');await page.waitForFunction(()=>document.querySelector('#authStatus').textContent.startsWith('Code incorrect.'));
 await enter('1357');await canvas.waitFor();assert.equal(await typed.inputValue(),'Ma journée à cheval.\nUne deuxième ligne.');
 await page.locator('#changeCode').click();await enter('0000');await enter('2468');await enter('2468');await page.waitForFunction(()=>document.querySelector('#authStatus').textContent.startsWith('Code incorrect.'));
 await enter('1357');await enter('2468');await enter('2468');await page.locator('#openBtn').waitFor();
 await page.locator('#openBtn').click();await enter('1357');await page.waitForFunction(()=>document.querySelector('#authStatus').textContent.startsWith('Code incorrect.'));
 await enter('2468');await canvas.waitFor();assert.equal(await typed.inputValue(),'Ma journée à cheval.\nUne deuxième ligne.');
 await page.locator('#closeBook').click();await page.locator('#openBtn').click();await page.locator('#forgot').click();await page.locator('#showRecovery').click();assert.equal(await page.locator('#recoveryInput').getAttribute('type'),'text');await page.locator('#recoveryInput').fill(('Abc_-'.repeat(8)+'abc').match(/.{1,4}/g).join(' '));await page.locator('#showRecovery').click();assert.equal(await page.locator('#recoveryInput').getAttribute('type'),'password');await page.locator('#validate').click();await enter('8642');await enter('8642');await page.locator('#parentSetup').waitFor();await page.locator('#cancelParent').click();await page.locator('#openBtn').click();await enter('8642');await canvas.waitFor();assert.equal(await typed.inputValue(),'Ma journée à cheval.\nUne deuxième ligne.');
 await page.locator('#next').click();await page.waitForFunction(()=>document.querySelector('#pageInfo').textContent==='3–4');
 await page.locator('#prev').click();await page.waitForFunction(()=>document.querySelector('#pageInfo').textContent==='1–2');
 await page.evaluate(()=>window.journalLock());assert.equal(await page.locator('#spread canvas').count(),0);
 assert.ok((await page.evaluate(()=>window.calls)).includes('put'));
 assert.ok(await page.evaluate(()=>Object.values(window.savedPages).some(v=>JSON.parse(v).strokes.length>0&&JSON.parse(v).text.includes('Ma journée à cheval.'))),'Stylet et texte conservés ensemble');
 console.log('Journal : création, code incorrect, stylet simulé, fermeture, réouverture et navigation OK (pont Android simulé).');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
