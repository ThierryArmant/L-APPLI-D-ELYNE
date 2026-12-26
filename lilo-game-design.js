/* V20 modern learning game presentation. All illustrations are baked into two local sprites.
   Images are decorative, never geographic evidence or an exercise answer. */
const liloGameDesign=(()=>{
 const geoIds=['fr-fleuves','fr-tracer','fr-rivieres','fr-villes','fr-regions','fr-departements','fr-monts','fr-mers','eu-pays','eu-capitales','eu-villes','eu-fleuves','eu-mers','mo-continents','mo-oceans','mo-capitales'];
 const indexById={
  'problemes':4,'outils':2,'geometrie':2,'h-frise':8,'h-periodes':7,'h-qui':7,'h-chateau':8,'h-siecles':8,'h-inventions':7,
  'p-molecules':11,'p-equations':11,'p-circuit':10,'p-etats':11,'p-conducteurs':10,'p-ph':11,'p-symboles':11,'p-energies':15,'p-temperatures':11,
  's-cellule':9,'s-corps':9,'s-fleur':9,'s-volcan':9,'s-planetes':9,'s-animaux':9,'s-petits':9,'s-regime':9,'s-tri':15,
  'f-natures':5,'f-phrases':5,'f-contraires':6,'f-synonymes':6,'f-homophones':5,'f-fonctions':5,'f-figures':6,'f-theatre':6,
  'm-fractions':1,'m-paires':1,'m-horloge':3,'m-lire':3,'m-minutes':3,'m-24h':3,'m-durees':3,'m-conv':3,
  'm-tables':0,'m-nombres':0,'m-cent':0,'m-droite':0,'m-comparer':0,'m-premiers':0,'m-relatifs':0,'m-puissances':0,'m-monnaie':4,'m-compte':4,'m-proportion':4,
  'm-angles':2,'m-rectangles':2,'m-symetrie':2,'m-ouvre':2,'m-regle':2,'m-rapporteur':2,'m-instruments':2,'m-geometrie':2,'m-pythagore':2,'m-unites':2,
  'm-priorites':4,'m-equations':4,'m-litteral':4,'x-couleurs':14,'x-instruments':14,'x-oeuvres':14,'x-droits':15,'x-numeros':15
 };
 const topicIndex={'s-cellule':0,'s-corps':1,'s-fleur':2,'s-volcan':3,'s-planetes':4,'s-animaux':5,'s-petits':6,'s-regime':7,'s-tri':8,'p-circuit':9,'p-conducteurs':9,'p-energies':10,'p-temperatures':11,'a-animaux':12,'a-nourriture':13,'a-maison':14,'a-phrases':15,'a-irreguliers':15,'a-pronoms':15,'e-mots':12};
 const subjectIndex={'Mathématiques':0,'Français':5,'Histoire':8,'Géographie':0,'Sciences':9,'Physique-chimie':11,'Anglais':12,'Espagnol':13,'Arts et musique':14,'Vivre ensemble':15};
 const accent={'Mathématiques':'#225bb2','Français':'#9a2c6e','Histoire':'#9a541e','Géographie':'#087b68','Sciences':'#227746','Physique-chimie':'#6143a4','Anglais':'#254eae','Espagnol':'#a44229','Arts et musique':'#813b91','Vivre ensemble':'#176d83'};
 function territory(id){return id?.startsWith('fr-')?'France':id?.startsWith('eu-')?'Europe':id?.startsWith('mo-')?'Monde':''}
 function groups(items){return ['France','Europe','Monde'].map(name=>({name,items:items.filter(j=>territory(j.id)===name)})).filter(g=>g.items.length)}
 function image(j){
  if(Object.hasOwn(topicIndex,j.id))return {file:'lilo-jeux-themes.webp',i:topicIndex[j.id]};
  const g=geoIds.indexOf(j.id);let i=g>=0?g:(indexById[j.id]??subjectIndex[j.mat]??4);
  const geography=g>=0||j.mat==='Géographie';if(j.id?.startsWith('outil:'))i=2;
  // Photographs never replace accurate maps; the generated administrative boundaries are not used.
  return {file:geography?'lilo-jeux-geo.webp':'lilo-jeux-matieres.webp',i};
 }
 function photoStyle(j){const {file,i}=image(j);return 'background-image:url('+file+');background-size:400% 400%;background-position:'+(i%4*100/3)+'% '+(Math.floor(i/4)*100/3)+'%;'}
 function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}
 function photo(j,cls='lg-photo'){const n=el('span',cls);n.style.cssText=photoStyle(j);n.setAttribute('aria-hidden','true');return n}
 function button(j,open,level=''){
  const b=el('button','lg-tile');b.type='button';b.onclick=open;b.dataset.jeu=j.id;b.style.setProperty('--game-accent',accent[j.mat]||'#225bb2');
  const label=el('span','lg-tile-body');label.append(el('strong','lg-tile-title',j.titre));if(level)label.append(el('small','lg-level',level));
  b.append(photo(j),label);return b
 }
 function theme(d,j={}){
  if(!d)return;d.classList.add('lg-design');d.style.setProperty('--game-accent',accent[j.mat]||'#225bb2');
 }
 function header(head,j,score){
  if(!head||!j)return;head.classList.add('lg-header');if(score)score.classList.add('lg-score');
  const art=photo(j,'lg-header-art'),where=territory(j.id);
  if(where){const title=el('div','lg-head-context');title.append(el('strong','',where),el('span','','Géographie'));head.insertBefore(art,score||head.lastChild);head.insertBefore(title,score||head.lastChild)}
  else head.insertBefore(art,score||head.lastChild)
 }
 function mount(){
  if(typeof document==='undefined'||document.getElementById('lilo-game-design-style'))return;
  const style=el('style');style.id='lilo-game-design-style';style.textContent=`
.lg-design{background:#f4f6fa!important;color:#17283c!important;font-family:system-ui,-apple-system,"Segoe UI",sans-serif!important;font-weight:550!important}
.lg-design button:focus-visible,.lg-tile:focus-visible{outline:3px solid #1770bd!important;outline-offset:3px}
.lg-menu{padding:18px clamp(14px,2.4vw,36px) 36px!important;max-width:1450px;margin:auto}
.lg-menu-head{padding-bottom:10px;border-bottom:1px solid #dfe5ec}
.lg-menu-filters{gap:7px!important;margin:16px 0 20px!important}
.lg-menu-filters button{border:1px solid #d6dfe8!important;border-radius:10px!important;box-shadow:none!important;font-weight:650!important;padding:0 12px!important;font-size:14px!important}
.lg-menu-filters button[aria-pressed=true]{background:#1b3658!important;color:white!important;border-color:#1b3658!important}
.lg-subject-title{font-size:clamp(21px,2.2vw,27px)!important;font-weight:750!important;letter-spacing:-.4px;margin:26px 0 13px!important}
.lg-territory{font-size:18px;font-weight:720;color:#263f55;margin:20px 0 10px;padding-left:9px;border-left:3px solid #087b68}
.lg-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(158px,100%),1fr));gap:13px;margin:0 0 12px}
.lg-tile{min-width:0!important;min-height:0!important;width:100%;border:1px solid #dfe5ec!important;border-radius:13px!important;overflow:hidden;padding:0!important;background:white!important;color:#17283c!important;box-shadow:0 2px 6px #203c6210!important;display:flex!important;flex-direction:column!important;text-align:left!important;align-items:stretch!important;justify-content:flex-start!important;gap:0!important;cursor:pointer}
.lg-tile:hover{border-color:var(--game-accent)!important;box-shadow:0 4px 14px #203c621c!important}
.lg-photo{width:100%;aspect-ratio:16/9;display:block;background-color:#dbe5ed;flex-shrink:0;border-bottom:3px solid var(--game-accent,#225bb2)}
.lg-tile-body{display:flex;padding:10px 11px 12px;gap:6px;min-height:65px;flex-direction:column;justify-content:center;flex:1}
.lg-tile-title{font-size:clamp(15px,1.65vw,18px);font-weight:720;line-height:1.26;overflow-wrap:anywhere}
.lg-level{font-size:12px;color:#425875;font-weight:650}
.lg-header{background:#fff!important;color:#17283c!important;box-shadow:none!important;border-bottom:1px solid #dce5ed!important;border-top:4px solid var(--game-accent,#225bb2)!important;gap:8px!important;box-sizing:border-box}
.lg-header button{background:#eff3f8!important;color:#17283c!important;border:1px solid #dee5ec!important;box-shadow:none!important;border-radius:10px!important;font-size:15px!important;min-height:44px!important;padding:0 12px!important}
.lg-header .lg-score{font-size:clamp(15px,2vw,20px)!important;letter-spacing:-.25px;color:#17283c!important}
.lg-header-art{display:block;width:60px;height:34px;border-radius:7px;flex-shrink:0}
.lg-head-context{display:flex;flex-direction:column;flex-shrink:0;padding:0 4px;line-height:1.1}
.lg-head-context strong{font-size:15px;font-weight:750;color:#087b68}.lg-head-context span{font-size:11px;color:#455972}
.lg-workspace{background:#f4f6fa!important;gap:16px!important;padding:clamp(10px,2vw,20px)!important}
.lg-footer{background:#fff!important;border-top:1px solid #dce5ed!important;box-shadow:0 -4px 14px #18345308!important;padding:12px 16px 15px!important}
.lg-footer button,.lg-design .panneau button,.lg-design.liloOutils button,.lg-design.liloGeo button,.lg-design.liloProblemes button{border-radius:11px!important;box-shadow:none!important}
.lg-feedback{font-size:clamp(16px,1.8vw,19px)!important;line-height:1.4!important;font-weight:620!important}
.lg-sort-box{border-width:1px!important;border-top-width:4px!important;border-radius:14px!important;box-shadow:0 2px 6px #25405b0b!important}
.lg-pair{border:1px solid #cfdbe6!important;box-shadow:0 3px 8px #1834530d!important;border-radius:12px!important}
.lg-sort-box:active,.lg-pair:active{outline:2px solid var(--game-accent);outline-offset:1px}
.lg-card-word{border-radius:10px!important;box-shadow:0 3px 9px #162b4620!important;font-weight:720!important}
.lg-design .panneau{border:1px solid #c9d6df!important;border-radius:12px!important;box-shadow:0 5px 16px #16334818!important}
.lg-design.liloCartes .etiquette{background:#fff!important;color:#16344d!important;border:2px solid #087b68!important;border-radius:10px!important;box-shadow:none!important}
.lh-game .lg-home-art{display:block;width:70px;height:40px;border-radius:8px;flex-shrink:0}
@media(max-width:620px){.lg-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.lg-header-art{display:none}.lg-head-context span{display:none}.lg-header button{padding:0 8px!important}.lg-header .lg-score{white-space:normal!important}.lg-tile-body{min-height:58px}.lh-game .lg-home-art{width:52px;height:30px}}
@media(prefers-reduced-motion:reduce){.lg-tile{transition:none!important}}
`;document.head.append(style)
 }
 // Style only when a real browser is running.
 if(typeof document!=='undefined'&&document.head)mount();
 return {image,photoStyle,photo,button,territory,groups,theme,header,mount}
})();
