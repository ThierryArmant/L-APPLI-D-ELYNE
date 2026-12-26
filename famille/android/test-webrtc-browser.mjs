import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {once} from 'node:events';
import {chromium} from 'playwright';
import {makeStore,invite,createFamilyServer} from '../server/family-server.mjs';
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'lilo-rtc-'));
const store=makeStore(path.join(tmp,'family.json'));
const server=createFamilyServer({store});
server.listen(0,'127.0.0.1');await once(server,'listening');
const root='http://127.0.0.1:'+server.address().port;
async function request(op,token,body){
  const res=await fetch(root+'/v1/'+op,{method:body===undefined?'GET':'POST',headers:{...(token?{authorization:'Bearer '+token}:{}),...(body===undefined?{}:{'content-type':'application/json'})},body:body===undefined?undefined:JSON.stringify(body)});
  const data=await res.json();assert.equal(res.status,200,JSON.stringify(data));return data;
}
let browser;
try{
  const owner=await request('enroll',null,{invite:invite(store,'Papa','owner')});
  const child=await request('enroll',null,{invite:invite(store,'Enfant test','child')});
  browser=await chromium.launch({headless:true,args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--autoplay-policy=no-user-gesture-required']});
  const clients=[];
  for(const d of [child,owner]){
    const context=await browser.newContext({permissions:['microphone']});const page=await context.newPage();
    await page.goto(root+'/v1/health');
    await page.addScriptTag({path:new URL('./app/src/main/assets/call-engine.js',import.meta.url).pathname});
    await page.evaluate(({token})=>{
      const api=async(op,body)=>{
        const res=await fetch('/v1/'+op,{method:body===undefined?'GET':'POST',headers:{authorization:'Bearer '+token,...(body===undefined?{}:{'content-type':'application/json'})},body:body===undefined?undefined:JSON.stringify(body)});
        if(!res.ok)throw Error('HTTP '+res.status+' '+op);return res.json();
      };
      window.remoteAudio=document.createElement('audio');remoteAudio.autoplay=true;document.body.append(remoteAudio);
      window.engine=new FamilyCallEngine({api,rtc:cfg=>new RTCPeerConnection(cfg),micro:async cfg=>navigator.mediaDevices.getUserMedia(cfg),remote:e=>{remoteAudio.srcObject=e?(e.streams[0]||new MediaStream([e.track])):null;}});
      window.poll=async()=>{const {call}=await api('state');if(call)await engine.apply(call);return call?.state;};
      window.rtp=async()=>{const stats=await engine.pc.getStats();let sent=0,received=0;
        stats.forEach(s=>{if(s.kind==='audio'&&s.type==='outbound-rtp')sent+=s.bytesSent||0;if(s.kind==='audio'&&s.type==='inbound-rtp')received+=s.bytesReceived||0});
        return {state:engine.pc.connectionState,sent,received,track:!!remoteAudio.srcObject};};
    },{token:d.token});
    clients.push(page);
  }
  const dial=await request('dial',child.token,{to:owner.self.id});
  for(const page of clients)await page.evaluate(id=>engine.consent(id),dial.call.id);
  // A ringing call must not open microphone.
  for(const page of clients){await page.evaluate(()=>poll());assert.equal(await page.evaluate(()=>engine.stream===null),true);}
  await request('accept',owner.token,{call:dial.call.id});
  let stats;
  for(let i=0;i<35;i++){
    await Promise.all(clients.map(p=>p.evaluate(()=>poll())));
    stats=await Promise.all(clients.map(p=>p.evaluate(async()=>engine.pc?rtp():null)));
    if(stats.every(x=>x&&x.state==='connected'&&x.sent>0&&x.received>0&&x.track))break;
    await new Promise(r=>setTimeout(r,350));
  }
  assert.ok(stats.every(x=>x&&x.state==='connected'&&x.sent>0&&x.received>0&&x.track),JSON.stringify(stats));
  await request('hangup',child.token,{call:dial.call.id});
  for(const page of clients){assert.equal(await page.evaluate(()=>{const t=engine.stream.getTracks()[0];engine.end('fin',false);return t.readyState==='ended'}),true);}
  console.log('OK: deux Chromium, échange RTP audio bidirectionnel réel (microphones synthétiques), aucun micro avant acceptation, arrêt des pistes.');
}finally{
  if(browser)await browser.close();
  await new Promise(r=>server.close(r));fs.rmSync(tmp,{recursive:true,force:true});
}
