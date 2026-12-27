/* TESS_NAME_RELEASE_75 */
/* Lilo B3 : moteur intégralement local, pack vérifié avant installation. */
const tessSound=(()=>{
 const files=[{"name": "ort.wasm.min.js", "offset": 0, "size": 142930, "sha": "90533a3fd7006df7f897c0d63c468996da5c8e430e39964d92ebe586c4996614"}, {"name": "ort-wasm-simd.wasm", "offset": 142930, "size": 10595041, "sha": "f533b5f21790563d7556c611c3835ac65848ee326da2689aac54ed7d9cc8c6a4"}, {"name": "ort-wasm.wasm", "offset": 10737971, "size": 9758086, "sha": "ebe7ec327f83aabc07e3b58487522481ccff10941f24182ab0428d0123652ff2"}, {"name": "piper_phonemize.js", "offset": 20496057, "size": 120714, "sha": "fef0c2fc442d24fdef5c7c7cc37d5da2314407640fe11ab1bfe347c723dff19b"}, {"name": "piper_phonemize.wasm", "offset": 20616771, "size": 635212, "sha": "b777cd107a91d2bcc6a1ea46f2c26a662a7407394fe84589198aeaa83dd7a9d6"}, {"name": "piper_phonemize.data", "offset": 21251983, "size": 18077249, "sha": "29f1025eb23a5b5c192cd14a6efbce4509402ff265405072ee6f7d1a09b78f8c"}, {"name": "voice.onnx", "offset": 39329232, "size": 76753841, "sha": "5fb1f33170653efe62f5d209d7c89743c5402e24e6010cb0b66cd39ec836e315"}, {"name": "voice.json", "offset": 116083073, "size": 6307, "sha": "ee6df9a4ee72b042c0f8dc666bf3045c8a0c126c71b7bc5e45d2c61bcbdf8954"}, {"name": "NOTICES.txt", "offset": 116089380, "size": 546, "sha": "f06fa228880fef0f632d7d50d8106d63d0505fc18be4eeafcb76d34ec736b0a6"}];

 const root=new URL('./',location.href).href,base=root+'tess-local/',cacheName='tess-b3:'+root;
 const indicator=phase=>{if(typeof tessIndicator!=='undefined')tessIndicator.setSpeech(phase)};
 let worker=null,context=null,sequence=0,active=null,inFlight=null,pending=null,warmed=false;
 // The bundled game vocabulary is already spoken at build time. No inference,
 // model switch or cache-pack check is required to play a known word.
 const gameBase=root+'lang-game-audio/',clipCache=new Map();let clipBytes=0,manifestPromise=null;
 const nativeClips=new URL(root).origin==='https://appassets.androidplatform.net';
 function gameManifest(){
  if(!nativeClips)return Promise.resolve(null);
  return manifestPromise??=Promise.resolve().then(()=>fetch(gameBase+'manifest.json')).then(r=>r.ok?r.json():null).then(m=>m?.version===1&&m.clips&&typeof m.clips==='object'?m.clips:null).catch(()=>null);
 }
 if(nativeClips)gameManifest(); // only the tiny authored index, never a microphone or network request
 const clipKey=p=>JSON.stringify([p.locale,!!p.slow,String(p.text).normalize('NFC').trim().replace(/\s+/gu,' ')]);
 async function decodedClip(name){
  if(clipCache.has(name)){const hit=clipCache.get(name);clipCache.delete(name);clipCache.set(name,hit);return hit}
  const r=await fetch(gameBase+name);if(!r.ok)throw Error('Clip absent');
  const bytes=await r.arrayBuffer();if(bytes.byteLength>4*1024*1024)throw Error('Clip trop long');
  const buffer=await context.decodeAudioData(bytes),size=buffer.length*buffer.numberOfChannels*4;
  if(size<=8*1024*1024){
   if(!clipCache.has(name)){clipCache.set(name,buffer);clipBytes+=size}
   while(clipBytes>8*1024*1024||clipCache.size>64){const key=clipCache.keys().next().value,old=clipCache.get(key);clipBytes-=old.length*old.numberOfChannels*4;clipCache.delete(key)}
  }
  return buffer;
 }
 async function playGameClips(job){
  if(!nativeClips||!context)return false;
  const manifest=await gameManifest();
  if(active!==job)return true;
  if(!manifest)return false;
  const parts=job.parts||[{locale:job.locale,slow:job.slow,text:job.text}];
  const names=parts.map(p=>manifest[clipKey(p)]);
  if(!names.length||names.some(n=>typeof n!=='string'||!/^([a-f0-9]{24})\.wav$/.test(n)))return false;
  let buffers;
  try{buffers=await Promise.all(names.map(decodedClip))}catch{return active!==job}
  if(active!==job||document.hidden)return true;
  // All segments are ready before starting: corrections/consignes stay ordered.
  for(const buffer of buffers){if(active!==job)return true;playBuffer(job,buffer,'Voix du jeu · hors connexion')}
  if(active===job){job.rendered=true;maybeEnd(job)}
  return true;
 }
 const notify=()=>document.dispatchEvent(new Event('tess-b3-change'));
 async function installed(){try{const c=await caches.open(cacheName);return !!(await c.match(base+'ready'))&&!!(await c.match(base+'voice.onnx'))}catch{return false}}
 async function install(file,progress=()=>{}){
  if(!navigator.serviceWorker.controller)throw Error('Ferme et rouvre le carnet après la mise à jour, puis réessaie.');
  if(file.size!==files.at(-1).offset+files.at(-1).size)throw Error('Choisis le fichier Tess-Voix-B3.bin d’origine.');
  for(let i=0;i<files.length;i++){
   const f=files[i];progress('Vérification '+(i+1)+'/'+files.length+'…');
   const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await file.slice(f.offset,f.offset+f.size).arrayBuffer())),n=>n.toString(16).padStart(2,'0')).join('');
   if(hash!==f.sha)throw Error('Le fichier est endommagé. Télécharge à nouveau le pack B3.');
  }
  stop();if(worker){worker.terminate();worker=null;inFlight=null;warmed=false}
  const cache=await caches.open(cacheName);
  await cache.delete(base+'ready');
  for(let i=0;i<files.length;i++){
   const f=files[i];progress('Installation '+(i+1)+'/'+files.length+'…');
   const type=f.name.endsWith('.js')?'application/javascript':f.name.endsWith('.wasm')?'application/wasm':f.name.endsWith('.json')?'application/json':'application/octet-stream';
   await cache.put(base+f.name,new Response(file.slice(f.offset,f.offset+f.size),{headers:{'Content-Type':type}}));
  }
  await cache.put(base+'ready',new Response('B3'));notify();try{await navigator.storage.persist()}catch{}
 }
 function stopNodes(job){for(const node of job.nodes){try{node.stop()}catch{}}job.nodes.clear()}
 function end(job,error){
  if(active!==job)return;active=null;if(error)stopNodes(job);indicator('off');try{job.done?.(error)}catch{}
 }
 function stop(){
  sequence++;pending=null;const a=active;active=null;indicator('off');
  if(inFlight!==null)try{worker?.postMessage({type:'cancel',id:inFlight})}catch{}
  if(a){stopNodes(a);try{a.done?.(null)}catch{}}
 }
 function unlock(){try{context??=new (window.AudioContext||window.webkitAudioContext)();if(context.state==='suspended')context.resume().catch(()=>{})}catch{}}
 function maybeEnd(job){if(active===job&&job.rendered&&!job.nodes.size)end(job,null)}
 function playChunk(job,data){
  try{
   const input=new Float32Array(data.pcm);if(!input.length)return;
   const buffer=context.createBuffer(1,input.length,data.sampleRate);buffer.copyToChannel(input,0);
   playBuffer(job,buffer,'Voix locale · hors connexion');
  }catch{end(job,'La lecture audio a échoué.')}
 }
 function playBuffer(job,buffer,message){
  if(active!==job)return;
  try{
   const node=context.createBufferSource();node.buffer=buffer;
   const gain=context.createGain();gain.gain.value=.8;node.connect(gain);gain.connect(context.destination);
   node.playbackRate.value=1;const at=Math.max(context.currentTime+.012,job.endAt||0);job.endAt=at+buffer.duration;
   job.nodes.add(node);node.onended=()=>{job.nodes.delete(node);maybeEnd(job)};
   node.start(at);if(!job.started){job.started=true;console.info('StitchVoice: première phrase prête après '+Math.round(performance.now()-job.startTime)+' ms');indicator('replying');job.status?.(message)}
  }catch{end(job,'La lecture audio a échoué.')}
 }
 // Précharge uniquement les modèles locaux déjà installés, sans requête de parole.
 function ensureWorker(){
  if(worker)return;
  worker=new Worker(root+'tess-engine-worker.js?v=81');warmed=false;
  worker.onmessage=e=>{
   const d=e.data;
   if(d.type==='warmup'){if(d.error&&!active){worker?.terminate();worker=null;warmed=false}return}
   if(d.id!==inFlight)return;
   const job=active&&active.id===d.id?active:null;
   if(d.type==='chunk'){if(job)playChunk(job,d);return}
   if(d.type!=='done')return;
   inFlight=null;
   if(job){if(d.error){end(job,'La voix B3 n’a pas pu lire ce message. Lis-le à l’écran.');worker?.terminate();worker=null;warmed=false}else{job.rendered=true;maybeEnd(job)}}
   dispatch();
  };
  worker.onerror=()=>{worker?.terminate();worker=null;warmed=false;const id=inFlight;inFlight=null;const job=active;const affected=job&&(job.id===id||pending===job);pending=null;if(affected)end(job,'Moteur B3 indisponible. Réessaie après avoir rouvert le carnet.')};
 }
 function prepare(){unlock();installed().then(ok=>{if(!ok||document.hidden)return;try{ensureWorker();if(!warmed){warmed=true;worker.postMessage({type:'warmup'})}}catch{}})}
 function dispatch(){
  if(inFlight!==null||!pending)return;
  const job=pending;pending=null;if(active!==job)return;
  try{ensureWorker();inFlight=job.id;warmed=true;worker.postMessage({id:job.id,text:job.text,locale:job.locale,slow:job.slow,parts:job.parts})}
  catch{inFlight=null;end(job,'Moteur B3 indisponible.')}
 }
 function speak(text,done,status,options={}){
  stop();unlock();const job={id:++sequence,locale:options.locale||'fr-FR',slow:!!options.slow,parts:options.parts,text:String(text||'').trim().slice(0,2000),done,status,nodes:new Set(),rendered:false,started:false,endAt:0,startTime:performance.now()};active=job;indicator('thinking');
  const synthesize=()=>installed().then(ok=>{
   if(active!==job)return;if(!ok){end(job,'Installe la voix B3 pour écouter Lilo.');return}
   if(!context){end(job,'Audio local indisponible.');return}
   status?.('Lilo prépare sa réponse…');pending=job;dispatch();
  });
  if(options.gameClip===true)playGameClips(job).then(played=>{if(!played&&active===job)synthesize()}).catch(()=>{if(active===job&&!job.started)synthesize();else if(active===job)end(job,'La lecture audio a échoué.')});
  else synthesize();
 }
 function setup(button,status){
  const update=()=>installed().then(ok=>{button.textContent=ok?'✓ Voix B3 installée':'Installer la voix B3';button.disabled=ok});
  button.onclick=()=>{
   const input=document.createElement('input');input.type='file';input.onchange=async()=>{
    if(!input.files?.length)return;button.disabled=true;
    try{await install(input.files[0],s=>status.textContent=s);status.textContent='Voix B3 installée. Tu peux parler à Lilo.';prepare()}
    catch(e){status.textContent=e.message;button.disabled=false}update();
   };input.click();
  };
  update();
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 return {speak,stop,setup,installed,install,unlock,prepare};
})();
