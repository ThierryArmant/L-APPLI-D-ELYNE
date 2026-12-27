import assert from 'node:assert/strict';
import {createFamilyRouter,invite,random} from './family-core.mjs';
import {adaptRequest} from './cloudflare/adapter.mjs';
let db={version:1,invites:{},devices:{}},t=Date.now(),push=[],wake=[];
const store={read:()=>structuredClone(db),change(fn){const copy=structuredClone(db);const x=fn(copy);db=copy;return x}};
const options={store,now:()=>t,notify:async(...a)=>{push.push(a);return true},wakeAt:n=>wake.push(n)};
let router=createFamilyRouter(options);
async function req(op,token,body,expected=200){
  const r=await adaptRequest(new Request('https://test.invalid/v1/'+op,{method:body===undefined?'GET':'POST',headers:{...(token?{authorization:'Bearer '+token}:{}),...(body===undefined?{}:{'content-type':'application/json'})},body:body===undefined?undefined:JSON.stringify(body)}),router);
  assert.equal(r.status,expected,op);return r.json();
}
const add=async(name,role)=>req('enroll',null,{invite:invite(store,name,role,t)});
const a=await add('Papa','owner'),b=await add('Enfant test','child'),c=await add('Mamie','adult');
await req('push',b.token,{token:'FcmMockToken_0123456789'});
let state=await req('state',b.token);assert.deepEqual(state.missed,[]);assert.equal(state.delivery.registered,true);
const dial=async()=> (await req('dial',a.token,{to:b.self.id})).call;
let call=await dial();assert.equal(wake[0],call.expires);assert.equal((await req('state',b.token)).missed.length,0);
await req('accept',b.token,{call:call.id});await req('hangup',b.token,{call:call.id});assert.deepEqual((await req('state',b.token)).missed,[]);
call=await dial();await req('hangup',b.token,{call:call.id});assert.deepEqual((await req('state',b.token)).missed,[]);
call=await dial();t+=1000;await req('hangup',a.token,{call:call.id});assert.deepEqual((await req('state',b.token)).missed,[]);
call=await dial();t+=4000;await req('hangup',a.token,{call:call.id});state=await req('state',b.token);assert.equal(state.missed.length,1);assert.equal(state.missed[0].peer.name,'Papa');assert.equal(push.filter(p=>p[3]==='family_missed').length,1);
const id=state.missed[0].id;assert.notEqual(id,call.id);assert.equal((await req('state',c.token)).missed.length,0);assert.equal((await req('state',a.token)).missed.length,0);
await req('missed/ack',c.token,{ids:[id]});assert.equal((await req('state',b.token)).missed.length,1);
await req('missed/ack',b.token,{ids:[id]});assert.equal((await req('state',b.token)).missed.length,0);
t+=60_001;call=await dial();router=createFamilyRouter(options); // process restart: ringing SDP is intentionally not persisted.
t+=41_000;router.cleanup();state=await req('state',b.token);assert.equal(state.missed.length,1);assert.equal(push.filter(p=>p[3]==='family_missed').length,2);
router.cleanup();assert.equal(push.filter(p=>p[3]==='family_missed').length,2);
assert.equal((await req('push/test',b.token,{})).status,'accepted');assert.equal(push.at(-1)[3],'family_test');
assert.equal((await req('state',b.token)).delivery.status,'accepted');
assert.equal((await req('push/test',c.token,{},409)).error,'Notifications non enregistrées sur le serveur');
t+=48*60*60*1000;router.cleanup();assert.equal((await req('state',b.token)).missed.length,0);assert.equal(Object.keys(db.missed).length,0);
call=await dial();t+=41_000;router.cleanup();assert.equal((await req('state',b.token)).missed.length,1);await req('admin/revoke',a.token,{id:b.self.id});assert.equal(Object.keys(db.missed).length,0);
assert.equal((await req('health?utm_source=chatgpt.com')).ok,true);
assert.ok(!JSON.stringify(db).includes(a.token)&&!JSON.stringify(db).includes(call.id));
console.log('OK: appels reçus/refusés exclus; annulation rapide exclue; historique après redémarrage, ACL, notification unique, test FCM, effacement et TTL 48h; révocation purge.');
