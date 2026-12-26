const assert=require('node:assert/strict');
const Engine=require('./app/src/main/assets/call-engine.js');
function fixture(microOverride){
  const events=[],track={stopped:false,stop(){this.stopped=true}},stream={getTracks:()=>[track],getAudioTracks:()=>[track],getVideoTracks:()=>[]};
  const pc={closed:false,addTrack(){events.push('track')},createOffer:async()=>({type:'offer',sdp:'offer'}),createAnswer:async()=>({type:'answer',sdp:'answer'}),async setLocalDescription(x){this.localDescription=x},async setRemoteDescription(x){events.push('remote:'+x.type)},async addIceCandidate(){events.push('ice')},close(){this.closed=true}};
  const engine=new Engine({api:async(op,x)=>{events.push(op==='signal'?x.kind:op);return {iceServers:[]}},rtc:()=>pc,micro:async cfg=>{assert.equal(cfg.video,false);events.push('mic');return microOverride?microOverride(stream):stream},remote:()=>{}});
  return {engine,track,pc,events};
}
const call={id:'a',state:'accepted',role:'caller',signals:[]};
(async()=>{
  const a=fixture();
  await a.engine.apply({...call,state:'ringing'});assert.deepEqual(a.events,[]);
  await assert.rejects(a.engine.apply(call));assert.deepEqual(a.events,[]);
  a.engine.consent('a');await a.engine.apply(call);assert.deepEqual(a.events,['ice','mic','track','offer']);
  await a.engine.apply({...call,signals:[{seq:1,kind:'ice',value:{}},{seq:2,kind:'answer',value:'answer'}]});
  assert.deepEqual(a.events.slice(-2),['remote:answer','ice']);
  await a.engine.apply({...call,signals:[{seq:1,kind:'ice',value:{}},{seq:2,kind:'answer',value:'answer'}]});
  assert.equal(a.events.filter(x=>x==='remote:answer').length,1);
  a.engine.end('fin',false);assert.equal(a.track.stopped,true);assert.equal(a.pc.closed,true);
  await assert.rejects(a.engine.apply(call));
  const b=fixture();b.engine.consent('b');await b.engine.apply({id:'b',state:'accepted',role:'callee',signals:[{seq:1,kind:'ice',value:{}},{seq:2,kind:'offer',value:'offer'}]});
  assert.deepEqual(b.events,['ice','mic','track','remote:offer','ice','answer']);b.engine.end('fin',false);
  let resolveMic,entered;const started=new Promise(r=>entered=r);
  const c=fixture(stream=>new Promise(r=>{resolveMic=()=>r(stream);entered()}));c.engine.consent('a');
  const pending=c.engine.apply(call);await started;c.engine.end('fin',false);resolveMic();await pending;
  assert.equal(c.track.stopped,true);assert.ok(!c.events.includes('track'));
  console.log('OK: consentement, micro après acceptation, offre/réponse, ICE anticipé, arrêt immédiat, abandon du micro en attente (WebRTC simulé).');
})().catch(e=>{console.error(e);process.exitCode=1});
