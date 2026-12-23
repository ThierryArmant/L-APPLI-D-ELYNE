const sheets={}
function visual(items){return '<div class=steps>'+items.map(x=>'<b>'+x+'</b>').join('<span>→</span>')+'</div>'}
function diagram(s,ex){
 const bar=(n,k)=>'<div class=bars>'+Array.from({length:n},(_,i)=>'<b style="background:'+(i<k?'#81d6bc':'#fbe1ad')+'">5</b>').join('')+'</div>'
 if(s==='Fractions')return bar(4,3)+'<small>Trois parts vertes sur quatre · 3 × 5 = 15</small>'
 if(s==='Multiplication')return '<div style="text-align:center;letter-spacing:5px;color:#137a73">'+('●●●●<br>'.repeat(6))+'</div>'+visual(['6 × 4','20 + 4','24'])
 if(s==='Géométrie')return '<svg viewBox="0 0 280 140" width="100%" aria-label="Rectangle de quatre colonnes et trois lignes"><path fill="#ace6ce" stroke="#283c79" stroke-width="3" d="M75 26H215V131H75Z"/><path stroke="#283c79" d="M110 26V131 M145 26V131 M180 26V131 M75 61H215 M75 96H215"/><text x="128" y="19">4 cm</text><text x="28" y="80">3 cm</text></svg>'
 if(s==='Problèmes CM2')return visual(['6 places','6 places','1 élève'])+'<small>Deux véhicules pleins et un dernier pour la personne restante.</small>'
 if(s==='Terre et espace')return '<svg viewBox="0 0 300 110" width="100%"><circle fill="#ffc252" cx="47" cy="50" r="35"/><path d="M90 50H180L165 40M180 50L165 60" fill="none" stroke="#cb8036" stroke-width="3"/><circle cx="235" cy="50" r="40" fill="#263861"/><path d="M235 10A40 40 0 0 0 235 90Z" fill="#80d7cb"/><text x="189" y="108">jour</text><text x="247" y="108">nuit</text></svg>'
 return visual(ex)
}
function keyFor(s){return s.startsWith('Table de ')?'Multiplication':sheets[s]?s:'Lecture'}
function sourceLink(url,label){
 return institutionalLinks.allows(url)?'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>':'<span>'+label+'</span>'
}
function lessonSources(key,i){
 const [url,memo]=guides[key].slice(8)
 const publisher=url.includes('maitrelucas')?'Maître Lucas':url.includes('eduscol')?'Éduscol':url.includes('canope')?'Réseau Canopé':url.includes('lamap')?'La main à la pâte':'Ressource scolaire · '+url.split('/')[2].split('.').slice(-2).join('.')
 const links=[sourceLink(url,publisher+' · '+key)]
 if(memo&&i!==1)links.push(sourceLink('https://laclassedemallory.net/wp-content/uploads/2025/07/lecons-maths-cm2-2-1.pdf'.replace('lecons-maths-cm2-2-1',i===1?'lecons-francais-cm2-2-2':'lecons-maths-cm2-2-1')+(key==='Imparfait'?'#page=16':''),'La classe de Mallory · Mémo CM2 · '+memo))
 if(key==='Imparfait')links.push(sourceLink('https://laclassebleue.fr/wp-content/uploads/2021/11/5.-Limparfait-de-lindicatif-Les-verbes-du-1er-groupe-CM2.pdf#page=1','La Classe Bleue · Exercices CM2'),sourceLink('https://maitrelucas.fr/lecons/imparfait-verbes-1er-2e-groupe/','Maître Lucas · Vidéo'))
 if(key==='Internet')links.push(sourceLink('https://laclassebleue.fr/wp-content/uploads/2020/02/Le-reseau-Internet-CM-Geographie.pdf#page=1','La Classe Bleue · Le réseau Internet'))
 if(times.includes(key))links.push(sourceLink('https://www.charivarialecole.fr/archives/23','Charivari · Ceintures de conjugaison'))
 if(i<2)links.push(sourceLink('https://www.education.gouv.fr/bo/2025/Hebdo16/MENE2504620A','Programme de cycle 3'))
 return '<details><summary>Références pédagogiques</summary><p>Exemples et activités du carnet rédigés pour un travail autonome. Supports de référence et compléments.</p>'+links.join('<br>')+'<p>'+sourceLink('https://www.reseau-canope.fr/fileadmin/user_upload/Projets/Cap_ecole_inclusive/Fiches/TSLA_Decomposer_une_tache_corrFF.pdf#page=1','Canopé · Décomposer une tâche')+' · '+sourceLink('https://www.cartablefantastique.fr/outils-pour-compenser/le-kit-fantastiques-exercices/','Cartable Fantastique')+' · '+sourceLink('https://www.dys-positif.fr/exercices-dyslexie/','Dys-Positif')+'</p></details>'
}
function conjugationChart(v,k){
 return '<div class="verbGrid">'+[0,3,1,4,2,5].map(j=>{
 const end=k===1?['ais','ais','ait','ions','iez','aient'][j]:''
 let phrase=conjugate(v,k,j)
 if(!verbs[v].aux||k<4)phrase=phrase.replace(/^il /,'il / elle / on ').replace(/^elles /,'ils / elles ')
 if(end)phrase=phrase.slice(0,-end.length)+'<mark>'+end+'</mark>'
 return '<div>'+phrase+'</div>'
 }).join('')+'</div>'
}
function grammarBox(key){
 const k=times.indexOf(key)
 if(k<0)return ''
 const v=['jouer','jouer','jouer','entrer','gagner','cesser'][k]
 const initial=verbs[v]?v:'jouer'
 const how=k!==1?'':'<ol><li>Pour trouver le radical, dis au présent <b>nous jou<del>ons</del></b>.</li><li>Enlève <b>-ons</b>. Tu gardes <b>jou</b>. C’est le radical.</li><li>Ton sujet est <b>vous</b>. Ajoute <mark>iez</mark>. Tu obtiens <b>vous jou<mark>iez</mark></b>.</li></ol>'
 return how+'<label>Essaie un autre verbe <select onchange="this.parentElement.nextElementSibling.innerHTML=conjugationChart(this.value,'+k+')">'+Object.keys(verbs).sort((a,b)=>a.localeCompare(b,'fr')).map(w=>'<option '+(w===initial?'selected':'')+'>'+w+'</option>').join('')+'</select></label><div>'+conjugationChart(initial,k)+'</div>'+
 (k===1?'<p>Tu entends la même fin dans <b>je jouais</b>, <b>il jouait</b> et <b>ils jouaient</b>. Regarde le sujet pour choisir les lettres.</p><details><summary>Les pièges à connaître</summary><p>Être a un radical spécial, <b>ét-</b>. On écrit j’étais et vous étiez.</p><p>Pour garder le son, compare je mangeais et nous mangions, je plaçais et nous placions.</p><p>Dans nous criions, il y a le i de cri- et le i de -ions.</p><p>Pour finir, pars de nous finissons. Tu gardes finiss- et tu écris vous finissiez.</p></details>':'')
}
function extraHelp(key){
 const extra={
 'Homophones':'est → était • et → et puis • ont → avaient • sont → étaient • son → mon • ou → ou bien. Où indique souvent un lieu. Ces désigne, ses indique à qui cela appartient. Compare « c’est joli » et « elle s’est levée ».',
 'Nature des mots':'Dans « Elle avance vite vers le filet », elle est un pronom, avance un verbe, vite un adverbe, vers une préposition, le un déterminant et filet un nom.',
 'Vocabulaire':'Une famille de mots partage une base et une idée, comme terre, terrain et terrestre. Un préfixe se place avant la base. Dans refaire, re- indique que tu fais de nouveau.',
 'Accords':'Pour le verbe, cherche le sujet. Pour un adjectif, cherche le nom. Pour le participe passé, regarde si tu as utilisé être ou avoir.',
 'Dictées à trous':'Relis en trois passages. Cherche les noms et leurs adjectifs, puis les verbes et leurs sujets. Vérifie enfin les mots qui se prononcent pareil.',
 'Participes passés':'Au premier groupe, jouer donne joué. Au deuxième, finir donne fini. Au troisième, apprends les formes particulières comme pris, dit, vu et écrit.',
 'Groupes':'Être et avoir sont rangés à part dans cet atelier. Aller est un verbe du troisième groupe.',
 'Géométrie':'Pour retrouver une largeur, divise le périmètre du rectangle par 2 puis enlève la longueur. Pour un carré, les quatre côtés sont égaux.',
 'Logique':'Dans 2, 5, 6, 9, 10, les sauts alternent. Tu ajoutes 3, puis 1, puis 3, puis 1. Le nombre suivant est 13.',
 'Matière et énergie':'Dans un filtre à café, les grains de sable restent dans le filtre et le sel dissous passe avec l’eau. Pour allumer une ampoule avec une pile, il faut une boucle électrique fermée.',
 'English':'How old are you? → Quel âge as-tu ? I am nine. → J’ai neuf ans. I can swim. → Je sais nager. Wednesday → mercredi.',
 'Accord avec avoir':'Compare « Elle a écrit les lettres » et « Les lettres qu’elle a écrites ». Dans la deuxième phrase, qu’ reprend les lettres avant le participe.'
 }
 const vocab=workshops[key]
 return (extra[key]?'<details><summary>Un autre exemple</summary><p>'+extra[key]+'</p></details>':'')+(vocab?'<details><summary>Les mots de cet atelier</summary>'+vocab.filter((x,j)=>j%3===0).map(a=>'<p><b>'+a[1]+'</b> · '+a[0].split('? ').slice(1).join('? ')+'</p>').join('')+'</details>':'')
}
function lesson(s=cur[5],i=cur[4],inGame=true,browse=false){
 if(inGame&&!done)used=true
 silence()
 const key=keyFor(s),[scene,method,rule,q,right,wrong,why,mini]=guides[key]
 const go=inGame?btn('Revenir à mon exercice','pop.close()','go'):btn('M’entraîner',i===5?'books()':s==='Dictée mémoire'?'flash()':s.startsWith('Table de ')?'start(0,2,'+Number(s.slice(9))+')':'start('+i+','+skills[i].indexOf(key)+')','go')
 const examples={
 'Addition':['34 + 25','54 + 5','59'],'Soustraction':['52 − 20','32 + 2','34'],'Division':['24 cartes','3 joueurs','8 chacun'],'Durées':['8 h 45','9 h (+15 min)','9 h 10 (+10 min)'],'Mesures':['2 m 8 cm','200 cm + 8 cm','208 cm'],'Proportionnalité':['3 pour 12 €','1 pour 4 €','5 pour 20 €'],'Se nourrir':['Blé','Farine','Pain'],'Le vivant':['Herbe','Lapin','Renard'],'Objets et signaux':['Détecter','Commander','Ouvrir'],'Guerres et Europe':['1914 – 1918','1939 – 1945','1957 · Rome'],'Révolution':['1789 · Bastille','1791 · Constitution','1792 · République']
 }
 const chart=examples[key]?visual(examples[key]):['Géométrie','Multiplication','Fractions','Terre et espace','Problèmes CM2'].includes(key)?diagram(key,sheets[key].slice(1,4)):''
 const top=inGame?go:btn('← '+names[i],'notebook('+i+')')
 const tools=i===2?btn('Frise','historyTimeline('+epochFor(key)+')'):i===4?btn('Expérience','lab('+({'Matière et énergie':3,'Le vivant':2,'Terre et espace':5,'Objets et signaux':1,'Mouvement':4}[key]||0)+')'):i===1?btn('Les verbes','lex()'):''
 const help=i===2?'<details><summary>Repère historique</summary><p>'+eras[epochFor(key)][3]+'</p></details>':''
 const title=key==='Imparfait'?'L’imparfait':key==='English'?'Poser une question en anglais':key==='Lecture'?'Trouver les indices du texte':s
 let text='<div class="guidePage"><div class="guideNav">'+top+spaceControl()+(typeof videoHelp==='function'?videoHelp(s,i,inGame&&!browse?cur[0]:'',inGame,inGame&&!browse&&cur[6]?.op):'')+'</div><h2>'+title+'</h2><div id=rule><div class="observation">'+scene+'</div><h3>Comment faire ?</h3><p>'+method+'</p>'+chart+grammarBox(key)+'<div class="rememberBox"><b>Je retiens</b><br>'+rule+'</div>'+extraHelp(key)+help+
 (inGame&&!browse?'<details><summary>Un indice pour ma question</summary><p>'+cur[2]+'</p></details>':'')+
 '<p>'+btn('Je vérifie si j’ai compris','recall()','go')+'</p></div><div id=remember hidden></div><div class="guideNav">'+go+(inGame?'':tools)+(inGame||key!=='Multiplication'?'':btn('📚 Apprendre mes tables de 2 à 12','leisure.tablesPage()'))+'</div>'+lessonLinks(i,inGame)+lessonSources(key,i)+'</div>'
 const host=inGame?pop:main
 if(inGame){
  pop.innerHTML=text;pop.classList.add('lesson')
  pop.onclose=()=>{pop.classList.remove('lesson');pop.onclose=null}
  if(!pop.open)pop.showModal()
  pop.scrollTop=0
 }else show('<section>'+text+'</section>')
 const panel=()=>host.querySelector('#remember')
 window.recall=()=>{
  host.querySelector('#rule').hidden=true
  panel().hidden=false
  guidedChoices(panel(),practiceSteps(key),0,btn('Relire ma leçon','reviewRule()'))
  panel().scrollIntoView?.({block:'nearest'})
 }
 window.reviewRule=()=>{host.querySelector('#rule').hidden=false;panel().hidden=true;host.querySelector('h2').scrollIntoView?.({block:'start'})}
}
function spaceControl(){return btn('Aa · Espacement','toggleSpacing()','spaceControl')}
function toggleSpacing(){
 document.body.classList.toggle('airyReading')
 writeKey('airyReading'+active,document.body.classList.contains('airyReading')?'1':'0')
}
function practiceSteps(key){
 const g=guides[key],steps=[g[7],g.slice(3,7)]
 if(key==='Imparfait')steps.push(['À toi de compléter. Avant, vous … le mercredi. (danser à l’imparfait)','dansiez',null,'Nous dansons donne dans-. Avec vous, ajoute -iez.'])
 return steps
}
function guidedChoices(host,steps,n,back){
 const [question,yes,no,why]=steps[n]
 const choices=no===null?'<form><input required aria-label="Le verbe conjugué" autocomplete="off" spellcheck="false"><button>Vérifier</button></form>':shuffle([yes,no]).map(x=>'<button type="button" class="guideOption">'+x+'</button>').join(' ')
 host.innerHTML='<small>Étape '+(n+1)+' sur '+steps.length+' · Sans note</small><p><b>'+question+'</b></p>'+choices+'<div role=status></div><p>'+back+'</p>'
 const result=host.querySelector('[role=status]')
 function verify(ok){
  result.className=ok?'answerSuccess':'answerRetry';result.innerHTML='<p><strong>'+(ok?'✓ Bonne réponse ! ':'↻ Regarde la réponse. ')+'</strong>'+'<b>'+yes+'</b></p>'+why+'<p><button class="go">'+(!ok?'Je réessaie':n+1<steps.length?'Étape suivante':'Terminé !')+'</button></p>'
  host.querySelectorAll('.guideOption,form input,form button').forEach(el=>el.disabled=true)
  const b=result.querySelector('button')
  if(ok&&n+1===steps.length)b.remove()
  else b.onclick=()=>guidedChoices(host,steps,n+Number(ok),back)
  result.scrollIntoView?.({block:'nearest'})
 }
 host.querySelectorAll('.guideOption').forEach(b=>b.onclick=()=>verify(b.textContent===yes))
 const form=host.querySelector('form')
 if(form)form.onsubmit=e=>{e.preventDefault();verify(norm(form.elements[0].value)===norm(yes))}
}
function returnToQuestion(){
 if(choosing)closeSupport()
 $('#hint').innerHTML=''
 $('#answers').scrollIntoView?.({block:'center'})
}
function smallSteps(){
 if(done)return
 used=true;silence()
 const box=$('#hint'),key=keyFor(cur[5])
 const tasks=practiceSteps(key)
 if(key==='Multiplication'&&cur[5].startsWith('Table de ')){
  const t=Number(cur[5].slice(9))
  tasks[0]=['Deux groupes de '+t+'. Combien en tout ?',String(2*t),String(2*t+1),t+' + '+t+' = '+(2*t)+'.']
  tasks[1]=['Ajoute un troisième groupe de '+t+'. Combien maintenant ?',String(3*t),String(2*t),2*t+' + '+t+' = '+3*t+'.']
 }
 if(key==='Imparfait'){
  const endings=['ais','ais','ait','ions','iez','aient'],j=endings.findIndex(e=>cur[1].endsWith(e))
  if(j>=0){
   const pronoun=cur[0].includes('« tu »')?'tu':['je','tu','il','nous','vous','elles'][j]
   const end=endings[j],foil=j===3?'iez':j===4?'ions':j===2?'aient':'ait'
   tasks.splice(0,3,['Dans « '+pronoun+' '+('chant'+end)+' », quel est le sujet ?',pronoun,'chant'+end,'Le sujet est le pronom '+pronoun+'.'],['Avec « '+pronoun+' », quelle terminaison choisis-tu à l’imparfait ?',end,foil,'Regarde le sujet. Avec '+pronoun+', on écrit chant'+end+'.'],['À toi. Avant, '+pronoun+' … souvent. (danser à l’imparfait)','dans'+end,null,'Le radical est dans-. Ajoute -'+end+' avec '+pronoun+'.'])
  }
 }
 const vocab=workshops[key]
 if(vocab){
  const pair=vocab.find((a,j)=>j%3===0&&(a[1]===cur[1]||vocab[j+1][1]===cur[1]))
  if(pair){let j=vocab.indexOf(pair);tasks.splice(0,2,['Quel mot correspond à cette définition ? '+vocab[j+1][1],pair[1],pair[3][0],vocab[j+1][1]],[pair[2],pair[1],pair[3][1],vocab[j+1][1]])}
 }
 const back=btn('Retour à ma question','returnToQuestion()')+' '+btn('Voir la leçon','lesson()')
 guidedChoices(box,tasks,0,back)
 box.scrollIntoView?.({block:'nearest'})
}
function lessonLinks(i,inside=true){
 const name=names[i].toLowerCase()
 const open=inside?'browseLessons':'notebook'
 return '<div class=routes>'+btn('← Leçons '+(/^[aeiou]/.test(name)?'d’':'de ')+name,open+'('+i+')')+btn('Toutes les leçons',open+'()')+'</div>'
}
function subjects(i){return i===5?['Lecture']:i===1?[...skills[i],'Dictée mémoire']:skills[i]}
function catalogue(i,inside){
 const all=i==null
 let result=all?'<h2>Toutes les leçons</h2>':btn('← Toutes les leçons',inside?'browseLessons()':'notebook()')+'<h2 class="lessonSubjectTitle"><span aria-hidden="true">'+subjectIconsCM[i]+'</span>'+names[i]+'</h2>'
 if(all)return result+'<div class=grid>'+names.map((n,j)=>subjectCard(j,(inside?'browseLessons':'notebook')+'('+j+')')).join('')+'</div>'
 for(let j=0;j<names.length;j++){
  if(!all&&i!==j)continue
  result+='<div class=grid>'+subjects(j).map((s,k)=>btn(s,'readTopic('+j+','+k+','+inside+')','tile')).join('')+'</div>'
 }
 return result
}
function readTopic(i,k,inside){lesson(subjects(i)[k],i,inside,inside)}
function browseLessons(i){
 silence()
 pop.innerHTML=btn('Revenir à mon exercice','pop.close()','go')+choiceLinks(cur[4])+catalogue(i,true)+btn('Revenir à mon exercice','pop.close()','go')
 pop.classList.add('lesson')
 pop.onclose=()=>{pop.classList.remove('lesson');pop.onclose=null}
 if(!pop.open)pop.showModal()
 pop.scrollTop=0
}
function notebook(i){
 if(document.querySelector('main .exercise #answers')&&!done)return browseLessons(i)
 show('<section>'+catalogue(i,false)+(i==null?'':special(i))+'<p><small>Cycle 3 · CM1 et CM2 · 2026–2027</small></p><details><summary>Pour les adultes · Ressources</summary>Fiches originales inspirées des ressources Éduscol du cycle 3, des guides sur la résolution de problèmes et la grammaire, des fiches de La main à la pâte et du guide IES sur la mémorisation. Sélection de notions à réviser, à compléter avec les cours de la classe.</details></section>')
}
function special(i){return '<p>'+({1:btn('⏱ Ma fluence · lecture à voix haute',"fluencePage('CM2')")+' '+btn('✎ Dictées au stylet','dictations()')+' '+btn('Les trois groupes · 48 verbes','lex()','go')+' '+btn('Dictée mémoire',"levelsFor(1,0,0,'memory')")+' '+btn('Dictées à trous','levelsFor(1,'+skills[1].indexOf('Dictées à trous')+')'),2:btn('Frise illustrée','historyTimeline()','go'),4:btn('Expériences commentées','lab()','go')}[i]||'')+'</p>'}
rows(3,'Se nourrir','D’où vient la farine de blé ?|des céréales|du lait|de la viande|Le blé est une plante cultivée.;Pourquoi irriguer une culture ?|apporter de l’eau|accélérer le transport|récolter le grain|Les racines absorbent de l’eau.;Quel est le circuit le plus direct ?|vente à la ferme|vente après trois grossistes|vente après deux centrales|Compte les intermédiaires.;Que fait le meunier ?|il moud les grains|il pêche|il trait les vaches|Son outil est le moulin.')
rows(3,'Inégalités dans le monde','Qui passe le plus de temps en chemin ?|Lina, 50 minutes|Sam, 15 minutes|Noé, 25 minutes|Compare les durées.;Quel équipement facilite l’accès aux soins ?|dispensaire|stade|cinéma|On y consulte un soignant.;Que rend possible une conduite d’eau potable ?|un accès à l’eau chez soi|un train plus rapide|un meilleur signal mobile|Elle transporte de l’eau.;Quel indice mesure un accès difficile à l’école ?|deux heures de trajet|la couleur des murs|la taille du tableau|Observe la durée.')
rows(4,'Objets et signaux','Un réveil sonne. Quel signal reçoit-on ?|sonore|lumineux|thermique|Quel sens utilises-tu ?;Quel dispositif détecte une présence ?|un capteur|une roue|un levier|Détecter est sa fonction.;Quel besoin satisfait un vélo ?|se déplacer|réfrigérer|mesurer la pluie|Pense à son usage principal.;Une porte automatique détecte une personne. Quelle action suit ?|elle s’ouvre|elle mesure le vent|elle chauffe|Cherche le mouvement.')
rows(4,'Mouvement','Une bille suit une ligne droite. Sa trajectoire est…|rectiligne|circulaire|immobile|Cherche le sens de recti.;À durée égale, qui va le plus vite ?|20 m parcourus|12 m parcourus|5 m parcourus|Compare les distances.;Assis dans un bus qui roule, tu es immobile par rapport…|à ton siège|à l’arrêt de bus|à la route|La distance à cet objet reste constante.;Un vélo accélère. Sa vitesse…|augmente|diminue|reste la même|Accélérer signifie aller plus vite.')
rows(8,'Arts visuels','Quel genre représente une personne ?|portrait|paysage|nature morte|Pense au visage.;Quelle couleur évoque souvent le froid ?|bleu|orange|rouge|Pense aux glaciers.;Deux arbres identiques à des distances différentes. Le plus loin paraît…|plus petit|plus grand|plus proche|Pense à la perspective.;Comment s’appelle la ligne où mer et ciel semblent se rejoindre ?|horizon|verticale|contour|Regarde au loin.')
rows(8,'Musique','Le son devient plus fort. Que change-t-on ?|intensité|tempo|durée|Pense au volume.;On reconnaît une flûte et un piano jouant la même note grâce au…|timbre|tempo|silence|Chaque instrument a sa couleur sonore.;Chanter tous ensemble la même mélodie, c’est chanter…|à l’unisson|en alternance|en silence|Les voix se rejoignent.;Quel instrument comporte des cordes ?|violon|tambour|flûte|On les frotte avec un archet.')
rows(8,'EPS et coopération','En jeu collectif, où te placer pour recevoir une passe ?|dans un espace libre|derrière un adversaire|hors du terrain|Ton partenaire doit te voir.;Sur une carte, que consulter pour comprendre les symboles ?|la légende|la date|le titre seul|Chaque figuré a un sens.;Pour courir longtemps, quelle stratégie choisir ?|une allure régulière adaptée|un sprint au départ|des accélérations maximales|Pense à répartir ton effort.;En danse, les partenaires démarrent le même geste en décalé. C’est…|un canon|un unisson|un arrêt|Le second suit le premier.')
for(const [s,q,a,b,c,h] of [
['Vie au Moyen Âge','Où les artisans vendent-ils leurs produits ?','au marché','dans la réserve du moulin','dans les champs uniquement','Les marchands s’y rassemblent.'],
['Explorations','Quelle région Colomb atteint-il en 1492 ?','les Antilles','l’Australie','le Japon','Il a traversé l’Atlantique.'],
['Monarchie','Comment nomme-t-on l’entourage du roi à Versailles ?','la cour','la mairie','la commune','Les courtisans y vivent.'],
['Révolution','Quel texte est adopté en août 1789 ?','la Déclaration des droits de l’homme et du citoyen','le traité de Rome','le Code civil','Il proclame la liberté et l’égalité en droits.']
])add(2,s,q,a,h,b,c)

const guides={
 "Addition": [
  "Tu as 34 cartes et tu en gagnes 25.",
  "Coupe 25 en 20 et 5. Calcule 34 + 20 = 54, puis 54 + 5 = 59.",
  "Pour réunir deux quantités, additionne-les. En colonne, aligne les unités et commence à droite. Dix unités font une dizaine.",
  "23 + 14 = ?",
  "37",
  "27",
  "23 + 10 donne 33. Ajoute encore 4.",
  [
   "Dans 25, combien y a-t-il de dizaines ?",
   "2",
   "5",
   "Le chiffre de gauche indique les dizaines. Deux dizaines valent 20."
  ],
  "https://maitrelucas.fr/lecons/revoir-les-additions-posees/",
  "Calcul 1"
 ],
 "Soustraction": [
  "Il reste 52 minutes avant le départ. Tu attends 18 minutes.",
  "Retire 20 minutes. Tu obtiens 32. Tu as enlevé 2 minutes de trop, donc ajoute 2. Il reste 34 minutes.",
  "Pour trouver ce qui reste, soustrais. Vérifie en additionnant ce qui reste et ce que tu as enlevé.",
  "40 − 15 = ?",
  "25",
  "35",
  "Retire 10 puis 5. Tu peux vérifier avec 25 + 15 = 40.",
  [
   "Pour enlever 15, que retires-tu après avoir retiré 10 ?",
   "5",
   "15",
   "15 se décompose en 10 et 5."
  ],
  "https://maitrelucas.fr/lecons/revoir-les-soustractions-posees/",
  "Calcul 1"
 ],
 "Multiplication": [
  "Il y a 6 rangées de 4 balles.",
  "Cinq rangées font 20 balles. Ajoute les 4 balles de la dernière rangée pour obtenir 24.",
  "Quand les groupes ont la même taille, multiplie leur nombre par la quantité dans chaque groupe.",
  "Combien de balles dans 3 sachets de 5 ?",
  "15",
  "8",
  "Chaque sachet contient 5 balles. Calcule 5 + 5 + 5.",
  [
   "Deux rangées de trois, c’est quel calcul ?",
   "3 + 3",
   "2 + 3",
   "Chaque rangée apporte trois objets."
  ],
  "https://maitrelucas.fr/lecons/tables-de-multiplication/",
  "Calcul 2"
 ],
 "Division": [
  "Partage 24 cartes entre 3 joueurs, à parts égales.",
  "Cherche le nombre qui, multiplié par 3, donne 24. Chaque joueur reçoit 8 cartes.",
  "Diviser permet de partager ou de compter des groupes. Pour vérifier, multiplie le résultat par le diviseur et ajoute le reste.",
  "18 cartes pour 3 joueurs. Combien chacun ?",
  "6",
  "9",
  "Avec 6 cartes chacun, 3 joueurs ont bien 18 cartes en tout.",
  [
   "Quel calcul vérifie 12 ÷ 3 = 4 ?",
   "3 × 4",
   "3 + 4",
   "Remets ensemble les trois groupes de quatre."
  ],
  "https://maitrelucas.fr/lecons/diviser-en-ligne-cm1-cm2/",
  "Calcul 5"
 ],
 "Problèmes CE2": [
  "Tu as 12 billes. Tu en gagnes 5.",
  "La collection grandit. Tu calcules 12 + 5 et tu obtiens 17 billes.",
  "Dessine le départ et le changement. Pour trouver le total final, ajoute ce que tu reçois ou enlève ce que tu donnes.",
  "Tu as 8 billes et tu en donnes 3. Combien t’en reste-t-il ?",
  "5",
  "11",
  "Il t’en reste moins. Enlève 3 à 8.",
  [
   "Tu donnes des billes. Ta collection devient…",
   "plus petite",
   "plus grande",
   "Les billes données quittent ta collection."
  ],
  "https://maitrelucas.fr/lecons/les-etapes-pour-resoudre-des-problemes/",
  ""
 ],
 "Problèmes CM1": [
  "Le club a 3 tubes de 6 balles. Il perd 2 balles.",
  "D’abord, 3 × 6 = 18 balles. Ensuite, 18 − 2 = 16 balles.",
  "Pour un problème à étapes, écris ce que tu cherches à chaque calcul. Vérifie si le changement concerne chaque groupe ou le total.",
  "Deux paquets de 5 cartes. Tu en donnes 3 en tout. Combien en reste-t-il ?",
  "7",
  "13",
  "Deux paquets donnent 10 cartes. Retire 3 une seule fois.",
  [
   "Pour compter 4 sacs de 3 balles, tu commences par…",
   "4 × 3",
   "4 − 3",
   "Chaque sac contient le même nombre de balles."
  ],
  "https://maitrelucas.fr/lecons/les-etapes-pour-resoudre-des-problemes/",
  ""
 ],
 "Problèmes CM2": [
  "Treize élèves voyagent dans des véhicules de 6 places.",
  "Deux véhicules transportent 12 élèves. Il reste un élève. Il faut donc 3 véhicules.",
  "Pour transporter tout le monde, compte les véhicules pleins puis ajoute un véhicule s’il reste des passagers. Pour trouver le prix total, multiplie par le prix d’un véhicule.",
  "Il y a 11 passagers et 5 places par voiture. Combien de voitures faut-il ?",
  "3",
  "2",
  "Deux voitures ne peuvent prendre que 10 passagers.",
  [
   "Deux minibus de 4 places suffisent-ils pour 9 enfants ?",
   "Non",
   "Oui",
   "Il y a seulement 8 places pour 9 enfants."
  ],
  "https://maitrelucas.fr/lecons/les-etapes-pour-resoudre-des-problemes/",
  ""
 ],
 "Fractions": [
  "Une bande partagée en quatre parts égales : chaque part représente un quart. Puis imagine 8 cartes à partager en quatre groupes.",
  "1. Partage 8 cartes en 4 groupes : 8 ÷ 4 = 2 cartes par groupe.<br>2. Un quart de 8 vaut 2 cartes.<br>3. Trois quarts de 8 valent 3 × 2 = 6 cartes.<br>4. Il reste 8 − 6 = 2 cartes.<br>Ensuite, tu peux utiliser la même méthode avec de plus grandes quantités.",
  "Dans 3/4, le dénominateur 4 dit en combien de parts égales partager. Le numérateur 3 dit combien de parts prendre.",
  "Combien vaut la moitié de 18 ?",
  "9",
  "6",
  "La moitié, c’est une part sur deux. Deux groupes de 9 font 18.",
  [
   "Pour trouver un quart, combien de parts égales prépares-tu ?",
   "4",
   "1",
   "Dans 1/4, le 4 indique le nombre de parts égales."
  ],
  "https://maitrelucas.fr/lecons/calculer-la-fraction-dun-nombre/",
  "Nombre 4"
 ],
 "Décimaux": [
  "Tu ajoutes 1,7 m et 0,6 m de ruban.",
  "17 dixièmes plus 6 dixièmes font 23 dixièmes, soit 2,3 m.",
  "Place les virgules l’une sous l’autre pour additionner ou soustraire. Tu peux écrire 2,8 comme 2,80. Dix dixièmes font une unité.",
  "0,8 + 0,5 = ?",
  "1,3",
  "0,13",
  "8 dixièmes plus 5 dixièmes font 13 dixièmes, donc 1 unité et 3 dixièmes.",
  [
   "Quelle écriture vaut 1,5 ?",
   "1,50",
   "1,05",
   "Cinq dixièmes valent cinquante centièmes."
  ],
  "https://maitrelucas.fr/lecons/comparer-et-ranger-des-nombres-decimaux/",
  "Nombre 10"
 ],
 "Géométrie": [
  "Un rectangle mesure 4 cm sur 3 cm.",
  "Son tour mesure 4 + 3 + 4 + 3 = 14 cm. À l’intérieur, on compte 3 rangées de 4 carrés de 1 cm², soit 12 cm².",
  "Le périmètre mesure le contour. L’aire mesure la surface. Pour un rectangle, multiplie la longueur par la largeur pour obtenir l’aire.",
  "Quelle unité convient pour mesurer le tour de ce rectangle ?",
  "cm",
  "cm²",
  "Le tour est une longueur. Les cm² servent à mesurer la surface.",
  [
   "Tu veux poser une clôture autour du jardin. Que mesures-tu ?",
   "Le périmètre",
   "L’aire",
   "La clôture suit le contour."
  ],
  "https://maitrelucas.fr/lecons/perimetre-cm1-cm2/",
  "G&MES 4"
 ],
 "Mesures": [
  "Un ruban mesure 2 m et 8 cm.",
  "Chaque mètre vaut 100 cm. Les 2 mètres font 200 cm. Ajoute 8 cm pour obtenir 208 cm.",
  "Avant un calcul, utilise la même unité pour toutes les mesures. Un mètre vaut 100 cm, un kilogramme vaut 1 000 g et un litre vaut 100 cL.",
  "Combien de centimètres font 3 m et 4 cm ?",
  "304",
  "34",
  "3 m font 300 cm. Ajoute les 4 cm.",
  [
   "1 m vaut…",
   "100 cm",
   "10 cm",
   "Un mètre contient cent centimètres."
  ],
  "https://maitrelucas.fr/lecons/unites-de-mesure-de-longueur-cm1-cm2/",
  "G&MES 3"
 ],
 "Proportionnalité": [
  "Trois billets identiques coûtent 12 € en tout.",
  "Un billet coûte 12 ÷ 3 = 4 €. Pour cinq billets, calcule 5 × 4 = 20 €.",
  "Quand le prix par objet reste le même, tu peux passer par le prix d’un seul objet. Si la quantité double, le prix double aussi.",
  "Deux billets coûtent 6 €. Combien coûtent quatre billets au même tarif ?",
  "12 €",
  "8 €",
  "Tu achètes deux fois plus de billets. Multiplie 6 € par 2.",
  [
   "Si 2 glaces coûtent 8 €, quel calcul donne le prix d’une glace ?",
   "8 ÷ 2",
   "8 × 2",
   "Partage le prix total entre les deux glaces."
  ],
  "https://maitrelucas.fr/lecons/proportionnalite-cm2-cm1/",
  "Proportionnalité"
 ],
 "Logique": [
  "Regarde la suite 4, 7, 10, 13…",
  "De 4 à 7, tu ajoutes 3. De 7 à 10 aussi. Le prochain nombre après 13 est 16.",
  "Compare chaque nombre au précédent. Vérifie si la règle reste la même ou si deux opérations alternent.",
  "On ajoute toujours le même nombre. Après 2, 6, 10, que vient-il ?",
  "14",
  "12",
  "6 − 2 et 10 − 6 donnent 4. Ajoute 4 à 10.",
  [
   "Pour passer de 8 à 11, tu ajoutes…",
   "3",
   "2",
   "Compte les pas de 8 à 9, puis 10 et 11."
  ],
  "https://maitrelucas.fr/wp-content/uploads/suite-des-nombres-Ccorrige-1.pdf#page=1",
  "Suites"
 ],
 "Probabilités": [
  "Dans un sac, il y a 2 billes rouges et 3 vertes, toutes de même taille.",
  "Sur les 5 billes, 3 sont vertes. En piochant sans regarder, tu as 3 chances sur 5 de prendre une verte.",
  "Si toutes les billes ont la même chance de sortir, compte les billes qui conviennent puis toutes les billes encore dans le sac.",
  "Le sac contient 2 rouges et 3 vertes. Quelles sont tes chances de tirer une rouge au hasard ?",
  "2 sur 5",
  "3 sur 5",
  "Il y a 2 rouges parmi les 5 billes du sac.",
  [
   "3 billes bleues et 2 jaunes. Combien de billes en tout ?",
   "5",
   "3",
   "Il faut compter les deux couleurs."
  ],
  "https://maitrelucas.fr/lecons/experiences-aleatoires/",
  "Probabilités"
 ],
 "Durées": [
  "L’entraînement commence à 8 h 45 et finit à 9 h 10.",
  "Compte 15 minutes pour arriver à 9 h, puis 10 minutes. La séance dure 25 minutes.",
  "Une heure vaut 60 minutes. Avance jusqu’à l’heure suivante puis ajoute le temps restant. Enlève les pauses si on te demande le temps d’activité.",
  "Combien de temps passe entre 10 h 50 et 11 h 05 ?",
  "15 min",
  "55 min",
  "10 minutes jusqu’à 11 h, puis 5 minutes jusqu’à 11 h 05.",
  [
   "De 8 h 55 à 9 h, il reste…",
   "5 min",
   "45 min",
   "Une heure compte 60 minutes. 55 + 5 = 60."
  ],
  "https://maitrelucas.fr/lecons/calcul-de-duree-cm1-cm2/",
  "Durées"
 ],
 "Présent": [
  "En ce moment, nous jouons au tennis.",
  "Je joue devient nous jouons. Le sujet change, la fin du verbe aussi.",
  "Pour écrire un verbe au présent, cherche d’abord son sujet. Pour finir, on écrit je finis et nous finissons.",
  "Maintenant, nous … notre dessin. (finir)",
  "finissons",
  "finirons",
  "Avec nous, finir se termine par -issons au présent. Finirons indique le futur.",
  [
   "Quelle phrase se passe maintenant ?",
   "Je danse.",
   "Je danserai.",
   "Danserai annonce ce qui arrivera plus tard."
  ],
  "https://maitrelucas.fr/lecons/conjuguer-au-present-cm1-cm2/",
  "C2"
 ],
 "Imparfait": [
  "Avant, vous jouiez au tennis le mercredi.",
  "Aujourd’hui, vous jouez au tennis. Avant, vous jouiez au tennis.",
  "L’imparfait permet de raconter une habitude passée ou de décrire un lieu, une personne ou le temps qu’il faisait.",
  "Avant, vous … au tennis chaque mercredi. (jouer à l’imparfait)",
  "jouiez",
  "jouions",
  "Avec vous, la terminaison est -iez. Avec nous, on écrit jouions.",
  [
   "Quel verbe raconte une habitude passée ?",
   "Vous dansiez.",
   "Vous danserez.",
   "Dansiez est à l’imparfait. Danserez est au futur."
  ],
  "https://lesfondamentaux.reseau-canope.fr/fileadmin/user_upload/fiches_pedagogiques/Fondamentaux_FE152.pdf",
  "C4"
 ],
 "Futur": [
  "Demain, nous jouerons la finale.",
  "Je garde jouer et j’ajoute -ons pour nous. J’obtiens nous jouerons.",
  "Au futur, la fin du verbe dépend du sujet. Pour jouer et finir, pars de l’infinitif. Certains verbes changent de base, comme aller qui devient j’irai.",
  "Demain, je … mon dessin. (finir)",
  "finirai",
  "finissais",
  "Au futur avec je, ajoute -ai à finir. Finissais est à l’imparfait.",
  [
   "Quel mot annonce le futur ?",
   "Demain",
   "Hier",
   "Demain est le jour qui vient après aujourd’hui."
  ],
  "https://maitrelucas.fr/lecons/futur-des-verbes-du-1er-2eme-groupe/",
  "C3"
 ],
 "Passé composé": [
  "Hier, vous avez gagné le match.",
  "Dans avez gagné, avez est le verbe avoir au présent. Gagné est le participe passé de gagner.",
  "Le passé composé a deux morceaux. On conjugue avoir ou être au présent puis on ajoute le participe passé.",
  "Au passé composé, elle … dormi.",
  "a",
  "avait",
  "A est au présent. Avec avait, tu formerais le plus-que-parfait.",
  [
   "Dans « tu as joué », quel mot est l’auxiliaire ?",
   "as",
   "joué",
   "As vient du verbe avoir. Joué est le participe passé."
  ],
  "https://maitrelucas.fr/lecons/passe-compose-des-1er-et-2e-groupes/",
  "C5"
 ],
 "Sujet": [
  "Les deux chats de Lou dorment sur le tapis.",
  "Qui dort ? Ce sont les deux chats de Lou qui dorment. Tu peux remplacer tout ce groupe par ils.",
  "Le sujet indique de qui ou de quoi on parle. Le verbe s’accorde avec lui.",
  "Quel est le sujet dans « Le chat de Zoé dort » ?",
  "Le chat de Zoé",
  "Zoé",
  "C’est le chat de Zoé qui dort. Zoé fait partie du groupe qui précise de quel chat il s’agit.",
  [
   "« Les enfants rient. » Qui rit ?",
   "Les enfants",
   "rient",
   "Les enfants font l’action."
  ],
  "https://maitrelucas.fr/lecons/revisions-sur-le-sujet-et-le-verbe/",
  "G7"
 ],
 "Verbe": [
  "Le vent souffle sur le court.",
  "Hier, le vent soufflait. Demain, le vent soufflera. Quel mot change ?",
  "Pour trouver le verbe conjugué, change le temps. Un temps composé peut comporter deux mots, comme a soufflé.",
  "Dans « La balle rebondit », quel est le verbe ?",
  "rebondit",
  "balle",
  "Au futur, tu dirais « La balle rebondira ». C’est rebondit qui change.",
  [
   "Dans « le chat saute », quel mot change si tu dis « demain » ?",
   "saute",
   "chat",
   "Demain, le chat sautera."
  ],
  "https://maitrelucas.fr/lecons/revisions-sur-le-sujet-et-le-verbe/",
  "G7"
 ],
 "Compléments": [
  "Lina attrape la balle.",
  "Lina attrape quoi ? La balle. Remplace la balle par un pronom. Tu obtiens « Lina l’attrape ».",
  "Le complément d’objet direct (COD) est relié au verbe sans préposition. Un complément d’objet indirect (COI) peut commencer par à ou de, comme dans « Lina parle à Zoé ».",
  "Dans « Elle lave son pull », quel est le COD ?",
  "son pull",
  "Elle",
  "Elle lave quoi ? Son pull. Elle est le sujet.",
  [
   "« Mia lance une balle. » Mia lance quoi ?",
   "une balle",
   "Mia",
   "La balle est ce que lance Mia."
  ],
  "https://maitrelucas.fr/lecons/complement-d-objet-direct-indirect/",
  "G8"
 ],
 "Accords": [
  "Une petite fleur rouge pousse ici.",
  "Au pluriel, on écrit « de petites fleurs rouges ». Observe les s de petites, fleurs et rouges.",
  "Dans le groupe nominal, le déterminant et les adjectifs s’accordent avec le nom en genre et en nombre.",
  "Des maisons …",
  "blanches",
  "blanc",
  "Maisons est féminin pluriel. Il faut donc écrire blanches.",
  [
   "« Les fleurs » désigne…",
   "plusieurs fleurs",
   "une seule fleur",
   "Les indique le pluriel."
  ],
  "https://maitrelucas.fr/lecons/accords-dans-groupe-nominal-cm1-cm2/",
  "O1"
 ],
 "Homophones": [
  "Lina a rendez-vous à midi.",
  "Lina avait rendez-vous à midi. Seul le premier a peut devenir avait.",
  "Quand tu peux dire avait, écris a sans accent. La préposition à garde son accent.",
  "Emma … un vélo.",
  "a",
  "à",
  "On peut dire « Emma avait un vélo ». Tu as trouvé le verbe avoir.",
  [
   "Dans « Il a froid », peux-tu remplacer a par avait ?",
   "Oui",
   "Non",
   "Il avait froid est une phrase correcte."
  ],
  "https://maitrelucas.fr/lecons/dictee-distinguer-a-a-et-est-on-ont-son-sont/",
  ""
 ],
 "Nature des mots": [
  "Un petit chat dort.",
  "Un accompagne le nom chat. Petit décrit le chat. Dort indique ce qu’il fait.",
  "Chaque mot appartient à une classe. Ici, un est un déterminant, petit un adjectif, chat un nom et dort un verbe.",
  "Dans « un petit chat », quelle est la nature de petit ?",
  "adjectif",
  "nom",
  "Petit précise comment est le chat. Le nom est chat.",
  [
   "Quel mot nomme un animal ?",
   "chien",
   "rapide",
   "Chien est un nom. Rapide décrit une qualité."
  ],
  "https://maitrelucas.fr/lecons/classe-grammaticale/",
  "G3"
 ],
 "Vocabulaire": [
  "Le lièvre est rapide. Le lièvre est véloce.",
  "Rapide et véloce ont un sens proche. Lent exprime le contraire de rapide.",
  "Les synonymes ont un sens proche. Les antonymes ont des sens opposés. Relis la phrase pour choisir le bon mot.",
  "Quel est le contraire de lent ?",
  "rapide",
  "calme",
  "Rapide et lent s’opposent quand on parle de vitesse.",
  [
   "Quel mot signifie presque la même chose que joli ?",
   "beau",
   "laid",
   "Beau et joli ont des sens proches."
  ],
  "https://maitrelucas.fr/lecons/les-synonymes-cm1-cm2/",
  "L4"
 ],
 "Passé simple": [
  "La salle était silencieuse. Soudain, la porte claqua.",
  "Était décrit la scène à l’imparfait. Claqua raconte ce qui arriva ensuite.",
  "Dans un récit, le passé simple sert à raconter les événements. Regarde la différence entre il entra et ils entrèrent.",
  "Au passé simple, les joueurs … sur le terrain. (entrer)",
  "entrèrent",
  "entraient",
  "Remplace « les joueurs » par « ils ». Au passé simple, entrer donne ils entrèrent.",
  [
   "Quel verbe au passé simple raconte un événement ?",
   "Il sauta.",
   "Il sautait.",
   "Sauta est au passé simple. Sautait est à l’imparfait."
  ],
  "https://maitrelucas.fr/fiche/exercices-passe-simple-1er-2e-groupes-cm1-cm2/",
  "C6"
 ],
 "Plus-que-parfait": [
  "Quand le match a commencé, la pluie avait cessé.",
  "D’abord, la pluie s’est arrêtée. Ensuite, le match a commencé.",
  "Le plus-que-parfait raconte ce qui s’était déjà passé. On utilise être ou avoir à l’imparfait puis le participe passé.",
  "Au plus-que-parfait, elle … déjà mangé.",
  "avait",
  "a",
  "Avait est à l’imparfait. Avait mangé indique une action déjà terminée à ce moment du passé.",
  [
   "Dans « elle avait joué », à quel temps est avait ?",
   "Imparfait",
   "Présent",
   "Au présent, on dit elle a."
  ],
  "https://maitrelucas.fr/carte-mentale/plus-que-parfait/",
  "C8"
 ],
 "Groupes": [
  "Finir et partir se terminent tous les deux par -ir.",
  "Compare nous finissons et nous partons. Seul finir donne -issons.",
  "Le premier groupe rassemble les verbes en -er sauf aller. Le deuxième regroupe les verbes en -ir qui font -issons avec nous au présent. Partir et aller appartiennent au troisième.",
  "À quel groupe appartient grandir ?",
  "2e groupe",
  "3e groupe",
  "Grandir se termine par -ir et on dit nous grandissons.",
  [
   "Quel verbe donne « nous finissons » ?",
   "finir",
   "partir",
   "La forme en -issons est un indice du deuxième groupe."
  ],
  "https://ec-decour1-nanterre.ac-versailles.fr/IMG/pdf/lecons_conjugaison_ce2.pdf#page=4",
  ""
 ],
 "Participes passés": [
  "J’ai joué. J’ai fini. J’ai pris le bus.",
  "Après ai, tu lis les participes passés joué, fini et pris.",
  "Le participe passé sert à former les temps composés. Pour trouver celui de faire, essaie de terminer la phrase « Hier, j’ai … mon dessin ».",
  "Quel est le participe passé de faire ?",
  "fait",
  "faire",
  "On dit « J’ai fait mon dessin ». Faire est l’infinitif.",
  [
   "Dans « j’ai choisi », repère le participe passé.",
   "choisi",
   "ai",
   "Ai est l’auxiliaire avoir."
  ],
  "https://maitrelucas.fr/lecons/passe-compose-des-1er-et-2e-groupes/",
  "C5"
 ],
 "Dictées à trous": [
  "Les enfants … dans la cour. (jouer au présent)",
  "Remplace les enfants par ils. Tu peux maintenant écrire ils jouent.",
  "Lis toute la phrase. Trouve le sujet et le temps demandé avant de compléter le verbe.",
  "Au présent, les oiseaux …",
  "chantent",
  "chante",
  "Les oiseaux correspond à ils. La terminaison -ent ne s’entend pas.",
  [
   "« Les chats » peut être remplacé par…",
   "ils",
   "il",
   "Le groupe désigne plusieurs chats."
  ],
  "https://maitrelucas.fr/lecons/dictee-sur-laccord-sujet-verbe/",
  "O1"
 ],
 "Accord avec être": [
  "Lina est arrivée. Lina et Zoé sont arrivées.",
  "Avec une fille, on écrit arrivée. Avec plusieurs filles, on ajoute aussi la marque du pluriel.",
  "Dans ces exemples, le participe passé employé avec être s’accorde avec le sujet.",
  "Elles sont … à la maison.",
  "venues",
  "venu",
  "Elles indique le féminin pluriel. On écrit venues.",
  [
   "Dans « elles sont parties », combien de personnes partent ?",
   "Plusieurs",
   "Une seule",
   "Elles indique le féminin pluriel."
  ],
  "https://maitrelucas.fr/lecons/dictee-accord-participe-passe/",
  "C5"
 ],
 "Accord avec avoir": [
  "Lina a lavé les vestes.",
  "Compare « les vestes que Lina a lavées ». Dans cette phrase, que reprend les vestes et se trouve avant a lavées.",
  "Avec avoir, cherche le COD. Le participe passé s’accorde avec ce COD seulement s’il est placé avant lui.",
  "Elle a … les sacs.",
  "porté",
  "portés",
  "Elle a porté quoi ? Les sacs. Le COD est après le participe, qui reste porté.",
  [
   "« Il a pris ses clés. » Le mot clés est placé…",
   "après pris",
   "avant pris",
   "Le COD ses clés vient après le participe."
  ],
  "https://maitrelucas.fr/lecons/dictee-accord-participe-passe/",
  "C5"
 ],
 "É ou ER": [
  "Je vais jouer. J’ai joué.",
  "Essaie avec vendre. On dit « Je vais vendre » et « J’ai vendu ».",
  "Si vendre convient, choisis l’infinitif en -er. Si vendu convient, choisis le participe passé en -é, puis vérifie son accord.",
  "Je veux …",
  "marcher",
  "marché",
  "On peut dire « Je veux vendre ». Il faut l’infinitif marcher.",
  [
   "Après « je vais », quelle forme convient ?",
   "vendre",
   "vendu",
   "Vendre est un infinitif, comme jouer."
  ],
  "https://ec-lamartine-st-michel.ac-versailles.fr/IMG/pdf/jeudi_23_avril_cm2_normilus.pdf#page=1",
  ""
 ],
 "Dictée mémoire": [
  "Les petites balles jaunes roulent.",
  "Observe les, puis les s de petites, balles et jaunes. Le verbe roulent se termine par -ent.",
  "Lis la phrase, imagine la scène et repère les lettres muettes. Cache la phrase, écris-la puis vérifie les accords.",
  "Les petites balles … au sol.",
  "roulent",
  "roule",
  "Plusieurs balles roulent. Tu peux les remplacer par elles.",
  [
   "« Les petits chiens » est un groupe au…",
   "pluriel",
   "singulier",
   "Observe les et les s de petits et chiens."
  ],
  "https://ien-hvo.ac-versailles.fr/IMG/pdf/CM2EDLdicteeaccords.pdf#page=5",
  "O1"
 ],
 "La République": [
  "Dans ta commune, qui choisit le maire ?",
  "Les électeurs choisissent les conseillers municipaux. Les conseillers élisent ensuite le maire.",
  "En République, les citoyens élisent des représentants. Sous la IIIᵉ République, l’école publique devient gratuite en 1881 et l’instruction devient obligatoire de 6 à 13 ans en 1882.",
  "Qui élit le maire en France ?",
  "Le conseil municipal",
  "Le président",
  "Ce sont les conseillers municipaux qui votent pour choisir le maire.",
  [
   "Dans une commune, qui vote pour choisir ses conseillers ?",
   "Les électeurs de la commune",
   "Le roi",
   "Les élections municipales permettent ce choix."
  ],
  "https://maitrelucas.fr/lecons/le-temps-de-la-republique/",
  ""
 ],
 "Âge industriel": [
  "Comment une locomotive à vapeur avançait-elle ?",
  "On brûlait du charbon pour chauffer de l’eau. La vapeur faisait bouger des pistons qui entraînaient les roues.",
  "Au XIXᵉ siècle, les machines transforment le travail dans les usines et les déplacements. Des familles quittent la campagne pour travailler en ville.",
  "Où les mineurs extraient-ils le charbon ?",
  "Dans une mine",
  "Dans une gare",
  "Le charbon extrait de la mine pouvait ensuite être transporté en train.",
  [
   "Que produit l’eau chauffée dans une chaudière ?",
   "De la vapeur",
   "Du charbon",
   "Le charbon fournit de la chaleur. L’eau se transforme en vapeur."
  ],
  "https://maitrelucas.fr/carte-mentale/age-industriel/",
  ""
 ],
 "Guerres et Europe": [
  "En 1918 et en 1945, deux guerres différentes prennent fin.",
  "La Première Guerre mondiale dure de 1914 à 1918. La Seconde dure de 1939 à 1945.",
  "Après 1945, plusieurs pays européens veulent préserver la paix en travaillant ensemble. En 1957, six pays signent les traités de Rome.",
  "En quelle année commence la Seconde Guerre mondiale ?",
  "1939",
  "1914",
  "1914 marque le début de la Première Guerre mondiale. La Seconde commence en 1939.",
  [
   "Quelle date vient d’abord ?",
   "1914",
   "1939",
   "Sur une frise, la date la plus ancienne est à gauche."
  ],
  "https://eduscol.education.fr/document/16747/download#page=1",
  ""
 ],
 "Vie au Moyen Âge": [
  "Comment le blé devenait-il du pain ?",
  "Le paysan cultivait le blé. Le meunier écrasait les grains pour faire de la farine. Le boulanger préparait le pain.",
  "Au Moyen Âge, beaucoup de familles vivent de l’agriculture. Les artisans fabriquent des objets et les marchés permettent d’échanger des produits.",
  "Qui transforme le grain en farine ?",
  "Le meunier",
  "Le forgeron",
  "Le meunier travaille au moulin. Le forgeron travaille le métal.",
  [
   "Que récolte le paysan pour faire de la farine ?",
   "Du blé",
   "Du fer",
   "On moud les grains de blé."
  ],
  "https://ecole-elementaire-marat-echirolles.web.ac-grenoble.fr/sites/default/files/medias-v2/media-pdf/2022-03/trace_ecrite_ma.pdf#page=1",
  ""
 ],
 "Explorations": [
  "En 1492, Christophe Colomb traverse l’Atlantique vers l’ouest.",
  "Parti d’Espagne pour chercher une route vers l’Asie, il atteint des îles des Antilles. Des peuples y vivent déjà.",
  "À la fin du XVe siècle, des navigateurs européens cherchent de nouvelles routes maritimes. Les conquêtes entraînent violences, maladies et mises en esclavage des populations autochtones.",
  "Les Antilles étaient-elles habitées avant 1492 ?",
  "Oui",
  "Non",
  "Des peuples comme les Taïnos vivaient déjà dans les Antilles.",
  [
   "Quel océan sépare l’Espagne et les Antilles ?",
   "Atlantique",
   "Indien",
   "Depuis l’Espagne, il faut naviguer vers l’ouest."
  ],
  "https://ec-brossolette-yerres.ac-versailles.fr/IMG/pdf/histoire_colomb.pdf#page=3",
  ""
 ],
 "Monarchie": [
  "Pourquoi de nombreux nobles vivent-ils près de Louis XIV ?",
  "À Versailles, le roi réunit sa cour. Les nobles veulent être remarqués par lui et obtenir des faveurs.",
  "Dans une monarchie, un roi ou une reine règne. Sous Louis XIV, le château de Versailles devient un centre du pouvoir royal.",
  "Comment appelle-t-on l’entourage du roi ?",
  "La cour",
  "Le conseil municipal",
  "La cour réunit les personnes qui entourent le souverain.",
  [
   "Quel est le titre de Louis XIV ?",
   "Roi",
   "Président",
   "Il règne sur la France."
  ],
  "https://eduscol.education.fr/document/16735/download#page=1",
  ""
 ],
 "Révolution": [
  "En 1789, la France a un roi. En 1792, elle devient une république.",
  "En août 1789, les députés abolissent les privilèges et adoptent la Déclaration des droits de l’homme et du citoyen.",
  "La Révolution transforme le pouvoir par étapes. La monarchie est abolie en septembre 1792, trois ans après la prise de la Bastille.",
  "Quel événement a lieu en premier ?",
  "La prise de la Bastille",
  "Le début de la Première République",
  "1789 vient avant 1792. La monarchie ne disparaît pas dès la prise de la Bastille.",
  [
   "Quelle année vient en premier ?",
   "1789",
   "1792",
   "1789 se situe trois ans avant 1792."
  ],
  "https://eduscol.education.fr/document/16738/download#page=2",
  ""
 ],
 "Se déplacer": [
  "Pour aller à l’école, Sam pédale jusqu’à la gare puis prend le train.",
  "Sur le plan, suis son trajet. La légende te dit ce que représentent les symboles. L’échelle permet d’estimer une distance.",
  "Un itinéraire relie un départ à une arrivée. Pour le comparer à un autre, observe la distance, le temps et les transports utilisés.",
  "Sur un plan, 1 cm représente 2 km. Quelle distance représentent 3 cm ?",
  "6 km",
  "5 km",
  "Chaque centimètre représente 2 km. Trois fois 2 km font 6 km.",
  [
   "Où chercher la signification d’un symbole sur un plan ?",
   "Dans la légende",
   "Dans le titre",
   "La légende explique les symboles."
  ],
  "https://maitrelucas.fr/carte-mentale/se-deplacer-en-france/",
  ""
 ],
 "Internet": [
  "Tu ouvres une page pour revoir une leçon.",
  "Le navigateur demande la page à un serveur. Des données circulent entre les deux, puis le navigateur affiche la page.",
  "Internet relie des réseaux dans le monde entier. Un navigateur affiche des sites. Un moteur de recherche aide à les trouver.",
  "Quel outil affiche la page web ?",
  "Le navigateur",
  "Le mot de passe",
  "Le navigateur lit les données reçues. Le mot de passe sert à protéger un accès.",
  [
   "Où une page web peut-elle être stockée ?",
   "Sur un serveur",
   "Dans une souris",
   "Un serveur peut envoyer la page à ton navigateur."
  ],
  "https://eduscol.education.fr/document/16771/download#page=1",
  ""
 ],
 "Mieux habiter": [
  "Dans une cour, une partie du goudron est remplacée par de la terre et des arbres.",
  "L’eau de pluie peut entrer dans le sol. Les arbres donnent de l’ombre. Les feuilles mortes peuvent aller au composteur.",
  "On peut rendre un quartier plus agréable en végétalisant les espaces, en préservant l’eau et en réduisant les déchets.",
  "Que peux-tu mettre au compost ?",
  "Une peau de banane",
  "Une bouteille en verre",
  "La peau de banane se décompose. Le verre se trie séparément.",
  [
   "Où la pluie peut-elle entrer facilement dans le sol ?",
   "Dans un jardin",
   "Sur le goudron",
   "La terre laisse passer une partie de l’eau."
  ],
  "https://eduscol.education.fr/document/16774/download#page=1",
  ""
 ],
 "Se nourrir": [
  "Quel trajet a suivi la farine de ton pain ?",
  "L’agriculteur cultive le blé. Le meunier le transforme en farine. Le boulanger fabrique et vend le pain.",
  "Pour comprendre l’origine d’un aliment, repère sa production, sa transformation, son transport et sa vente avant sa consommation.",
  "Qui produit le blé ?",
  "L’agriculteur",
  "Le meunier",
  "Le meunier reçoit des grains déjà récoltés.",
  [
   "Que faut-il pour fabriquer du pain ?",
   "De la farine",
   "Des feuilles de papier",
   "La farine vient des grains de blé moulus."
  ],
  "https://eduscol.education.fr/document/16765/download#page=1",
  ""
 ],
 "Inégalités dans le monde": [
  "Deux enfants habitent à 4 km de l’école. Un seul dispose d’un bus.",
  "La distance est la même, mais le temps de trajet peut être très différent. Compare aussi les routes et les horaires.",
  "L’accès à l’école, aux soins, à l’eau et à Internet dépend des équipements disponibles. Des inégalités existent aussi dans un même pays.",
  "La distance suffit-elle à connaître le temps de trajet ?",
  "Non",
  "Oui",
  "Il faut aussi connaître le moyen de transport et les conditions du trajet.",
  [
   "Deux familles ont-elles toujours les mêmes moyens de transport ?",
   "Non",
   "Oui",
   "Compare les équipements disponibles."
  ],
  "https://eduscol.education.fr/document/16771/download#page=1",
  ""
 ],
 "Matière et énergie": [
  "Un glaçon disparaît dans un verre. Où est passée l’eau ?",
  "Le glaçon a reçu de la chaleur. L’eau solide est devenue liquide. C’est la fusion.",
  "La matière peut changer d’état. L’eau peut être solide, liquide ou sous forme de vapeur invisible. En refroidissant, elle peut redevenir liquide puis geler.",
  "Comment s’appelle le passage de l’eau liquide à la glace ?",
  "La solidification",
  "La fusion",
  "Pendant la solidification, l’eau devient solide. La fusion est le changement inverse.",
  [
   "Dans quel état est un glaçon ?",
   "Solide",
   "Liquide",
   "Le glaçon garde sa forme tant qu’il reste gelé."
  ],
  "https://maitrelucas.fr/carte-mentale/les-differents-etats-de-leau/",
  ""
 ],
 "Le vivant": [
  "Un lapin mange de l’herbe. Un renard mange le lapin.",
  "Dans une chaîne alimentaire, la flèche va de l’être vivant mangé vers celui qui le mange.",
  "Les plantes vertes utilisent la lumière pour produire leur matière à partir d’eau, de sels minéraux et de dioxyde de carbone. Les animaux se nourrissent d’autres êtres vivants.",
  "Dans la chaîne herbe → lapin → renard, qui mange l’herbe ?",
  "Le lapin",
  "Le renard",
  "La première flèche part de l’herbe et arrive au lapin.",
  [
   "Qui peut manger une feuille d’herbe ?",
   "Un lapin",
   "Une pierre",
   "Le lapin se nourrit de végétaux."
  ],
  "https://maitrelucas.fr/lecons/la-chaine-alimentaire-cp-ce1/",
  ""
 ],
 "Terre et espace": [
  "Pourquoi fait-il nuit quand le Soleil éclaire encore la Terre ?",
  "La moitié de la Terre tournée vers le Soleil est éclairée. Quand ta ville passe du côté opposé, il fait nuit.",
  "La Terre tourne sur elle-même en environ 24 heures. Elle tourne aussi autour du Soleil en un an environ.",
  "Quel mouvement explique le jour et la nuit ?",
  "La rotation sur elle-même",
  "Le tour du Soleil",
  "En tournant sur elle-même, la Terre expose successivement des régions différentes à la lumière.",
  [
   "De quel côté de la Terre fait-il jour ?",
   "Face au Soleil",
   "À l’opposé du Soleil",
   "Le Soleil éclaire la face tournée vers lui."
  ],
  "https://maitrelucas.fr/lecons/les-mouvements-de-la-terre-cm1-cm2/",
  ""
 ],
 "Objets et signaux": [
  "Une porte automatique s’ouvre quand tu approches.",
  "Un capteur détecte ta présence. Le système donne un ordre au moteur. Le moteur déplace la porte.",
  "Un capteur recueille une information. Un signal peut transmettre cette information par la lumière, le son ou un courant électrique.",
  "Qui détecte ta présence devant la porte ?",
  "Le capteur",
  "Le moteur",
  "Le capteur envoie l’information. Le moteur fait bouger la porte.",
  [
   "Une sonnette produit un signal…",
   "sonore",
   "lumineux uniquement",
   "Le son est une information que tu entends."
  ],
  "https://maitrelucas.fr/lecons/signal-et-information/",
  ""
 ],
 "Mouvement": [
  "Un point sur la roue d’un vélo d’appartement tourne autour de l’axe.",
  "Vu de côté, ce point décrit un cercle. S’il fait chaque tour en autant de temps à vitesse constante, son mouvement est aussi uniforme.",
  "Sépare la forme du trajet et la vitesse. Une trajectoire peut être droite ou circulaire. La vitesse peut rester constante, augmenter ou diminuer.",
  "Une nacelle de grande roue suit quelle trajectoire ?",
  "Circulaire",
  "Rectiligne",
  "Elle tourne autour du centre de la roue. Son trajet a la forme d’un cercle.",
  [
   "Quel trajet forme une ligne droite ?",
   "Rectiligne",
   "Circulaire",
   "Rectiligne signifie en ligne droite."
  ],
  "https://fondation-lamap.org/sites/default/files/sequence_pdf/Sequence_Fusees-3_Cycle3_28nov22.pdf#page=2",
  ""
 ],
 "Lecture": [
  "« Lina referme son parapluie mouillé. Elle secoue son manteau. »",
  "Le texte parle du parapluie mouillé. Tu peux en déduire qu’il a probablement plu.",
  "Cherche d’abord ce qui est écrit. Si la réponse est cachée, rassemble des indices et explique comment ils t’aident à comprendre.",
  "Quel détail fait penser à la pluie ?",
  "Le parapluie mouillé",
  "Le prénom Lina",
  "Le parapluie mouillé est un indice. Le prénom ne donne aucune information sur la météo.",
  [
   "« Le chat dort sur le tapis. » Quel lieu est écrit dans la phrase ?",
   "Le tapis",
   "Le jardin",
   "Cherche les mots après sur."
  ],
  "https://eduscol.education.fr/document/16330/download#page=2",
  ""
 ],
 "English": [
  "Where is the ball? The ball is under the table.",
  "Where veut dire « où ». Under the table signifie « sous la table ».",
  "Écoute le premier mot. Where demande un lieu, when un moment et who une personne. Pour dire où se trouve un objet, utilise in (dans), on (sur) ou under (sous).",
  "Where is the cat?",
  "Under the chair.",
  "On Monday.",
  "Where demande où se trouve le chat. Under the chair veut dire sous la chaise.",
  [
   "Quel mot veut dire « sous » ?",
   "under",
   "on",
   "On signifie sur."
  ],
  "https://ec-leguichet-orsay.ac-versailles.fr/IMG/pdf/cned_english_cm1.pdf#page=24",
  ""
 ],
 "Vivre ensemble": [
  "Quelqu’un te dit qu’un camarade a triché. Tu ne l’as pas vu.",
  "Avant de répéter cette histoire, demande-toi qui a vu les faits. Si un camarade est visé, parle à un adulte de confiance.",
  "Une rumeur est une information qui circule sans avoir été vérifiée. Tu peux aider une personne sans diffuser ce qu’on raconte sur elle.",
  "Plusieurs enfants répètent la même histoire. Est-ce une preuve ?",
  "Non",
  "Oui",
  "Une même rumeur peut être répétée par beaucoup de personnes.",
  [
   "Quelqu’un te raconte une histoire. Est-elle forcément vraie ?",
   "Non",
   "Oui",
   "Cherche une source avant de répéter une information."
  ],
  "https://cdn.reseau-canope.fr/archivage/valid/NT-education-aux-medias-et-a-l-information-2021-2022-29561-18014.pdf#page=38",
  ""
 ],
 "Arts et mouvement": [
  "Deux danseuses lèvent les bras en même temps.",
  "Elles dansent à l’unisson. Si la deuxième reprend les gestes deux temps après la première, elles dansent en canon.",
  "Observe quand commence chaque geste. La pulsation donne des battements réguliers. Le tempo indique leur vitesse.",
  "Comment appelle-t-on le même geste fait en même temps ?",
  "L’unisson",
  "Le canon",
  "En canon, les danseuses commencent à des moments différents.",
  [
   "Deux danseurs commencent ensemble. Ont-ils un décalage au départ ?",
   "Non",
   "Oui",
   "Ils partent au même instant."
  ],
  "https://portail-ressources-education-dsden74.web.ac-grenoble.fr/sites/default/files/inline-images/p2Pr9y6JprU2AMup4hyUz8dxWTUWpv3AXwlT1sm5BEHxUE9I4u.pdf#page=59",
  ""
 ],
 "Arts visuels": [
  "Dans un tableau, les fleurs cachent une partie d’une maison. Des montagnes se trouvent au loin.",
  "Les fleurs occupent le premier plan. La maison est au second plan. Les montagnes sont à l’arrière-plan.",
  "Pour repérer les plans d’une image, regarde ce qui cache une partie du reste et ce qui semble proche ou éloigné.",
  "Quel plan paraît le plus éloigné ?",
  "L’arrière-plan",
  "Le premier plan",
  "Dans cet exemple, les montagnes sont au fond du paysage.",
  [
   "Que vois-tu au premier plan ?",
   "Les objets proches",
   "Les objets les plus lointains",
   "Le premier plan paraît près de toi."
  ],
  "https://andrezieux-sud.circo.ac-lyon.fr/spip/IMG/pdf/_livret_cycle_3_complet.pdf#page=10",
  ""
 ],
 "Musique": [
  "Frappe quatre battements réguliers dans tes mains.",
  "Recommence plus vite, puis plus doucement sans ralentir. Tu viens de modifier deux choses différentes.",
  "La pulsation est le battement régulier. Le tempo indique sa vitesse. L’intensité correspond à la force du son.",
  "Tu joues plus vite. Que modifies-tu ?",
  "Le tempo",
  "Le timbre",
  "Le tempo change avec la vitesse. Le timbre permet de distinguer deux instruments.",
  [
   "Des battements plus rapprochés donnent un tempo…",
   "plus rapide",
   "plus lent",
   "On entend davantage de battements pendant la même durée."
  ],
  "https://portail-ressources-education-dsden74.web.ac-grenoble.fr/sites/default/files/inline-images/p2Pr9y6JprU2AMup4hyUz8dxWTUWpv3AXwlT1sm5BEHxUE9I4u.pdf#page=59",
  ""
 ],
 "EPS et coopération": [
  "Dans un relais, chaque coureur parcourt une partie de la distance.",
  "Le donneur apporte le témoin. Le receveur se met en mouvement pour le prendre dans la zone prévue.",
  "Le résultat dépend de toute l’équipe. Pour progresser, observe le moment du départ et la transmission du témoin.",
  "Que doit regarder un observateur pour aider le duo ?",
  "Le passage du témoin",
  "La couleur des chaussures",
  "Observer où et quand le témoin est transmis aide les deux coureurs à se coordonner.",
  [
   "Quel objet passe d’un coureur à l’autre dans un relais avec témoin ?",
   "Le témoin",
   "Le chronomètre",
   "Le chronomètre sert à mesurer le temps."
  ],
  "https://cpd-eps-premier-degre-rhone.enseigne.ac-lyon.fr/spip/IMG/pdf/c1_relais_aux_cycles_2_et_3_definitif.pdf#page=32",
  ""
 ]
}
for(const [key,g] of Object.entries(guides)){
 sheets[key]=[g[2],g[0],g[1],g[6],...g.slice(3,6)]
}



