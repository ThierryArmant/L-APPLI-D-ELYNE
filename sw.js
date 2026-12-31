const root=self.registration.scope,prefix='renard:'+root+':',version='123-v31-langues-ponctuation',name=prefix+version
const files=['lilo-univers-v30.webp','karaoke-core.js','karaoke-catalog.js','karaoke.js','music-volume.js','lilo-saisie.js','lilo-game-design.js','lilo-jeux-geo.webp','lilo-jeux-matieres.webp','lilo-jeux-themes.webp','index.html','college.html','app.webmanifest','carnet192.png','carnet512.png','carnet64.png','stories.webp','cards.webp','epoques.webp','french.js','history.js','lab.js','adapt.js','levels.js','lessons.js','dico.js','videos.js','family.js','dictation.js','homework.js','profile-lock.js','safety.js','lilo-v19.js','lilo-home-v20.js','vikidia-fiches.json','vikidia-LICENCE.txt','english-voices.js','english-course.js','spanish-course.js','foundation-math.js','fluence.js','cycle4-maths.js','music-library.js','stitch-avatar.webp','tess-indicator.js','tess-local-asr.js','lilo-conversation.js','lilo-persistence.js','lilo-learning.js','lilo-classroom.js','lilo-math-catalog.js','lilo-series.js','lilo-visuals.js','lilo-saturne.webp','lilo-saturne-anneaux.webp','lilo-saturne-particules.webp','lilo-aqueduc.webp','music-voice.js','tess-study.js','stitch-knowledge.js','stitch-remediation.js','stitch-dialogue.js','tess-tutor.js','tess-sound.js','tess-wake.js','tess-engine-worker.js','tess-day.js','classics/perrault-0.json','classics/perrault-1.json','classics/perrault-2.json','classics/perrault-3.json','classics/perrault-4.json','classics/fables-0.json','classics/fables-1.json','classics/fables-2.json','classics/fables-3.json','classics/fables-4.json','classics/fables-5.json','classics/fables-6.json','classics/fables-7.json','classics/fables-8.json','classics/fables-9.json','classics/fables-10.json','classics/fables-11.json','classics/fables-12.json','classics/fables-13.json','classics/fables-14.json','classics/fables-15.json','classics/fables-16.json','classics/fables-17.json','classics/fables-18.json','classics/fables-19.json','classics/fables-20.json','classics/fables-21.json','classics/fables-22.json','classics/fables-23.json','classics/fables-24.json','classics/fables-25.json','classics/fables-26.json','classics/fables-27.json','classics/nuits-0.json','classics/nuits-1.json','classics/nuits-2.json','bd/ep01-00.webp','bd/ep01-01.webp','bd/ep01-02.webp','bd/ep01-03.webp','bd/ep01-04.webp','bd/ep02-00.webp','bd/ep02-01.webp','bd/ep02-02.webp','bd/ep02-03.webp','bd/ep02-04.webp','bd/ep02-05.webp','bd/ep02-06.webp','bd/ep03-00.webp','bd/ep03-01.webp','bd/ep03-02.webp','bd/ep03-03.webp','bd/ep03-04.webp','bd/ep03-05.webp','bd/ep03-06.webp','bd/ep03-07.webp','bd/ep03-08.webp','bd/ep04-00.webp','bd/ep04-01.webp','bd/ep04-02.webp','bd/ep04-03.webp','bd/ep04-04.webp','bd/ep04-05.webp','bd/ep04-06.webp','bd/ep04-07.webp','bd/ep05-00.webp','bd/ep05-01.webp','bd/ep05-02.webp','bd/ep05-03.webp','bd/ep05-04.webp','bd/ep05-05.webp','bd/ep06-00.webp','bd/ep06-01.webp','bd/ep06-02.webp','bd/ep06-03.webp','bd/ep06-04.webp','bd/ep06-05.webp','bd/ep06-06.webp','bd/ep06-07.webp','bd/ep06-08.webp','bd/ep06-09.webp','bd/ep06-10.webp',...Array.from({length:40},(_,i)=>'audio/'+String(i+1).padStart(2,'0')+'.mp3')]
const url=f=>new URL(f,root).href
async function download(cache,f,signal){
 const r=await fetch(url(f),{cache:'reload',signal})
 if(!r.ok||r.redirected||r.status!==200)throw Error(f)
 if(f==='index.html'){if(!(await r.clone().text()).includes('profile-lock.js?v=30-profile'))throw Error('version')}
 else if(f==='college.html'){if(!(await r.clone().text()).includes('COLLEGE_RELEASE_75'))throw Error('version collège')}
 else if((r.headers.get('content-type')||'').includes('text/html'))throw Error(f)
 if(['history.js','lab.js','lessons.js','french.js','videos.js'].includes(f)&&!(await r.clone().text()).includes('typeof video')&&f!=='videos.js')throw Error('version')
 if(f==='videos.js'&&!(await r.clone().text()).includes('function videoHelp('))throw Error('version')
 const stamp={'music-volume.js':'const musicVolume=','lilo-conversation.js':'V16_INTERFACE_1','tess-sound.js':'TESS_NAME_RELEASE_75','tess-indicator.js':'STITCH_INDICATOR_RELEASE_75','tess-wake.js':'V26_MUSIC_WAKE','tess-tutor.js':'TUTOR_RELEASE_75','tess-study.js':'un véritable dialogue','music-voice.js':'V25_MUSIC_COMMAND','tess-local-asr.js':'TESS_ASR_RELEASE_75','safety.js':'const institutionalLinks=', 'profile-lock.js':'const profileLock=' ,'dictation.js':'async function penSpeak(','english-voices.js':'function englishPage(','english-course.js':'function enPool(','foundation-math.js':'function fractionTraining(','homework.js':'TESS_NAME_RELEASE_75','videos.js':'function mathFilm(','family.js':'function familyDashboard(','levels.js':'TESS_NAME_RELEASE_75','lessons.js':'Apprendre mes tables de 2 à 12','lab.js':'videoButton(labVideos[j])','french.js':"videoHelp('Groupes',1)"}
 if(stamp[f]&&!(await r.clone().text()).includes(stamp[f]))throw Error('version '+f)
 if(f==='dico.js'&&!(await r.clone().text()).includes('function addWord('))throw Error('version')
 if(f==='lessons.js'&&!(await r.clone().text()).includes('function smallSteps('))throw Error('version')
 if(f==='adapt.js'&&!(await r.clone().text()).includes('function personalItem('))throw Error('version')
 await cache.put(url(f),r)
}
async function prepare(report){
 const cache=await caches.open(name),pending=files.slice(),missing=[]
 let done=0,audio=0
 function status(final=false){
  return {type:'offline-v9',total:files.length,done,audio,missing:missing.slice(),final}
 }
 async function work(){
  while(pending.length){
   const f=pending.shift()
   const controller=new AbortController()
   const timeout=setTimeout(()=>controller.abort(),15000)
   try{
    if(!(await cache.match(url(f))))await download(cache,f,controller.signal)
    done++
    if(f.endsWith('.mp3'))audio++
   }catch{missing.push(f)}
   finally{clearTimeout(timeout)}
   report(status())
  }
 }
 await Promise.all(Array.from({length:5},work))
 return status(true)
}
const nativeAPK=new URL(root).hostname==='appassets.androidplatform.net';
self.addEventListener('install',e=>e.waitUntil((async()=>{
 // Android fournit déjà tous les fichiers statiques de l’APK sur disque.
 // Le worker ne met en cache que les packs vocaux explicitement installés.
 if(nativeAPK){await self.skipWaiting();return}
 const pages=await self.clients.matchAll({type:'window',includeUncontrolled:true})
 const notify=data=>{for(const p of pages)if(p.url.startsWith(root))p.postMessage(data)}
 const result=await prepare(notify)
 if(result.missing.length){notify(result);throw Error('Fichiers manquants : '+result.missing.join(', '))}
 if(new URL(root).hostname==='appassets.androidplatform.net')await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 // Retirer uniquement le pack expérimental de cette application.
 await caches.delete('whisper-small-test-v1:'+root)
 await self.clients.claim()
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==name)await caches.delete(k)
})()))
self.addEventListener('message',e=>{
 if(e.data==='apply')e.waitUntil(self.skipWaiting())
 if(e.data==='check'||e.data==='check-v9'){
  const port=e.ports[0],legacy=e.data==='check'
  const send=data=>port.postMessage(data)
  e.waitUntil(prepare(legacy?()=>{}:send)
   .then(data=>send(legacy?(data.missing.length?0:data.done):data))
   .catch(()=>send(0)))
 }
})
async function serve(req,f){
 if(nativeAPK)return fetch(req,{cache:'no-store'});
 const cache=await caches.open(name)
 const r=await cache.match(url(f))
 if(!r)return fetch(req)
 const range=req.headers.get('range')
 if(!range||!f.endsWith('.mp3'))return r
 const m=/^bytes=(\d+)-(\d*)$/.exec(range)
 if(!m)return r
 const blob=await r.blob(),start=+m[1],end=m[2]?Math.min(+m[2],blob.size-1):blob.size-1
 if(start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+blob.size}})
 return new Response(blob.slice(start,end+1),{status:206,headers:{'Content-Type':'audio/mpeg','Content-Length':String(end-start+1),'Content-Range':'bytes '+start+'-'+end+'/'+blob.size,'Accept-Ranges':'bytes'}})
}

// Vosk 0.0.8 utilise Embind avec deux invocateurs générés dynamiquement.
// Remplacer uniquement ces fonctions de la bibliothèque déjà vérifiée, sans
// autoriser unsafe-eval, sans requête réseau ni changement de pack.
async function patchedVosk(cache){
 const target=url('tess-asr/vosk-63.js'),cached=await cache.match(target);
 if(cached)return cached;
 const original=await cache.match(url('tess-asr/vosk.js'));
 if(!original)return new Response('Pack Vosk non installé',{status:404});
 const bytes=await original.arrayBuffer();
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
 if(digest!=='4db7f93e0cdee45aeaec63add18e1473dba416fbe09f8a29abb3786dc8725202')throw Error('Bibliothèque Vosk non conforme');
 const text=new TextDecoder().decode(bytes);
 const encoded=/createBase64WorkerFactory\('([A-Za-z0-9+/=]+)', null, false\)/.exec(text);
 if(!encoded)throw Error('Worker Vosk introuvable');
 let worker=atob(encoded[1]);
 function replaceFunction(start,next,body){
  const first=worker.indexOf(start),last=worker.indexOf(next,first);
  if(first<0||last<=first||worker.indexOf(start,first+1)>=0)throw Error('Fonction Vosk non conforme');
  worker=worker.slice(0,first)+body+worker.slice(last);
 }
 replaceFunction('function craftInvokerFunction(','function heap32VectorToArray(',`function craftInvokerFunction(humanName,argTypes,classType,cppInvokerFunc,cppTargetFunc){
  var argCount=argTypes.length;
  if(argCount<2)throwBindingError("argTypes array size mismatch! Must at least get return value and 'this' types!");
  var method=argTypes[1]!==null&&classType!==null,stack=false,returns=argTypes[0].name!=="void";
  for(var i=1;i<argCount;i++)if(argTypes[i]!==null&&argTypes[i].destructorFunction===undefined){stack=true;break}
  var call=function(){
   if(arguments.length!==argCount-2)throwBindingError("function "+humanName+" called with "+arguments.length+" arguments, expected "+(argCount-2)+" args!");
   var destructors=stack?[]:null,wired=[],args=[cppTargetFunc];
   if(method){wired[1]=argTypes[1].toWireType(destructors,this);args.push(wired[1])}
   for(var i=2;i<argCount;i++){wired[i]=argTypes[i].toWireType(destructors,arguments[i-2]);args.push(wired[i])}
   var rv=cppInvokerFunc.apply(null,args);
   if(stack)runDestructors(destructors);else for(var i=method?1:2;i<argCount;i++)if(argTypes[i].destructorFunction!==null)argTypes[i].destructorFunction(wired[i]);
   if(returns)return argTypes[0].fromWireType(rv);
  };
  Object.defineProperty(call,"length",{value:argCount-2});
  Object.defineProperty(call,"name",{value:makeLegalFunctionName(humanName)});
  return call;
 }`);
 replaceFunction('function __emval_get_method_caller(','function __emval_incref(',`function __emval_get_method_caller(argCount,argTypes){
  var types=__emval_lookupTypes(argCount,argTypes),retType=types[0];
  return __emval_addMethodCaller(function(handle,name,destructors,args){
   var values=[],offset=0;
   for(var i=1;i<argCount;i++){values.push(types[i].readValueFromPointer(args+offset));offset+=types[i].argPackAdvance}
   var rv=handle[name].apply(handle,values);
   for(var i=1;i<argCount;i++)if(types[i].deleteObject)types[i].deleteObject(values[i-1]);
   if(!retType.isVoid)return retType.toWireType(destructors,rv);
  });
 }`);
 if(/new_\(Function,|new Function\(/.test(worker))throw Error('Génération dynamique résiduelle');
 const result=text.replace(encoded[1],btoa(worker));
 const response=new Response(result,{headers:{'Content-Type':'application/javascript; charset=utf-8','Cache-Control':'no-store'}});
 await cache.put(target,response.clone());return response;
}

self.addEventListener('fetch',e=>{
 const req=e.request
 if(req.method!=='GET'||!req.url.startsWith(root))return
 const f=req.url.slice(root.length).split('?')[0]||'index.html'
 // Les anciennes pages du test ne doivent pas recréer le cache supprimé.
 if(f.startsWith('whisper-pack/')||/^whisper-test(?:-worker|-manifest)?\.(?:js|html)$/.test(f)){
  e.respondWith(Promise.resolve(new Response('Test vocal retiré',{status:410})));return
 }
 if(f.startsWith('tess-asr/')){
  e.respondWith((async()=>{const cache=await caches.open('tess-asr:'+root);if(f==='tess-asr/vosk-63.js')return patchedVosk(cache);return await cache.match(url(f))||new Response('Pack Vosk non installé',{status:404})})());return
 }
 if(f.startsWith('tess-local/')){
  e.respondWith((async()=>{const cache=await caches.open('tess-b3:'+root);return await cache.match(url(f))||new Response('Voix B3 non installée',{status:404})})());return
 }
 if(f==='tess-engine-worker.js'){
  e.respondWith((async()=>{const response=await serve(req,f),headers=new Headers(response.headers);headers.set('Content-Security-Policy',"default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'; worker-src 'none'");return new Response(response.body,{status:response.status,headers})})());return
 }
 if(files.includes(f)&&!nativeAPK)e.respondWith(serve(req,f))
})





