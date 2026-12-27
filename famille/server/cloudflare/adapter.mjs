import { Buffer } from 'node:buffer';
import { isObject } from '../family-core.mjs';

export function durableStore(storage){
  const sql=storage.sql;
  sql.exec('CREATE TABLE IF NOT EXISTS family_state (id INTEGER PRIMARY KEY CHECK(id=1), value TEXT NOT NULL)');
  function read(){
    const row=sql.exec('SELECT value FROM family_state WHERE id=1').toArray()[0];
    if(!row)return {version:1,invites:{},devices:{}};
    const db=JSON.parse(row.value);
    if(db.version!==1||!isObject(db.invites)||!isObject(db.devices))throw Error('invalid private database');
    return db;
  }
  function change(fn){return storage.transactionSync(()=>{
    const db=read(),result=fn(db);
    sql.exec('INSERT INTO family_state(id,value) VALUES(1,?) ON CONFLICT(id) DO UPDATE SET value=excluded.value',JSON.stringify(db));
    return result;
  });}
  return {read,change};
}
export function managedIce(env){
  return async()=>{
    const id=env.TURN_KEY_ID,key=env.TURN_KEY_SECRET;
    if(!id||!key)return {iceServers:[{urls:['stun:stun.cloudflare.com:3478']}],turnConfigured:false};
    if(!/^[A-Za-z0-9_-]+$/.test(id))throw Object.assign(Error('Relais familial indisponible'),{code:503});
    const r=await fetch('https://rtc.live.cloudflare.com/v1/turn/keys/'+id+'/credentials/generate-ice-servers',{
      method:'POST',headers:{authorization:'Bearer '+key,'content-type':'application/json'},
      body:JSON.stringify({ttl:3000}),signal:AbortSignal.timeout(7000)
    });
    if(!r.ok)throw Object.assign(Error('Relais familial indisponible'),{code:503});
    const result=await r.json();
    if(!Array.isArray(result.iceServers)||!result.iceServers.some(s=>[s.urls].flat().some(u=>typeof u==='string'&&/^turns?:/.test(u))))throw Object.assign(Error('Relais familial indisponible'),{code:503});
    return {iceServers:result.iceServers,turnConfigured:true};
  };
}
/** Adapt the same tested HTTP protocol to the Worker runtime. */
export async function adaptRequest(request,router){
  const url=new URL(request.url);
  const headers=Object.fromEntries(request.headers);
  const req={method:request.method,url:url.pathname+url.search,headers,socket:{remoteAddress:headers['cf-connecting-ip']||'unknown'},
      async *[Symbol.asyncIterator](){if(request.body)for await(const chunk of request.body)yield Buffer.from(chunk);}};
  let status=500,head={},payload='{"error":"Service indisponible"}';
  const res={headersSent:false,writeHead(code,h){status=code;head=h;this.headersSent=true;},end(p){if(p!==undefined)payload=p;}};
  await router.handler(req,res);
  delete head['content-length'];
  return new Response(payload,{status,headers:head});
}

