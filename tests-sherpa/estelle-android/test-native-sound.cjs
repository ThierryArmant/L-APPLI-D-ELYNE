const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const file=process.argv[2],source=fs.readFileSync(file,'utf8');
const tick=()=>new Promise(r=>setImmediate(r));
(async()=>{
 const commands=[],events=[],reports=[],workers=[];
 const bridge={postMessage:s=>commands.push(JSON.parse(s)),emit(m){this.onmessage({data:JSON.stringify(m)})}};
 class W{constructor(){workers.push(this);this.posts=[]}postMessage(m){this.posts.push(m)}terminate(){this.dead=true}emit(m){this.onmessage({data:m})}}
 class A{constructor(){this.state='running';this.currentTime=1;this.destination={}}createBuffer(n,length,sr){return {duration:length/sr,copyToChannel(){}}}createGain(){return {gain:{value:1},connect(){}}}createBufferSource(){return {playbackRate:{value:1},connect(){},start(){},stop(){this.onended?.()}}}}
 const context=vm.createContext({StitchVoice:bridge,window:{AudioContext:A},document:{hidden:false,addEventListener(){}},location:{href:'https://appassets.androidplatform.net/assets/carnet/index.html'},URL,caches:{open:async()=>({match:async()=>true})},performance,Worker:W,console:{info(){}}});
 vm.runInContext(source+'\nglobalThis.sound=tessSound;',context);const t=context.sound;
 t.prepare();assert.equal(commands.at(-1).action,'prepare');assert.equal(workers.length,0);
 const speak=(text,opts)=>t.speak(text,e=>events.push(e),s=>reports.push(s),opts);
 speak('Écris : -3, 2,5, x² et 5x + 3.');const a=commands.at(-1);assert.equal(a.action,'say');assert.match(a.text,/moins 3.*2 virgule 5.*x au carré.*5 x plus 3/);
 bridge.emit({id:a.id,type:'started'});assert.equal(events.length,0);assert.match(reports.at(-1),/Estelle/);
 bridge.emit({id:a.id,type:'done'});assert.deepEqual(events,[null]);
 speak('Ancien');const b=commands.at(-1);bridge.emit({id:b.id,type:'started'});
 speak('Nouveau',{slow:true});assert.equal(commands.at(-1).action,'stop');assert.equal(commands.at(-1).id,b.id);assert.equal(events.length,1);
 bridge.emit({id:b.id,type:'cancelled'});const c=commands.at(-1);assert.equal(c.action,'say');assert.equal(c.slow,true);assert.notEqual(c.id,b.id);assert.equal(events.length,2);
 bridge.emit({id:b.id,type:'done'});assert.equal(events.length,2);
 bridge.emit({id:c.id,type:'error',reason:'memory'});await tick();assert.equal(workers.length,1);assert.equal(workers[0].posts.at(-1).text,'Nouveau');assert.match(reports.at(-1),/mémoire/);
 const p=workers[0].posts.at(-1).id;workers[0].emit({type:'done',id:p});assert.equal(events.length,3);
 speak('Ne pas répéter après une panne.');const d=commands.at(-1);assert.equal(workers[0].dead,true);bridge.emit({id:d.id,type:'started'});bridge.emit({id:d.id,type:'error',reason:'engine'});assert.match(events.at(-1),/interrompue/);assert.equal(workers.length,1);
 speak('Hello!',{locale:'en-GB'});await tick();assert.equal(workers.length,2);assert.equal(workers[1].posts.at(-1).locale,'en-GB');assert.equal(commands.at(-1).id,d.id);
 console.log('Estelle: sélection française, mathématiques, arrêt confirmé, IDs périmés, repli avant audio et anglais: OK');
})().catch(e=>{console.error(e);process.exitCode=1});
