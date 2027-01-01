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
  return (college?'':'<section class="mathDomain" data-math-domain="problems"><div class="mathDomainTitle"><h2>🧩 Mes missions avec Lilo</h2><p>Résous une aventure en discutant avec Lilo, étape par étape.</p></div>'+tile('Je pars en mission','Choisis une aventure et réfléchis avec Lilo','liloMathCatalog.missionMenu()','🎧')+'</section>')+'<div class="mathDomainGrid">'+groups(items).map(g=>'<section class="mathDomain" data-math-domain="'+g.id+'"><div class="mathDomainTitle"><h2><span aria-hidden="true">'+g.icon+'</span> '+esc(college&&g.collegeTitle?g.collegeTitle:g.title)+'</h2></div><div class="mathTopicGrid">'+g.items.map(x=>tile(typeof x==='string'?x:x.title,subtitle(x),action(x))).join('')+'</div></section>').join('')+'</div>'
 }

 const missions=[
 {title:'Un goûter pour les amis',icon:'🧁',story:'Il y a 4 boîtes de 6 gâteaux. On mange 9 gâteaux. Combien en reste-t-il ?',steps:[['Que dois-tu chercher ?', ['Le nombre de gâteaux restants','Le nombre de boîtes','Le prix des gâteaux'],0,'Cherche la quantité à la fin de l’histoire.'],['Comment trouver le nombre de gâteaux au départ ?', ['6 + 4','4 × 6','6 − 4'],1,'Il y a le même nombre de gâteaux dans chaque boîte.'],['Combien y a-t-il de gâteaux au départ ?',24,'Tu peux additionner quatre fois le même nombre.'],['Combien en reste-t-il après le goûter ?',15,'Retire les gâteaux mangés du total de départ.']],explain:'4 × 6 = 24, puis 24 − 9 = 15. Il reste 15 gâteaux.'},
 {title:'Préparer une sortie à vélo',icon:'🚲',story:'Le matin, une famille roule 12 km. L’après-midi, elle roule 8 km. Elle voulait parcourir 25 km. Combien de kilomètres lui manque-t-il ?',steps:[['Que dois-tu chercher ?', ['La distance qui manque','Le nombre de vélos','La durée de la balade'],0,'La question porte sur la différence avec l’objectif.'],['Quelle opération donne la distance déjà parcourue ?', ['12 − 8','12 × 8','12 + 8'],2,'Réunis les deux parties de la journée.'],['Combien de kilomètres ont déjà été parcourus ?',20,'Additionne les distances du matin et de l’après-midi.'],['Combien de kilomètres manquent pour atteindre l’objectif ?',5,'Compare la distance parcourue à celle prévue.']],explain:'12 + 8 = 20 km, puis 25 − 20 = 5 km. Il manque 5 km.'},
 {title:'Organiser un tournoi',icon:'🏀',story:'Une classe de 28 élèves forme 4 équipes de même taille. Chaque équipe reçoit 3 ballons. Combien d’élèves par équipe et de ballons au total ?',steps:[['Pour trouver le nombre d’élèves dans chaque équipe, quelle opération choisis-tu ?', ['Une multiplication','Une division','Une addition'],1,'Il faut partager un total en groupes égaux.'],['Combien d’élèves par équipe ?',7,'Partage les élèves équitablement entre les équipes.'],['Comment trouver le nombre total de ballons ?', ['4 × 3','4 + 3','28 − 3'],0,'Chaque équipe reçoit la même quantité.'],['Combien de ballons faut-il ?',12,'Additionne les ballons de chacune des quatre équipes.']],explain:'28 ÷ 4 = 7 élèves par équipe. 4 × 3 = 12 ballons.'},
 {title:'Le budget de la fête',icon:'🎈',story:'Une guirlande coûte 3,50 €. On en achète 4 avec un billet de 20 €. Combien d’argent reste-t-il ?',steps:[['Que dois-tu calculer en premier ?', ['Le prix de toutes les guirlandes','Le nombre d’invités','La durée de la fête'],0,'Tu dois connaître la dépense avant de trouver la monnaie.'],['Quel calcul convient ?', ['3,50 + 4','3,50 × 4','20 × 4'],1,'Quatre objets ont le même prix.'],['Quel est le prix total en euros ?',14,'Additionne quatre fois le prix d’une guirlande.'],['Combien d’euros reste-t-il ?',6,'Soustrais la dépense au billet.']],explain:'3,50 × 4 = 14 €, puis 20 − 14 = 6 €.'},
 {title:'Une réserve pour les animaux',icon:'🐾',story:'Un refuge dispose de 36 kg de croquettes. Il utilise 4 kg par jour. Combien de jours peut-il nourrir les animaux ?',steps:[['Que dois-tu trouver ?', ['Un nombre de jours','Un poids d’animal','Un prix'],0,'Repère l’unité demandée.'],['Quelle opération convient ?', ['36 × 4','36 + 4','36 ÷ 4'],2,'Cherche combien de groupes de même poids entrent dans la réserve.'],['Pour combien de jours y a-t-il des croquettes ?',9,'Cherche un nombre qui, multiplié par quatre, donne trente-six.']],explain:'36 ÷ 4 = 9 jours.'},
 {title:'Une recette à partager',icon:'🥞',story:'Pour 4 personnes, il faut 200 g de farine. On prépare la même recette pour 8 personnes. Combien de farine faut-il ?',steps:[['Comment change le nombre de personnes ?', ['Il est divisé par deux','Il double','Il ne change pas'],1,'Compare huit à quatre.'],['Quel calcul faut-il faire pour la farine ?', ['200 ÷ 2','200 + 8','200 × 2'],2,'Les quantités doivent changer dans la même proportion.'],['Combien de grammes de farine faut-il ?',400,'Ajoute une seconde quantité identique à la première.']],explain:'200 × 2 = 400 g de farine.'}
 ];
 let missionState=null;
 function missionMenu(){tessTutor.unmount();missionState=null;show('<section class="focusedExercise"><button onclick="openTopic(0)">← Mathématiques</button><h1>🧩 Mes missions avec Lilo</h1><p>Choisis une aventure. Lilo te guide dans ton raisonnement, une question à la fois.</p><div class="grid">'+missions.map((m,i)=>tile(m.title,'Mission en '+m.steps.length+' étapes','liloMathCatalog.missionStart('+i+')',m.icon)).join('')+'</div></section>')}
 function missionStart(i){if(!missions[i])return;missionState={i,step:0,help:0};missionRender()}
 function missionRender(){const st=missionState,m=missions[st.i],q=m.steps[st.step];
 if(!q){show('<section class="focusedExercise"><h1>⭐ Mission accomplie !</h1><h2>'+esc(m.title)+'</h2><p>'+esc(m.explain)+'</p><p>Tu as compris la situation, choisi les opérations et vérifié ton résultat.</p><button onclick="liloMathCatalog.missionMenu()">Choisir une autre mission</button></section>');return}
 const options=Array.isArray(q[1])?q[1]:[],hint=options.length?q[3]:q[2],answer=options.length?options[q[2]]:String(q[1]);
 show('<section class="focusedExercise"><button onclick="liloMathCatalog.missionMenu()">← Missions</button><h1>'+m.icon+' '+esc(m.title)+'</h1><p style="font-size:1.2em;line-height:1.5">'+esc(m.story)+'</p><progress value="'+st.step+'" max="'+m.steps.length+'" style="width:100%"></progress><p>Étape '+(st.step+1)+' / '+m.steps.length+'</p><h2>'+esc(q[0])+'</h2><div class="grid">'+(options.length?options.map((v,k)=>tile(v,'','liloMathCatalog.missionAnswer('+JSON.stringify(v)+')')).join(''):'<form onsubmit="event.preventDefault();liloMathCatalog.missionAnswer(this.elements.reponse.value)"><input name="reponse" inputmode="decimal" aria-label="Ton résultat" required><button>Vérifier</button></form>')+'</div><p id="missionFeedback" role="status"></p><div id="missionTutor"></div></section>');
 tessTutor.armGuide();tessTutor.mount({host:document.getElementById('missionTutor'),topic:'Problèmes',subject:'Mathématiques',grade:'CM2',question:()=>q[0]+(options.length?' Choisis : '+options.join(' ; '):''),markHelp:()=>st.help++,isDone:()=>false,safe:tessTutor.guard(answer),questionHint:()=>hint,oralAnswer:raw=>{const v=tessTutor.oralCandidate(raw,{numeric:!options.length,choices:options,semantic:!!options.length});if(v===null)return false;missionAnswer(v);return true},onExit:missionMenu,profileScope:typeof active!=='undefined'?active:null,beforeSpeak:()=>{try{silence();leisure.pauseMusic()}catch{}}});
 }
 function missionAnswer(value){const st=missionState;if(!st)return;const m=missions[st.i],q=m.steps[st.step];if(!q)return;const opts=Array.isArray(q[1]),correct=opts?value===q[1][q[2]]:String(value).trim()!==''&&Number(String(value).replace(',','.'))===q[1];if(correct){st.step++;missionRender();return}const hint=opts?q[3]:q[2],feedback=document.getElementById('missionFeedback');if(feedback)feedback.textContent='On cherche ensemble. '+hint;const step=st.step,deliver=text=>{if(missionState!==st||st.step!==step||!feedback?.isConnected)return;feedback.textContent='On cherche ensemble. '+text;tessTutor.feedback(false,false,text)};const choices=[{label:'Indice adapté à cette étape',text:hint},{label:'Représenter la situation',text:'Fais un petit dessin avec les quantités utiles, puis relis la question.'},{label:'Vérifier le sens du résultat',text:'Imagine ce que représente ta réponse dans cette histoire. Est-ce cohérent ?'}];if(typeof stitchAI!=='undefined'&&typeof stitchAI.chooseRemediation==='function'){Promise.resolve(stitchAI.chooseRemediation(String(value).slice(0,100),'CM2 · Mathématiques · '+m.story+' · '+q[0],choices,1800)).then(v=>deliver(choices.some(c=>c.text===v)?v:hint),()=>deliver(hint))}else deliver(hint)}

 return {fundamentals,domain,groups,foundations,catalog,missionMenu,missionStart,missionAnswer,missions};
})();
