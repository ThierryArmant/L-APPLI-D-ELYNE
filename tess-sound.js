/* TESS_NAME_RELEASE_75 */
/* Tess B3 : moteur intégralement local, pack vérifié avant installation. */
const tessSound=(()=>{
 const files=[{"name": "ort.wasm.min.js", "offset": 0, "size": 142930, "sha": "90533a3fd7006df7f897c0d63c468996da5c8e430e39964d92ebe586c4996614"}, {"name": "ort-wasm-simd.wasm", "offset": 142930, "size": 10595041, "sha": "f533b5f21790563d7556c611c3835ac65848ee326da2689aac54ed7d9cc8c6a4"}, {"name": "ort-wasm.wasm", "offset": 10737971, "size": 9758086, "sha": "ebe7ec327f83aabc07e3b58487522481ccff10941f24182ab0428d0123652ff2"}, {"name": "piper_phonemize.js", "offset": 20496057, "size": 120714, "sha": "fef0c2fc442d24fdef5c7c7cc37d5da2314407640fe11ab1bfe347c723dff19b"}, {"name": "piper_phonemize.wasm", "offset": 20616771, "size": 635212, "sha": "b777cd107a91d2bcc6a1ea46f2c26a662a7407394fe84589198aeaa83dd7a9d6"}, {"name": "piper_phonemize.data", "offset": 21251983, "size": 18077249, "sha": "29f1025eb23a5b5c192cd14a6efbce4509402ff265405072ee6f7d1a09b78f8c"}, {"name": "voice.onnx", "offset": 39329232, "size": 76753841, "sha": "5fb1f33170653efe62f5d209d7c89743c5402e24e6010cb0b66cd39ec836e315"}, {"name": "voice.json", "offset": 116083073, "size": 6307, "sha": "ee6df9a4ee72b042c0f8dc666bf3045c8a0c126c71b7bc5e45d2c61bcbdf8954"}, {"name": "NOTICES.txt", "offset": 116089380, "size": 546, "sha": "f06fa228880fef0f632d7d50d8106d63d0505fc18be4eeafcb76d34ec736b0a6"}];

 const root=new URL('./',location.href).href,base=root+'tess-local/',cacheName='tess-b3:'+root;
 const indicator=phase=>{if(typeof tessIndicator!=='undefined')tessIndicator.setSpeech(phase)};
 let worker=null,context=null,source=null,sequence=0,active=null,inFlight=false,pending=null,warmed=false;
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
  stop();if(worker){worker.terminate();worker=null;inFlight=false;warmed=false}
  const cache=await caches.open(cacheName);
  await cache.delete(base+'ready');
  for(let i=0;i<files.length;i++){
   const f=files[i];progress('Installation '+(i+1)+'/'+files.length+'…');
   const type=f.name.endsWith('.js')?'application/javascript':f.name.endsWith('.wasm')?'application/wasm':f.name.endsWith('.json')?'application/json':'application/octet-stream';
   await cache.put(base+f.name,new Response(file.slice(f.offset,f.offset+f.size),{headers:{'Content-Type':type}}));
  }
  await cache.put(base+'ready',new Response('B3'));notify();try{await navigator.storage.persist()}catch{}
 }
 function end(job,error){
  if(active!==job)return;active=null;indicator('off');try{job.done?.(error)}catch{}
 }
 function stop(){
  sequence++;pending=null;const a=active;active=null;indicator('off');
  if(source){try{source.stop()}catch{}source=null}if(a)try{a.done?.(null)}catch{}
 }
 function unlock(){try{context??=new (window.AudioContext||window.webkitAudioContext)();if(context.state==='suspended')context.resume().catch(()=>{})}catch{}}
 // Précharge uniquement les modèles locaux déjà installés, sans requête de parole.
 function ensureWorker(){
  if(worker)return;
  worker=new Worker(root+'tess-engine-worker.js?v=67');warmed=false;
  worker.onmessage=e=>{
   if(e.data.type==='warmup'){if(e.data.error&&!active){worker?.terminate();worker=null;warmed=false}return}
   inFlight=false;const job=active;
   if(job&&job.id===e.data.id){
    if(e.data.error){end(job,'La voix B3 n’a pas pu lire ce message. Lis-le à l’écran.');worker.terminate();worker=null;warmed=false}
    else try{
     const input=new Float32Array(e.data.pcm),buffer=context.createBuffer(1,input.length,e.data.sampleRate);
     buffer.copyToChannel(input,0);const node=context.createBufferSource();node.buffer=buffer;
     const gain=context.createGain();gain.gain.value=.8;node.connect(gain);gain.connect(context.destination);source=node;node.playbackRate.value=.92;
     node.onended=()=>{if(source===node){source=null;end(job,null)}};node.start();indicator('replying');
     job.status?.('Voix B3 · hors connexion');
    }catch{end(job,'La lecture audio a échoué.')}
   }
   dispatch();
  };
  worker.onerror=()=>{worker?.terminate();worker=null;warmed=false;inFlight=false;const job=active;if(job)end(job,'Moteur B3 indisponible. Réessaie après avoir rouvert le carnet.');pending=null};
 }
 function prepare(){unlock();installed().then(ok=>{if(!ok||document.hidden)return;try{ensureWorker();if(!warmed){warmed=true;worker.postMessage({type:'warmup'})}}catch{}})}
 function dispatch(){
  if(inFlight||!pending)return;
  const job=pending;pending=null;if(active!==job)return;
  try{ensureWorker();inFlight=true;warmed=true;worker.postMessage({id:job.id,text:job.text})}
  catch{inFlight=false;end(job,'Moteur B3 indisponible.')}
 }
 function speak(text,done,status){
  stop();unlock();const job={id:++sequence,text:String(text||'').trim().slice(0,2000),done,status};active=job;indicator('thinking');
  installed().then(ok=>{
   if(active!==job)return;if(!ok){end(job,'Installe la voix B3 pour écouter Tess.');return}
   if(!context){end(job,'Audio local indisponible.');return}
   status?.('Tess prépare sa réponse…');pending=job;dispatch();
  });
 }
 function setup(button,status){
  const update=()=>installed().then(ok=>{button.textContent=ok?'✓ Voix B3 installée':'Installer la voix B3';button.disabled=ok});
  button.onclick=()=>{
   const input=document.createElement('input');input.type='file';input.onchange=async()=>{
    if(!input.files?.length)return;button.disabled=true;
    try{await install(input.files[0],s=>status.textContent=s);status.textContent='Voix B3 installée. Tu peux parler à Tess.';unlock()}
    catch(e){status.textContent=e.message;button.disabled=false}update();
   };input.click();
  };
  update();
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 return {speak,stop,setup,installed,install,unlock,prepare};
})();
