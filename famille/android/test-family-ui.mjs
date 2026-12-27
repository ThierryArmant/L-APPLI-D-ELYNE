import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import {once} from 'node:events';
import {chromium} from 'playwright';
const assets=new URL('./app/src/main/assets/',import.meta.url).pathname;
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css'};
const server=http.createServer(async(req,res)=>{
  const name=req.url==='/'?'index.html':req.url.slice(1);
  if(!['index.html','call-engine.js','style.css','app.js'].includes(name)){res.writeHead(404).end();return}
  res.writeHead(200,{'content-type':types[path.extname(name)]});res.end(await fs.readFile(path.join(assets,name)));
});
server.listen(0,'127.0.0.1');await once(server,'listening');
let browser;
try{
  browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
  const page=await browser.newPage({viewport:{width:360,height:720}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const code='Abc_-'.repeat(8)+'abc';
  await page.addInitScript(({code})=>{
    const f=window.fixture={enrolled:false,inviteAttempts:0,mic:false,allowMic:false,missed:true,dials:0,polls:0,testPush:0,clipboard:code,copied:null,invites:0,call:null,incomingScreen:true,incomingSettings:0};
    const self={id:'a'.repeat(32),role:'owner',name:'Papa'};
    const peer={id:'b'.repeat(32),role:'adult',name:'Maman'};
    window.FamilyNative={postMessage(raw){
      const {id,op,body}=JSON.parse(raw);
      let result={id,ok:true,code:200,data:{}};
      const fail=(code,error)=>{result={id,ok:false,code,error}};
      if(op==='state'){f.polls++;if(!f.enrolled)fail(401,'Appareil non autorisé');else result.data={self,contacts:[peer],call:f.call,delivery:{registered:true,status:'unknown'},missed:f.missed?[{id:'d'.repeat(32),peer,at:Date.now()-1000}]:[]}}
      else if(op==='enroll'){f.inviteAttempts++;if(f.inviteAttempts===1)fail(403,'Invitation invalide ou expirée');else{f.enrolled=true;result.data={self}}}
      else if(op==='pasteInvite')result.data={code:f.clipboard};
      else if(op==='copyInvite')f.copied=body.code;
      else if(op==='capabilities'||op==='setIncomingScreen'){
        if(op==='setIncomingScreen')f.incomingScreen=body.enabled;
        result.data={configured:true,pushConfigured:true,notifications:true,microphone:f.mic,vibrate:true,incomingScreenEnabled:f.incomingScreen,incomingScreenAllowed:false,incomingScreenAndroidSetting:true};
      }
      else if(op==='openIncomingScreenSettings')f.incomingSettings++;
      else if(op==='prepareMicrophone'){f.mic=f.allowMic;result.data={granted:f.mic}}
      else if(op==='missed/ack')f.missed=false;
      else if(op==='push/test'){f.testPush++;result.data={status:'accepted'}}
      else if(op==='admin/state')result.data={contacts:[self,peer],invitations:[]};
      else if(op==='admin/invite'){f.invites++;result.data={invite:code}}
      else if(op==='dial'){f.dials++;f.call={id:'c'.repeat(32),state:'ringing',role:'caller',peer,signals:[],expires:Date.now()+40000};result.data={call:f.call}}
      else if(op==='hangup')f.call=null;
      setTimeout(()=>window.FamilyNative.onmessage({data:JSON.stringify(result)}),op==='prepareMicrophone'?2500:20);
    }};
  },{code});
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('#enroll').waitFor();
  await page.locator('#invite').fill('abc');
  await page.locator('#connectDevice').click();
  await page.waitForFunction(()=>document.querySelector('#enrollFeedback').textContent.includes('43 caractères'));
  assert.equal(await page.locator('#inviteLength').textContent(),'3 / 43');
  await page.locator('#pasteInvite').click();
  await page.waitForFunction(()=>document.querySelector('#inviteLength').textContent==='43 / 43');
  await page.locator('#showInvite').click();
  assert.equal(await page.locator('#invite').getAttribute('type'),'text');
  await page.locator('#connectDevice').click();
  await page.waitForFunction(()=>document.querySelector('#enrollFeedback').textContent.includes('expirée'));
  const polls=await page.evaluate(()=>fixture.polls);
  await page.waitForFunction(n=>fixture.polls>=n+2,polls);
  assert.match(await page.locator('#enrollFeedback').textContent(),/expirée/);
  assert.equal(await page.locator('#invite').inputValue(),code);
  await page.locator('#connectDevice').click();
  await page.locator('#directory').waitFor();
  await page.locator('#missedPanel').waitFor();
  assert.match(await page.locator('#delivery').textContent(),/vibreur/);
  await page.locator('#incomingScreen').waitFor();
  assert.equal(await page.locator('#incomingScreen').isChecked(),true);
  assert.match(await page.locator('#incomingScreenStatus').textContent(),/n’autorise pas/);
  await page.locator('#incomingScreenSettings').click();
  await page.waitForFunction(()=>fixture.incomingSettings===1);
  await page.locator('#incomingScreen').uncheck();
  await page.waitForFunction(()=>document.querySelector('#incomingScreenStatus').textContent.includes('classique uniquement'));
  await page.locator('#incomingScreenSettings').waitFor({state:'hidden'});
  await page.locator('#incomingScreen').check();
  await page.locator('#incomingScreenSettings').waitFor();

  await page.locator('#clearMissed').click();
  await page.locator('#missedPanel').waitFor({state:'hidden'});
  await page.locator('#testPush').click();
  await page.waitForFunction(()=>document.querySelector('#message').textContent.includes('Vérifie sa réception'));
  await page.locator('#manage').click();
  await page.locator('#contactName').fill('Proche test');
  await page.locator('#inviteContact button').click();
  await page.locator('#copyInvite').click();
  await page.waitForFunction(()=>document.querySelector('#copyFeedback').textContent.includes('Code copié'));
  assert.equal(await page.evaluate(()=>fixture.copied),code);
  await page.locator('#backDirectory').click();
  const before=await page.evaluate(()=>fixture.polls);
  await page.locator('#contacts .contact').click();
  await page.waitForFunction(()=>document.querySelector('#message').textContent.includes('Microphone non autorisé'));
  assert.equal(await page.evaluate(()=>fixture.dials),0);
  assert.ok(await page.evaluate(n=>fixture.polls>n,before),'poll during permission');
  await page.evaluate(()=>fixture.allowMic=true);
  await page.locator('#contacts .contact').click();
  await page.locator('#calling').waitFor();
  assert.equal(await page.evaluate(()=>fixture.dials),1);
  await page.locator('#hangup').click();
  await page.locator('#directory').waitFor();
  assert.equal(errors.length,0,errors.join('\n'));
  console.log('OK: interface mobile Chromium, validation/collage/affichage du code, erreur persistante, appels manqués, test notification, copie invitation, refus et autorisation microphone, polling pendant la permission.');
}finally{if(browser)await browser.close();await new Promise(r=>server.close(r))}
