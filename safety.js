// Navigation limitée au carnet et à l'ENT demandé par les parents.
(function(){
 const base=new URL('./',location.href)
 function allowed(raw,download=false){
  try{const u=new URL(raw,location.href);
   return (u.origin===base.origin&&u.pathname.startsWith(base.pathname)&&['http:','https:'].includes(u.protocol))
    || (u.origin==='https://oneconnect.edifice.io'&&['/','/timeline/timeline'].includes(u.pathname))
    || (download&&u.protocol==='blob:'&&u.origin===location.origin)
  }catch{return false}
 }
 function check(a){if(a.hasAttribute('href')&&!allowed(a.getAttribute('href'),a.hasAttribute('download'))){a.removeAttribute('href');a.removeAttribute('target');a.setAttribute('aria-disabled','true')}}
 function scan(root){if(root.nodeType!==1)return;if(root.matches('a[href]'))check(root);root.querySelectorAll('a[href]').forEach(check)}
 document.addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(a&&!allowed(a.getAttribute('href'),a.hasAttribute('download'))){e.preventDefault();e.stopImmediatePropagation();check(a)}},true)
 const observer=new MutationObserver(records=>{for(const r of records){if(r.type==='attributes')scan(r.target);else r.addedNodes.forEach(scan)}})
 function init(){scan(document.documentElement);observer.observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['href']})}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init()
})()
const localFilms=(()=>{
 let db
 function open(){return db||(db=new Promise((resolve,reject)=>{let r=indexedDB.open('carnet-videos-locales-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('films');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)}))}
 async function read(key){let d=await open();return new Promise((ok,no)=>{let r=d.transaction('films').objectStore('films').get(key);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
 async function save(key,value){let d=await open();return new Promise((ok,no)=>{let t=d.transaction('films','readwrite');if(value)t.objectStore('films').put(value,key);else t.objectStore('films').delete(key);t.oncomplete=ok;t.onerror=()=>no(t.error)})}
 function player(host,key){
  const area=document.createElement('div');host.append(area);
  read(key).then(record=>{if(!area.isConnected)return;if(!record){area.textContent='Pas encore de vidéo installée pour cette leçon. Les aides du carnet restent disponibles.';return}
   const v=document.createElement('video');v.controls=true;v.playsInline=true;v.preload='metadata';v.disablePictureInPicture=true;v.disableRemotePlayback=true;v.controlsList='nodownload noremoteplayback';v.style.cssText='display:block;width:100%;max-height:58vh;background:#111;border-radius:12px';let url=URL.createObjectURL(record.file);v.src=url;area.append(v)
   const observer=new MutationObserver(()=>{if(!area.isConnected){v.pause();v.removeAttribute('src');v.load();URL.revokeObjectURL(url);observer.disconnect()}});observer.observe(document.body,{childList:true,subtree:true});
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
  const panel=document.createElement('dialog');panel.innerHTML='<h2>Vidéos pédagogiques locales</h2><p>Choisis la leçon et importe une vidéo MP4 ou WebM dont tu disposes légalement. Elle reste sur cet appareil.</p><label>Leçon <select></select></label><p><input type="file" accept="video/mp4,video/webm,.mp4,.webm"></p><p role="status"></p><button type="button" data-do="save">Installer la vidéo</button> <button type="button" data-do="delete">Retirer la vidéo</button> <button type="button" data-do="close">Fermer</button>';
  const select=panel.querySelector('select'),input=panel.querySelector('input'),status=panel.querySelector('[role=status]');
  for(const [key,title] of entries){const opt=document.createElement('option');opt.value=key;opt.textContent=title;select.append(opt)}
  async function refresh(){let k=select.value;let r=await read(k);if(k===select.value)status.textContent=r?'Vidéo installée : '+r.file.name:'Aucune vidéo installée.'}
  select.onchange=()=>{input.value='';refresh().catch(()=>status.textContent='Stockage indisponible.')};
  panel.querySelector('[data-do=save]').onclick=async()=>{let f=input.files[0],k=select.value;if(!f||!(/\.(mp4|webm)$/i.test(f.name))||!['video/mp4','video/webm',''].includes(f.type)){status.textContent='Choisis une vidéo MP4 ou WebM.';return}try{await save(k,{file:f});input.value='';await refresh()}catch{status.textContent='Impossible de stocker cette vidéo (espace disponible ?).'}};
  panel.querySelector('[data-do=delete]').onclick=async()=>{if(confirm('Retirer la vidéo de cette leçon ?'))try{await save(select.value,null);await refresh()}catch{status.textContent='Suppression impossible.'}};
  panel.querySelector('[data-do=close]').onclick=()=>panel.close();panel.onclose=()=>panel.remove();document.body.append(panel);panel.showModal();refresh().catch(()=>status.textContent='Stockage indisponible.');
  const lock=()=>{if(document.hidden&&panel.open)panel.close()};document.addEventListener('visibilitychange',lock);panel.addEventListener('close',()=>document.removeEventListener('visibilitychange',lock),{once:true})
 }
 return {player,manage}
})()
