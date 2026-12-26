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
 async function readDb(key){let d=await open();return new Promise((ok,no)=>{let r=d.transaction('films').objectStore('films').get(key);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
 const vault=()=>typeof liloPersistence!=='undefined'&&liloPersistence.available?liloPersistence:null;
 async function read(key){
  const local=await readDb(key).catch(()=>null);
  const old=clips(local),p=vault();
  if(!p)return local;
  try{
   const saved=await p.filmEntries(key);
   const merged=new Map(old.map(v=>[v.file.name,v]));
   for(const c of saved){if(!merged.has(c.name))merged.set(c.name,{...c,file:{name:c.name,size:c.size,type:c.type},nativeKey:key})}
   return {clips:[...merged.values()]};
  }catch{return local}
 }
 async function keysDb(){const d=await open();return new Promise((ok,no)=>{const r=d.transaction('films').objectStore('films').getAllKeys();r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
 let migration=null;const removedKeys=new Set();
 function migrate(){
  if(!vault())return Promise.resolve({protected:0,failed:0,available:false});
  if(migration)return migration;
  migration=(async()=>{
   let protectedCount=0,failed=0;
   const keys=await keysDb();
   for(const key of keys){
    if(!vault().filmKey(key)||removedKeys.has(key))continue;
    try{const local=clips(await readDb(key));if(local.length&&!removedKeys.has(key)){await vault().queueFilms(key,local,{migration:true});protectedCount+=local.length}}
    catch{failed++}
   }
   return {protected:protectedCount,failed,available:true};
  })().catch(()=>({protected:0,failed:1,available:true})).finally(()=>{migration=null});
  return migration;
 }
 async function inventory(){
  const localKeys=await keysDb().catch(()=>[]),p=vault();
  let nativeKeys=[];if(p)try{nativeKeys=await p.filmKeys()}catch{}
  let total=0,protectedCount=0;
  for(const key of new Set([...localKeys,...nativeKeys])){
   total+=clips(await read(key)).length;
   if(p)try{protectedCount+=(await p.filmEntries(key)).length}catch{}
  }
  return {total,protectedCount};
 }
 async function preserve(key,items){
  if(!vault())return false;removedKeys.delete(key);
  return vault().queueFilms(key,items).catch(()=>false)
 }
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
    const list=records.get(e.key)||[];if(list.some(v=>v.file.name===e.file))continue;list.push({file:new File([part],e.file,{type:mime}),title:e.title.slice(0,160),source:String(e.source||'').slice(0,400),license:String(e.license||'').slice(0,100),origin:String(e.url||'').slice(0,300)});records.set(e.key,list)
   }
  }
  if(!records.size)throw Error('Aucune leçon de ce niveau dans ce lot.')
  const count=[...records.values()].reduce((n,list)=>n+list.length,0);report('Installation de '+count+' vidéos… Ne ferme pas le carnet.')
  const d=await open()
  await new Promise((ok,no)=>{const t=d.transaction('films','readwrite'),os=t.objectStore('films');for(const [k,v] of records){const r=os.get(k);r.onsuccess=()=>os.put(merge(r.result,v),k)};t.oncomplete=ok;t.onabort=()=>no(t.error||Error('Stockage interrompu.'));t.onerror=()=>no(t.error)})
  let protectedCount=0;for(const [key,items] of records){if(await preserve(key,items))protectedCount+=items.length}
  return {count,skip:skip.length,protectedCount}
 }
 const cycle3Fallback={"college:m0":["Décimaux"],"college:m1":["Addition","Soustraction","Multiplication"],"college:m2":["Division","Durées"],"college:m3":["Fractions"],"college:m4":["Proportionnalité"],"college:m6":["Géométrie"],"college:m7":["Géométrie"],"college:m9":["Mesures"],"college:c0":["Sujet","Verbe","Nature des mots","Compléments"],"college:c1":["Présent","Imparfait","Futur","Passé composé","Accords"],"college:c9":["Matière et énergie"],"college:c10":["Le vivant","Terre et espace"],"college:c11":["Objets et signaux"],"college:c12":["English"],"college:c14":["Imparfait","Passé simple","Plus-que-parfait","Accords"],"college:c29":["Participes passés","Accord avec être","Accord avec avoir"],"college:c32":["Révolution"],"college:c43":["Nature des mots","Compléments","Accords"]};
 function player(host,key,options={}){
  const area=document.createElement('div');host.append(area);
  Promise.all([read(key),...(options.strict?[]:(cycle3Fallback[key]||[])).map(k=>read('primary:'+k))]).then(([record,...fallback])=>{if(!area.isConnected)return;const list=[...new Map([...clips(record),...fallback.flatMap(r=>clips(r).map(v=>({...v,title:'Rappel cycle 3 · '+(v.title||v.file.name)})))].map(v=>[v.file.name,v])).values()];if(!list.length){area.textContent='Aucune vidéo installée pour cette leçon. Un parent peut remettre le lot vidéo depuis le choix des profils. La leçon et les indices restent disponibles.';return}
   const clean=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
   const targets=(options.titles||[]).map(clean).filter(Boolean);if(targets.length){const rank=v=>{const title=clean(v.title);return targets.findIndex(t=>title===t||title.includes(t)||t.includes(title))};list.sort((a,b)=>(rank(a)<0?999:rank(a))-(rank(b)<0?999:rank(b)));if(rank(list[0])<0){const note=document.createElement('p');note.textContent='Le film précis n’est pas installé. Voici les autres films disponibles pour cet atelier.';area.append(note)}}
   const select=document.createElement('select');select.setAttribute('aria-label','Choisir une vidéo');select.style.cssText='max-width:100%;margin:8px 0';list.forEach((clip,i)=>{const o=document.createElement('option');o.value=i;o.textContent=(i+1)+' · '+(clip.title||clip.file.name);select.append(o)});if(list.length>1)area.append(select);
   const h=document.createElement('h3'),source=document.createElement('small');area.append(h,source);
   const v=document.createElement('video');v.controls=true;v.playsInline=true;v.preload='metadata';v.disablePictureInPicture=true;v.disableRemotePlayback=true;v.controlsList='nodownload noremoteplayback';v.style.cssText='display:block;width:100%;max-height:58vh;background:#111;border-radius:12px';area.append(v);let url=null,selection=0;v.addEventListener('play',()=>options.onPlay?.());
   async function choose(i){const clip=list[i],token=++selection;v.pause();v.removeAttribute('src');v.load();if(url)URL.revokeObjectURL(url);url=null;h.textContent=clip.title||clip.file.name;source.textContent=clip.source||'';select.value=String(i);
    try{const blob=clip.nativeKey?await vault().filmBlob(clip.nativeKey,clip):clip.file;if(token!==selection||!area.isConnected)return;url=URL.createObjectURL(blob);v.src=url}
    catch{if(token===selection&&area.isConnected)source.textContent='Vidéo indisponible. Demande à un parent de réinstaller son lot.'}
   }
   select.onchange=()=>choose(Number(select.value));choose(0);
   if(list.length>1){const next=document.createElement('button');next.type='button';next.textContent='Vidéo suivante →';next.onclick=()=>choose((Number(select.value)+1)%list.length);area.append(next)}
   const observer=new MutationObserver(()=>{if(!area.isConnected){selection++;v.pause();v.removeAttribute('src');v.load();if(url)URL.revokeObjectURL(url);observer.disconnect()}});observer.observe(document.body,{childList:true,subtree:true});
   const dialog=host.closest('dialog');if(dialog)dialog.addEventListener('close',()=>v.pause(),{once:true});
  }).catch(()=>{area.textContent='Bibliothèque vidéo locale indisponible.'})
 }
 async function authorize(title="Vidéos · Espace parents"){
  const cfg=JSON.parse(localStorage.getItem('carnetCM2.locks.v1')||'null');
  if(!cfg?.parent){alert('Crée d’abord un code parent depuis le choix des profils.');return false}
  const attemptsKey='carnetCM2.locks.v1.attempts',attempts=JSON.parse(localStorage.getItem(attemptsKey)||'{}');
  if((attempts.until||0)>Date.now()){alert('Patiente 30 secondes avant de réessayer.');return false}
  const pin=await new Promise(resolve=>{
   const d=document.createElement('dialog');d.innerHTML='<form><h2>Vidéos · Espace parents</h2><label>Code parent <input type="password" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="off"></label><p><button>Ouvrir</button> <button type="button">Annuler</button></p></form>';
   let value=null;d.querySelector('h2').textContent=title;d.querySelector('form').onsubmit=e=>{e.preventDefault();value=d.querySelector('input').value;d.close()};d.querySelector('[type=button]').onclick=()=>d.close();d.onclose=()=>{d.remove();resolve(value)};document.body.append(d);d.showModal();d.querySelector('input').focus()
  });if(!/^\d{6}$/.test(pin||''))return false;
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);
  const result=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(cfg.parent.salt),iterations:600000},key,256);
  if(Array.from(new Uint8Array(result),v=>v.toString(16).padStart(2,'0')).join('')!==cfg.parent.hash){let n=(attempts.count||0)+1;localStorage.setItem(attemptsKey,JSON.stringify(n>=5?{count:0,until:Date.now()+30000}:{count:n}));alert('Code incorrect.');return false}
  localStorage.removeItem(attemptsKey);return true
 }
 const allVideoEntries=[["primary:Préhistoire","CM · Préhistoire"],["primary:Antiquité","CM · Antiquité"],["primary:Addition","CM · Addition"],["primary:Soustraction","CM · Soustraction"],["primary:Multiplication","CM · Multiplication"],["primary:Division","CM · Division"],["primary:Problèmes CE2","CM · Problèmes CE2"],["primary:Problèmes CM1","CM · Problèmes CM1"],["primary:Problèmes CM2","CM · Problèmes CM2"],["primary:Fractions","CM · Fractions"],["primary:Décimaux","CM · Décimaux"],["primary:Géométrie","CM · Géométrie"],["primary:Mesures","CM · Mesures"],["primary:Proportionnalité","CM · Proportionnalité"],["primary:Logique","CM · Logique"],["primary:Probabilités","CM · Probabilités"],["primary:Durées","CM · Durées"],["primary:Présent","CM · Présent"],["primary:Imparfait","CM · Imparfait"],["primary:Futur","CM · Futur"],["primary:Passé composé","CM · Passé composé"],["primary:Sujet","CM · Sujet"],["primary:Verbe","CM · Verbe"],["primary:Compléments","CM · Compléments"],["primary:Accords","CM · Accords"],["primary:Homophones","CM · Homophones"],["primary:Nature des mots","CM · Nature des mots"],["primary:Vocabulaire","CM · Vocabulaire"],["primary:Passé simple","CM · Passé simple"],["primary:Plus-que-parfait","CM · Plus-que-parfait"],["primary:Groupes","CM · Groupes"],["primary:Participes passés","CM · Participes passés"],["primary:Dictées à trous","CM · Dictées à trous"],["primary:Accord avec être","CM · Accord avec être"],["primary:Accord avec avoir","CM · Accord avec avoir"],["primary:É ou ER","CM · É ou ER"],["primary:Dictée mémoire","CM · Dictée mémoire"],["primary:La République","CM · La République"],["primary:Âge industriel","CM · Âge industriel"],["primary:Guerres et Europe","CM · Guerres et Europe"],["primary:Vie au Moyen Âge","CM · Vie au Moyen Âge"],["primary:Explorations","CM · Explorations"],["primary:Monarchie","CM · Monarchie"],["primary:Révolution","CM · Révolution"],["primary:Se déplacer","CM · Se déplacer"],["primary:Internet","CM · Internet"],["primary:Mieux habiter","CM · Mieux habiter"],["primary:Se nourrir","CM · Se nourrir"],["primary:Inégalités dans le monde","CM · Inégalités dans le monde"],["primary:Matière et énergie","CM · Matière et énergie"],["primary:Le vivant","CM · Le vivant"],["primary:Terre et espace","CM · Terre et espace"],["primary:Objets et signaux","CM · Objets et signaux"],["primary:Mouvement","CM · Mouvement"],["primary:Lecture","CM · Lecture"],["primary:English","CM · English"],["primary:Vivre ensemble","CM · Vivre ensemble"],["primary:Arts et mouvement","CM · Arts et mouvement"],["primary:Arts visuels","CM · Arts visuels"],["primary:Musique","CM · Musique"],["primary:EPS et coopération","CM · EPS et coopération"],["college:m0","6e · Mathématiques · Nombres entiers et décimaux"],["college:m1","6e · Mathématiques · Les quatre opérations"],["college:m2","6e · Mathématiques · Division et durées"],["college:m3","6e · Mathématiques · Fractions"],["college:m4","6e · Mathématiques · Proportionnalité et pourcentages"],["college:m5","6e · Mathématiques · Données et probabilités"],["college:m6","6e · Mathématiques · Droites, distances et cercles"],["college:m7","6e · Mathématiques · Angles, triangles et quadrilatères"],["college:m8","6e · Mathématiques · Symétrie axiale"],["college:m9","6e · Mathématiques · Périmètres, aires, volumes"],["college:m10","6e · Mathématiques · Initiation à l’algorithmique"],["college:m11","5e · Mathématiques · Nombres relatifs"],["college:m12","5e · Mathématiques · Fractions et nombres rationnels"],["college:m13","5e · Mathématiques · Priorités opératoires"],["college:m14","5e · Mathématiques · Divisibilité et nombres premiers"],["college:m15","5e · Mathématiques · Calcul littéral"],["college:m16","5e · Mathématiques · Proportionnalité et échelles"],["college:m17","5e · Mathématiques · Statistiques et probabilités"],["college:m18","5e · Mathématiques · Triangles et parallélogrammes"],["college:m19","5e · Mathématiques · Symétrie centrale"],["college:m20","5e · Mathématiques · Aires et volumes"],["college:m21","5e · Mathématiques · Algorithmique"],["college:m22","4e · Mathématiques · Calcul avec les relatifs"],["college:m23","4e · Mathématiques · Fractions : quatre opérations"],["college:m24","4e · Mathématiques · Puissances et notation scientifique"],["college:m25","4e · Mathématiques · Calcul littéral et équations"],["college:m26","4e · Mathématiques · Proportionnalité, vitesse"],["college:m27","4e · Mathématiques · Statistiques et probabilités"],["college:m28","4e · Mathématiques · Théorème de Pythagore"],["college:m29","4e · Mathématiques · Triangles, parallèles et agrandissement"],["college:m30","4e · Mathématiques · Cosinus dans le triangle rectangle"],["college:m31","4e · Mathématiques · Translations et volumes"],["college:m32","4e · Mathématiques · Algorithmique et conditions"],["college:m33","3e · Mathématiques · Arithmétique et divisibilité"],["college:m34","3e · Mathématiques · Puissances et racines carrées"],["college:m35","3e · Mathématiques · Développer et factoriser"],["college:m36","3e · Mathématiques · Équations et problèmes"],["college:m37","3e · Mathématiques · Fonctions affines et linéaires"],["college:m38","3e · Mathématiques · Pourcentages et évolution"],["college:m39","3e · Mathématiques · Statistiques et probabilités"],["college:m40","3e · Mathématiques · Pythagore et réciproque"],["college:m41","3e · Mathématiques · Thalès et homothéties"],["college:m42","3e · Mathématiques · Trigonométrie"],["college:m43","3e · Mathématiques · Volumes et transformations"],["college:m44","3e · Mathématiques · Programmation"],["college:c0","6e · Français · Classes de mots et fonctions"],["college:c1","6e · Français · Accords et conjugaison"],["college:c2","6e · Français · Récits d’aventure et des origines"],["college:c3","6e · Français · Poésie et ruse au théâtre"],["college:c4","6e · Histoire · Préhistoire et premiers États"],["college:c5","6e · Histoire · Le monde grec et Rome"],["college:c6","6e · Histoire · Monothéismes et Empire romain"],["college:c7","6e · Géographie · Habiter une métropole"],["college:c8","6e · Géographie · Habiter les littoraux et espaces peu peuplés"],["college:c9","6e · Sciences · Matière, mélanges et énergie"],["college:c10","6e · Sciences · Vivant, alimentation et Terre"],["college:c11","6e · Sciences · Objets techniques et programmes"],["college:c12","6e · Anglais · Se présenter et décrire"],["college:c13","5e · Français · Phrase simple et complexe"],["college:c14","5e · Français · Temps du récit et accords"],["college:c15","5e · Français · Héroïsme et voyage poétique"],["college:c16","5e · Français · Théâtre et regard sur la société"],["college:c17","5e · Histoire · Chrétientés et Islam médiévaux"],["college:c18","5e · Histoire · Société féodale et expansion de l’Occident"],["college:c19","5e · Histoire · Renaissance et transformations de l’Europe"],["college:c20","5e · Géographie · Population, développement et inégalités"],["college:c21","5e · Géographie · Ressources, environnement et risques"],["college:c22","5e · Physique-chimie · États, mélanges et masse"],["college:c23","5e · Physique-chimie · Circuits et mouvement"],["college:c24","5e · SVT · Nutrition et écosystèmes"],["college:c25","5e · SVT · Le corps et la reproduction"],["college:c26","5e · Technologie · Conception et systèmes"],["college:c27","5e · Anglais · Routines et passé"],["college:c28","4e · Français · Subordination et discours rapporté"],["college:c29","4e · Français · Accords complexes et modes"],["college:c30","4e · Français · Fiction, réel et fantastique"],["college:c31","4e · Français · Argumentation et presse"],["college:c32","4e · Histoire · Lumières et Révolution française"],["college:c33","4e · Histoire · Industrialisation et colonisation"],["college:c34","4e · Histoire · La France au XIXe siècle"],["college:c35","4e · Géographie · Urbanisation du monde"],["college:c36","4e · Géographie · Mobilités et mondialisation"],["college:c37","4e · Physique-chimie · Atomes, molécules et transformations"],["college:c38","4e · Physique-chimie · Électricité et signaux"],["college:c39","4e · SVT · Tectonique, risques et climat"],["college:c40","4e · SVT · Communication nerveuse et reproduction"],["college:c41","4e · Technologie · Réseaux, données et programmation"],["college:c42","4e · Anglais · Raconter et comparer"],["college:c43","3e · Français · Analyse de phrase et accords"],["college:c44","3e · Français · Autobiographie et poésie engagée"],["college:c45","3e · Français · Dénoncer, argumenter, interpréter"],["college:c46","3e · Français · Méthode du brevet"],["college:c47","3e · Histoire · Guerres mondiales et régimes totalitaires"],["college:c48","3e · Histoire · Le monde depuis 1945"],["college:c49","3e · Histoire · La République française depuis 1944"],["college:c50","3e · Géographie · Aires urbaines et espaces productifs"],["college:c51","3e · Géographie · Aménager la France et l’Union européenne"],["college:c52","3e · Physique-chimie · Ions, pH et transformations"],["college:c53","3e · Physique-chimie · Forces, énergie et électricité"],["college:c54","3e · SVT · Génétique et évolution"],["college:c55","3e · SVT · Immunité, santé et environnement"],["college:c56","3e · Technologie · Innovation, systèmes et sobriété"],["college:c57","3e · Anglais · Expression, hypothèses et opinion"],["college:c58","6e · EMC · Respect, règles et coopération"],["college:c59","5e · EMC · Égalité et solidarité"],["college:c60","4e · EMC · Libertés, médias et justice"],["college:c61","3e · EMC · Démocratie et engagement"],["college:c62","6e · Arts plastiques · Couleurs et composition"],["college:c63","5e · Arts plastiques · Point de vue et profondeur"],["college:c64","4e · Arts plastiques · Image, cadrage et intention"],["college:c65","3e · Arts plastiques · Œuvre et engagement"],["college:c66","6e · Musique · Pulsation, tempo et timbre"],["college:c67","5e · Musique · Rythme et organisation"],["college:c68","4e · Musique · Forme, voix et écoute"],["college:c69","3e · Musique · Œuvres et cultures"],["college:c70","6e · EPS · S’échauffer et coopérer"],["college:c71","5e · EPS · Gérer son effort"],["college:c72","4e · EPS · Stratégie et observation"],["college:c73","3e · EPS · Projet de performance et sécurité"],["college:c74","5e · Espagnol · Se présenter"],["college:c75","4e · Espagnol · Décrire et raconter"],["college:c76","3e · Espagnol · Exprimer un avis"],["college:c77","5e · Allemand · Identité et verbes"],["college:c78","4e · Allemand · Raconter au passé"],["college:c79","3e · Allemand · Argumenter et comparer"]];
 async function manage(entries){
  entries=[...new Map([...allVideoEntries,...entries]).entries()];
  try{if(!await authorize())return}catch{alert('Vérification parentale impossible.');return}
  const panel=document.createElement('dialog');panel.innerHTML='<h2>Installer les vidéos</h2><p>Choisis les fichiers ZIP dans <strong>Téléchargements</strong>. L’installation démarre automatiquement.</p><input type="file" data-pack accept=".zip,application/zip,application/x-zip-compressed" multiple hidden aria-label="Lots de vidéos"><button type="button" class="go" data-do="batch" style="width:100%;padding:16px;font-size:1.15rem">📂 Choisir les fichiers ZIP</button><p role="status" aria-live="polite" data-inventory></p><button type="button" data-do="protect">Protéger les vidéos déjà installées</button><p role="status" aria-live="polite" data-batch></p><button type="button" data-do="close">Terminer</button><details style="margin-top:16px"><summary>Gestion avancée (une leçon)</summary><label>Leçon <select></select></label><p><input data-single type="file" accept="video/mp4,video/webm,.mp4,.webm"></p><p data-single-status role="status"></p><button type="button" data-do="save">Ajouter la vidéo</button> <button type="button" data-do="delete">Retirer toutes les vidéos de cette leçon</button></details>';
  const select=panel.querySelector('select'),input=panel.querySelector('[data-single]'),status=panel.querySelector('[data-single-status]');
  for(const [key,title] of entries){const opt=document.createElement('option');opt.value=key;opt.textContent=title;select.append(opt)}
  async function refresh(){let k=select.value;let r=await read(k);if(k===select.value)status.textContent=clips(r).length?clips(r).length+' vidéo(s) : '+clips(r).map(v=>v.title||v.file.name).join(' · '):'Aucune vidéo installée.'}
  select.onchange=()=>{input.value='';refresh().catch(()=>status.textContent='Stockage indisponible.')};
  panel.querySelector('[data-do=save]').onclick=async()=>{let f=input.files[0],k=select.value;if(!f||!(/\.(mp4|webm)$/i.test(f.name))||!['video/mp4','video/webm',''].includes(f.type)){status.textContent='Choisis une vidéo MP4 ou WebM.';return}try{await migration;await save(k,merge(await readDb(k),[{file:f}]));const ok=await preserve(k,[{file:f}]);input.value='';await refresh();await refreshInventory();if(vault()&&!ok)status.textContent+=' · Copie de protection à réessayer.'}catch{status.textContent='Impossible de stocker cette vidéo (espace disponible ?).'}};
  panel.querySelector('[data-do=delete]').onclick=async()=>{if(confirm('Retirer toutes les vidéos de cette leçon ?'))try{const key=select.value;removedKeys.add(key);await migration;if(vault())await vault().removeFilms(key);await save(key,null);await refresh();await refreshInventory()}catch{status.textContent='Suppression impossible.'}};
  const batch=panel.querySelector('[data-pack]'),batchStatus=panel.querySelector('[data-batch]'),batchButton=panel.querySelector('[data-do=batch]'),closeButton=panel.querySelector('[data-do=close]');
  const protectButton=panel.querySelector('[data-do=protect]'),inventoryStatus=panel.querySelector('[data-inventory]');
  async function refreshInventory(){const counts=await inventory();inventoryStatus.textContent=counts.total+' vidéo(s) disponibles · '+counts.protectedCount+' protégée(s) dans le coffre natif. '+(vault()?'La copie survit au cache et aux mises à jour APK.':'Coffre natif indisponible sur cette version.')}
  protectButton.onclick=async()=>{if(busy)return;busy=true;protectButton.disabled=true;closeButton.disabled=true;batchButton.disabled=true;inventoryStatus.textContent='Protection en cours…';try{const result=await migrate();await refreshInventory();if(result.failed)inventoryStatus.textContent+=' · '+result.failed+' leçon(s) à réessayer.'}finally{busy=false;protectButton.disabled=false;closeButton.disabled=false;batchButton.disabled=false}};
  let picking=false,busy=false;
  batchButton.onclick=()=>{if(busy)return;picking=true;batch.value='';batch.click()};
  batch.addEventListener('cancel',()=>{picking=false;batchStatus.textContent='Aucun fichier choisi. Tu peux réessayer.'});
  input.addEventListener('click',()=>{picking=true});input.addEventListener('cancel',()=>{picking=false});input.addEventListener('change',()=>{picking=false});
  batch.onchange=async()=>{
   picking=false;if(!batch.files.length||busy)return;
   busy=true;batchButton.disabled=true;closeButton.disabled=true;batchStatus.textContent='Installation en cours… Garde cette page ouverte.';
   const files=[...batch.files];let total=0,skips=0,protectedTotal=0,failed=[];
   try{await migration;for(let i=0;i<files.length;i++){try{const r=await importPacks([files[i]],entries,msg=>batchStatus.textContent='Lot '+(i+1)+'/'+files.length+' · '+msg);total+=r.count;protectedTotal+=r.protectedCount;skips+=r.skip}catch(e){failed.push(files[i].name+' : '+(e?.message||'erreur de stockage'))}}
   batchStatus.textContent=(total?'✓ '+total+' vidéos installées, '+protectedTotal+' protégées. ':'')+(skips?skips+' leçons ignorées. ':'')+(failed.length?'Échec : '+failed.join(' ; '):'Tu peux choisir un autre lot ou terminer.');await refresh();await refreshInventory()
   }finally{busy=false;batchButton.disabled=false;closeButton.disabled=false;batch.value=''}
  };
  closeButton.onclick=()=>{if(!busy)panel.close()};panel.addEventListener('cancel',e=>{if(busy)e.preventDefault()});panel.onclose=()=>panel.remove();document.body.append(panel);panel.showModal();refresh().catch(()=>status.textContent='Stockage indisponible.');refreshInventory().catch(()=>inventoryStatus.textContent='Inventaire indisponible.');
  const lock=()=>{if(document.hidden&&panel.open&&!picking&&!busy)panel.close()};document.addEventListener('visibilitychange',lock);panel.addEventListener('close',()=>document.removeEventListener('visibilitychange',lock),{once:true});

 }
 // Automatic migration is additive. If interrupted, the original IndexedDB
 // remains and the next startup retries; it is never deleted by the migration.
 if(vault())setTimeout(()=>migrate(),1800);
 return {player,manage,authorize}
})();

