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

 // Les mini-questions ne sont pas notées comme réponses à la mission.
 const mini=(question,answers,clue,explanation,returnTo)=>({question,answers,clue,explanation,returnTo});
 const coachPlans=[
 [
  [mini('À la fin du goûter, les gâteaux mangés sont-ils encore là ?', ['non'],'Imagine que tu manges un gâteau : il disparaît de la boîte.','Les gâteaux mangés ne sont plus disponibles.','Que dois-tu chercher dans la liste ?')],
  [mini('Si tu ouvres deux boîtes identiques, avec six gâteaux dans chacune, combien vois-tu de gâteaux ?', ['12','douze'],'Compte six, puis encore six.','Deux boîtes contiennent douze gâteaux.','Pour quatre boîtes, quel calcul choisir ?')],
  [mini('Combien de gâteaux contiennent deux boîtes ?', ['12','douze'],'Six plus six.','Deux boîtes contiennent douze gâteaux.','Ajoute encore deux boîtes identiques.')],
  [mini('Avec dix gâteaux, si tu en manges deux, combien en reste-t-il ?', ['8','huit'],'Retire deux à dix.','Il reste huit gâteaux.','Applique la même méthode aux quantités du goûter.')]
 ],
 [
  [mini('A-t-on atteint les 25 kilomètres prévus ?', ['non'],'La famille fait seulement une partie du trajet le matin et l’après-midi.','Il faut compléter le trajet jusqu’à son objectif.','Que cherche-t-on exactement ?')],
  [mini('Si tu roules trois kilomètres puis deux kilomètres, combien en as-tu roulé ?', ['5','cinq'],'On rassemble les deux trajets.','Tu as roulé cinq kilomètres.','Choisis le calcul qui réunit les distances de la journée.')],
  [mini('Si tu ajoutes huit à dix, combien trouves-tu ?', ['18','dix huit'],'Compte huit après dix.','Dix plus huit donne dix-huit.','Il manque encore deux kilomètres du trajet du matin : ajoute-les.')],
  [mini('Si tu veux parcourir dix kilomètres et que tu en as fait sept, combien te manque-t-il ?', ['3','trois'],'Compte de sept à dix.','Il manque trois kilomètres.','Reprends la distance de cette famille et son objectif.')]
 ],
 [
  [mini('Imagine huit enfants et deux équipes identiques. Est-ce qu’on doit partager les enfants ou en ajouter ?', ['partager','les partager','on partage','partage','distribuer','repartir'],'On ne change pas le nombre d’enfants, on les répartit dans les équipes.','On cherche à partager une quantité en groupes égaux.','Quelle opération permet de partager un total ?')],
  [mini('Imagine quatre équipes. Tu places un élève dans chaque équipe. Combien d’élèves as-tu distribués ?', ['4','quatre'],'Compte un enfant par équipe : un, deux, trois, quatre.','Tu as distribué quatre élèves.'),
   mini('Si tu fais deux tours de distribution, combien d’élèves as-tu distribués ?', ['8','huit'],'Chaque tour distribue quatre élèves. Quatre plus quatre ?','Deux tours distribuent huit élèves.','Continue à distribuer par groupes de quatre jusqu’à 28. Combien de tours as-tu faits ?')],
  [mini('Combien d’équipes reçoivent des ballons ?', ['4','quatre'],'Relis la première phrase : il y a quatre équipes.','Il y a quatre équipes.'),
   mini('Combien de ballons reçoit une seule équipe ?', ['3','trois'],'Chaque équipe reçoit trois ballons.','Chaque équipe reçoit trois ballons.','Quel calcul répète cette quantité une fois pour chaque équipe ?')],
  [mini('Pour deux équipes qui reçoivent trois ballons chacune, combien faut-il de ballons ?', ['6','six'],'Trois pour la première, trois pour la seconde. Trois plus trois ?','Deux équipes reçoivent six ballons.','Il reste encore deux équipes : ajoute la même quantité.')]
 ],
 [
  [mini('Avant de rendre la monnaie, faut-il connaître le prix payé ou le nombre d’invités ?', ['le prix','prix','prix paye','prix payé','le prix paye'],'Imagine que tu es à la caisse.','Il faut savoir combien on dépense.','Quelle proposition correspond à cette dépense ?')],
  [mini('Si deux objets coûtent trois euros chacun, combien coûtent-ils ensemble ?', ['6','six'],'Trois euros plus trois euros.','Ils coûtent six euros.','Choisis le calcul qui répète le prix de chaque guirlande.')],
  [mini('Combien font deux guirlandes à trois euros cinquante chacune ?', ['7','sept'],'Trois plus trois, puis cinquante centimes plus cinquante centimes.','Deux guirlandes coûtent sept euros.','Ajoute le prix de deux autres guirlandes.')],
  [mini('Si tu paies sept euros avec dix euros, combien récupères-tu ?', ['3','trois'],'Compte de sept à dix.','Tu récupères trois euros.','Applique cette méthode au billet et au prix total de la fête.')]
 ],
 [
  [mini('Les croquettes sont utilisées chaque jour. Cherchons-nous pendant combien de temps ou le prix ?', ['le temps','temps','combien de temps','duree','la duree'],'Cherche combien de temps la réserve pourra durer.','On cherche une durée.','Quelle unité représente cette durée ?')],
  [mini('Avec huit kilos, si on utilise quatre kilos chaque jour, combien de jours tient la réserve ?', ['2','deux'],'Retire quatre kilos, puis encore quatre.','La réserve dure deux jours.','Quelle opération permet de trouver le nombre de groupes de quatre ?')],
  [mini('Combien de kilos utilise-t-on en cinq jours ?', ['20','vingt'],'Ajoute cinq fois quatre kilos.','En cinq jours, vingt kilos sont utilisés.','Continue par groupes de quatre jusqu’à la réserve totale.')]
 ],
 [
  [mini('Si quatre personnes arrivent en plus de quatre autres, combien sont-elles ?', ['8','huit'],'Quatre plus quatre.','Il y a huit personnes.','Compare maintenant le nombre de départ et celui d’arrivée.')],
  [mini('Si une recette demande deux œufs pour quatre personnes, combien pour huit personnes ?', ['4','quatre'],'Deux groupes de quatre personnes ont besoin chacun de deux œufs.','Il faut quatre œufs.','Applique la même relation à la farine.')],
  [mini('Combien de groupes de quatre personnes y a-t-il parmi huit personnes ?', ['2','deux'],'Quatre et encore quatre.','Il y a deux groupes.','Chaque groupe a besoin de 200 grammes : additionne les deux quantités.')]
 ]
 ];
 let missionState=null;
 function missionMenu(){tessTutor.unmount();missionState=null;show('<section class="focusedExercise"><button onclick="openTopic(0)">← Mathématiques</button><h1>🧩 Mes missions avec Lilo</h1><p>Choisis une aventure. Lilo te guide dans ton raisonnement, une question à la fois.</p><div class="grid">'+missions.map((m,i)=>tile(m.title,'Mission en '+m.steps.length+' étapes','liloMathCatalog.missionStart('+i+')',m.icon)).join('')+'</div></section>')}
 function missionStart(i){if(!missions[i])return;missionState={i,step:0,help:0};missionRender()}
 function missionRender(){const st=missionState,m=missions[st.i],q=m.steps[st.step];
 if(!q){show('<section class="focusedExercise"><h1>⭐ Mission accomplie !</h1><h2>'+esc(m.title)+'</h2><p>'+esc(m.explain)+'</p><p>Tu as compris la situation, choisi les opérations et vérifié ton résultat.</p><button onclick="liloMathCatalog.missionMenu()">Choisir une autre mission</button></section>');return}
 const options=Array.isArray(q[1])?q[1]:[],hint=options.length?q[3]:q[2],answer=options.length?options[q[2]]:String(q[1]);
 show('<section class="focusedExercise"><button onclick="liloMathCatalog.missionMenu()">← Missions</button><h1>'+m.icon+' '+esc(m.title)+'</h1><progress value="'+st.step+'" max="'+m.steps.length+'" style="width:100%" aria-label="Progression de l’aventure"></progress><p style="margin:5px 0 14px">Étape '+(st.step+1)+' / '+m.steps.length+'</p><section aria-label="Situation de départ" style="border:1px solid #94a3b8;border-radius:16px;padding:14px 18px;margin:0 0 16px"><div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap"><h2 style="margin:0;font-size:1.1em">La situation de départ</h2><button type="button" onclick="tessTutor.readQuestion()" aria-label="Réécouter la situation et la question">🔊 Réécouter</button></div><p style="font-size:1.2em;line-height:1.5;margin:10px 0 0">'+esc(m.story)+'</p></section><section aria-label="Question de l’étape" style="background:#dceeff;color:#163f69;border:2px solid #2877b8;border-radius:16px;padding:16px 20px;margin:0 0 18px"><strong style="font-size:1em;color:#1b5082">❓ Ta question</strong><h2 style="color:#163f69;font-size:clamp(1.3rem,3vw,1.8rem);line-height:1.35;margin:8px 0 0">'+esc(q[0])+'</h2></section><div class="grid">'+(options.length?options.map((v,k)=>tile(v,'','liloMathCatalog.missionAnswer('+JSON.stringify(v)+')')).join(''):'<form onsubmit="event.preventDefault();liloMathCatalog.missionAnswer(this.elements.reponse.value)"><input name="reponse" inputmode="decimal" aria-label="Ton résultat" required><button>Vérifier</button></form>')+'</div><p id="missionFeedback" role="status"></p><div id="missionTutor"></div></section>');
 tessTutor.armGuide();tessTutor.mount({host:document.getElementById('missionTutor'),topic:'Problèmes',subject:'Mathématiques',grade:'CM2',question:()=>m.story+' '+q[0]+(options.length?' Choisis : '+options.join(' ; '):''),introSpeech:()=> (st.step===0?'Écoute bien la situation de départ. '+m.story+' Maintenant, voici ta première question. ':'Très bien, passons à la question suivante. ')+q[0]+(options.length?' Choisis : '+options.join(' ; '):''),markHelp:()=>st.help++,isDone:()=>false,safe:tessTutor.guard(answer),questionHint:()=>hint,coachSteps:coachPlans[st.i]?.[st.step],oralAnswer:raw=>{const v=tessTutor.oralCandidate(raw,{numeric:!options.length,choices:options,semantic:!!options.length});if(v===null)return false;missionAnswer(v);return true},onExit:missionMenu,profileScope:typeof active!=='undefined'?active:null,beforeSpeak:()=>{try{silence();leisure.pauseMusic()}catch{}}});
 }
 function missionAnswer(value){const st=missionState;if(!st)return;const m=missions[st.i],q=m.steps[st.step];if(!q)return;const opts=Array.isArray(q[1]),correct=opts?value===q[1][q[2]]:String(value).trim()!==''&&Number(String(value).replace(',','.'))===q[1];if(correct){st.step++;missionRender();return}const hint=opts?q[3]:q[2],feedback=document.getElementById('missionFeedback');if(feedback)feedback.textContent='On cherche ensemble. '+hint;tessTutor.feedback(false,false,hint)}

 return {fundamentals,domain,groups,foundations,catalog,missionMenu,missionStart,missionAnswer,missions,coachPlans};
})();
