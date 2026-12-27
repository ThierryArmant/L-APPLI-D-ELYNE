import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {once} from 'node:events';
import {random} from './family-core.mjs';
import {createFamilyServer,makeStore} from './family-server.mjs';

const dir=fs.mkdtempSync(path.join(os.tmpdir(),'family-owner-recovery-'));
const store=makeStore(path.join(dir,'private.json')),secret=random();
let clock=Date.now();
const server=createFamilyServer({store,now:()=>clock,bootstrapSecret:secret});
server.listen(0,'127.0.0.1');await once(server,'listening');
const root='http://127.0.0.1:'+server.address().port+'/v1/';
async function req(op,token,body,status=200){
  const res=await fetch(root+op,{method:body===undefined?'GET':'POST',headers:{...(token?{authorization:'Bearer '+token}:{}),...(body===undefined?{}:{'content-type':'application/json'})},body:body===undefined?undefined:JSON.stringify(body)});
  assert.equal(res.status,status,op);return res.json();
}
const recover=()=>req('bootstrap/recover',secret,{confirm:'reprise-parent'});
try{
  await req('bootstrap/recover',secret,{confirm:'reprise-parent'},409);
  const boot=await req('bootstrap',secret,{name:'Papa',phone:'06 00 00 00 01'});
  const papa=await req('enroll',null,{invite:boot.invite});
  const relatives=[];
  for(const [name,role] of [['Élyne','child'],['Mamie','adult'],['Maman','adult'],['Autre','adult'],['Cousin 1','child'],['Cousin 2','child'],['Tante','adult']]){
    const invitation=await req('admin/invite',papa.token,{name,role});
    relatives.push(await req('enroll',null,{invite:invitation.invite}));
  }
  const before=await req('admin/state',papa.token);
  await req('push',papa.token,{token:'OldFcmToken_0123456789'});
  await req('bootstrap',secret,{name:'Autre parent'},409);
  await req('bootstrap/recover',relatives[0].token,{confirm:'reprise-parent'},404);
  await req('bootstrap/recover',secret,{},400);
  const old=await recover(),newer=await recover();
  assert.deepEqual((await req('admin/state',papa.token)).contacts,before.contacts);
  await req('enroll',null,{invite:old.invite},403);
  clock+=15*60000+1;
  await req('enroll',null,{invite:newer.invite},403);
  assert.equal((await req('state',papa.token)).self.id,papa.self.id);
  const grant=await recover();
  const raw=fs.readFileSync(path.join(dir,'private.json'),'utf8');
  for(const privateValue of [grant.invite,secret,papa.token])assert.ok(!raw.includes(privateValue));
  // An outstanding call prevents transfer rather than leaving a stale session.
  const {call}=await req('dial',relatives[0].token,{to:papa.self.id});
  await req('enroll',null,{invite:grant.invite},409);
  await req('hangup',relatives[0].token,{call:call.id});
  const migrated=await req('enroll',null,{invite:grant.invite});
  assert.deepEqual(migrated.self,papa.self);assert.notEqual(migrated.token,papa.token);
  await req('state',papa.token,undefined,401);
  await req('enroll',null,{invite:grant.invite},403);
  assert.deepEqual((await req('admin/state',migrated.token)).contacts,before.contacts);
  assert.equal((await req('state',migrated.token)).delivery.registered,false);
  for(const relative of relatives)assert.equal((await req('state',relative.token)).contacts.find(x=>x.id===papa.self.id)?.name,'Papa');
  assert.equal(Object.values(store.read().devices).filter(d=>d.role==='owner').length,1);
  assert.equal(store.read().ownerRecovery,undefined);
  await req('push',migrated.token,{token:'NewFcmToken_0123456789'});
  assert.equal((await req('state',migrated.token)).delivery.registered,true);
  console.log('OK: reprise du même administrateur, 8 appareils conservés, code unique/expirable, ancienne session révoquée, ancien push effacé.');
}finally{await new Promise(r=>server.close(r));fs.rmSync(dir,{recursive:true,force:true})}
