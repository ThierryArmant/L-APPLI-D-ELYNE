/* TESS_ASR_RELEASE_74 — adaptateur de reconnaissance vocale locale.
 * Pack Vosk navigateur 0.0.8 / vosk-model-small-fr-0.22, licences Apache 2.0.
 * Aucune donnée audio n'est écrite ni envoyée ; seule la bibliothèque et le modèle
 * sont stockés sur l'appareil après ARP d'intégrité SHA-256 du pack.
 */
const tessRecognition=(()=>{
 const root=new URL('./',location.href).href,base=root+'tess-asr/',cacheName='tess-asr:'+root;
 const parts=[{"name":"vosk.js","type":"application/javascript","offset":0,"size":5804743,"sha":"4db7f93e0cdee45aeaec63add18e1473dba416fbe09f8a29abb3786dc8725202"},{"name":"model.tar.gz","type":"application/gzip","offset":5804743,"size":42233175,"sha":"40dda0c0ac8e2e5915c3496aec38de7974c94f3efb5e4d250fdec6d8fc58aaf4"},{"name":"LICENSE.txt","type":"text/plain; charset=utf-8","offset":48037918,"size":11730,"sha":"2abdb4c3e3c3e14ebb00774ce051613cc0418d6898bdbb6af003f90f2fc80c19"}];
 const android=/Android/i.test(navigator.userAgent||'');
 let chosen=null,libraryPromise=null,modelPromise=null,liveModel=null,installedState=null;
 const native=()=>globalThis.SpeechRecognition||globalThis.webkitSpeechRecognition;
 const localSupported=()=>!!(navigator.mediaDevices?.getUserMedia&&(globalThis.AudioContext||globalThis.webkitAudioContext)&&globalThis.WebAssembly&&globalThis.Worker&&globalThis.caches&&globalThis.crypto?.subtle);
 const nativeSupported=()=>{try{const R=native();return !!R&&typeof R.available==='function'&&'processLocally' in new R()}catch{return false}};
 async function installed(){
  try{const c=await caches.open(cacheName);return !!(await c.match(base+'ready-v61'))&&!!(await c.match(base+'vosk.js'))&&!!(await c.match(base+'model.tar.gz'))}catch{return false}
 }
 async function available(opts){
  if(opts?.processLocally!==true)return 'unavailable';
  if(android&&localSupported()){if(await installed()){chosen=LocalRecognition;return 'available'}chosen=null;return 'vosk-downloadable'}
  if(nativeSupported())try{
   const r=await native().available(opts);
   if(r==='available'){chosen=native();return r}
   if(localSupported()&&await installed()){chosen=LocalRecognition;return 'available'}
   if(r==='downloadable'||r==='downloading'){chosen=native();return r}
  }catch{}
  if(localSupported()){if(await installed()){chosen=LocalRecognition;return 'available'}chosen=null;return 'vosk-downloadable'}
  chosen=null;return 'unavailable'
 }
 function engine(){return chosen}
 function supported(){return nativeSupported()||localSupported()}
 function isVosk(){return chosen===LocalRecognition}
 function name(){return isVosk()?'Vosk · hors connexion':'Chrome · hors connexion'}
 const detail=e=>String(e?.message||e?.error||e||'Erreur inconnue').replace(/[\r\n]+/g,' ').slice(0,180);
 function errorMessage(e){const code=e?.error;
  if(code==='not-allowed')return 'Micro non autorisé par Chrome. Autorise le micro pour Mon carnet.';
  if(code==='audio-capture')return 'Le micro est absent ou indisponible. Vérifie les réglages Android.';
  if(code==='vosk-load')return 'Le micro est distinct du moteur vocal : Vosk ne démarre pas. '+(e.message||'')+' Écris ta demande en attendant.';
  if(code==='audio-init')return 'Micro autorisé, mais la capture audio ne démarre pas. '+(e.message||'');
  if(code==='service-not-allowed')return 'Le moteur de reconnaissance locale est indisponible.';
  return 'Reconnaissance locale indisponible. '+(e?.message||'');
 }
 function pickPack(){return new Promise(resolve=>{const input=document.createElement('input');input.type='file';input.accept='.bin';input.onchange=()=>resolve(input.files?.[0]||null);input.addEventListener('cancel',()=>resolve(null),{once:true});input.click()})}
 async function installPack(file,report){
  if(!navigator.serviceWorker.controller)throw Error('Ferme et rouvre le carnet après la mise à jour.');
  if(!file||!parts.length||file.size!==parts.reduce((n,p)=>n+p.size,0))throw Error('Choisis Tess-Ecoute-FR.bin.');
  for(let i=0;i<parts.length;i++){
   const p=parts[i];report('Vérification du pack '+(i+1)+'/'+parts.length+'…');
   const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await file.slice(p.offset,p.offset+p.size).arrayBuffer())),n=>n.toString(16).padStart(2,'0')).join('');
   if(hash!==p.sha)throw Error('Le pack ne correspond pas au fichier prévu.');
  }
  const c=await caches.open(cacheName);await c.delete(base+'ready-v61');
  try{for(const p of parts){report('Installation de '+p.name+'…');await c.put(base+p.name,new Response(file.slice(p.offset,p.offset+p.size),{headers:{'Content-Type':p.type,'Content-Length':String(p.size)}}))}await c.put(base+'ready-v61',new Response('61'));chosen=LocalRecognition;try{await navigator.storage.persist()}catch{}}
  catch(e){await c.delete(base+'ready-v61');throw e}
 }
 async function install(opts,report,mode){
  // L'ouverture du sélecteur reste dans le geste explicite de l'utilisateur.
  if(mode==='vosk-downloadable'||android||!nativeSupported()){
   const file=await pickPack();if(!file)return false;await installPack(file,report);return true
  }
  if(chosen===LocalRecognition)return true;
  const R=native();if(typeof R?.install!=='function')return false;
  return R.install(opts)
 }
 function library(){
  if(globalThis.Vosk?.Model)return Promise.resolve(globalThis.Vosk);
  if(!libraryPromise)libraryPromise=new Promise((resolve,reject)=>{
   const script=document.createElement('script');script.src=base+'vosk-63.js';
   script.onload=()=>globalThis.Vosk?.Model?resolve(globalThis.Vosk):reject(Error('Moteur Vosk incomplet'));
   script.onerror=()=>{script.remove();reject(Error('Moteur Vosk inaccessible'))};
   document.head.append(script)
  }).catch(e=>{libraryPromise=null;throw e});
  return libraryPromise
 }
 async function model(){
  if(liveModel?.ready)return liveModel;
  if(!modelPromise)modelPromise=(async()=>{
   if(!await installed())throw Error('Installe Tess-Ecoute-FR.bin');
   const V=await library();
   return new Promise((resolve,reject)=>{
    let m,done=false,timer;
    function end(ok,why){if(done)return;done=true;clearTimeout(timer);if(ok){liveModel=m;resolve(m)}else{try{m?.worker?.terminate()}catch{}reject(Error(why||'Chargement Vosk impossible'))}}
    try{m=new V.Model(base+'model.tar.gz',-2);timer=setTimeout(()=>end(false,'Délai de chargement Vosk dépassé'),110000);m.on('load',e=>end(e.result===true,'Modèle français non chargé'));m.on('error',e=>end(false,detail(e.error||e)));m.worker?.addEventListener('error',e=>end(false,detail(e.message||'Erreur du worker Vosk')));m.worker?.addEventListener('messageerror',()=>end(false,'Message du moteur illisible'))}catch(e){end(false,detail(e))}
   })
  })().catch(e=>{modelPromise=null;liveModel=null;throw e});
  return modelPromise
 }
 class LocalRecognition {
  constructor(){this.processLocally=true;this.lang='fr-FR';this.continuous=true;this.interimResults=true;this.maxAlternatives=1;this._active=false;this._seq=0;this._stream=null;this._ctx=null;this._node=null;this._source=null;this._rec=null;this._wakeRec=null;this._wakeTimer=null;this._finals=[];this._partial='';this._speech=false;this._stopTimer=null;this._voiceAt=0;this._stopping=false}
  _valid(id){return this._active&&this._seq===id&&!document.hidden}
  _emit(text,final){
   if(!text)return;
   const wake=this.maxAlternatives>1;
   if(final&&!wake)this._finals.push(text);
   const item=(t,f)=>Object.assign([{transcript:t,confidence:1}],{isFinal:f});
   const results=wake?[item(text,final)]:[...this._finals.map(x=>item(x,true)),...(!final?[item(text,false)]:[])];
   this.onresult?.({resultIndex:wake?0:Math.max(0,results.length-1),results});
  }
  _closeMic(){const s=this._stream;this._stream=null;if(s)for(const t of s.getTracks())t.stop();if(this._node){this._node.onaudioprocess=null;try{this._node.disconnect()}catch{}this._node=null}if(this._source){try{this._source.disconnect()}catch{}this._source=null}if(this._ctx){try{this._ctx.close().catch(()=>{})}catch{}this._ctx=null}}
  _finish(notify=true){if(!this._active)return;this._active=false;this._seq++;clearTimeout(this._stopTimer);clearTimeout(this._wakeTimer);this._closeMic();try{this._rec?.remove()}catch{}try{this._wakeRec?.remove()}catch{}this._rec=null;this._wakeRec=null;this._finals=[];this._partial='';this._speech=false;this._stopping=false;if(notify)this.onend?.()}
  _error(error,message=''){if(!this._active)return;this._finish(false);this.onerror?.({error,message})}
  async start(){
   if(this._active)throw Error('déjà en cours');this._active=true;const id=++this._seq;this._finals=[];this._partial='';this._speech=false;this._stopping=false;
   let stage='permission';
   try{
    if(!this.processLocally||this.lang!=='fr-FR')throw Error('local');
    // Réclamer l'autorisation avant le chargement du modèle, sans conserver le flux.
    // Aucun échantillon n'est lu, enregistré ou envoyé pendant ce contrôle.
    let permission='prompt';try{permission=(await navigator.permissions.query({name:'microphone'})).state}catch{}
    if(!this._valid(id)){this._finish(false);return}
    if(permission!=='granted'){
     const probe=await navigator.mediaDevices.getUserMedia({video:false,audio:true});
     for(const t of probe.getTracks())t.stop();
     if(!this._valid(id)){this._finish(false);return}
    }
    stage='model';
    const m=await model();if(!this._valid(id)){this._finish(false);return}
    stage='permission';
    const stream=await navigator.mediaDevices.getUserMedia({video:false,audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}});
    if(!this._valid(id)){for(const t of stream.getTracks())t.stop();return}
    this._stream=stream;stage='audio';
    const AC=globalThis.AudioContext||globalThis.webkitAudioContext;let ctx;try{ctx=new AC({sampleRate:16000})}catch{ctx=new AC()}
    this._ctx=ctx;await ctx.resume();if(!this._valid(id)){this._closeMic();return}
    const r=new m.KaldiRecognizer(16000);this._rec=r;
    // La veille seule possède un second décodeur à vocabulaire réduit. Le
    // modèle FR contient « stitch » et « stick » (vérifié dans le moteur réel).
    // Le décodeur libre conserve les phrases complètes, y compris les commandes.
    // Le second décodeur ne propose qu'un appel isolé et final, pas une commande.
    let wake=null,utteranceAt=0,utteranceEnd=0,keywordPartial='',keywordCount=0;
    const isolated=/^(?:coucou )?(?:stitch|stick|tess|test)$/;
    const armKeyword=(text,ms)=>{
     const start=utteranceAt;clearTimeout(this._wakeTimer);
     this._wakeTimer=setTimeout(()=>{if(this._valid(id)&&!this._stopping&&!this._speech&&utteranceAt===start)this._emit(text,true)},ms);
    };
    if(this.wakeKeyword===true){
     try{
      wake=new m.KaldiRecognizer(16000,JSON.stringify(['stitch','stick','tess','test','coucou stitch','coucou stick','coucou tess','coucou test','[unk]']));this._wakeRec=wake;wake.setWords(true);
      wake.on('error',()=>{if(this._wakeRec===wake){clearTimeout(this._wakeTimer);try{wake.remove()}catch{}this._wakeRec=null;wake=null}});
      wake.on('partialresult',e=>{
       if(!this._valid(id)||this._stopping)return;
       const t=String(e.result?.partial||'').trim().toLowerCase();
       if(!isolated.test(t)){keywordPartial='';keywordCount=0;return}
       keywordCount=t===keywordPartial?keywordCount+1:1;keywordPartial=t;
       if(keywordCount>=2&&!this._speech&&utteranceAt)armKeyword(t,220);
      });
      wake.on('result',e=>{
       if(!this._valid(id)||this._stopping)return;
       const text=String(e.result?.text||'').trim().toLowerCase(),words=e.result?.result;
       if(!isolated.test(text)||!Array.isArray(words)||words.length!==text.split(' ').length||words.some(w=>!Number.isFinite(w.conf)||w.conf<.63))return;
       const duration=Number(words.at(-1)?.end)-Number(words[0]?.start);
       if(!Number.isFinite(duration)||duration<.12||duration>3)return;
       // Le résultat final du petit décodeur est un appel, pas une commande.
       // Si le décodeur libre poursuit une phrase, laisser sa fin arriver.
       keywordPartial=text;keywordCount=2;if(!this._speech)armKeyword(text,100);
      });
     }catch{try{wake?.remove()}catch{}this._wakeRec=null;wake=null}
    }
    else if(Array.isArray(this.commandPhrases)&&this.commandPhrases.length){
     // Même modèle FR déjà chargé. Les commandes biaisées ne remplacent jamais
     // une transcription libre exploitable. [unk] autorise un rejet explicite.
     try{
      const vocabulary=new Set(this.commandPhrases.slice(0,480));
      wake=new m.KaldiRecognizer(16000,JSON.stringify([...vocabulary,'[unk]']));this._wakeRec=wake;wake.setWords(true);
      wake.on('error',()=>{if(this._wakeRec===wake){try{wake.remove()}catch{}this._wakeRec=null;wake=null}});
      wake.on('result',e=>{
       if(!this._valid(id))return;
       const text=String(e.result?.text||'').trim().toLowerCase(),words=e.result?.result;
       if(!vocabulary.has(text)||!Array.isArray(words)||words.length!==text.split(' ').length||words.some(w=>!Number.isFinite(w.conf)||w.conf<.58)||words.reduce((n,w)=>n+w.conf,0)/words.length<.76)return;
       this.oncontextresult?.(text);
      });
     }catch{try{wake?.remove()}catch{}this._wakeRec=null;wake=null}
    }
    r.on('error',e=>{if(this._valid(id))this._error('audio-init',detail(e?.error||e))});
    r.on('partialresult',e=>{if(!this._valid(id))return;const text=String(e.result?.partial||'').trim();if(text&&text!==this._partial){this._partial=text;this._emit(text,false)}});
    r.on('result',e=>{if(!this._valid(id))return;const text=String(e.result?.text||'').trim();const last=this._stopping?text||this._partial:text;this._partial='';if(last)this._emit(last,true);if(this._stopping){if(this.commandPhrases&&this._wakeRec)setTimeout(()=>{if(this._valid(id))this._finish()},120);else this._finish()}else if(this._speech&&performance.now()-this._voiceAt>220){this._speech=false;utteranceEnd=this._voiceAt;this.onspeechend?.()}});
    const source=ctx.createMediaStreamSource(stream),node=ctx.createScriptProcessor(2048,1,1);this._source=source;this._node=node;
    const muted=ctx.createGain();muted.gain.value=0;source.connect(node);node.connect(muted);muted.connect(ctx.destination);
    node.onaudioprocess=e=>{
     if(!this._valid(id)||this._stopping)return;
     const b=e.inputBuffer.getChannelData(0),rate=e.inputBuffer.sampleRate;
     let wave=b;if(rate!==16000){const n=Math.max(1,Math.floor(b.length*16000/rate));wave=new Float32Array(n);for(let i=0;i<n;i++){const j=i*rate/16000,k=Math.floor(j);wave[i]=b[k]*(1-(j-k))+(b[Math.min(k+1,b.length-1)]||0)*(j-k)}}
     let sum=0;for(let i=0;i<wave.length;i++)sum+=wave[i]*wave[i];const rms=Math.sqrt(sum/wave.length),now=performance.now();
     if(rms>0.009){this._voiceAt=now;if(!this._speech){clearTimeout(this._wakeTimer);if(!utteranceAt||!utteranceEnd||now-utteranceEnd>650){utteranceAt=now;keywordPartial='';keywordCount=0}utteranceEnd=0;this._speech=true;this.onspeechstart?.()}}
     else if(this._speech&&now-this._voiceAt>220){this._speech=false;utteranceEnd=this._voiceAt;this.onspeechend?.();if(this.wakeKeyword&&keywordCount>=2&&isolated.test(keywordPartial))armKeyword(keywordPartial,230)}
     try{r.acceptWaveformFloat(wave,16000);wake?.acceptWaveformFloat(wave,16000)}catch{this._error('audio-capture')}
    };
    this.onstart?.()
   }catch(e){if(this._seq===id)this._error(stage==='model'?'vosk-load':stage==='audio'?'audio-init':e?.name==='NotAllowedError'||e?.name==='SecurityError'?'not-allowed':'audio-capture',detail(e))}
  }
  stop(){if(!this._active||this._stopping)return;this._stopping=true;this._closeMic();if(!this._rec){this._finish();return}this._stopTimer=setTimeout(()=>{if(this._active){if(this._partial)this._emit(this._partial,true);this._finish()}},700);try{if(this.commandPhrases&&this._wakeRec)this._wakeRec.retrieveFinalResult();this._rec.retrieveFinalResult()}catch{this._finish()}}
  abort(){this._finish(false)}
 }
 return {available,engine,supported,install,isVosk,name,errorMessage};
})();
