/* V30 local family karaoke. No remote lookup, network, microphone or recording. */
const karaoke=(()=>{
'use strict';
const C=karaokeCore, catalogue=karaokeCatalogue;
const labels={enfant:'Mon karaoké',maman:'Maman',mamie:'Mamie',famille:'Tous en famille'};
let dialog,ui,db,owner=null,permitted=()=>false,onClose=()=>{},localSongs=async()=>[],epoch=0,section='enfant',filter='ready',items=[],favorites={},queue=[],selected=null,source='',objectURL='',rows=[],cdg=null,cdgImage=null,raf=0,lineIndex=-2,full=false,authorized=false,working=false,existing=[],pickerPending=false,draftSuspended=false,session=0,lyricDelay=0,batch=[],lyricScale=100,fitFrame=0;
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
const button=(text,action,cls)=>{const n=el('button',text,cls);n.type='button';n.onclick=action;return n};
const allowed=()=>owner!==null&&dialog?.open&&permitted(owner)&&!document.hidden;
const fmt=v=>Number.isFinite(v)?Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0'):'0:00';
const volumeLimit=.7;
function message(t){ui.status.textContent=t}
function prefsKey(){return 'karaoke-v30-favorites:'+owner}
function readFav(){try{const value=JSON.parse(localStorage.getItem(prefsKey())||'{}');return Object.fromEntries(C.sections.map(s=>[s,Array.isArray(value[s])?value[s].filter(x=>typeof x==='string'):[]]))}catch{return Object.fromEntries(C.sections.map(s=>[s,[]]))}}
function saveFav(){try{localStorage.setItem(prefsKey(),JSON.stringify(favorites))}catch{message('Favoris non enregistrés : stockage indisponible.')}}
function database(){
 if(!db)db=new Promise((res,rej)=>{const r=indexedDB.open('karaoke-familial-v1',1);r.onupgradeneeded=()=>{r.result.createObjectStore('tracks',{keyPath:'key'}).createIndex('owner','owner')};r.onsuccess=()=>res(r.result);r.onerror=()=>{db=null;rej(r.error)}});
 return db;
}
async function request(mode,operation){
 const conn=await database();return new Promise((resolve,reject)=>{const tx=conn.transaction('tracks',mode),r=operation(tx.objectStore('tracks'));tx.oncomplete=()=>resolve(r.result);tx.onabort=()=>reject(tx.error||Error('Stockage indisponible'));tx.onerror=()=>{}});
}
const getTracks=id=>request('readonly',s=>s.index('owner').getAll(id));
const putTrack=item=>request('readwrite',s=>s.put(item));
const deleteTrack=item=>request('readwrite',s=>s.delete(item.key));
function mount(){
 if(dialog)return;
 dialog=el('dialog');dialog.id='karaokeDialog';dialog.setAttribute('aria-label','Karaoké familial');
 dialog.innerHTML=`<style>
 #karaokeDialog{position:fixed;inset:0;margin:auto;width:min(1100px,96vw);max-width:96vw;height:min(800px,94dvh);max-height:94dvh;padding:0;border:1px solid #615b9f;border-radius:22px;background:#17172e;color:#f5f4ff;overflow:hidden;box-sizing:border-box;font-family:system-ui,sans-serif}
 #karaokeDialog::backdrop{background:#0b0a1dcc}#karaokeDialog *{box-sizing:border-box}#karaokeDialog [hidden]{display:none!important}
 #karaokeDialog header{position:static;background:#22223e;color:#fff;display:flex;align-items:center;justify-content:space-between;padding:12px 18px;gap:12px;border:0}
 #karaokeDialog h2,#karaokeDialog h3{margin:0;color:#fff}#karaokeDialog h2{font-size:clamp(20px,3vw,30px)}
 #karaokeDialog button{font:inherit;background:#36365c;color:#fff;border:1px solid #66668b;padding:9px 13px;border-radius:10px;min-height:44px;cursor:pointer;margin:0;font-weight:650}
 #karaokeDialog button:hover,#karaokeDialog button:focus-visible{outline:2px solid #ffe7a4;outline-offset:1px}
 #karaokeDialog button[aria-pressed=true],#karaokeDialog button.primary{background:#f9cc77;color:#1c2035;border-color:#ffe8b5}
 #karaokeDialog button:disabled{opacity:.42;cursor:default}#karaokeDialog .krow{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
 #karaokeDialog .ktop{display:grid;grid-template-rows:auto auto 1fr;height:100%;min-height:0}
 #karaokeDialog .ktabs{padding:10px 16px;background:#262641;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}
 #karaokeDialog .kbody{display:grid;grid-template-columns:minmax(230px,36%) minmax(0,1fr);min-height:0}
 #karaokeDialog .kbrowse,#karaokeDialog .kstage{padding:14px;min-width:0;min-height:0;overflow:auto;overscroll-behavior:contain}
 #karaokeDialog .kbrowse{border-right:1px solid #464666;background:#202039;display:flex;flex-direction:column;gap:12px}
 #karaokeDialog input:not([type=range]):not([type=checkbox]),#karaokeDialog select{background:#f8f6ff;color:#1c2035;padding:10px;border:1px solid #877eb0;border-radius:9px;font:inherit;width:100%;min-width:0}
 #karaokeDialog input[type=range]{width:100%;accent-color:#f9cc77;margin:0}
 #karaokeDialog .kresults{display:grid;gap:7px}#karaokeDialog .ksong{padding:10px;background:#2c2c48;border-radius:12px;display:grid;gap:8px;grid-template-columns:minmax(0,1fr) auto;align-items:center}
 #karaokeDialog .ksong strong,#karaokeDialog small{display:block;color:inherit;overflow-wrap:anywhere}#karaokeDialog small{color:#c1c3de;font-size:.85rem}#karaokeDialog .ksong small{margin-top:4px}#karaokeDialog .ktext{min-width:0;overflow-wrap:anywhere}
 #karaokeDialog .kstage{display:flex;flex-direction:column;gap:14px;background:radial-gradient(ellipse at 50% 30%,#3a285b,#15162c 68%)}
 #karaokeDialog .kstageTop{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}
 #karaokeDialog .kstageTop h3{font-size:clamp(20px,2.7vw,32px);overflow-wrap:anywhere}
 #karaokeDialog .klyrics{flex:1 1 0;min-height:110px;display:flex;flex-direction:column;justify-content:center;justify-content:safe center;text-align:center;gap:10px;overflow:auto;padding:8px;line-height:1.2}
 #karaokeDialog .klyrics>*{flex:0 0 auto;min-width:0}#karaokeDialog .klyrics.koverflow{justify-content:flex-start}#karaokeDialog .knext:empty{display:none}
 #karaokeDialog .kcurrent{font-size:clamp(30px,5vw,68px);font-weight:850;overflow-wrap:anywhere;color:#f9cc77}
 #karaokeDialog .knext{font-size:clamp(21px,3.8vw,42px);font-weight:650;color:#d4d2ec;overflow-wrap:anywhere}
 #karaokeDialog .kcurrent [data-voice=B]{color:#a6e2ff}#karaokeDialog .kcurrent [data-voice=AB]{color:#d8b8ff}#karaokeDialog .kcurrent .pending{color:#fff}#karaokeDialog .kcurrent .sung{color:inherit}
 #karaokeDialog .kvoice{font-size:.42em;display:block;text-transform:uppercase;letter-spacing:.07em;margin-bottom:5px;color:#e3ddf2}
 #karaokeDialog video,#karaokeDialog canvas{display:block;width:100%;max-height:58dvh;object-fit:contain;background:#090a18;border-radius:10px}
 #karaokeDialog canvas{image-rendering:pixelated;aspect-ratio:3/2}
 #karaokeDialog .kcontrols{display:grid;gap:9px;margin-top:auto}#karaokeDialog .ktime{display:flex;justify-content:space-between;font-variant-numeric:tabular-nums}
 #karaokeDialog .kqueue{display:grid;gap:5px}#karaokeDialog .kqueue .krow{justify-content:space-between}
 #karaokeDialog .kadmin{padding:16px;overflow:auto;height:100%;min-height:0;background:#22223b;color:#fff}
 #karaokeDialog .kadmin form{display:grid;gap:12px;max-width:760px;margin:auto}#karaokeDialog .kadmin label{display:grid;gap:4px;color:#fff}
 #karaokeDialog .kadmin .kfields{display:grid;grid-template-columns:1fr 1fr;gap:12px}
 #karaokeDialog .kadmin details{padding:10px;border:1px solid #67668b;border-radius:12px}#karaokeDialog .kadmin details>summary{cursor:pointer;font-weight:750;padding:8px}#karaokeDialog .kadmin details[open]>summary{margin-bottom:10px}#karaokeDialog .kadmin details>label{margin-top:8px}
 #karaokeDialog .knotice{padding:0 12px;color:#fff;min-height:22px;overflow-wrap:anywhere;margin:0}
 #karaokeDialog[data-full=true]{width:100vw;max-width:100vw;height:100dvh;max-height:100dvh;border-radius:0;border:none}
 #karaokeDialog[data-full=true] .ktabs,#karaokeDialog[data-full=true] .kbrowse{display:none!important}
 #karaokeDialog[data-full=true] .ktop{grid-template-rows:auto minmax(0,1fr)}
 #karaokeDialog[data-full=true] .kbody{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr)}
 #karaokeDialog[data-full=true] header{padding:5px 12px}
 #karaokeDialog[data-full=true] .kstage{gap:7px;padding:8px 12px}
 #karaokeDialog[data-full=true] .klyrics{min-height:100px;gap:8px}
 #karaokeDialog[data-full=true] .kcurrent{font-size:clamp(28px,6.5vw,86px);line-height:1.12}
 #karaokeDialog[data-full=true] .knext{font-size:clamp(18px,4vw,48px);line-height:1.14}
 #karaokeDialog .kstageTools{display:flex;align-items:center;justify-content:flex-end;flex-wrap:wrap;gap:6px;max-width:70%}
 #karaokeDialog .ksize{display:flex;align-items:center;gap:5px;flex-shrink:0}
 #karaokeDialog .ksize output{font-size:.85rem;min-width:47px;text-align:center;font-variant-numeric:tabular-nums}
 #karaokeDialog .ksize button{font-size:1.12rem;min-width:44px;padding:6px 10px}
 #karaokeDialog[data-full=true] .kcontrols{gap:5px;flex:0 0 auto}
 #karaokeDialog[data-full=true] .kcontrols .krow{gap:5px}
 #karaokeDialog[data-full=true] .kcontrols button{padding:5px 10px;min-height:36px}
 #karaokeDialog[data-full=true] #kSources[data-single=true],#karaokeDialog #kSources:empty,#karaokeDialog[data-full=true] .knotice:empty{display:none}
 #karaokeDialog .kprogress{display:flex;align-items:center;gap:10px;min-width:0}
 #karaokeDialog .kprogress input{flex:1;min-width:0}#karaokeDialog .kprogress .ktime{gap:9px;white-space:nowrap;flex-shrink:0}
 #karaokeDialog .kaudioSettings{display:grid;gap:7px;padding-top:6px}#karaokeDialog .kcontrols details>summary{cursor:pointer;font-size:.88rem;text-align:center;padding:4px}
 #karaokeDialog[data-full=true] .kstageTop h3{font-size:clamp(19px,2.4vw,28px)}

 @media(max-width:680px){#karaokeDialog{width:100vw;max-width:100vw;height:100dvh;max-height:100dvh;border-radius:0}#karaokeDialog .kbody{grid-template-columns:1fr;grid-template-rows:minmax(160px,40%) minmax(0,1fr)}#karaokeDialog .kbrowse{border-right:0;border-bottom:1px solid #464666}#karaokeDialog .ktabs{padding:8px;gap:4px}#karaokeDialog .ktabs button{font-size:13px;padding:7px 3px}#karaokeDialog .kstage{padding:10px;gap:8px}#karaokeDialog[data-full=true] .kbody{grid-template-rows:minmax(0,1fr)}#karaokeDialog .kadmin .kfields{grid-template-columns:1fr}}
 @media(max-height:500px) and (orientation:landscape){#karaokeDialog .klyrics{min-height:60px;gap:7px}#karaokeDialog .kcurrent{font-size:clamp(24px,5vw,52px)}#karaokeDialog .knext{font-size:clamp(18px,3vw,32px)}#karaokeDialog .kstage{padding:8px;gap:5px}}
 </style><div class="ktop"><header><h2>🎤 Karaoké familial</h2><div class="krow"><button id="kManage" type="button">Espace parents</button><button id="kClose" type="button">Fermer ✕</button></div></header>
 <nav class="ktabs" aria-label="Collections"></nav>
 <div class="kbody"><aside class="kbrowse"><label>Rechercher un titre ou un artiste<input id="kSearch" type="search" placeholder="Dalida, italien…" autocomplete="off"></label>
 <div class="krow" id="kFilters"></div><small id="kCount"></small><div class="kresults" id="kResults"></div><h3>Prochains titres</h3><div class="kqueue" id="kQueue"></div></aside>
 <section class="kstage" aria-label="Scène"><div class="kstageTop"><div><h3 id="kTitle">Choisis une chanson</h3><small id="kArtist">Prête pour chanter ensemble ?</small><small id="kCredit" hidden></small></div><div class="kstageTools"><div id="kSizeGroup" class="ksize" role="group" aria-label="Taille des paroles" hidden><button type="button" id="kSizeDown" aria-label="Réduire la taille des paroles">A−</button><output id="kSizeValue" aria-live="polite" title="Taille maximale souhaitée">100 %</output><button type="button" id="kSizeUp" aria-label="Agrandir les paroles">A+</button></div><button id="kFull" type="button">Plein écran</button></div></div>
 <div class="klyrics" id="kLyrics"><div id="kCurrent" class="kcurrent">🎙</div><div id="kNext" class="knext">Les chansons importées apparaîtront ici.</div></div>
 <video id="kVideo" playsinline preload="metadata" hidden></video><canvas id="kCDG" width="288" height="192" hidden></canvas>
 <div class="kcontrols"><div class="krow" id="kSources"></div><div class="kprogress"><input id="kSeek" type="range" min="0" max="1" value="0" step=".1" aria-label="Position dans la chanson" disabled><div class="ktime"><span id="kElapsed">0:00</span><span id="kDuration">0:00</span></div></div>
 <div class="krow"><button class="primary" type="button" id="kToggle" disabled>▶ Chanter</button><button type="button" id="kStop" disabled>■ Stop</button><button type="button" id="kSkip" disabled>Suivant »</button><button type="button" id="kReplay" disabled>↺ Début</button></div>
 <details id="kSoundSettings" open><summary>Réglages son et Bluetooth</summary><div class="kaudioSettings"><div class="krow"><label style="flex:1">Volume <output id="kVolumeText">50 %</output><input id="kVolume" type="range" min="0" max=".7" step=".05" value=".5" aria-label="Volume (maximum 70 %)"></label><label>Vitesse<select id="kRate"><option value=".75">0,75 ×</option><option value=".9">0,9 ×</option><option value="1" selected>Normale</option><option value="1.1">1,1 ×</option></select></label></div><details><summary>Synchronisation Bluetooth</summary><label>Décalage des paroles <output id="kOffsetText">0 ms</output><input id="kOffset" type="range" min="-1500" max="1500" step="50" value="0" aria-label="Décalage des paroles en millisecondes"></label><small>Valeur positive : les paroles s’affichent plus tard.</small></details></div></details></div>
 <p class="knotice" id="kStatus" role="status"></p></section></div></div>
 <section class="kadmin" hidden><div class="krow"><button id="kAdminClose" type="button">← Retour au karaoké</button><h2>Ajouter une chanson locale</h2></div>
 <!-- Android ignores unregistered LRC/CDG MIME extensions: let the system show all files, then validate them locally. -->
 <form id="kForm" novalidate><p>Choisissez vos fichiers karaoké obtenus légalement. Rien n'est téléchargé ni transmis. Conservez les fichiers originaux.</p><details id="kBulkPanel" open><summary>Importer plusieurs chansons à la fois</summary><p>Sélectionnez les fichiers MP4, ou les couples MP3 + LRC/CDG de même nom. Les artistes et les titres sont détectés automatiquement d’après les noms des fichiers. Modifiez-les uniquement si nécessaire.</p><label>Fichiers du lot<input id="kBulkFile" type="file" multiple></label><label>Collection du lot<select id="kBulkSection"><option value="enfant">Mon karaoké</option><option value="maman">Maman</option><option value="mamie">Mamie</option><option value="famille">Tous en famille</option></select></label><label>Artiste si absent du nom de fichier (facultatif)<input id="kBulkArtist" maxlength="160" placeholder="Traditionnel, par exemple"></label><label>Crédit commun au lot (facultatif)<input id="kBulkCredit" maxlength="500" placeholder="Source et licence, ex. RocketKaraoke • CC BY 4.0"></label><label><span><input id="kBulkShare" type="checkbox" checked> Disponible aussi dans « Tous en famille »</span></label><div id="kBulkPreview"></div><p class="knotice" id="kBulkStatus" role="status"></p><button class="primary" type="button" id="kBulkSave" disabled>Installer le lot</button></details><details id="kSinglePanel"><summary>Ajouter une seule chanson manuellement</summary><div class="kfields">
 <label>Artiste<input id="kImportArtist" required maxlength="160"></label><label>Titre<input id="kImportTitle" required maxlength="160"></label>
 <label>Collection<select id="kImportSection"><option value="enfant">Mon karaoké</option><option value="maman">Maman</option><option value="mamie">Mamie</option><option value="famille">Tous en famille</option></select></label>
 <label>Rayon (facultatif)<input id="kImportCollection" maxlength="80" placeholder="Dalida, Italie…"></label></div><label>Crédit / licence (facultatif)<input id="kImportCredit" maxlength="500" placeholder="Nom de l’arrangeur, source, licence"></label>
 <label>Format<select id="kFormat"><option value="lrc">Audio + paroles LRC</option><option value="cdg">Audio + CDG</option><option value="video">Vidéo karaoke MP4</option></select></label>
 <label id="kAudioLabel">Piste instrumentale (audio)<input id="kAudioFile" type="file" accept=".mp3,.m4a,.wav,.ogg,.opus,.aac,.flac,.webm"></label>
 <label id="kGuideLabel">Piste chantée facultative (audio de la même durée)<input id="kGuideFile" type="file" accept=".mp3,.m4a,.wav,.ogg,.opus,.aac,.flac,.webm"></label>
 <label id="kExistingLabel">Ou choisir la piste dans Ma musique<select id="kExisting"><option value="">Aucune</option></select></label>
 <label id="kTextLabel">Paroles synchronisées LRC<input id="kTextFile" type="file"></label>
 <label id="kCDGLabel" hidden>Graphismes CDG<input id="kCDGFile" type="file"></label>
 <label id="kVideoLabel" hidden>Vidéo MP4 avec paroles incrustées<input id="kVideoFile" type="file" accept=".mp4,video/mp4"></label>
 <label><span><input id="kFamilyShare" type="checkbox" checked> Disponible aussi dans « Tous en famille »</span></label>
 <button class="primary" type="submit" id="kSave">Enregistrer cette chanson</button><p class="knotice" id="kImportStatus" role="status"></p></details><h3>Chansons installées</h3><div id="kManageList"></div></form></section>`;
 document.body.append(dialog);ui=Object.fromEntries([...dialog.querySelectorAll('[id]')].map(n=>[n.id.slice(1).replace(/^./,s=>s.toLowerCase()),n]));
 ui.tab=dialog.querySelector('.ktabs');ui.browse=dialog.querySelector('.kbrowse');ui.body=dialog.querySelector('.kbody');ui.top=dialog.querySelector('.ktop');ui.admin=dialog.querySelector('.kadmin');
 ui.audio=new Audio();ui.audio.preload='metadata';ui.audio.volume=.5;ui.video.volume=.5;
 for(const media of [ui.audio,ui.video]){
  for(const name of ['loadedmetadata','durationchange','timeupdate','seeked','play','pause'])media.addEventListener(name,()=>{if(media===player()&&selected){updateClock();paint();if(name==='play')loop();if(name==='pause')cancelAnimationFrame(raf)}});
  media.addEventListener('ended',()=>{if(media===player()&&selected&&allowed()){cancelAnimationFrame(raf);updateClock();if(queue.length)next();else message('Bravo ! Choisissez votre prochaine chanson.')}});
  media.addEventListener('error',()=>{if(media===player()&&selected&&objectURL)message('Lecture impossible : vérifiez le format ou réimportez le fichier.')});
 }
 ui.close.onclick=close;ui.manage.onclick=()=>admin();ui.adminClose.onclick=leaveAdmin;
 ui.search.oninput=render;ui.full.onclick=()=>setFull(!full);ui.sizeDown.onclick=()=>setLyricScale(lyricScale-10);ui.sizeUp.onclick=()=>setLyricScale(lyricScale+10);ui.toggle.onclick=toggle;ui.stop.onclick=()=>{if(selected){player().pause();player().currentTime=0;paint(true)}};
 ui.replay.onclick=()=>{if(selected){player().currentTime=0;play()}};
 ui.skip.onclick=next;ui.seek.oninput=()=>{if(selected&&Number.isFinite(player().duration)){player().currentTime=+ui.seek.value;paint(true)}};
 ui.volume.oninput=()=>{const v=Math.min(volumeLimit,Math.max(0,+ui.volume.value));for(const m of [ui.audio,ui.video])m.volume=v;ui.volumeText.textContent=Math.round(v*100)+' %'};
 ui.rate.onchange=()=>{for(const m of [ui.audio,ui.video]){m.playbackRate=+ui.rate.value;m.preservesPitch=true}};
 ui.offset.oninput=()=>{lyricDelay=Math.max(-1500,Math.min(1500,+ui.offset.value));ui.offsetText.textContent=(lyricDelay>0?'+':'')+lyricDelay+' ms';try{if(owner!==null)localStorage.setItem('karaoke-v30-offset:'+owner,String(lyricDelay))}catch{}paint(true)};
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(scheduleFit).observe(ui.lyrics);window.addEventListener('resize',scheduleFit);ui.soundSettings.addEventListener('toggle',scheduleFit);
 ui.format.onchange=updateFormat;ui.form.onsubmit=importTrack;ui.bulkPanel.addEventListener('toggle',()=>{if(ui.bulkPanel.open)ui.singlePanel.open=false});ui.singlePanel.addEventListener('toggle',()=>{if(ui.singlePanel.open)ui.bulkPanel.open=false});ui.bulkFile.onchange=prepareBatch;ui.bulkSave.onclick=importBatch;ui.existing.onchange=()=>{const x=existing[+ui.existing.value];if(ui.existing.value!==''&&x){if(!ui.importArtist.value)ui.importArtist.value=x.artist||'';if(!ui.importTitle.value)ui.importTitle.value=x.title||x.file.name.replace(/\.[^.]+$/,'')}};
 // Android's document picker may trigger the ordinary profile lock.
 // Keep only an invisible, unsaved draft; the parent must reauthorize after return.
 for(const input of ui.form.querySelectorAll('input[type=file]')){
  input.addEventListener('click',()=>{if(authorized)pickerPending=true});
  for(const name of ['change','cancel'])input.addEventListener(name,()=>{pickerPending=false});
 }
 dialog.addEventListener('cancel',e=>{e.preventDefault();if(authorized)leaveAdmin();else if(full)setFull(false);else close()});dialog.addEventListener('close',()=>{if(!dialog.open)cleanup()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&dialog.open)suspend()});window.addEventListener('pagehide',close);
 new MutationObserver(()=>{if(dialog.open&&(!permitted(owner)||document.querySelector('#pinPanel')||document.querySelector('header')?.inert)&&!draftSuspended)suspend()}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['inert','style']});
}
function player(){return selected?.format==='video'?ui.video:ui.audio}
function setLyricScale(value,persist=true){
 lyricScale=Number.isFinite(value)?Math.max(50,Math.min(150,Math.round(value/10)*10)):100;
 ui.sizeValue.textContent=lyricScale+' %';ui.sizeDown.disabled=lyricScale<=50;ui.sizeUp.disabled=lyricScale>=150;
 if(persist&&owner!==null){try{localStorage.setItem('karaoke-v31-lyric-size:'+owner,String(lyricScale))}catch{}}
 scheduleFit();
}
function scheduleFit(){if(fitFrame)return;fitFrame=requestAnimationFrame(()=>{fitFrame=0;fitLyrics()})}
function fitLyrics(){
 if(!dialog?.open||ui.lyrics.hidden||ui.lyrics.clientWidth<10||ui.lyrics.clientHeight<10)return;
 const box=ui.lyrics,style=getComputedStyle(box),padding=parseFloat(style.paddingTop)+parseFloat(style.paddingBottom),available=box.clientHeight-padding;
 const gap=parseFloat(style.rowGap)||0,hasNext=!!ui.next.textContent.trim();
 const max=full?Math.min(86,Math.max(30,box.clientWidth*.069))*lyricScale/100:Math.min(68,Math.max(26,box.clientWidth*.09));
 // Fit the complete current AND next phrases; if an unusually long line cannot fit at 14 px, scroll from the beginning instead of centering clipped text.
 const fits=size=>{ui.current.style.fontSize=size+'px';ui.next.style.fontSize=Math.max(12,size*.63)+'px';const needed=ui.current.getBoundingClientRect().height+(hasNext?ui.next.getBoundingClientRect().height+gap:0);return needed<=available+1&&ui.current.scrollWidth<=ui.current.clientWidth+1&&(!hasNext||ui.next.scrollWidth<=ui.next.clientWidth+1)};
 const minimum=14;let low=minimum,high=Math.max(minimum,max),ok=fits(high);
 if(!ok){if(!fits(low)){box.classList.add('koverflow');box.scrollTop=0;return}for(let i=0;i<8;i++){const mid=(low+high)/2;if(fits(mid))low=mid;else high=mid}fits(Math.floor(low*10)/10)}
 box.classList.remove('koverflow');box.scrollTop=0;
}
function setFull(value){full=value;dialog.dataset.full=String(full);ui.full.textContent=full?'Quitter le plein écran':'Plein écran';ui.sizeGroup.hidden=!full||selected?.format==='video'||selected?.format==='cdg';ui.soundSettings.open=!full;scheduleFit()}
function clearPlayer(){
 ++epoch;cancelAnimationFrame(raf);
 for(const m of [ui.audio,ui.video]){m.pause();m.removeAttribute('src');m.load()}
 if(objectURL)URL.revokeObjectURL(objectURL);objectURL='';selected=null;source='';rows=[];cdg=null;cdgImage=null;lineIndex=-2;
 ui.video.hidden=ui.cDG.hidden=true;ui.lyrics.hidden=false;ui.current.textContent='🎙';ui.next.textContent='Choisissez un titre disponible.';ui.title.textContent='Choisis une chanson';ui.artist.textContent='';ui.credit.textContent='';ui.credit.hidden=true;ui.sources.replaceChildren();updateClock();scheduleFit();
}
function cleanup(){
 if(owner===null)return;
 clearPlayer();++session;owner=null;items=[];queue=[];favorites={};authorized=false;working=false;existing=[];batch=[];pickerPending=false;draftSuspended=false;ui.form.reset();ui.bulkPreview.replaceChildren();ui.bulkSave.disabled=true;ui.bulkStatus.textContent='';ui.admin.hidden=true;ui.top.hidden=false;setFull(false);onClose();
}
function close(){if(dialog?.open){dialog.close();cleanup()}}
function suspend(){
 if(!dialog?.open)return;
 if((authorized&&pickerPending)||draftSuspended){
  player().pause();authorized=false;draftSuspended=true;ui.admin.hidden=true;ui.top.hidden=false;
  message('Importation en attente : rouvrez Espace parents avec le code parent pour poursuivre.');
 }else close();
}
async function open(id,options={}){
 mount();if(dialog.open)return;
 owner=id;++session;permitted=options.permitted||(()=>false);onClose=options.onClose||(()=>{});localSongs=options.localSongs||asyncEmpty;
 if(!permitted(id)||document.hidden){owner=null;return}
 section='enfant';filter='ready';items=[];queue=[];favorites=readFav();let savedSize=100;try{savedSize=+(localStorage.getItem('karaoke-v31-lyric-size:'+id)||100)}catch{}setLyricScale(savedSize,false);lyricDelay=0;try{lyricDelay=Math.max(-1500,Math.min(1500,+localStorage.getItem('karaoke-v30-offset:'+id)||0))}catch{}ui.offset.value=lyricDelay;ui.offsetText.textContent=(lyricDelay>0?'+':'')+lyricDelay+' ms';ui.search.value='';ui.status.textContent='';ui.top.hidden=false;ui.admin.hidden=true;setFull(false);dialog.showModal();scheduleFit();
 const gate=++epoch;
 try{const tracks=await getTracks(id);if(allowed()&&owner===id&&epoch===gate){items=tracks;if(!items.length)filter='all';render();message(items.length?'':'Catalogue de suggestions : ajoutez vos fichiers avec le code parent.')}}catch{if(allowed())message('Le stockage local est indisponible.')}
 render();
}
async function asyncEmpty(){return []}
function fits(item){return item.section===section||(section==='famille'&&item.share)}
function suggestionFits(item){return item.section===section||(section==='famille'&&item.section!=='famille')}
function render(){
 if(!dialog?.open)return;
 ui.tab.replaceChildren(...C.sections.map(s=>{const b=button(labels[s],()=>{section=s;ui.search.value='';if(filter==='ready'&&!items.some(fits))filter='all';render()});b.setAttribute('aria-pressed',String(section===s));return b}));
 ui.filters.replaceChildren(...[['ready','Disponibles'],['fav','♥ Favoris'],['all','Catalogue']].map(([v,t])=>{const b=button(t,()=>{filter=v;render()});b.setAttribute('aria-pressed',String(filter===v));return b}));
 const query=C.normalize(ui.search.value),match=t=>!query||C.normalize([t.artist,t.title,t.collection].join(' ')).includes(query);
 const ready=items.filter(fits).filter(match),fav=new Set(favorites[section]||[]);
 const shown=filter==='fav'?ready.filter(t=>fav.has(t.id)):ready;
 const installed=new Set(items.filter(fits).map(t=>C.key(t.artist,t.title)));
 const wished=filter==='all'?catalogue.filter(suggestionFits).filter(match).filter(t=>!installed.has(C.key(t.artist,t.title))):[];
 ui.count.textContent=ready.length+' disponible(s)'+(filter==='all'?' · '+wished.length+' à ajouter':'');
 ui.results.replaceChildren();
 for(const t of shown){
  const row=el('div',null,'ksong'),info=el('div',null,'ktext');info.append(el('strong',t.title),el('small',t.artist+' · '+(t.collection||labels[t.section])));row.append(info);
  const controls=el('div',null,'krow'),like=button(fav.has(t.id)?'♥':'♡',()=>{if(!allowed())return;favorites[section]=fav.has(t.id)?(favorites[section]||[]).filter(x=>x!==t.id):[...(favorites[section]||[]),t.id];saveFav();render()});
  like.setAttribute('aria-label',(fav.has(t.id)?'Retirer des favoris : ':'Ajouter aux favoris : ')+t.title);controls.append(button('▶',()=>select(t,true),'primary'),like,button('＋',()=>{if(allowed()){queue.push(t.id);renderQueue();message('Ajouté : '+t.title)}}));row.append(controls);ui.results.append(row)
 }
 for(const t of wished){
  const row=el('div',null,'ksong'),info=el('div',null,'ktext');info.append(el('strong',t.title),el('small',t.artist+' · '+t.collection));row.append(info,button('À ajouter',()=>admin(t)));ui.results.append(row)
 }
 if(!shown.length&&!wished.length)ui.results.append(el('small',filter==='fav'?'Aucun favori dans cette collection.':'Aucune chanson disponible. Consulte le catalogue ou demande à un adulte.'));
 renderQueue();
}
function renderQueue(){ui.queue.replaceChildren();if(!queue.length)ui.queue.append(el('small','Aucun titre en attente.'));queue.forEach((id,i)=>{const t=items.find(t=>t.id===id);if(!t)return;const row=el('div',null,'krow');row.append(el('small',t.title+' · '+t.artist),button('Retirer',()=>{queue.splice(i,1);renderQueue()}));ui.queue.append(row)});ui.skip.disabled=!queue.length}
function updateClock(){const m=player(),duration=selected&&Number.isFinite(m.duration)?m.duration:0;ui.seek.max=duration||1;ui.seek.value=selected?m.currentTime||0:0;ui.seek.disabled=!duration;ui.elapsed.textContent=fmt(selected?m.currentTime:0);ui.duration.textContent=fmt(duration);ui.toggle.disabled=ui.stop.disabled=ui.replay.disabled=!selected;ui.toggle.textContent=!selected||m.paused?'▶ Chanter':'Ⅱ Pause'}
function renderLine(target,group,current,t){
 target.replaceChildren();
 for(const row of group){
  const div=el('div');div.dataset.voice=row.voice;
  if(row.voice)div.append(el('span',row.voice==='AB'?'Ensemble':row.voice==='A'?'Voix 1':'Voix 2','kvoice'));
  if(current&&row.words.length){for(const word of row.words){const span=el('span',word.text,word.at<=t?'sung':'pending');span.dataset.at=word.at;div.append(span)}}
  else div.append(document.createTextNode(row.text||'♪'));
  target.append(div);
 }
}
function paint(force=false){
 if(!selected)return;
 const t=(player().currentTime||0)-lyricDelay/1000;
 if(cdg&&cdgImage){if(cdg.seek(t)||force){cdg.rgba(cdgImage.data);ui.cDG.getContext('2d').putImageData(cdgImage,0,0)}return}
 if(selected.format!=='lrc')return;
 const ix=C.activeLine(rows,t);
 if(ix!==lineIndex||force){
  lineIndex=ix;let end=ix+1;while(ix>=0&&end<rows.length&&rows[end].at===rows[ix].at)end++;
  let nextEnd=end+1;while(nextEnd<rows.length&&rows[nextEnd].at===rows[end]?.at)nextEnd++;
  if(ix<0)ui.current.textContent='Prêts ?';else renderLine(ui.current,rows.slice(ix,end),true,t);
  renderLine(ui.next,rows.slice(Math.max(0,end),nextEnd),false,t);scheduleFit();
 }
 if(ix<0&&rows.length){const count='Départ dans '+Math.max(1,Math.ceil(rows[0].at-t))+'…';if(ui.current.textContent!==count){ui.current.textContent=count;scheduleFit()}}
 for(const word of ui.current.querySelectorAll('[data-at]'))word.className=+word.dataset.at<=t?'sung':'pending';
}
function loop(){cancelAnimationFrame(raf);const tick=()=>{if(!allowed()||!selected||player().paused)return;paint();updateClock();raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick)}
async function select(item,autoplay=false){
 if(!allowed())return;
 clearPlayer();selected=item;ui.title.textContent=item.title;ui.artist.textContent=item.artist;ui.credit.textContent=item.credit?'Crédit : '+item.credit:'';ui.credit.hidden=!item.credit;message('');
 ui.lyrics.hidden=item.format!=='lrc';ui.sizeGroup.hidden=!full||item.format!=='lrc';ui.cDG.hidden=item.format!=='cdg';ui.video.hidden=item.format!=='video';
 if(item.format==='lrc'){rows=item.rows||[];paint(true)}
 if(item.format==='cdg'){
  const gate=epoch;try{const decoder=new C.CDG(new Uint8Array(await item.cdg.arrayBuffer()));if(!allowed()||epoch!==gate||selected!==item)return;cdg=decoder;cdgImage=ui.cDG.getContext('2d').createImageData(288,192);paint(true)}catch{message('Fichier CDG illisible.');return}
 }
 setSource(item.instrumental?'instrumental':item.guide?'guide':'video',0,autoplay);
}
function setSource(name,time=0,autoplay=false){
 if(!allowed()||!selected)return;
 const m=player(),file=selected[name];if(!file)return;
 m.pause();m.removeAttribute('src');m.load();if(objectURL)URL.revokeObjectURL(objectURL);
 objectURL=URL.createObjectURL(file);source=name;m.src=objectURL;m.volume=Math.min(volumeLimit,+ui.volume.value);m.playbackRate=+ui.rate.value;m.preservesPitch=true;
 if(time>0){const url=objectURL;m.addEventListener('loadedmetadata',()=>{if(m.src===url)m.currentTime=Math.min(time,m.duration||time)},{once:true})}
 ui.sources.replaceChildren();
 for(const [k,l] of [['instrumental','Instrumental'],['guide','Avec voix'],['video','Vidéo']])if(selected[k]){const b=button(l,()=>{if(source!==k)setSource(k,m.currentTime,!m.paused)});b.setAttribute('aria-pressed',String(k===source));ui.sources.append(b)}
 ui.sources.dataset.single=String(ui.sources.children.length<=1);updateClock();scheduleFit();if(autoplay)play();
}
async function play(){if(!allowed()||!selected||!source)return;const m=player();try{await m.play();if(!allowed())m.pause();else loop()}catch{if(allowed())message('Touchez ▶ Chanter pour lancer la lecture. Si le problème persiste, vérifiez le fichier.')}}
function toggle(){if(!selected||!allowed())return;if(player().paused)play();else player().pause()}
function next(){while(queue.length){const id=queue.shift(),t=items.find(t=>t.id===id);if(t){renderQueue();select(t,true);return}}renderQueue()}
function updateFormat(){
 const f=ui.format.value;ui.audioLabel.hidden=ui.guideLabel.hidden=ui.existingLabel.hidden=f==='video';ui.textLabel.hidden=f!=='lrc';ui.cDGLabel.hidden=f!=='cdg';ui.videoLabel.hidden=f!=='video';
}
async function admin(suggestion){
 if(!allowed()||working||authorized)return;
 player().pause();const id=owner,turn=session;
 try{if(!await localFilms.authorize('Karaoké · Espace parents')||!allowed()||owner!==id||turn!==session)return}catch{message('Vérification parentale impossible.');return}
 authorized=true;pickerPending=false;
 if(!draftSuspended||suggestion){ui.form.reset();ui.bulkPanel.open=!suggestion;ui.singlePanel.open=!!suggestion;ui.importSection.value=suggestion?.section||section;ui.importArtist.value=suggestion?.artist||'';ui.importTitle.value=suggestion?.title||'';ui.importCollection.value=suggestion?.collection||'';ui.bulkSection.value=suggestion?.section||section;batch=[];ui.bulkPreview.replaceChildren();ui.bulkSave.disabled=true;ui.bulkStatus.textContent='';}
 ui.importStatus.textContent='';const keepExisting=draftSuspended&&!suggestion;draftSuspended=false;updateFormat();
 ui.top.hidden=true;ui.admin.hidden=false;renderManage();
 if(keepExisting)return;
 try{const list=await localSongs(id);if(!allowed()||!authorized||owner!==id||turn!==session)return;existing=list.filter(x=>C.validMedia(x.file,'audio'));ui.existing.replaceChildren(new Option('Aucune',''),...existing.map((x,i)=>new Option((x.artist?x.artist+' · ':'')+(x.title||x.file.name),String(i))))}catch{existing=[];ui.existing.replaceChildren(new Option('Indisponible',''))}
}
function leaveAdmin(){if(working)return;authorized=false;pickerPending=false;draftSuspended=false;existing=[];ui.existing.replaceChildren(new Option('Aucune',''));ui.form.reset();batch=[];ui.bulkPreview.replaceChildren();ui.bulkSave.disabled=true;ui.bulkStatus.textContent='';ui.admin.hidden=true;ui.top.hidden=false;render()}
function renderManage(){
 ui.manageList.replaceChildren();
 for(const item of items){const row=el('div',null,'ksong'),info=el('div',null,'ktext');info.append(el('strong',item.title),el('small',item.artist+' · '+labels[item.section]));row.append(info,button('Retirer',async()=>{if(!allowed()||!authorized||working||!confirm('Retirer ce titre du karaoké ? La bibliothèque musicale reste inchangée.'))return;working=true;const id=owner;try{await deleteTrack(item);if(allowed()&&id===owner){if(selected?.id===item.id)clearPlayer();items=items.filter(x=>x.id!==item.id);queue=queue.filter(x=>x!==item.id);for(const s of C.sections)favorites[s]=favorites[s].filter(x=>x!==item.id);saveFav();renderManage()}}catch{ui.importStatus.textContent='Suppression impossible.'}finally{working=false}}));ui.manageList.append(row)}
}
function prepareBatch(){
 if(working||(!authorized&&!draftSuspended))return;
 batch=[];ui.bulkPreview.replaceChildren();ui.bulkSave.disabled=true;
 try{
  const plan=C.planBatch([...ui.bulkFile.files]);
  for(const entry of plan.tracks){
   const row=el('div',null,'ksong'),info=el('div',null,'ktext'),fields=el('div',null,'kfields');
   info.append(el('strong',entry.stem),el('small',entry.format==='video'?'Vidéo MP4':entry.format==='lrc'?'Audio + paroles LRC':'Audio + CDG'));
   const artist=el('input'),title=el('input'),a=el('label','Artiste'),t=el('label','Titre');
   artist.type=title.type='text';artist.maxLength=title.maxLength=160;artist.value=entry.artist.slice(0,160);title.value=entry.title.slice(0,160);
   artist.placeholder='Artiste du lot si vide';a.append(artist);t.append(title);fields.append(a,t);info.append(fields);row.append(info);ui.bulkPreview.append(row);
   batch.push({entry,artist,title});
  }
  ui.bulkStatus.textContent=plan.tracks.length+' chanson(s) reconnue(s) · '+plan.errors.length+' groupe(s) ou fichier(s) écarté(s).'+(plan.errors.length?' '+plan.errors.slice(0,12).join(' ; '):'');
  ui.bulkSave.disabled=!batch.length;
 }catch(err){ui.bulkStatus.textContent=err.message||'Sélection impossible.'}
}
async function importBatch(){
 if(!allowed()||!authorized||working||!batch.length)return;
 const id=owner,turn=session,category=ui.bulkSection.value,credit=ui.bulkCredit.value.trim().slice(0,500),share=ui.bulkShare.checked,fallback=ui.bulkArtist.value.trim();
 if(!C.sections.includes(category))return;
 const jobs=batch.map(({entry,artist,title})=>({entry,artist:(artist.value.trim()||fallback).slice(0,160),title:title.value.trim().slice(0,160)}));
 if(jobs.some(j=>!j.artist||!j.title)){ui.bulkStatus.textContent='Renseignez le titre et l’artiste de chaque chanson, ou un artiste commun.';return}
 if(!confirm('Installer '+jobs.length+' chanson(s) dans « '+labels[category]+' » ? Les doublons seront ignorés.'))return;
 working=true;ui.bulkSave.disabled=ui.save.disabled=true;
 let added=0,skipped=0,errors=[];
 const live=()=>allowed()&&authorized&&owner===id&&session===turn;
 try{
  for(const {entry,artist,title} of jobs){
   if(!live())return;
   if(items.some(x=>x.section===category&&C.key(x.artist,x.title)===C.key(artist,title))){skipped++;continue}
   try{
    const item={owner:id,id:crypto.randomUUID(),title,artist,section:category,format:entry.format,collection:'',share,credit};
    item.key=id+'|'+item.id;
    if(entry.format==='video')item.video=entry.video;
    else{
     item.instrumental=entry.instrumental;
     if(entry.format==='cdg')item.cdg=entry.cdg;
     else{item.rows=C.parseLrc(await entry.lrc.text());if(!item.rows.some(r=>r.text))throw Error('Paroles horodatées absentes.')}
    }
    if(!live())return;
    await putTrack(item);
    if(!live())return;
    items.push(item);added++;
    ui.bulkStatus.textContent=added+' installé(s) · '+skipped+' doublon(s) · '+errors.length+' erreur(s)…';
   }catch(err){
    errors.push(title+' : '+(err?.name==='QuotaExceededError'?'stockage plein':err?.message||'import impossible'));
    if(err?.name==='QuotaExceededError')break;
   }
  }
  if(live()){
   renderManage();ui.bulkFile.value='';batch=[];ui.bulkPreview.replaceChildren();
   ui.bulkStatus.textContent=added+' installé(s) · '+skipped+' doublon(s) ignoré(s) · '+errors.length+' erreur(s).'+(errors.length?' '+errors.slice(0,12).join(' ; ')+' — les originaux sont conservés.':'');
  }
 }finally{if(session===turn){working=false;ui.save.disabled=false;ui.bulkSave.disabled=!batch.length}}
}
async function importTrack(e){
 e.preventDefault();if(!allowed()||!authorized||working||!ui.singlePanel.open)return;
 const id=owner,turn=session,title=ui.importTitle.value.trim(),artist=ui.importArtist.value.trim(),category=ui.importSection.value,format=ui.format.value;
 if(!title||!artist||!C.sections.includes(category)){ui.importStatus.textContent='Renseignez l’artiste et le titre.';return;}
 working=true;ui.save.disabled=true;ui.importStatus.textContent='Vérification des fichiers…';
 try{
  const collection=ui.importCollection.value.trim(),share=ui.familyShare.checked;
  const item={owner:id,title,artist,section:category,format,collection,share,credit:ui.importCredit.value.trim().slice(0,500)};
  if(format==='video'){
   item.video=ui.videoFile.files[0];if(!C.validMedia(item.video,'video'))throw Error('Choisissez une vidéo MP4 de moins de 1 Go.');
  }else{
   item.instrumental=ui.audioFile.files[0]||(ui.existing.value!==''?existing[+ui.existing.value]?.file:null)||null;
   item.guide=ui.guideFile.files[0]||null;
   if(!item.instrumental&&!item.guide)throw Error('Choisissez au moins une piste audio.');
   if((item.instrumental&&!C.validMedia(item.instrumental,'audio'))||(item.guide&&!C.validMedia(item.guide,'audio')))throw Error('Format audio non accepté ou fichier trop volumineux (300 Mo maximum).');
   if(format==='lrc'){
    const file=ui.textFile.files[0];if(!file||file.size>1024*1024||!/\.lrc$/i.test(file.name))throw Error('Choisissez un fichier .lrc (1 Mo maximum).');
    item.rows=C.parseLrc(await file.text());if(!item.rows.some(r=>r.text))throw Error('Aucune parole horodatée trouvée dans le LRC.');
   }else if(format==='cdg'){
    item.cdg=ui.cDGFile.files[0];if(!item.cdg||!item.cdg.size||item.cdg.size>20*1024*1024||!/\.cdg$/i.test(item.cdg.name)||item.cdg.size%24)throw Error('Choisissez un fichier CDG valide (20 Mo maximum).');
   }else throw Error('Format non reconnu.');
  }
  if(!allowed()||!authorized||id!==owner||turn!==session)return;
  const previous=items.find(x=>C.key(x.artist,x.title)===C.key(artist,title)&&x.section===category);
  if(previous&&!confirm('Remplacer la version déjà installée ?')){ui.importStatus.textContent='Import annulé.';return}
  item.id=previous?.id||crypto.randomUUID();item.key=id+'|'+item.id;
  ui.importStatus.textContent='Enregistrement local…';await putTrack(item);
  if(!allowed()||id!==owner||!authorized||turn!==session)return;
  items=[...items.filter(x=>x.id!==item.id),item];if(selected?.id===item.id)clearPlayer();ui.importStatus.textContent='Chanson ajoutée : '+title;renderManage();ui.form.reset();batch=[];ui.bulkPreview.replaceChildren();ui.bulkSave.disabled=true;ui.bulkStatus.textContent='';ui.importSection.value=category;ui.bulkSection.value=category;updateFormat();
 }catch(err){if(allowed()&&owner===id)ui.importStatus.textContent=err?.name==='QuotaExceededError'?'Stockage plein. Libérez de la place sans effacer les données du Carnet.':err?.message||'Import impossible.'}
 finally{if(turn===session){working=false;ui.save.disabled=false}}
}
return {open,close,suspend,active:()=>!!dialog?.open};
})();
