const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=process.argv[2]||'.',read=n=>fs.readFileSync(path.join(root,n),'utf8');
(async()=>{
 const sent=[];let answer='2',runtime={status:'ready',chat:true};
 const native={postMessage(json){
  const m=JSON.parse(json);sent.push(m);
  const event=(x)=>native.onmessage({data:JSON.stringify({id:m.id,...x})});
  if(m.action==='status')event(runtime);
  if(m.action==='chat'){event({type:'delta',text:answer});event({type:'done',status:'ok'})}
 }};
 const ctx=vm.createContext({console,StitchAI:native,setTimeout,clearTimeout,liloConversation:{create:()=>({accept:()=>false,busy:()=>false}),needsSupport:()=>false}});
 vm.runInContext(read('music-voice.js')+'\nglobalThis.AI=stitchAI;',ctx);
 runtime={status:'ready',chat:false};assert.equal(await ctx.AI.chatAvailable(),false);
 runtime={status:'error',modelInstalled:true,reason:'jni_unavailable'};assert.equal(await ctx.AI.chatAvailable(),false);
 runtime={status:'ready',capabilities:['chat'],modelInstalled:true};assert.equal(await ctx.AI.chatAvailable(),true);
 const options=[{id:'help',label:'Aider'},{id:'reread',label:'Relire'}];
 const context={grade:'CM2',subject:'Mathématiques',exercise:'X'.repeat(650),last:'Dernier conseil',step:'Question 2'};
 assert.equal(await ctx.AI.pilotDecision('Relis la question',context,options),'reread');
 const request=sent.find(x=>x.action==='chat');
 assert.equal(request.text,'Relis la question');assert.equal(request.context.exercise.length,650);
 assert.equal(request.context.last,'Dernier conseil');assert.equal(request.context.step,'Question 2');
 assert.equal(request.context.mode,'pilot');
 answer='2. Donner la solution';assert.equal(await ctx.AI.pilotDecision('Test',context,options),null);
 answer='8';assert.equal(await ctx.AI.pilotDecision('Test',context,options),null);
 const nativeSource=read('tests-sherpa/PilotActivity.kt');
 assert.ok(nativeSource.includes('if(pilot) pilotMessage'));assert.ok(nativeSource.includes('Transcription entendue : '));
 assert.ok(nativeSource.includes('Dernière intervention de Lilo : '));
 assert.ok(!nativeSource.includes('ProcessBuilder'));
 assert.ok(nativeSource.includes('"model_load_failed"'));
 assert.ok(read('tests-sherpa/build-android36.sh').includes('GGML_BACKEND_DL OFF'));
 assert.ok(!read('tests-sherpa/lilo-resident.cpp').includes('ggml_backend_load_all_from_path'));
 console.log('Ministral pilote : contexte intact, choix bornés et refus d’une sortie invalide. Pont simulé, pas test du modèle réel.');
})().catch(e=>{console.error(e);process.exitCode=1});
