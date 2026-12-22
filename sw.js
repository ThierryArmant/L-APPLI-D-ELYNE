const root=self.registration.scope,prefix='renard:'+root+':',version='20',name=prefix+version
const files=['index.html','college.html','app.webmanifest','fox192.png','fox512.png','stories.webp','cards.webp','epoques.webp','french.js','history.js','lab.js','adapt.js','levels.js','lessons.js','dico.js','videos.js','family.js','dictation.js','homework.js','profile-lock.js','english-voices.js',...Array.from({length:40},(_,i)=>'audio/'+String(i+1).padStart(2,'0')+'.mp3')]
const url=f=>new URL(f,root).href
async function download(cache,f,signal){
 const r=await fetch(url(f),{cache:'reload',signal})
 if(!r.ok||r.redirected||r.status!==200)throw Error(f)
 if(f==='index.html'){if(!(await r.clone().text()).includes('profile-lock.js?v=20'))throw Error('version')}
 else if(f==='college.html'){if(!(await r.clone().text()).includes('COLLEGE_RELEASE_20'))throw Error('version collège')}
 else if((r.headers.get('content-type')||'').includes('text/html'))throw Error(f)
 if(['history.js','lab.js','lessons.js','french.js','videos.js'].includes(f)&&!(await r.clone().text()).includes('typeof video')&&f!=='videos.js')throw Error('version')
 if(f==='videos.js'&&!(await r.clone().text()).includes('function videoHelp('))throw Error('version')
 const stamp={'profile-lock.js':'const profileLock=' ,'dictation.js':'async function penSpeak(','english-voices.js':'function englishPage(','homework.js':'function homework(','videos.js':'function mathFilm(','family.js':'function familyDashboard(','levels.js':"videoHelp(s,i,'',false",'lessons.js':'inGame,inGame&&!browse','lab.js':'videoButton(labVideos[j])','french.js':"videoHelp('Groupes',1)"}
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
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const pages=await self.clients.matchAll({type:'window',includeUncontrolled:true})
 const notify=data=>{for(const p of pages)if(p.url.startsWith(root))p.postMessage(data)}
 const result=await prepare(notify)
 if(result.missing.length){notify(result);throw Error('Fichiers manquants : '+result.missing.join(', '))}
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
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
self.addEventListener('fetch',e=>{
 const req=e.request
 if(req.method!=='GET'||!req.url.startsWith(root))return
 const f=req.url.slice(root.length).split('?')[0]||'index.html'
 if(files.includes(f))e.respondWith(serve(req,f))
})

