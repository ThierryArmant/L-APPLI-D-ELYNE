/* V20 — accueil jeu, découverte, leçons. Aucun nouveau stockage ni accès réseau. */
const liloHomeV20=(()=>{
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const categories=[
  ['Mathématiques','🧮','Défis maths','Calcul, logique et problèmes','#e9f4d0','#295014'],
  ['Géographie','🌍','Exploratrice du monde','Cartes, pays et capitales','#dbefff','#154579'],
  ['Histoire','🏰','Voyages dans le temps','Personnages, dates, civilisations','#ffebce','#764115'],
  ['Sciences','🔬','Secrets des sciences','Nature, corps humain et espace','#d7f5e8','#175849'],
  ['Français','✍️','Aventures des mots','Grammaire, conjugaison et vocabulaire','#f0e2ff','#59348b'],
  ['Anglais','🇬🇧','Je joue en anglais','Mots et expressions','#dfe9ff','#304c89'],
  ['Espagnol','🇪🇸','Je joue en espagnol','Mots et expressions','#ffe6d9','#983f20'],
  ['Physique-chimie','🧪','Laboratoire','Expériences et phénomènes','#dce9f5','#34536e'],
  ['Arts et musique','🎨','Arts et musique','Création, sons et couleurs','#fce4ec','#7f3455'],
  ['Vivre ensemble','🤝','Vivre ensemble','Citoyenneté et respect','#e7e5fc','#4b428d']
 ];
 const suggestions=[['🪐','Les planètes','Explique-moi les planètes'],['🏛️','Les aqueducs','C’est quoi un aqueduc ?'],['🌋','Les volcans','Explique-moi les volcans'],['🦕','Les dinosaures','Explique-moi les dinosaures']];
 const attr=v=>esc(JSON.stringify(v));
 const gameButton=(cat,route)=>{const [mat,icon,title,sub,bg,fg]=cat;return '<button type="button" class="lh-game" style="--lh-bg:'+bg+';--lh-fg:'+fg+'" onclick="liloHomeV20.play('+attr('menu:'+mat)+','+attr(route)+')"><span class="lh-icon lg-home-art" aria-hidden="true" style="'+(typeof liloGameDesign!=='undefined'?liloGameDesign.photoStyle({mat}):'')+'"></span><span><b>'+esc(title)+'</b><small>'+esc(sub)+'</small></span><span class="lh-arrow" aria-hidden="true">›</span></button>'};
 function games(route='primary'){
  const available=new Set(typeof liloJeux!=='undefined'?liloJeux.jeux().map(x=>x.mat):[]);
  if(typeof liloCartes!=='undefined'&&liloCartes.jeux().length)available.add('Géographie');
  const list=categories.filter(c=>available.has(c[0]));
  const main=list.filter(c=>c[0]!=='Physique-chimie'||route==='college');
  const extra=list.filter(c=>!main.includes(c));
  return '<section class="lh-section lh-games" id="lh-games" aria-labelledby="lh-games-title"><div class="lh-heading"><h2 id="lh-games-title">J’apprends en jouant</h2><button type="button" class="lh-all" onclick="liloHomeV20.play(\'menu\','+attr(route)+')">Tous les jeux ›</button></div><div class="lh-grid">'+main.map(c=>gameButton(c,route)).join('')+'</div>'+(extra.length?'<details class="lh-more"><summary>Autres découvertes</summary><div class="lh-grid">'+extra.map(c=>gameButton(c,route)).join('')+'</div></details>':'')+'</section>';
 }
 function explore(route){
  return '<section class="lh-section lh-explore" id="lh-explore" aria-labelledby="lh-explore-title"><div class="lh-explore-content"><h2 id="lh-explore-title">J’explore le monde</h2><p>Une question ? Lilo cherche dans ses connaissances et dans Vikidia, sans Internet.</p><form class="lh-search" onsubmit="liloHomeV20.submit(event,'+attr(route)+')"><label class="lh-sr" for="lh-question">Ta question à Lilo</label><input id="lh-question" autocomplete="off" maxlength="160" placeholder="Pourquoi Saturne a des anneaux ?" required><button type="submit">Demander à Lilo</button></form><div class="lh-suggestions">'+suggestions.map(([ic,label,q])=>'<button type="button" onclick="liloHomeV20.ask('+attr(q)+','+attr(route)+')">'+ic+' '+esc(label)+'</button>').join('')+'</div></div><img class="lh-planet" src="lilo-saturne.webp" alt="Saturne et ses anneaux" loading="lazy"></section>'+album();
 }
 // Accès direct à l'album : on feuillette, sans poser de question.
 const albumThemes=[['🦖','Dinosaures'],['🦊','Animaux'],['🪐','Planètes et espace'],['🌋','Terre, mer et ciel'],['🗼','Monuments et merveilles'],['🌍','Pays du monde'],['👑','Rois de France'],['🌟','Personnages célèbres'],['🎨','Arts']];
 function album(){
  if(typeof liloAlbum==='undefined')return '';
  return '<section class="lh-section lh-album" id="lh-album" aria-labelledby="lh-album-title"><div class="lh-heading"><h2 id="lh-album-title">Je me promène dans l’album</h2><button type="button" class="lh-all" onclick="liloAlbum.ouvrir()">Tout l’album ›</button></div><div class="lh-suggestions"><button type="button" onclick="liloAlbum.surprise()">🎲 Surprise</button><button type="button" onclick="liloLivret.ouvrir()">📚 Livrets d’images</button>'+albumThemes.map(([ic,n])=>'<button type="button" onclick="liloAlbum.ouvrir('+attr(n)+')">'+ic+' '+esc(n)+'</button>').join('')+'</div></section>';
 }
 function play(id,route){if(route==='college')return collegeTess.game(id);return leisure.game(id)}
 function ask(text,route){const q=String(text||'').trim().slice(0,160);if(!q)return;return route==='college'?collegeTess.ask(q):leisure.ask(q)}
 function submit(event,route){event.preventDefault();const q=event.currentTarget.querySelector('input');if(q?.value.trim())ask(q.value,route)}
 function foundations(route){
 const items=[['+','Addition','addition'],['−','Soustraction','soustraction'],['×','Multiplication','multiplication'],['÷','Division','division'],['✦','Tables','tables']];
 return '<div class="lh-foundations"><h3>Mes fondamentaux</h3><div class="lh-found-grid">'+items.map(([symbol,label,key],i)=>{const action=route==='college'?"primary('calcul-"+key+"')":i===4?'leisure.tablesPage()':'start(0,'+i+',0)';return '<button type="button" onclick="'+esc(action)+'"><b aria-hidden="true">'+symbol+'</b>'+label+'</button>'}).join('')+'</div></div>';
 }
 function lessons(route,cards){return '<section class="lh-section lh-lessons" id="subjects" aria-labelledby="lh-lessons-title"><h2 id="lh-lessons-title">Je travaille mes leçons</h2>'+foundations(route)+'<div class="grid">'+cards+'</div></section>'}
 // Les quatre univers partagent le même sélecteur. Aucun état de navigation persisté.
 const worldList=[
  ['lessons','Je travaille mes leçons','0% 0%','#67518c'],
  ['explore','J’explore le monde','100% 0%','#225a84'],
  ['games','J’apprends en jouant','0% 100%','#376c58'],
  ['personal','Mon espace personnel','100% 100%','#8f456e']
 ];
 function personal(route,journalAvailable=true){
  const college=route==='college',primaryAction=key=>"primary('"+key+"')";
  const links=[
   ...(journalAvailable?[['🔒','Mon journal secret',college?primaryAction('journal'):'openPrivateJournal()']]:[]),
   ['🎤','Mon karaoké',college?primaryAction('karaoke'):'openKaraoke()'],
   ['♫','Ma musique',college?primaryAction('musique'):'leisure.open()'],
   ['📚','Mes lectures plaisir',college?primaryAction('lectures'):'readingLibrary()'],
   ['🏆','Mes récompenses',college?primaryAction('recompenses'):'album()'],
   ['▥','Suivi de mes progrès',college?'progressPage()':'stats()']
  ];
  return '<section class="lh-personal lh-section" aria-label="Mon espace personnel"><h2>Mon espace personnel</h2><div class="lh-personal-grid">'+links.map(([icon,label,action])=>'<button type="button" class="lh-personal-action" onclick="'+esc(action)+'"><span aria-hidden="true">'+icon+'</span><b>'+esc(label)+'</b></button>').join('')+'</div></section>';
 }
 function worlds(route,cards,{lessonsExtra='',journalAvailable=true}={}){
  const content={lessons:lessons(route,cards)+lessonsExtra,explore:explore(route),games:games(route),personal:personal(route,journalAvailable)};
  return '<section class="lh-worlds" aria-label="Mes quatre univers"><div class="lh-world-grid" role="group" aria-label="Choisir un univers">'+worldList.map(([id,label,pos,color])=>'<button type="button" id="lh-world-'+id+'" class="lh-world-card" aria-expanded="false" aria-controls="lh-panel-'+id+'" style="--lh-pos:'+pos+';--lh-color:'+color+'" onclick="liloHomeV20.toggle('+attr(id)+')"><span class="lh-world-art" aria-hidden="true"></span><span class="lh-world-label">'+esc(label)+'<span class="lh-world-chevron" aria-hidden="true"></span></span></button>').join('')+'</div>'+worldList.map(([id])=>'<div class="lh-worldpanel" id="lh-panel-'+id+'" role="region" aria-labelledby="lh-world-'+id+'" hidden>'+content[id]+'</div>').join('')+'</section>';
 }
 function expand(id){
  // null ferme tout. L'état du bouton est la seule source de vérité.
  if(id!==null&&!worldList.some(w=>w[0]===id))return false;
  const root=document.querySelector('.lh-worlds');if(!root)return false;
  for(const [key] of worldList){
   const b=root.querySelector('#lh-world-'+key),p=root.querySelector('#lh-panel-'+key);if(!b||!p)continue;
   const open=key===id;b.setAttribute('aria-expanded',String(open));p.hidden=!open;
  }
  return true;
 }
 function toggle(id){
  const b=document.getElementById('lh-world-'+id);if(!b)return false;
  return expand(b.getAttribute('aria-expanded')==='true'?null:id);
 }
 // Maintenir l'API historique appelée par les tests ou les anciennes pages.
 function shortcuts(route){
  return personal(route,false);
 }
 function styles(){return '<style id="liloHomeV20-style">'+
 '.lh-section{margin:18px 0;padding:16px;border-radius:20px;background:#fff;color:#172e42;border:1px solid #dfe7ef;box-shadow:0 6px 16px #223d580b}.lh-section h2{color:#172e42;margin:0 0 12px;font-size:clamp(22px,2.7vw,30px);letter-spacing:-.4px}.lh-section h3{margin:0 0 10px;font-size:18px}.lh-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:12px}.lh-heading h2{margin:0}.lh-games{border-top:5px solid #278968}.lh-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.lh-game{position:relative;display:flex;align-items:center;gap:10px;justify-content:flex-start;text-align:left;width:100%;min-height:88px;padding:12px!important;background:var(--lh-bg)!important;color:var(--lh-fg)!important;border:1px solid #0000000c!important;border-radius:15px!important;line-height:1.25;box-shadow:none}.lh-game b,.lh-game small{display:block;color:inherit}.lh-game b{font-size:clamp(16px,1.8vw,20px);font-weight:800}.lh-game small{font-size:13px;font-weight:600;margin-top:5px;line-height:1.3}.lh-game .lh-icon{font-size:29px;flex-shrink:0}.lh-arrow{font-size:24px;margin-left:auto;opacity:.65}.lh-game:focus-visible,.lh-section button:focus-visible,.lh-shortcuts button:focus-visible{outline:3px solid #283f91;outline-offset:3px}.lh-all{background:#e2f5e9!important;color:#15553b!important;border-radius:12px!important;min-height:42px;font-weight:750}.lh-more{margin-top:12px;color:#294659}.lh-more summary{cursor:pointer;padding:9px;font-weight:700}.lh-explore{border-top:5px solid #2e7eb7;display:flex;align-items:center;gap:18px;background:#eaf4ff}.lh-explore-content{min-width:0;flex:1}.lh-explore p{font-size:15px;margin:0 0 12px;color:#2d4d69}.lh-search{display:flex;gap:8px;align-items:stretch;flex-wrap:wrap}.lh-search input{flex:1;min-width:180px;padding:12px;border-radius:12px;border:1px solid #94b5d3;background:#fff;color:#15293e;font:inherit}.lh-search button{background:#235a90!important;color:#fff!important;min-height:44px;border-radius:12px!important}.lh-suggestions,.lh-shortcuts{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.lh-suggestions button,.lh-shortcuts button{background:#fff!important;color:#254362!important;min-height:44px;font-weight:700;border-radius:10px!important}.lh-planet{width:128px;height:128px;object-fit:cover;border-radius:18px;flex-shrink:0}.lh-lessons{border-top:5px solid #8658c2}.lh-foundations{border-radius:14px;background:#fff3d3;padding:12px;margin:0 0 14px}.lh-found-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}.lh-found-grid button{display:flex;flex-direction:column;align-items:center;min-height:70px;font-size:14px;padding:7px;background:#fff!important;color:#6b4012!important;border:1px solid #e8c77d!important}.lh-found-grid button b{font-size:22px;line-height:1}.lh-sr{position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap}.lh-shortcuts{margin:14px 0}.lh-hero{padding:10px 18px!important;min-height:0!important;margin:0 0 12px!important}.lh-hero>div:first-child{padding:10px!important}.lh-hero .heroPortrait{width:84px!important;margin:0 auto!important;flex-shrink:0}.lh-hero h1{font-size:clamp(25px,3vw,34px);margin:3px 0 5px}.lh-hero p{margin:4px 0}.lh-hero img,.lh-hero .scene{max-height:100px!important;width:auto!important;object-fit:contain}.lh-class{margin-top:16px;padding:12px!important}.lh-class h2{font-size:20px;margin:0 0 8px}.lh-class button{min-height:44px}@media(max-width:850px){.lh-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.lh-game .lh-icon{font-size:25px}.lh-planet{width:100px;height:100px}}@media(max-width:490px){.lh-grid{grid-template-columns:1fr}.lh-found-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.lh-planet{display:none}.lh-hero{display:flex!important;flex-direction:row!important;align-items:center;justify-content:space-between}.lh-section{padding:12px}.lh-search button{width:100%}}'+
 '.lh-worlds{margin:10px 0 0}.lh-world-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.lh-worlds .lh-world-card{position:relative;display:block;width:100%;min-width:0;min-height:110px;aspect-ratio:3/2;overflow:hidden;padding:0!important;margin:0!important;border:2px solid transparent!important;border-radius:17px!important;color:white!important;background:var(--lh-color)!important;box-shadow:0 3px 8px #2c22411e;transform:none!important;text-align:left}.lh-world-art{position:absolute;inset:0;background-image:url(lilo-univers-v30.webp);background-size:200% 200%;background-position:var(--lh-pos);background-repeat:no-repeat;filter:saturate(.98)}.lh-world-label{position:absolute;inset:auto 0 0;display:flex;align-items:flex-end;justify-content:space-between;gap:7px;min-height:48%;padding:20px 11px 11px;background:linear-gradient(transparent,#101225e8);color:#fff;font-size:clamp(15px,1.65vw,20px);font-weight:800;line-height:1.15;text-shadow:0 1px 3px #000;white-space:normal}.lh-world-chevron{width:9px;height:9px;min-width:9px;margin:0 2px 6px 0;border-right:2px solid white;border-bottom:2px solid white;transform:rotate(45deg);transition:transform .15s}.lh-world-card[aria-expanded=true]{outline:3px solid #9a6cdc;outline-offset:2px}.lh-world-card[aria-expanded=true] .lh-world-chevron{transform:rotate(225deg);margin-bottom:2px}.lh-world-card:focus-visible{outline:3px solid #292371;outline-offset:3px}.lh-worldpanel[hidden]{display:none!important}.lh-worldpanel{min-width:0;margin-top:12px}.lh-worldpanel .lh-section{margin:0 0 10px}.lh-worldpanel .lh-class{margin-top:10px}.lh-personal{border:1px solid #d6c6ed;border-top:4px solid #a172d1;background:#fffafe}.lh-personal h2{color:#4b286d}.lh-personal-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}.lh-worlds .lh-personal-action{display:flex;align-items:center;gap:12px;min-height:58px;padding:10px 12px!important;margin:0!important;border:1px solid #dac9f0!important;border-radius:12px!important;background:#f6f0fc!important;color:#4b286d!important;white-space:normal;line-height:1.22;text-align:left;transform:none!important}.lh-personal-action span{font-size:23px;flex-shrink:0}.lh-personal-action b{font-size:clamp(14px,1.6vw,18px)}.lh-lesson-links{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}.lh-lesson-links button{min-height:44px;background:white!important;color:#453070!important;border:1px solid #dcd1ee}.lh-worldpanel .lh-class h2{margin-bottom:6px}@media(orientation:portrait),(max-width:680px){.lh-world-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.lh-worlds .lh-world-card{max-height:180px}.lh-world-label{font-size:clamp(15px,2.7vw,20px)}.lh-personal-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:350px){.lh-personal-action{gap:6px!important;padding:7px!important}.lh-personal-action span{font-size:18px}.lh-world-label{padding:17px 7px 8px}}@media(prefers-reduced-motion:reduce){.lh-world-chevron{transition:none}}'+
  '</style>'}
 function showKnowledge(host,res){
  stitchKnowledge.show(host,res);
  if(!host||!res?.card||res.quiz||res.reserve)return;
  const spec=typeof liloVisuals!=='undefined'&&liloVisuals.forCard(res.card);
  if(spec?.asset==='aqueduc'){
   const panel=document.createElement('div');host.prepend(panel);
   if(liloVisuals.render(panel,spec))host.hidden=false;else panel.remove();
  }
  if((res.vikidia||res.card.s==='Vikidia')&&!host.querySelector('[data-vikidia]')){
   const article=document.createElement('article');article.style.cssText='padding:14px;border:1px solid #bdd5eb;border-radius:12px;background:#eff7ff;color:#1b3653;margin:10px 0';
   const title=document.createElement('h3');title.textContent=res.card.title||'Découverte';
   const source=document.createElement('small');source.textContent='Source : '+(res.card.src||'Vikidia · CC BY-SA 3.0');
   const body=document.createElement('p');body.textContent=String(res.text||'').slice(0,1200);
   article.append(title,body,source);host.append(article);host.hidden=false;
  }
 }
 return {games,explore,lessons,personal,worlds,expand,toggle,shortcuts,styles,ask,submit,play,showKnowledge};
})();
