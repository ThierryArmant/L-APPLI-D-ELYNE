import assert from 'node:assert/strict';
const root=process.env.FAMILY_TEST_URL||'http://127.0.0.1:8789';
const secret=process.env.FAMILY_TEST_SECRET;
assert.match(secret||'',/^[A-Za-z0-9_-]{43}$/);
async function request(op,token,body,expected=200){
 const r=await fetch(root+'/v1/'+op,{method:body===undefined?'GET':'POST',headers:{...(token?{authorization:'Bearer '+token}:{}),...(body===undefined?{}:{'content-type':'application/json'})},body:body===undefined?undefined:JSON.stringify(body)});
 const x=await r.json();assert.equal(r.status,expected,op+':'+JSON.stringify(x));return x;
}
await request('state',null,undefined,401);
await request('bootstrap','x'.repeat(43),{name:'Intrus'},404);
const bootstrap=await request('bootstrap',secret,{name:'Papa',phone:'06 00 00 00 01'});
const papa=await request('enroll',null,{invite:bootstrap.invite});
await request('bootstrap',secret,{name:'Intrus'},409);
const invitation=await request('admin/invite',papa.token,{name:'Enfant test',role:'child'});
const child=await request('enroll',null,{invite:invitation.invite});
await request('enroll',null,{invite:invitation.invite},403);
assert.equal((await request('state',child.token)).contacts[0].name,'Papa');
assert.equal((await request('state',child.token)).contacts[0].phone,undefined);
await request('admin/state',child.token,undefined,403);
await request('ice',child.token,undefined,409);
const {call}=await request('dial',child.token,{to:papa.self.id});
await request('accept',papa.token,{call:call.id});
const ice=await request('ice',papa.token);assert.equal(ice.turnConfigured,false);
await request('signal',child.token,{call:call.id,kind:'offer',value:'v=0\r\nm=audio 9 UDP/TLS/RTP/SAVPF 111\r\n'});
assert.equal((await request('state',papa.token)).call.signals.length,1);
await request('hangup',papa.token,{call:call.id});
assert.equal((await request('state',child.token)).call,null);
// A non-answered ringing receipt must survive until the callee checks it.
const missed=await request('dial',child.token,{to:papa.self.id});
await new Promise(r=>setTimeout(r,41000));
const inbox=(await request('state',papa.token)).missed;
assert.equal(inbox.length,1);assert.equal(inbox[0].peer.id,child.self.id);
await request('missed/ack',child.token,{ids:[inbox[0].id]});
assert.equal((await request('state',papa.token)).missed.length,1);
await request('missed/ack',papa.token,{ids:[inbox[0].id]});
assert.deepEqual((await request('state',papa.token)).missed,[]);
await request('admin/revoke',papa.token,{id:child.self.id});
await request('state',child.token,undefined,401);
console.log('OK: protocole sur Durable Object local, administration, appairage, signalisation et révocation.');
