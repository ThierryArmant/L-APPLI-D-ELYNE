/* WHISPER_TEST_UI_71 — aucun audio enregistré, aucun accès distant. */
(()=>{
 const $=id=>document.getElementById(id),root=new URL('./',location.href).href,base=root+'whisper-pack/',cacheName='whisper-small-test-v1:'+root;
 let worker=null,ready=false,loading=false,importing=false,recording=false,transcribing=false,stream=null,ctx=null,node=null,source=null,frames=[],samples=0,voiced=false,lastVoice=0,beginAt=0,timer=null,taskTimer=null,epoch=0;
 function status(t){$('status').textContent=t}
 function ui(){ $('pack').disabled=importing||loading||recording||transcribing; $('prepare').disabled=importing||loading||recording||transcribing||ready||!window.packReady; $('talk').disabled=!ready||loading||transcribing||importing;$('talk').textContent=recording?'■ Terminer':'🎙 Parler';$('cancel').disabled=!recording&&!transcribing&&!loading; }
 async function installed(){try{const c=await caches.open(cacheName);return !!await c.match(base+'ready')&& (await Promise.all(whisperPack.map(x=>c.match(base+x.name)))).every(Boolean)}catch{return false}}
 async function check(){if(!navigator.serviceWorker.controller){status('Applique la version 71, puis ferme et rouvre ce test.');window.packReady=false;ui();return}window.packReady=await installed();status(window.packReady?'Pack installé. Tu peux préparer Whisper.':'Choisis le pack Whisper Small.');ui()}
 $('pack').onchange=async()=>{const f=$('pack').files?.[0];if(!f)return;const total=whisperPack.reduce((n,x)=>n+x.size,0);if(f.size!==total){status('Ce fichier ne correspond pas au pack prévu.');$('pack').value='';return}if(!navigator.serviceWorker.controller){status('Application non prête. Rouvre le test après la mise à jour.');return}
  importing=true;stopWorker();ui();$('progress').hidden=false;let verified=0;try{
   const estimate=await navigator.storage.estimate();if(!window.packReady&&estimate.quota-estimate.usage<total*1.3)throw Error('Pas assez de stockage disponible pour le test.');
   for(const p of whisperPack){status('Vérification de '+p.name+'…');const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await f.slice(p.offset,p.offset+p.size).arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('');if(hash!==p.sha)throw Error('Fichier non conforme : '+p.name);verified+=p.size;$('progress').value=50*verified/total}
   const cache=await caches.open(cacheName);await cache.delete(base+'ready');let copied=0;
   for(const p of whisperPack){status('Installation de '+p.name+'…');await cache.put(base+p.name,new Response(f.slice(p.offset,p.offset+p.size),{headers:{'Content-Type':p.type,'Content-Length':String(p.size)}}));copied+=p.size;$('progress').value=50+50*copied/total}
   await cache.put(base+'ready',new Response('1'));window.packReady=true;try{await navigator.storage.persist()}catch{}status('Pack vérifié et installé. Appuie sur Préparer Whisper.');
  }catch(e){window.packReady=await installed();status('Installation interrompue : '+e.message)}finally{importing=false;$('pack').value='';$('progress').hidden=true;ui()}
 };
 function releaseMic(){clearTimeout(timer);if(stream){for(const t of stream.getTracks())t.stop();stream=null}if(node){node.onaudioprocess=null;try{node.disconnect()}catch{}node=null}if(source){try{source.disconnect()}catch{}source=null}if(ctx){try{ctx.close().catch(()=>{})}catch{}ctx=null}}
 function discard(){for(const f of frames)f.fill(0);frames=[];samples=0}
 function stopWorker(){epoch++;clearTimeout(taskTimer);ready=false;loading=false;transcribing=false;if(worker){worker.terminate();worker=null}recording=false;releaseMic();discard();ui()}
 $('prepare').onclick=()=>{
  if(!window.packReady||loading)return;stopWorker();loading=true;status('Chargement du modèle local…');$('progress').hidden=false;ui();
  const w=new Worker('whisper-test-worker.js',{type:'module'});worker=w;taskTimer=setTimeout(()=>{if(worker===w){stopWorker();status('Le chargement dépasse trois minutes. Ce moteur est peut-être trop lourd.');$('progress').hidden=true}},180000);
  w.onmessage=({data})=>{if(worker!==w)return;
   if(data.type==='progress'){status('Chargement de '+(data.file||'modèle')+'…');$('progress').value=Math.min(100,data.progress||0)}
   if(data.type==='ready'){clearTimeout(taskTimer);loading=false;ready=true;$('progress').hidden=true;status('Whisper prêt en '+(data.ms/1000).toFixed(1)+' s. Coupe le Wi-Fi pour tester.');ui()}
   if(data.type==='result'){clearTimeout(taskTimer);transcribing=false;$('result').textContent=data.text||'(Aucun mot reconnu)';$('latency').textContent='Temps de reconnaissance après l’écoute : '+(data.ms/1000).toFixed(2)+' s';$('micStatus').textContent='Micro coupé.';ui()}
   if(data.type==='error'){stopWorker();$('progress').hidden=true;status('Whisper n’a pas pu fonctionner : '+data.error);$('micStatus').textContent='Micro coupé.'}
  };w.onerror=e=>{if(worker===w){stopWorker();$('progress').hidden=true;status('Erreur du moteur : '+(e.message||'La tablette a interrompu le calcul.'));$('micStatus').textContent='Micro coupé.'}};w.postMessage({type:'init'});
 };
 function finish(){if(!recording)return;recording=false;releaseMic();if(!voiced||samples<1600){discard();$('micStatus').textContent='Aucun son de parole détecté. Réessaie.';ui();return}
  const audio=new Float32Array(samples);let off=0;for(const f of frames){audio.set(f,off);off+=f.length}discard();transcribing=true;$('micStatus').textContent='Micro coupé. Whisper analyse ta phrase…';ui();taskTimer=setTimeout(()=>{stopWorker();status('Le traitement dépasse une minute.');$('micStatus').textContent='Micro coupé.'},60000);worker.postMessage({type:'transcribe',audio},[audio.buffer]);
 }
 async function start(){if(recording){finish();return}if(!ready||document.hidden)return;
  const id=++epoch;recording=true;voiced=false;lastVoice=0;discard();$('result').textContent='—';$('latency').textContent='';$('micStatus').textContent='Ouverture du micro…';ui();try{
   const s=await navigator.mediaDevices.getUserMedia({video:false,audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true,channelCount:1}});if(id!==epoch||!recording||document.hidden){s.getTracks().forEach(t=>t.stop());return}stream=s;const AC=globalThis.AudioContext||globalThis.webkitAudioContext;try{ctx=new AC({sampleRate:16000})}catch{ctx=new AC()}await ctx.resume();if(id!==epoch||!recording){releaseMic();return}source=ctx.createMediaStreamSource(stream);node=ctx.createScriptProcessor(2048,1,1);const muted=ctx.createGain();muted.gain.value=0;source.connect(node);node.connect(muted);muted.connect(ctx.destination);beginAt=performance.now();$('micStatus').textContent='🔴 Je t’écoute. Parle maintenant.';
   node.onaudioprocess=e=>{if(!recording||id!==epoch)return;const b=e.inputBuffer.getChannelData(0),rate=e.inputBuffer.sampleRate,n=Math.min(Math.floor(b.length*16000/rate),16000*8-samples),a=new Float32Array(n);let sum=0;for(let i=0;i<n;i++){const j=i*rate/16000,k=Math.floor(j);a[i]=b[k]*(1-(j-k))+(b[Math.min(k+1,b.length-1)]||0)*(j-k);sum+=a[i]*a[i]}frames.push(a);samples+=n;const now=performance.now();if(n&&Math.sqrt(sum/n)>.009){voiced=true;lastVoice=now}if(samples>=128000||voiced&&now-lastVoice>=1000||now-beginAt>=8000)finish()};timer=setTimeout(finish,8500);
  }catch(e){if(id===epoch){recording=false;releaseMic();discard();$('micStatus').textContent='Micro indisponible : '+String(e.message||e);ui()}}
 }
 $('talk').onclick=start;$('cancel').onclick=()=>{if(recording){epoch++;recording=false;releaseMic();discard();$('micStatus').textContent='Micro coupé.';ui()}else{stopWorker();$('progress').hidden=true;status('Essai arrêté. Le pack reste installé.');$('micStatus').textContent='Micro coupé.'}};
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stopWorker();$('result').textContent='—';$('latency').textContent='';$('micStatus').textContent='Micro coupé.';status('Essai suspendu. Prépare à nouveau Whisper si nécessaire.')}});window.addEventListener('pagehide',stopWorker);navigator.serviceWorker?.addEventListener('controllerchange',check);check();
})();
