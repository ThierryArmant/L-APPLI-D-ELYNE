/* Synthèse vocale locale Tess B3 : Piper UPMC, locutrice 0.
 * Aucune donnée ni requête vers un service tiers. */
'use strict';
const base=new URL('./tess-local/',self.location.href).href;
let session,phonemeData,started;
async function init(){
 if(started)return started;
 started=(async()=>{
  importScripts(base+'ort.wasm.min.js',base+'piper_phonemize.js');
  ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;ort.env.wasm.wasmPaths=base;
  const [model,config,data]=await Promise.all(['voice.onnx','voice.json','piper_phonemize.data'].map(async name=>{const r=await fetch(base+name);if(!r.ok)throw Error('Pack B3 incomplet : '+name);return name.endsWith('.json')?r.json():r.arrayBuffer()}));
  phonemeData=data;session=await ort.InferenceSession.create(model,{executionProviders:['wasm']});
  return config;
 })();
 return started;
}
function sentences(text){
 return (String(text).replace(/\s+/g,' ').match(/[^.!?…]+[.!?…]*|[.!?…]+/g)||[]).flatMap(s=>{
  const parts=[];let current='';for(const word of s.trim().split(' ')){if(current.length+word.length>220&&current){parts.push(current);current=''}current+=(current?' ':'')+word}if(current)parts.push(current);return parts;
 });
}
async function phonemes(text,config){
 const ids=[];let err;
 const module=await createPiperPhonemize({
  noInitialRun:true,
  print:line=>{try{const a=JSON.parse(line).phoneme_ids;if(a?.length)ids.push(a)}catch{}},
  printErr:line=>{err=line},
  locateFile:path=>base+path.split('/').pop(),
  getPreloadedPackage:()=>phonemeData
 });
 module.callMain(['-l',config.espeak.voice,'--input',JSON.stringify([{text}]),'--espeak_data','/espeak-ng-data']);
 if(!ids.length)throw Error('Phonèmes indisponibles '+(err||''));
 return ids;
}
async function speak(text){
 const config=await init(),sr=config.audio.sample_rate,blocks=[new Float32Array(Math.round(sr*.14))];let length=blocks[0].length;
 for(const sentence of sentences(text)){
  for(const ids of await phonemes(sentence,config)){
   const result=await session.run({input:new ort.Tensor('int64',BigInt64Array.from(ids,BigInt),[1,ids.length]),input_lengths:new ort.Tensor('int64',BigInt64Array.of(BigInt(ids.length)),[1]),scales:new ort.Tensor('float32',Float32Array.of(.30,1.15,.18),[3]),sid:new ort.Tensor('int64',BigInt64Array.of(0n),[1])});
   const pcm=result.output.data;blocks.push(pcm);length+=pcm.length;
  }
  const pause=new Float32Array(Math.round(sr*.32));blocks.push(pause);length+=pause.length;
 }
 let peak=.01,offset=0,previous=0,filtered=0;const out=new Float32Array(length),alpha=Math.exp(-2*Math.PI*60/sr);
 for(const block of blocks){for(const x of block){filtered=alpha*(filtered+x-previous);previous=x;out[offset++]=filtered;peak=Math.max(peak,Math.abs(filtered))}}
 for(let i=0;i<out.length;i++)out[i]*=.86/peak;
 return {sampleRate:sr,pcm:out.buffer};
}
let queue=Promise.resolve();
self.onmessage=e=>{const {id,text,type}=e.data;queue=queue.then(async()=>{if(type==='warmup'){try{await init();self.postMessage({type:'warmup'})}catch(e){self.postMessage({type:'warmup',error:String(e.message||e)})}return}try{const wav=await speak(text);self.postMessage({id,...wav},[wav.pcm])}catch(e){self.postMessage({id,error:String(e.message||e)})}})};
