/* Organisation des ateliers existants. Ne modifie ni leurs identifiants
   ni leurs règles d'évaluation. Les couleurs signalent des domaines, pas des notes. */
const liloMathCatalog=(()=>{
 const normalize=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const fundamentals=[
  {title:'Addition',icon:'+',route:'addition'},
  {title:'Soustraction',icon:'−',route:'soustraction'},
  {title:'Multiplication',icon:'×',route:'multiplication'},
  {title:'Division',icon:'÷',route:'division'},
  {title:'Tables de 2 à 12',icon:'×',route:'tables'}
 ];
 const domains=[
  {id:'numbers',title:'Nombres et calcul',icon:'½',collegeTitle:'Nombres et algèbre'},
  {id:'geometry',title:'Géométrie',icon:'△'},
  {id:'measure',title:'Grandeurs et mesures',icon:'↔'},
  {id:'problems',title:'Problèmes et proportionnalité',icon:'?'},
  {id:'data',title:'Données et probabilités',icon:'▥'},
  {id:'logic',title:'Logique et algorithmique',icon:'⇢'},
  {id:'other',title:'Autres notions',icon:'•'}
 ];
 function domain(item){
  const n=normalize(typeof item==='string'?item:item.title),kind=typeof item==='object'?item.kind:'';
  if(/^(addition|soustraction|multiplication|division)$/.test(n))return 'fundamentals';
  if(/algorithm|programmation|logique/.test(n)||kind==='algo')return 'logic';
  if(/probabilit|statistiq|donnees|frequence|moyenne|mediane/.test(n)||['chance','mean'].includes(kind))return 'data';
  if(/calcul litteral|equation|fonction|factoris|developp|racine|puissance|arithmetique|divisibilite|numeration|priorites|nombre|fraction|decimaux/.test(n)||['decimal','ops','fraction','fracadd','fracmul','relative','power','gcd','prime','literal','equation','function'].includes(kind))return 'numbers';
  if(/geometr|droite|distance|cercle|angle|triangle|quadrilatere|symetri|pythagore|thales|trigonometr|cosinus|translat|homothet|transform|parallele/.test(n)||['circle','angle','sym','symcenter','pyth','cos','thales','similar'].includes(kind))return 'geometry';
  if(/mesure|duree|perimetre|aire|volume|vitesse/.test(n)||['div','area','volume','speed'].includes(kind))return 'measure';
  if(/probleme|proportion|pourcent|echelle|evolution/.test(n)||['ratio','percent'].includes(kind))return 'problems';
  return 'other'
 }
 function groups(items){return domains.map(g=>({...g,items:items.filter(x=>domain(x)===g.id)})).filter(g=>g.items.length)}
 function tile(title,sub,action,icon=''){return '<button type="button" class="mathCatalogTile" onclick="'+esc(action)+'">'+(icon?'<span class="mathTileIcon" aria-hidden="true">'+esc(icon)+'</span>':'')+'<span><b>'+esc(title)+'</b><small>'+esc(sub)+'</small></span></button>'}
 function foundations(action,sub,extra='',note=''){return '<section class="mathDomain mathFundamentals" data-math-domain="fundamentals"><div class="mathDomainTitle"><h2>Mes automatismes</h2><p>'+esc(note||'Un peu chaque jour pour mémoriser les bases.')+'</p></div><div class="mathFundamentalGrid">'+fundamentals.map(f=>tile(f.title,sub(f),action(f),f.icon)).join('')+'</div>'+extra+'</section>'}
 function catalog(items,{college=false,action,subtitle}){
  return '<div class="mathDomainGrid">'+groups(items).map(g=>'<section class="mathDomain" data-math-domain="'+g.id+'"><div class="mathDomainTitle"><h2><span aria-hidden="true">'+g.icon+'</span> '+esc(college&&g.collegeTitle?g.collegeTitle:g.title)+'</h2></div><div class="mathTopicGrid">'+g.items.map(x=>tile(typeof x==='string'?x:x.title,subtitle(x),action(x))).join('')+'</div></section>').join('')+'</div>'
 }
 return {fundamentals,domain,groups,foundations,catalog};
})();
