import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {createFamilyRouter,random} from '../family-core.mjs';
import {durableStore,adaptRequest,managedIce} from './adapter.mjs';
const db=new DatabaseSync(':memory:');
const storage={
  sql:{exec(q,...params){const statement=db.prepare(q);if(/^SELECT/.test(q))return {toArray:()=>statement.all(...params)};statement.run(...params);return {toArray:()=>[]};}},
  transactionSync(fn){db.exec('BEGIN');try{const result=fn();db.exec('COMMIT');return result;}catch(e){db.exec('ROLLBACK');throw e;}}
};
const store=durableStore(storage),secret=random(),router=createFamilyRouter({store,bootstrapSecret:secret,iceProvider:managedIce({})});
async function req(op,token,body,expected=200){
 const r=await adaptRequest(new Request('https://localhost/v1/'+op,{method:body===undefined?'GET':'POST',headers:{...(token?{authorization:'Bearer '+token}:{}),...(body===undefined?{}:{'content-type':'application/json'})},body:body===undefined?undefined:JSON.stringify(body)}),router);
 const data=await r.json();assert.equal(r.status,expected,op);return data;
}
await req('bootstrap','x'.repeat(43),{name:'Intrus'},404);
const owner=await req('bootstrap',secret,{name:'Papa'});
const p=await req('enroll',null,{invite:owner.invite});
await req('bootstrap',secret,{name:'Autre'},409);
const c=await req('admin/invite',p.token,{name:'Enfant test',role:'child',phone:'06 00 00 00 02'});
const child=await req('enroll',null,{invite:c.invite});
assert.equal((await req('state',child.token)).contacts[0].name,'Papa');
assert.equal((await req('state',child.token)).contacts[0].phone,undefined);
await req('admin/state',child.token,undefined,403);
await req('ice',p.token,undefined,409);
const {call}=await req('dial',child.token,{to:p.self.id});
await req('accept',p.token,{call:call.id});assert.equal((await req('ice',p.token)).turnConfigured,false);
await req('hangup',p.token,{call:call.id});
const persisted=JSON.stringify(durableStore(storage).read());
assert.ok(!persisted.includes(p.token)&&!persisted.includes(call.id)&&!persisted.includes(owner.invite));
await req('admin/revoke',p.token,{id:child.self.id});
await req('state',child.token,undefined,401);
console.log('OK: adaptateur Request/Response, SQLite transactionnel, bootstrap unique, annuaire privé et aucun historique d’appel abouti.');
