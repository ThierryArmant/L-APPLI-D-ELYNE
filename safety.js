// Liste volontairement fermée des sites pédagogiques institutionnels.
const institutionalLinks=(()=>{
 const hosts=new Set(['www.lumni.fr','lumni.fr','lesfondamentaux.reseau-canope.fr','www.reseau-canope.fr','cdn.reseau-canope.fr','eduscol.education.fr','www.education.gouv.fr','pedagogie-nord.ac-lille.fr'])
 function allows(raw){try{const u=new URL(raw);return u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&hosts.has(u.hostname)}catch{return false}}
 return Object.freeze({allows})
})();
// Le carnet contrôle ses propres liens, pas la navigation après ouverture d'un site externe.
(function(){
 const base=new URL('./',location.href)
 function allowed(raw,download=false){
  try{const u=new URL(raw,location.href);
   return (u.origin===base.origin&&u.pathname.startsWith(base.pathname)&&['http:','https:'].includes(u.protocol))
    || (u.origin==='https://oneconnect.edifice.io'&&['/','/timeline/timeline'].includes(u.pathname))
    || institutionalLinks.allows(u.href)
    || (download&&u.protocol==='blob:'&&u.origin===location.origin)
  }catch{return false}
 }
 function check(a){if(!a.hasAttribute('href'))return;const href=a.getAttribute('href');if(!allowed(href,a.hasAttribute('download'))){a.removeAttribute('href');a.removeAttribute('target');a.setAttribute('aria-disabled','true')}else if(institutionalLinks.allows(href)){a.target='_blank';a.rel='noopener noreferrer'}}
 function scan(root){if(root.nodeType!==1)return;if(root.matches('a[href]'))check(root);root.querySelectorAll('a[href]').forEach(check)}
 document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(a&&!allowed(a.getAttribute('href'),a.hasAttribute('download'))){e.preventDefault();e.stopImmediatePropagation();check(a)}},true)
 const observer=new MutationObserver(records=>{for(const r of records){if(r.type==='attributes')scan(r.target);else r.addedNodes.forEach(scan)}})
 function init(){scan(document.documentElement);observer.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['href']})}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init()
})();
const localFilms=(()=>{
 let db
 function open(){return db||(db=new Promise((resolve,reject)=>{let r=indexedDB.open('carnet-videos-locales-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('films');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)}))}
 async function read(key){let d=await open();return new Promise((ok,no)=>{let r=d.transaction('films').objectStore('films').get(key);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
 async function save(key,value){let d=await open();return new Promise((ok,no)=>{let t=d.transaction('films','readwrite');if(value)t.objectStore('films').put(value,key);else t.objectStore('films').delete(key);t.oncomplete=ok;t.onerror=()=>no(t.error)})}
 function clips(record){return Array.isArray(record?.clips)?record.clips:record?.file?[record]:[]}
 function merge(old,added){const all=new Map(clips(old).map(v=>[v.file.name,v]));for(const v of added)all.set(v.file.name,v);return {clips:[...all.values()]}}
 // Les lots ZIP ne contiennent que des MP4/WebM non compressés et un manifeste.
 // Lecture par tranches : pas de décodage base64 ni d'extraction sur le disque.
 async function importPacks(files,entries,report){
  const permitted=new Set(entries.map(e=>e[0])),records=new Map(),skip=[]
  for(const pack of files){
   if(!/\.zip$/i.test(pack.name))throw Error('Choisis un lot ZIP.')
   const parts=new Map();let at=0
   while(at+4<=pack.size){
    const head=new DataView(await pack.slice(at,at+30).arrayBuffer()),sig=head.getUint32(0,true)
    if(sig===0x02014b50||sig===0x06054b50)break
    if(sig!==0x04034b50||head.byteLength<30)throw Error('Lot ZIP non reconnu.')
    const flags=head.getUint16(6,true),method=head.getUint16(8,true),length=head.getUint32(18,true),plain=head.getUint32(22,true),nl=head.getUint16(26,true),extra=head.getUint16(28,true)
    if((flags&~0x800)||method!==0||length!==plain||!nl||parts.size>=512)throw Error('Utilise le lot ZIP préparé pour le carnet, sans le recompresser.')
    const name=await pack.slice(at+30,at+30+nl).text(),start=at+30+nl+extra
    if(!/^[a-zA-Z0-9._-]+$/.test(name)||parts.has(name)||start+length>pack.size)throw Error('Fichier invalide dans le lot.')
    parts.set(name,pack.slice(start,start+length));at=start+length
   }
   const mf=parts.get('manifest.json');if(!mf||mf.size>1000000)throw Error('Manifeste absent ou invalide.')
   const manifest=JSON.parse(await mf.text())
   if(manifest.format!=='elyne-videos-1'||!Array.isArray(manifest.videos)||manifest.videos.length>500)throw Error('Format de lot incompatible.')
   for(const e of manifest.videos){
    if(!permitted.has(e.key)){skip.push(String(e.key));continue}
    const part=parts.get(e.file);const mime=/\.mp4$/i.test(e.file)?'video/mp4':/\.webm$/i.test(e.file)?'video/webm':''
    if(!part||!mime||part.size<16||typeof e.title!=='string')throw Error('Vidéo manquante ou doublon dans le lot.')
    const bytes=new Uint8Array(await part.slice(0,12).arrayBuffer())
    if(mime==='video/mp4'&&String.fromCharCode(...bytes.slice(4,8))!=='ftyp'||mime==='video/webm'&&!(bytes[0]===0x1a&&bytes[1]===0x45&&bytes[2]===0xdf&&bytes[3]===0xa3))throw Error('Le fichier '+e.file+' n’est pas une vidéo reconnue.')
    const list=records.get(e.key)||[];if(list.some(v=>v.file.name===e.file))continue;list.push({file:new File([part],e.file,{type:mime}),title:e.title.slice(0,160),source:String(e.source||'').slice(0,160)});records.set(e.key,list)
   }
  }
  if(!records.size)throw Error('Aucune leçon de ce niveau dans ce lot.')
  const count=[...records.values()].reduce((n,list)=>n+list.length,0);report('Installation de '+count+' vidéos… Ne ferme pas le carnet.')
  const d=await open()
  await new Promise((ok,no)=>{const t=d.transaction('films','readwrite'),os=t.objectStore('films');for(const [k,v] of records){const r=os.get(k);r.onsuccess=()=>os.put(merge(r.result,v),k)};t.oncomplete=ok;t.onabort=()=>no(t.error||Error('Stockage interrompu.'));t.onerror=()=>no(t.error)})
  return {count,skip:skip.length}
 }
 const cycle3Fallback={'college:m0':['Décimaux'],'college:m1':['Addition','Soustraction','Multiplication'],'college:m2':['Division','Durées'],'college:m3':['Fractions'],'college:m4':['Proportionnalité'],'college:m6':['Géométrie'],'college:m8':['Mesures'],'college:c9':['Matière et énergie'],'college:c10':['Le vivant','Terre et espace'],'college:c11':['Objets et signaux']};
 function player(host,key){
  const area=document.createElement('div');host.append(area);
  Promise.all([read(key),...(cycle3Fallback[key]||[]).map(k=>read('primary:'+k))]).then(([record,...fallback])=>{if(!area.isConnected)return;const list=[...new Map([...clips(record),...fallback.flatMap(r=>clips(r).map(v=>({...v,title:'Rappel cycle 3 · '+(v.title||v.file.name)})))].map(v=>[v.file.name,v])).values()];if(!list.length){area.textContent='Pas encore de vidéo installée pour cette leçon. Les aides du carnet restent disponibles.';return}
   const select=document.createElement('select');select.setAttribute('aria-label','Choisir une vidéo');select.style.cssText='max-width:100%;margin:8px 0';list.forEach((clip,i)=>{const o=document.createElement('option');o.value=i;o.textContent=(i+1)+' · '+(clip.title||clip.file.name);select.append(o)});if(list.length>1)area.append(select);
   const h=document.createElement('h3'),source=document.createElement('small');area.append(h,source);
   const v=document.createElement('video');v.controls=true;v.playsInline=true;v.preload='metadata';v.disablePictureInPicture=true;v.disableRemotePlayback=true;v.controlsList='nodownload noremoteplayback';v.style.cssText='display:block;width:100%;max-height:58vh;background:#111;border-radius:12px';area.append(v);let url=null;
   function choose(i){const clip=list[i];v.pause();v.removeAttribute('src');v.load();if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(clip.file);v.src=url;h.textContent=clip.title||clip.file.name;source.textContent=clip.source||'';select.value=String(i)}
   select.onchange=()=>choose(Number(select.value));choose(0);
   if(list.length>1){const next=document.createElement('button');next.type='button';next.textContent='Vidéo suivante →';next.onclick=()=>choose((Number(select.value)+1)%list.length);area.append(next)}
   const observer=new MutationObserver(()=>{if(!area.isConnected){v.pause();v.removeAttribute('src');v.load();if(url)URL.revokeObjectURL(url);observer.disconnect()}});observer.observe(document.body,{childList:true,subtree:true});
   const dialog=host.closest('dialog');if(dialog)dialog.addEventListener('close',()=>v.pause(),{once:true});
  }).catch(()=>{area.textContent='Bibliothèque vidéo locale indisponible.'})
 }
 async function authorize(){
  const cfg=JSON.parse(localStorage.getItem('carnetCM2.locks.v1')||'null');
  if(!cfg?.parent){alert('Crée d’abord un code parent depuis le choix des profils.');return false}
  const attemptsKey='carnetCM2.locks.v1.attempts',attempts=JSON.parse(localStorage.getItem(attemptsKey)||'{}');
  if((attempts.until||0)>Date.now()){alert('Patiente 30 secondes avant de réessayer.');return false}
  const pin=await new Promise(resolve=>{
   const d=document.createElement('dialog');d.innerHTML='<form><h2>Vidéos · Espace parents</h2><label>Code parent <input type="password" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="off"></label><p><button>Ouvrir</button> <button type="button">Annuler</button></p></form>';
   let value=null;d.querySelector('form').onsubmit=e=>{e.preventDefault();value=d.querySelector('input').value;d.close()};d.querySelector('[type=button]').onclick=()=>d.close();d.onclose=()=>{d.remove();resolve(value)};document.body.append(d);d.showModal();d.querySelector('input').focus()
  });if(!/^\d{6}$/.test(pin||''))return false;
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);
  const result=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(cfg.parent.salt),iterations:600000},key,256);
  if(Array.from(new Uint8Array(result),v=>v.toString(16).padStart(2,'0')).join('')!==cfg.parent.hash){let n=(attempts.count||0)+1;localStorage.setItem(attemptsKey,JSON.stringify(n>=5?{count:0,until:Date.now()+30000}:{count:n}));alert('Code incorrect.');return false}
  localStorage.removeItem(attemptsKey);return true
 }
 async function manage(entries){
  try{if(!await authorize())return}catch{alert('Vérification parentale impossible.');return}
  const panel=document.createElement('dialog');panel.innerHTML='<h2>Vidéos pédagogiques locales</h2><p>Choisis la leçon et importe une vidéo MP4 ou WebM dont tu disposes légalement. Elle reste sur cet appareil.</p><label>Leçon <select></select></label><p><input type="file" accept="video/mp4,video/webm,.mp4,.webm"></p><p role="status"></p><button type="button" data-do="save">Ajouter la vidéo</button> <button type="button" data-do="delete">Retirer toutes les vidéos de cette leçon</button> <button type="button" data-do="close">Fermer</button><hr><h3>Installer un lot entier</h3><p>Choisis un ou plusieurs ZIP préparés. Les vidéos sont associées automatiquement aux leçons, sans ouvrir de site Internet.</p><input type="file" data-pack accept=".zip,application/zip" multiple aria-label="Lots de vidéos"><p><button type="button" class="go" data-do="batch">Installer les lots</button></p><p role="status" data-batch></p>';
  const select=panel.querySelector('select'),input=panel.querySelector('input'),status=panel.querySelector('[role=status]');
  for(const [key,title] of entries){const opt=document.createElement('option');opt.value=key;opt.textContent=title;select.append(opt)}
  async function refresh(){let k=select.value;let r=await read(k);if(k===select.value)status.textContent=clips(r).length?clips(r).length+' vidéo(s) : '+clips(r).map(v=>v.title||v.file.name).join(' · '):'Aucune vidéo installée.'}
  select.onchange=()=>{input.value='';refresh().catch(()=>status.textContent='Stockage indisponible.')};
  panel.querySelector('[data-do=save]').onclick=async()=>{let f=input.files[0],k=select.value;if(!f||!(/\.(mp4|webm)$/i.test(f.name))||!['video/mp4','video/webm',''].includes(f.type)){status.textContent='Choisis une vidéo MP4 ou WebM.';return}try{await save(k,merge(await read(k),[{file:f}]));input.value='';await refresh()}catch{status.textContent='Impossible de stocker cette vidéo (espace disponible ?).'}};
  panel.querySelector('[data-do=delete]').onclick=async()=>{if(confirm('Retirer toutes les vidéos de cette leçon ?'))try{await save(select.value,null);await refresh()}catch{status.textContent='Suppression impossible.'}};
  const batch=panel.querySelector('[data-pack]'),batchStatus=panel.querySelector('[data-batch]'),batchButton=panel.querySelector('[data-do=batch]')
  batchButton.onclick=async()=>{if(!batch.files.length){batchStatus.textContent='Choisis le ou les fichiers ZIP.';return}batchButton.disabled=true;batch.disabled=true;try{const r=await importPacks([...batch.files],entries,msg=>batchStatus.textContent=msg);batchStatus.textContent=r.count+' vidéos installées !'+(r.skip?' '+r.skip+' leçons d’un autre niveau ignorées.':'');batch.value='';await refresh()}catch(e){batchStatus.textContent='Installation impossible : '+(e?.message||'espace de stockage insuffisant.')}finally{batchButton.disabled=false;batch.disabled=false}}
  panel.querySelector('[data-do=close]').onclick=()=>panel.close();panel.onclose=()=>panel.remove();document.body.append(panel);panel.showModal();refresh().catch(()=>status.textContent='Stockage indisponible.');
  const lock=()=>{if(document.hidden&&panel.open)panel.close()};document.addEventListener('visibilitychange',lock);panel.addEventListener('close',()=>document.removeEventListener('visibilitychange',lock),{once:true})
 }
 return {player,manage}
})();
