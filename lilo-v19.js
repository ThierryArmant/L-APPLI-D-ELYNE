/* V19: shared game controls and offline encyclopedia with parental switch. */
const liloV19=(()=>{
 const key='lilo.vikidia.enabled.v1',selector='.liloCartes[open],.liloJeux[open]';
 const active=()=>document.querySelector(selector),last=new WeakMap();let loading=null,enabled=false;
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const preference=()=>{try{return localStorage.getItem(key)!=='0'}catch{return false}};
 const remember=v=>{try{localStorage.setItem(key,v?'1':'0');return true}catch{return false}};
 async function start(){if(!preference()||typeof liloVikidia==='undefined')return false;if(liloVikidia.actif())return true;if(loading)return loading;enabled=true;loading=(async()=>{try{const ok=await liloVikidia.installer('vikidia-fiches.json');if(!enabled||!preference())liloVikidia.couper();return !!ok&&enabled&&preference()}catch{return false}finally{loading=null}})();return loading}
 async function parents(){if(!await localFilms.authorize('Bibliothèque Vikidia · Espace parents'))return;const d=document.createElement('dialog');d.innerHTML='<h2>Bibliothèque documentaire locale</h2><p>Vikidia, CC BY-SA 3.0. Articles filtrés automatiquement : certains contenus peuvent nécessiter une vérification parentale. Aucun compte, micro ou accès Internet.</p><p role="status" data-status></p><label><input type="checkbox" data-enable> Activer les articles Vikidia</label><p><button type="button" data-close>Fermer</button></p>';const c=d.querySelector('[data-enable]'),status=d.querySelector('[data-status]');let closed=false;
  const refresh=()=>{if(closed)return;c.checked=preference();status.textContent=liloVikidia.actif()?liloVikidia.taille()+' articles chargés en mémoire.':'Bibliothèque non chargée.'};
  c.onchange=async()=>{c.disabled=true;const wanted=c.checked;if(!remember(wanted)){status.textContent='Préférence non enregistrée.';c.checked=!wanted;c.disabled=false;return}if(!wanted){enabled=false;liloVikidia.couper();refresh()}else{status.textContent='Chargement local…';if(!await start()){remember(false);liloVikidia.couper();status.textContent='Chargement impossible. Bibliothèque désactivée.';c.checked=false}else refresh()}c.disabled=false};
  d.querySelector('[data-close]').onclick=()=>d.close();d.addEventListener('close',()=>{closed=true;d.remove()});document.body.append(d);refresh();d.showModal()}
 function home(route='primary'){if(typeof liloHomeV20!=='undefined')return liloHomeV20.games(route);if(typeof liloJeux==='undefined')return '';return '<section><h2>Mes jeux et découvertes</h2><div class="grid">'+liloJeux.accueil().map(t=>'<button class="tile" style="background:'+esc(/^#[0-9a-f]{6}$/i.test(t.couleur)?t.couleur:'#1d2145')+';color:white;min-height:84px" onclick="liloV19.open('+esc(JSON.stringify(t.id))+')"><b>'+esc(t.ic)+' '+esc(t.titre)+'</b></button>').join('')+'</div></section>'}
 function open(id){if(typeof liloJeux!=='undefined'&&typeof id==='string'){try{close();liloJeux.ouvrir(id);return !!active()}catch(e){close();return false}}return false}
 // Reconnaissance de secours limitée aux demandes de jeu, sans inventer d'action.
 const normalizeGame=v=>String(v||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/[^a-z0-9]+/g,' ').trim();
 function gameId(text){if(typeof liloJeux==='undefined')return null;const original=liloJeux.demande(text);if(original)return original;
  const q=normalizeGame(text).replace(/^(?:(?:bonjour|salut|coucou|lilo|lilou|l ilot|alors)\s+)+/,'').replace(/(?:\s+(?:s il te plait|s il vous plait|stp|lilo|merci))+$/,'').trim();
  const cleaned=liloJeux.demande(q);if(cleaned)return cleaned;
  const m=q.match(/^(?:(?:je veux|je voudrais|j aimerais|on peut|on va|viens on|lance|ouvre|montre moi|fais moi) (?:bien )?(?:faire )?|)(?:jouer|joue|jouons|un jeu|le jeu|des jeux|les jeux|jeu|jeux)(?: (?:a|au|aux|avec|en|sur|de|du|des|d|l|le|la|les|un|une))* (.+)$/);
  if(!m)return null;const subject=m[1].trim();
  if(/^(?:le )?(?:compte|conte|comte|con te) (?:est|et|es|e) (?:bon|bonne)$/.test(subject)&&liloJeux.jeu('m-compte'))return 'm-compte';
  const direct=liloJeux.demande('jouer au '+subject);if(direct)return direct;
  const candidates=[...liloJeux.jeux(),...(typeof liloCartes!=='undefined'?liloCartes.jeux():[])].filter(x=>x?.id&&x?.titre);
  const title=v=>normalizeGame(v).replace(/^(?:le|la|les|un|une|l) /,'');
  const hits=candidates.filter(x=>title(x.titre)===title(subject));return hits.length===1?hits[0].id:null
 }
 function close(){if(typeof liloJeux!=='undefined')liloJeux.fermer();if(typeof liloCartes!=='undefined')liloCartes.fermer()}
 function rememberSpeech(text){const d=active();if(d)last.set(d,String(text||'').slice(0,500));return !!d}
 const repeat=()=>{const d=active();return d&&(last.get(d)||liloJeux.consigne()||'Choisis ton jeu.');};
 function bind({permitted,speak,talk,stop,schedule,onClose}){let previous=null;const sync=()=>{const d=active(),newGame=!!d&&d!==previous;if(previous&&!d){onClose?.();schedule()}previous=d;if(!d||!permitted())return;const container=d.firstElementChild;if(!container||container.querySelector('[data-lilo-game]'))return;const bar=document.createElement('div');bar.dataset.liloGame='';bar.style.cssText='display:flex;align-items:center;justify-content:center;gap:6px;flex-wrap:wrap;flex-shrink:0;padding:4px;background:#edf6ff;color:#15293e';const status=document.createElement('span');status.textContent='Lilo';bar.append(status);for(const [label,action] of [['🎙 Parler',talk],['🔊 Réécouter',()=>speak(repeat())],['■ Arrêter',stop]]){const b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='min-height:40px;padding:4px 12px';b.onclick=()=>{if(permitted())action()};bar.append(b)}container.prepend(bar);if(newGame&&!last.has(d)){last.set(d,'Choisis ton jeu.');speak('Choisis ton jeu.')}else schedule()};const o=new MutationObserver(sync);o.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});sync()}
 return {active,home,open,gameId,close,parents,start,rememberSpeech,repeat,bind};
})();
