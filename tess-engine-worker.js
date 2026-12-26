/* Synthèse vocale locale Lilo B3 : Piper UPMC, locutrice 0.
 * Aucune donnée ni requête vers un service tiers. */
'use strict';
const base=new URL('./tess-local/',self.location.href).href;
let session,phonemeData,started,loaded,modelConfig;
const supportedLocales=new Set(['fr-FR','en-GB','en-US','es-ES','es-MX']);
async function init(locale='fr-FR'){
 if(!supportedLocales.has(locale))throw Error('Langue non intégrée');
 if(!started)started=(async()=>{
  importScripts(base+'ort.wasm.min.js',base+'piper_phonemize.js');
  ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;ort.env.wasm.wasmPaths=base;
  const r=await fetch(base+'piper_phonemize.data');if(!r.ok)throw Error('Moteur de phonèmes indisponible');phonemeData=await r.arrayBuffer();
 })();
 await started;
 if(session&&loaded===locale)return modelConfig;
 if(session){await session.release();session=null;loaded=null}
 memo.clear();memoBytes=0;
 const nativeBase=new URL('./language-voices/'+locale+'/',self.location.href).href;
 async function loadVoice(modelBase){
  const [model,config]=await Promise.all(['voice.onnx','voice.json'].map(async name=>{const r=await fetch(modelBase+name);if(!r.ok)throw Error('Voix locale absente : '+locale);return name.endsWith('.json')?r.json():r.arrayBuffer()}));
  session=await ort.InferenceSession.create(model,{executionProviders:['wasm']});return config;
 }
 let config;
 if(locale==='fr-FR'){if(new URL(self.location.href).hostname==='appassets.androidplatform.net'){try{config=await loadVoice(nativeBase)}catch{config=await loadVoice(base)}}else config=await loadVoice(base)}else config=await loadVoice(nativeBase);
 loaded=locale;modelConfig=config;return config;
}
// Le texte affiché reste inchangé : uniquement la lecture est adaptée.
function spokenText(text){
 return String(text).replace(/(?<=\d)\.(?=\d)/g,',')
  .replace(/(\d)\s*×\s*(?=\d)/g,'$1 fois ')
  .replace(/(\d)\s*÷\s*(?=\d)/g,'$1 divisé par ')
  .replace(/(\d)\s*=\s*(?=\d)/g,'$1 égale ')
  .replace(/\bCM1\b/g,'C M un').replace(/\bCM2\b/g,'C M deux')
  .replace(/\bCOD\b/g,'C O D').replace(/\bCOI\b/g,'C O I')
  .replace(/\bSVT\b/g,'S V T')
  .replace(/\bcm²/g,'centimètres carrés').replace(/\bm²/g,'mètres carrés')
  .replace(/\s+/g,' ').trim();
}
function sentences(text,locale='fr-FR'){
 return ((locale==='fr-FR'?spokenText(text):String(text)).match(/[^.!?…]+[.!?…]*|[.!?…]+/g)||[]).flatMap(s=>{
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
// Le modèle est une locutrice française. Les variations sont pilotées
// par les paramètres Piper recommandés, avec des bornes prudentes.
function prosody(sentence,config){
 const inf=config.inference||{};
 const bounded=(n,f,min,max)=>Math.min(max,Math.max(min,Number.isFinite(n)?n:f));
 const question=/\?\s*$/.test(sentence),emph=/!\s*$/.test(sentence);
 return {noise:bounded(inf.noise_scale,.667,.55,.72),
  length:bounded(inf.length_scale,1.0,.97,1.10)+(question ? .025 : emph ? -.025 : 0),
  noiseW:bounded(inf.noise_w,.8,.60,.83),
  pause:question?.18:emph?.14:/[.…]\s*$/.test(sentence)?.13:.08};
}
async function renderSentence(sentence,config,stopped,slow=false,locale='fr-FR'){
 const key=locale+'|'+slow+'|'+sentence,sr=config.audio.sample_rate,hit=cached(key);if(hit)return hit.slice(0);
 const style=prosody(sentence,config),blocks=[new Float32Array(Math.round(sr*.018))];let length=blocks[0].length;
 for(const ids of await phonemes(sentence,config)){
  if(stopped())return null;
  const feeds={input:new ort.Tensor('int64',BigInt64Array.from(ids,BigInt),[1,ids.length]),input_lengths:new ort.Tensor('int64',BigInt64Array.of(BigInt(ids.length)),[1]),scales:new ort.Tensor('float32',Float32Array.of(style.noise,style.length*(slow?1.24:1),style.noiseW),[3])};
  if(session.inputNames.includes('sid'))feeds.sid=new ort.Tensor('int64',BigInt64Array.of(BigInt(locale==='es-ES'?(config.speaker_id_map?.F??1):0)),[1]);
  const result=await session.run(feeds);
  if(stopped())return null;const pcm=result.output.data;blocks.push(pcm);length+=pcm.length;
 }
 const pause=new Float32Array(Math.round(sr*style.pause));blocks.push(pause);length+=pause.length;
 let peak=.01,offset=0,previous=0,filtered=0;const out=new Float32Array(length),alpha=Math.exp(-2*Math.PI*60/sr);
 for(const block of blocks){for(const x of block){filtered=alpha*(filtered+x-previous);previous=x;out[offset++]=filtered;peak=Math.max(peak,Math.abs(filtered))}}
 const gain=Math.min(1.35,.86/peak);
 for(let i=0;i<out.length;i++)out[i]*=gain;
 // En mémoire vive seulement : les réponses fréquentes sont réutilisables.
 remember(key,out.buffer.slice(0));return out.buffer;
}
async function speak(text,id,locale='fr-FR',slow=false){
 const config=await init(locale),sr=config.audio.sample_rate,stopped=()=>cancelled.has(id);
 for(const sentence of sentences(text,locale)){
  if(stopped())break;
  const pcm=await renderSentence(sentence,config,stopped,slow,locale);
  if(stopped()||!pcm)break;
  self.postMessage({type:'chunk',id,sampleRate:sr,pcm},[pcm]);
 }
}
let queue=Promise.resolve(),current=null;const queued=new Set();
self.onmessage=e=>{const {id,text,type,locale='fr-FR',slow=false,parts}=e.data;
 if(type==='cancel'){if(current===id||queued.has(id))cancelled.add(id);return}
 if(type!=='warmup')queued.add(id);
 queue=queue.then(async()=>{
  if(type==='warmup'){try{await init();self.postMessage({type:'warmup'})}catch(e){self.postMessage({type:'warmup',error:String(e.message||e)})}return}
  queued.delete(id);current=id;
  try{if(!cancelled.has(id)){
    if(parts!==undefined){
     if(!Array.isArray(parts)||!parts.length||parts.length>5||parts.some(p=>!p||!supportedLocales.has(p.locale)||typeof p.text!=='string'||!p.text.trim()||p.text.length>500))throw Error('Séquence de langues non valide');
     for(const p of parts){if(cancelled.has(id))break;await speak(p.text,id,p.locale,p.slow===true)}
    }else await speak(text,id,locale,slow);
   }self.postMessage({type:'done',id,cancelled:cancelled.has(id)})}
  catch(e){self.postMessage({type:'done',id,error:String(e.message||e)})}
  finally{cancelled.delete(id);current=null}
 });
};
