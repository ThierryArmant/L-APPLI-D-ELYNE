const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=process.argv[2]; const read=n=>fs.readFileSync(path.join(root,n),'utf8');
const sent=[];const bridge={postMessage:s=>sent.push(JSON.parse(s))};
const context=vm.createContext({StitchNative:bridge,Date,JSON});
vm.runInContext(read('tess-local-asr.js')+'\nglobalThis.asr=tessRecognition;',context);
vm.runInContext(read('tess-wake.js')+'\nglobalThis.wake=tessWake;',context);
assert.equal(context.wake.match('Stitch'),'');assert.equal(context.wake.match('Coucou Stich'),'');assert.equal(context.wake.match('Coco stitu'),'');assert.equal(context.wake.match('Stitch joue Santa'),'joue Santa');assert.equal(context.wake.match('Tess'),'');assert.equal(context.wake.match('je mange un sandwich'),null);
assert.equal(context.wake.control('Stitch fais dodo'),'sleep');
const r=new (context.asr.engine())();let started=0,ended=0,result='';
r.onstart=()=>started++;r.onend=()=>ended++;r.onresult=e=>result=Array.from(e.results,x=>x[0].transcript).join(' ');
r.start();const id=sent.at(-1).id;
const evt=(type,text='')=>bridge.onmessage({data:JSON.stringify({id,type,text})});
evt('start');evt('partial','joue');evt('final','joue Santa');r.stop();evt('end');
assert.equal(started,1);assert.equal(ended,1);assert.equal(result,'joue Santa');assert.equal(sent.at(-1).action,'stop');
const standby=new (context.asr.engine())();standby.wakeKeyword=true;let seen=[];let pulses=0;standby.onheartbeat=()=>pulses++;standby.onresult=e=>seen.push(Array.from(e.results,x=>x[0].transcript));standby.start();const sid=sent.at(-1).id;for(const [type,text] of [['final','musique ambiante'],['heartbeat',''],['final','Stitch']])bridge.onmessage({data:JSON.stringify({id:sid,type,text})});assert.deepEqual(seen,[['musique ambiante'],['Stitch']]);assert.equal(pulses,1);standby.abort();
console.log('Tests pont natif, dialogues et réveil Stitch : OK');

(async()=>{
 const events=[],phases=[],recognizers=[];
 class Fake {constructor(){recognizers.push(this)}start(){this.onstart?.()}abort(){}stop(){this.onend?.()}}
 const recognizer={engine:()=>Fake,supported:()=>true,available:async()=>'available',isVosk:()=>false,hasSpeechTiming:()=>true};
 const env=vm.createContext({tessRecognition:recognizer,setTimeout,clearTimeout,Date});
 vm.runInContext(read('tess-wake.js')+'\nglobalThis.w=tessWake;',env);
 const ctl=env.w.create({allowed:()=>true,onWake:x=>events.push(x),onState:s=>phases.push(s.phase)});
 const emit=x=>{const r=recognizers.at(-1),part=Object.assign([{transcript:x}],{isFinal:true});r.onresult({resultIndex:0,results:[part]})};
 ctl.enable();await new Promise(r=>setTimeout(r,5));emit('Stitch ouvre les mathématiques');await ctl.resume();emit('les additions');ctl.endDialogue();await ctl.resume();emit('je mange un sandwich');ctl.disable();
 assert.deepEqual(events,['ouvre les mathematiques','les additions']); assert(phases.includes('dialogue'));
 console.log('Dialogue sans nouveau prénom et retour en veille : OK');
})().catch(e=>{console.error(e);process.exitCode=1});

const aiEnv=vm.createContext({StitchAI:{postMessage(){}},setTimeout,clearTimeout,Date,JSON});
vm.runInContext(read('music-voice.js')+'\nglobalThis.ai=stitchAI;',aiEnv);
const choices=Array.from(aiEnv.ai.shortlist('jou luan',['joue louane','joue soprano','supprime profil'],()=>true));assert.equal(choices[0],'joue louane');assert(!choices.includes('supprime profil'));console.log('Choix IA local borné au catalogue : OK');
