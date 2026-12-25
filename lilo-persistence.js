/* Sauvegarde privée native, indépendante du cache et des mises à jour APK. Aucun réseau. */
const liloPersistence=(()=>{
 const native=globalThis.StitchStore,waiting=new Map(),chains=new Map();let serial=0;
 const allowed=k=>/^(?:carnetCM2[0-3]?|carnetCollege-v1\.profile\.[0-3]|cm2(?:Name|Avatar|Image)[0-3]?|themeCM[0-3]|airyReading[0-3]|voixMute|stitch:progress:v1|lilo:learning:v1:[0-3]|classic:[0-3]:[a-zA-Z0-9._-]{1,120}|bd:[0-3]:[a-zA-Z0-9._-]{1,120})$/.test(k);
 if(native)native.onmessage=e=>{try{const m=JSON.parse(e.data),p=waiting.get(m.id);if(!p)return;waiting.delete(m.id);clearTimeout(p.timer);m.status==='ok'?p.resolve(m):p.reject(Error('Sauvegarde locale indisponible'))}catch{}};
 const ask=(action,body={})=>new Promise((resolve,reject)=>{
  if(!native){reject(Error('Sauvegarde native indisponible'));return}
  const id='store-'+Date.now().toString(36)+'-'+(++serial);
  const timer=setTimeout(()=>{waiting.delete(id);reject(Error('Délai de sauvegarde dépassé'))},action==='exportJson'?180000:20000);
  waiting.set(id,{resolve,reject,timer});try{native.postMessage(JSON.stringify({id,action,...body}))}catch(e){clearTimeout(timer);waiting.delete(id);reject(e)}
 });
 async function exportJson(filename,value){if(!native)return false;const result=await ask('exportJson',{filename,value:JSON.stringify(value,null,2)});return result.saved===true}
 function persist(){try{navigator.storage?.persist?.().catch(()=>{})}catch{}}
 function saveState(key,value){if(!native||!allowed(key)||typeof value!=='string'||value.length>2000000)return Promise.resolve(false);return ask('stateWrite',{key,value}).then(()=>true,()=>false)}
 async function stateKeys(){if(!native)return [];try{return (await ask('stateKeys')).keys.filter(allowed)}catch{return []}}
 async function readState(key){if(!native||!allowed(key))return null;try{return (await ask('stateRead',{key})).value??null}catch{return null}}
 async function hydrateLocal(){
  persist();if(!native)return;
  // Restaure seulement les clés absentes : la copie active reste prioritaire.
  for(const key of ['stitch:progress:v1',...Array.from({length:4},(_,i)=>'carnetCollege-v1.profile.'+i),...Array.from({length:4},(_,i)=>'lilo:learning:v1:'+i)]){try{const current=localStorage.getItem(key);if(current!==null){await saveState(key,current)}else{const value=await readState(key);if(value!==null)localStorage.setItem(key,value)}}catch{}}
 }
 async function fileId(f){const b=new TextEncoder().encode([f.name,f.size,f.lastModified||0,f.type||''].join('\u0000'));return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('')}
 function b64(buffer){const a=new Uint8Array(buffer);let s='';for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode(...a.subarray(i,i+8192));return btoa(s)}
 async function backupMusic(profile,lists){
  if(!native)return false;
  const byId=new Map(),saved=[];
  for(const list of lists){const ids=[];for(const f of list.songs||[]){
   const id=await fileId(f);ids.push(id);if(byId.has(id))continue;
   byId.set(id,{f,id,name:f.name,size:f.size,type:f.type,lastModified:f.lastModified||0})
  }saved.push({name:list.name,kind:list.kind||'',songs:ids,meta:list.meta?Object.fromEntries(Object.entries(list.meta).map(([k,v])=>[k,Object.fromEntries(Object.entries(v||{}).filter(([,x])=>typeof x==='string'||typeof x==='number'))])):undefined})}
  for(const track of byId.values()){
   const {f,id,size}=track;const state=await ask('musicBegin',{profile,file:id,size});if(state.exists)continue;
   for(let offset=0;offset<size;offset+=65536){const data=b64(await f.slice(offset,offset+65536).arrayBuffer());await ask('musicChunk',{profile,file:id,offset,data})}
   await ask('musicEnd',{profile,file:id,size});
  }
  const files=Array.from(byId.values(),({f,...v})=>v);
  await ask('musicPut',{profile,value:JSON.stringify({version:1,files,lists:saved})});return true;
 }
 function queueMusic(profile,lists){if(!native)return Promise.resolve(false);const previous=chains.get(profile)||Promise.resolve();const next=previous.catch(()=>{}).then(()=>backupMusic(profile,lists));chains.set(profile,next);return next}
 async function restoreMusic(profile){
  if(!native)return null;const m=await ask('musicGet',{profile});if(!m.value)return null;
  const saved=JSON.parse(m.value);if(saved.version!==1||!Array.isArray(saved.files)||!Array.isArray(saved.lists))throw Error('Sauvegarde invalide');
  const files=new Map();for(const f of saved.files){
   if(!/^[a-f0-9]{64}$/.test(f.id))throw Error('Identifiant invalide');
   const r=await fetch('./lilo-vault/'+profile+'/'+f.id,{cache:'no-store'});if(!r.ok)throw Error('Morceau indisponible');
   const blob=await r.blob();if(blob.size!==f.size)throw Error('Morceau incomplet');
   files.set(f.id,new File([blob],f.name,{type:f.type,lastModified:f.lastModified}));
  }
  return saved.lists.map(l=>({name:l.name,...(l.kind?{kind:l.kind}:{}),...(l.meta?{meta:l.meta}:{}),songs:l.songs.map(id=>{const f=files.get(id);if(!f)throw Error('Sauvegarde incomplète');return f})}));
 }
 // Common learning films (not profile data). Keep the manifest atomic, and never
 // replace a confirmed native reference with an incomplete transfer.
 const filmChains=new Map();
 const filmKey=k=>typeof k==='string'&&/^(?:primary:[^/\\\x00-\x1f\x7f]{1,120}|college:(?:[mc][0-9]{1,4}|(?:en|es)-[3-6]-[a-zA-Z0-9_-]{1,100}))$/u.test(k);
 async function filmHash(key){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key))),v=>v.toString(16).padStart(2,'0')).join('')}
 async function filmEntries(key){
  if(!native||!filmKey(key))return [];
  const m=await ask('filmGet',{key});if(!m.value)return [];
  const v=JSON.parse(m.value);if(v.version!==1||v.key!==key||!Array.isArray(v.clips))throw Error('Catalogue vidéo invalide');
  return v.clips.filter(c=>/^[a-f0-9]{64}$/.test(c.id)&&c.size>=16&&['video/mp4','video/webm'].includes(c.type));
 }
 async function filmKeys(){if(!native)return [];const r=await ask('filmKeys');return r.keys.filter(filmKey)}
 async function backupFilms(key,clips,{migration=false}={}){
  if(!native||!filmKey(key))return false;
  const previous=await filmEntries(key),byName=new Map(previous.map(c=>[c.name,c]));
  for(const clip of clips){
   const f=clip.file;if(!(f instanceof Blob)||f.size<16)continue;
   if(migration&&byName.has(f.name))continue;
   const type=/\.mp4$/i.test(f.name)?'video/mp4':/\.webm$/i.test(f.name)?'video/webm':'';
   if(!type)continue;
   const id=await fileId(f),size=f.size;
   const state=await ask('filmBegin',{key,file:id,size});
   if(!state.exists){
    for(let offset=0;offset<size;offset+=65536){const data=b64(await f.slice(offset,offset+65536).arrayBuffer());await ask('filmChunk',{key,file:id,offset,data})}
    await ask('filmEnd',{key,file:id,size})
   }
   const str=(v,max)=>String(v||'').slice(0,max);
   byName.set(f.name,{id,name:f.name,size,type,lastModified:f.lastModified||0,title:str(clip.title,160),source:str(clip.source,400),license:str(clip.license,100),origin:str(clip.origin,300)});
  }
  if(byName.size)await ask('filmPut',{key,value:JSON.stringify({version:1,key,clips:[...byName.values()]})});
  return true;
 }
 function queueFilms(key,clips,options){
  if(!native)return Promise.resolve(false);
  const old=filmChains.get(key)||Promise.resolve(),next=old.catch(()=>{}).then(()=>backupFilms(key,clips,options));filmChains.set(key,next);return next;
 }
 async function removeFilms(key){
  if(!native)return false;const old=filmChains.get(key)||Promise.resolve(),next=old.catch(()=>{}).then(()=>ask('filmDelete',{key}));filmChains.set(key,next);await next;return true;
 }
 async function filmBlob(key,clip){
  if(!filmKey(key)||!/^[a-f0-9]{64}$/.test(clip.id))throw Error('Vidéo inconnue');
  const hash=await filmHash(key),r=await fetch('./lilo-films/'+hash+'/'+clip.id,{cache:'no-store'});
  if(!r.ok)throw Error('Vidéo indisponible');const b=await r.blob();if(b.size!==clip.size)throw Error('Vidéo incomplète');
  return new Blob([b],{type:clip.type});
 }
 return {available:!!native,exportJson,persist,allowed,saveState,stateKeys,readState,hydrateLocal,queueMusic,restoreMusic,filmKey,filmEntries,filmKeys,queueFilms,removeFilms,filmBlob};
})();
