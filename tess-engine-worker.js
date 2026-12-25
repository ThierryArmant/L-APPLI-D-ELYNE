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
// Chaque phrase est envoyée au lecteur dès qu'elle est prête : la parole
// commence avant que la réponse complète soit calculée.
const cancelled=new Set(),memo=new Map();let memoBytes=0;
function cached(key){const v=memo.get(key);if(!v)return null;memo.delete(key);memo.set(key,v);return v}
function remember(key,v){if(v.byteLength>1500000)return;memo.set(key,v);memoBytes+=v.byteLength;while(memoBytes>6000000||memo.size>20){const k=memo.keys().next().value;memoBytes-=memo.get(k).byteLength;memo.delete(k)}}
async function renderSentence(sentence,config,stopped){
 const sr=config.audio.sample_rate,hit=cached(sentence);if(hit)return hit.slice(0);
 const blocks=[new Float32Array(Math.round(sr*.04))];let length=blocks[0].length;
 for(const ids of await phonemes(sentence,config)){
  if(stopped())return null;
  const result=await session.run({input:new ort.Tensor('int64',BigInt64Array.from(ids,BigInt),[1,ids.length]),input_lengths:new ort.Tensor('int64',BigInt64Array.of(BigInt(ids.length)),[1]),scales:new ort.Tensor('float32',Float32Array.of(.30,.96,.18),[3]),sid:new ort.Tensor('int64',BigInt64Array.of(0n),[1])});
  if(stopped())return null;const pcm=result.output.data;blocks.push(pcm);length+=pcm.length;
 }
 const pause=new Float32Array(Math.round(sr*.22));blocks.push(pause);length+=pause.length;
 let peak=.01,offset=0,previous=0,filtered=0;const out=new Float32Array(length),alpha=Math.exp(-2*Math.PI*60/sr);
 for(const block of blocks){for(const x of block){filtered=alpha*(filtered+x-previous);previous=x;out[offset++]=filtered;peak=Math.max(peak,Math.abs(filtered))}}
 for(let i=0;i<out.length;i++)out[i]*=.86/peak;
 // En mémoire vive seulement : les réponses fréquentes sont réutilisables.
 remember(sentence,out.buffer.slice(0));return out.buffer;
}
async function speak(text,id){
 const config=await init(),sr=config.audio.sample_rate,stopped=()=>cancelled.has(id);
 for(const sentence of sentences(text)){
  if(stopped())break;
  const pcm=await renderSentence(sentence,config,stopped);
  if(stopped()||!pcm)break;
  self.postMessage({type:'chunk',id,sampleRate:sr,pcm},[pcm]);
 }
}
let queue=Promise.resolve(),current=null;const queued=new Set();
self.onmessage=e=>{const {id,text,type}=e.data;
 if(type==='cancel'){if(current===id||queued.has(id))cancelled.add(id);return}
 if(type!=='warmup')queued.add(id);
 queue=queue.then(async()=>{
  if(type==='warmup'){try{await init();self.postMessage({type:'warmup'})}catch(e){self.postMessage({type:'warmup',error:String(e.message||e)})}return}
  queued.delete(id);current=id;
  try{if(!cancelled.has(id))await speak(text,id);self.postMessage({type:'done',id,cancelled:cancelled.has(id)})}
  catch(e){self.postMessage({type:'done',id,error:String(e.message||e)})}
  finally{cancelled.delete(id);current=null}
 });
};
