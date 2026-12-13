const root=self.registration.scope,prefix='renard:'+root+':',version='7',name=prefix+version
const files=['index.html','app.webmanifest','fox192.png','fox512.png','stories.webp','cards.webp','epoques.webp','french.js','history.js','lab.js','adapt.js','levels.js','lessons.js',...Array.from({length:40},(_,i)=>'audio/'+String(i+1).padStart(2,'0')+'.mp3')]
const url=f=>new URL(f,root).href
async function download(cache,f){
 const r=await fetch(url(f),{cache:'reload'})
 if(!r.ok||r.redirected||r.status!==200)throw Error(f)
 if(f==='index.html'){if(!(await r.clone().text()).includes('levels.js?v=atelier7'))throw Error('version')}
 else if((r.headers.get('content-type')||'').includes('text/html'))throw Error(f)
 if(f==='adapt.js'&&!(await r.clone().text()).includes('function personalItem('))throw Error('version')
 await cache.put(url(f),r)
}
async function prepare(full){
 const cache=await caches.open(name),pending=files.slice()
 async function work(){while(pending.length){
  const f=pending.shift()
  if(full||!(await cache.match(url(f))))await download(cache,f)
 }}
 await Promise.all(Array.from({length:5},work))
}
self.addEventListener('install',e=>e.waitUntil(prepare(true)))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 await self.clients.claim()
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==name)await caches.delete(k)
})()))
self.addEventListener('message',e=>{
 if(e.data==='apply')e.waitUntil(self.skipWaiting())
 if(e.data==='check')e.waitUntil(prepare(false).then(()=>e.ports[0].postMessage(files.length)).catch(()=>e.ports[0].postMessage(0)))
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
