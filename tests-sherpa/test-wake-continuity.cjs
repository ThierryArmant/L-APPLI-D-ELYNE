/* Deterministic native-bridge test. No physical microphone, recordings or network. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=process.argv[2]||path.resolve(__dirname,'..');
const wakeSource=fs.readFileSync(path.join(root,'tess-wake.js'),'utf8');
const nativeBridge=path.join(root,'tests-sherpa','pilot-asr.js');
const asrSource=fs.readFileSync(fs.existsSync(nativeBridge)?nativeBridge:path.join(root,'tess-local-asr.js'),'utf8');
function clock(){
 let now=100000,seq=0;const jobs=new Map();
 return {Date:{now:()=>now},setTimeout(fn,delay=0){const id=++seq;jobs.set(id,{fn,at:now+delay});return id},clearTimeout:id=>jobs.delete(id),tick(ms){
  const limit=now+ms;while(true){const next=[...jobs].sort((a,b)=>a[1].at-b[1].at||a[0]-b[0])[0];if(!next||next[1].at>limit)break;now=next[1].at;jobs.delete(next[0]);next[1].fn()}now=limit;
 }};
}
function setup(){
 const time=clock(),messages=[],events=[],phases=[];let allowed=true;
 const native={postMessage:s=>messages.push(JSON.parse(s))};
 const context=vm.createContext({...time,StitchNative:native,JSON});
 vm.runInContext(asrSource+'\n'+wakeSource+'\nglobalThis.w=tessWake;',context);
 const ctl=context.w.create({allowed:()=>allowed,onWake:x=>events.push(x),onState:s=>phases.push(s.phase)});
 const starts=()=>messages.filter(m=>m.action==='start');
 const aborts=()=>messages.filter(m=>m.action==='abort');
 const current=()=>starts().at(-1)?.id;
 const emit=(type,text='',id=current())=>native.onmessage({data:JSON.stringify({id,type,text})});
 const diag=()=>messages.filter(m=>m.action==='wakeDiagnostic').map(m=>m.event);
 return {ctl,time,messages,events,phases,starts,aborts,current,emit,diag,gate:v=>allowed=v};
}
const flush=async()=>{await Promise.resolve();await Promise.resolve()};
(async()=>{
 const t=setup();t.ctl.enable();await flush();
 assert.equal(t.starts().length,1);const first=t.current();t.emit('start');
 // Two uninterrupted minutes, including the former 20-second renewal boundary.
 for(let i=0;i<60;i++){t.time.tick(2000);t.emit('heartbeat')}
 assert.equal(t.starts().length,1);assert.equal(t.aborts().length,0);
 assert.equal(t.current(),first);assert.deepEqual(t.events,[]);
 // Exact names in an unfinished longer utterance must not wake early.
 t.emit('speechstart');t.emit('partial','Lilo');t.time.tick(900);
 assert.deepEqual(t.events,[]);
 t.emit('partial','Lilo et Stitch');t.emit('speechend');t.emit('final','Lilo et Stitch');t.time.tick(200);
 assert.deepEqual(t.events,[]);
 for(const raw of ['test','thèse','un îlot','je parle de Lilo','Lilo et Stitch'])t.emit('final',raw);
 assert.deepEqual(t.events,[]);
 // A partial from the broken stream must NOT be promoted when recovering.
 t.emit('heartbeat');t.emit('speechstart');t.emit('partial','Lilo');
 t.time.tick(7000);assert(t.diag().includes('restart-heartbeat'));assert.equal(t.aborts().length,1);assert.deepEqual(t.events,[]);
 await t.ctl.resume();assert.equal(t.starts().length,1,'resume must respect scheduled retry');
 t.time.tick(200);assert.equal(t.starts().length,2);assert.notEqual(t.current(),first);
 t.emit('final','Lilo ouvre les maths',first);assert.deepEqual(t.events,[],'stale ID');
 t.emit('start');t.emit('speechstart');t.emit('partial','Lilo');t.emit('speechend');t.time.tick(199);assert.deepEqual(t.events,[]);
 t.time.tick(1);assert.deepEqual(t.events,['']);
 // The dialogue must restart as dialogue, not execute a cut-off question.
 await t.ctl.resume();assert.equal(t.starts().at(-1).wake,false);t.emit('start');
 t.emit('speechstart');t.emit('partial','explique moi');t.time.tick(7000);t.time.tick(200);
 assert.deepEqual(t.events,['']);assert.equal(t.starts().at(-1).wake,false);
 t.emit('start');t.emit('final','explique-moi les planètes');assert.deepEqual(t.events,['','explique-moi les planètes']);
 t.ctl.endDialogue();await t.ctl.resume();t.emit('start');
 t.emit('partial','l’îlot');t.time.tick(800);assert.equal(t.events.length,2);
 t.emit('final','l’îlot');assert.deepEqual(t.events,['','explique-moi les planètes','']);
 t.ctl.endDialogue();await t.ctl.resume();t.emit('start');
 t.emit('error','audio-capture');assert(t.diag().includes('restart-capture'));
 t.ctl.suspend();const cnt=t.starts().length;t.time.tick(1000);assert.equal(t.starts().length,cnt,'suspend cancels retry');
 t.gate(false);await t.ctl.resume();assert.equal(t.starts().length,cnt);
 t.gate(true);await t.ctl.resume();t.emit('start');t.ctl.disable();t.time.tick(15000);assert.equal(t.starts().length,cnt+1);
 // Fast failures eventually disable; incidental resume calls must not reset streak.
 const b=setup();b.ctl.enable();await flush();
 for(let i=0;i<4;i++){b.emit('start');b.emit('error','audio-capture');await b.ctl.resume();b.time.tick(200)}
 assert.equal(b.ctl.enabled(),false);assert.equal(b.starts().length,4);
 // A heartbeat failure repeating every 7 seconds must also stop, not loop forever.
 const h=setup();h.ctl.enable();await flush();
 for(let i=0;i<4;i++){h.emit('start');h.time.tick(7000);await h.ctl.resume();h.time.tick(200)}
 assert.equal(h.ctl.enabled(),false);assert.equal(h.starts().length,4);
 // Diagnostics contain fixed categories only; no captured text.
 for(const m of [...t.messages,...b.messages,...h.messages].filter(x=>x.action==='wakeDiagnostic'))assert.deepEqual(Object.keys(m).sort(),['action','event','id']);
 console.log('Veille native continue 120 s, récupération, anti faux réveils et dialogue, stop/veille, 4 échecs rapides : OK');
})().catch(e=>{console.error(e);process.exitCode=1});
