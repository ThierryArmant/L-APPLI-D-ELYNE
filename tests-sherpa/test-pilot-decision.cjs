const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=process.argv[2]||'.',read=n=>fs.readFileSync(path.join(root,n),'utf8');
(async()=>{
 const sent=[];let answer='2';
 const native={postMessage(json){
  const m=JSON.parse(json);sent.push(m);
  const event=(x)=>native.onmessage({data:JSON.stringify({id:m.id,...x})});
  if(m.action==='status')event({status:'ready',chat:true});
  if(m.action==='chat'){event({type:'delta',text:answer});event({type:'done',status:'ok'})}
 }};
 const ctx=vm.createContext({console,StitchAI:native,setTimeout,clearTimeout});
 vm.runInContext(read('music-voice.js')+'\nglobalThis.AI=stitchAI;',ctx);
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
 console.log('Ministral pilote : contexte intact, choix bornés et refus d’une sortie invalide. Pont simulé, pas test du modèle réel.');
})().catch(e=>{console.error(e);process.exitCode=1});
