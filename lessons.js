const sheets={}
function sheet(s,data){sheets[s]=data.split('|')}
const intro=[
'Pour réunir deux quantités, ajoute les dizaines puis les unités.|34 + 25|34 + 20|54 + 5 = 59|23 + 14|37|27',
'Retirer une quantité, c’est soustraire. Vérifie en additionnant le reste et la quantité retirée.|52 − 18|52 − 20|32 + 2 = 34|40 − 15|25|35',
'Multiplier revient à compter des groupes de même taille. Pour multiplier par 6, prends cinq groupes puis ajoute le sixième.|6 × 4|20 + 4|24|3 groupes de 5|15|8',
'Dans un partage équitable, chaque groupe reçoit autant. Vérifie par une multiplication.|24 ÷ 3|3 × ? = 24|8|18 ÷ 3|6|9',
'Dessine ce que tu as au départ. Si tu reçois, tu réunis. Si tu donnes, tu enlèves. Si les paquets sont identiques, compte les groupes.|12 billes|+ 5 reçues|17 billes|Tu as 8 billes et en donnes 3.|5|11',
'Pour plusieurs étapes, donne un nom à chaque résultat. Commence par trouver le total ou la réserve disponible.|3 lots de 6|18 objets|− 2 = 16|2 lots de 5 puis 3 objets retirés.|7|13',
'Cherche d’abord la quantité utile. Pour transporter tout le monde, un groupe incomplet occupe aussi un véhicule.|13 élèves|6 par van|3 vans|Combien de vans de 5 places pour 11 enfants ?|3|2',
'Le dénominateur partage le tout en parts égales. Le numérateur compte les parts choisies. Pour 3 quarts de 20, une part vaut 5, trois valent 15.|20 ÷ 4|5 × 3|15|La moitié de 18|9|6',
'Une unité vaut dix dixièmes. Aligne les virgules avant de calculer. Dix dixièmes forment une nouvelle unité.|1,7 + 0,6|23 dixièmes|2,3|0,8 + 0,5|1,3|0,13',
'Le périmètre mesure le tour. L’aire mesure la surface. Pour un rectangle de 4 cm sur 3 cm, le tour mesure 14 cm et la surface 12 cm².|4 × 3|12 carreaux|12 cm²|Pour le contour, quelle unité ?|cm|cm²',
'Un mètre vaut cent centimètres. Convertis tout dans la même unité avant de réunir les mesures.|2 m 8 cm|200 + 8|208 cm|3 m 4 cm|304 cm|34 cm',
'Si le tarif est toujours le même, cherche le prix pour une seule unité puis multiplie.|3 pour 12 €|1 pour 4 €|5 pour 20 €|2 billets coûtent 6 €. Prix de 4 billets ?|12 €|8 €',
'Cherche ce qui change entre deux termes. Vérifie la règle sur au moins deux passages.|4|7 (+3)|10 (+3)|Après 2, 6, 10…|14|12',
'Si chaque bille a autant de chances de sortir, compte les billes de la couleur demandée puis le nombre total de billes.|2 rouges|3 vertes|5 en tout|Chances de tirer une rouge ?|2 sur 5|3 sur 5',
'Une heure dure 60 minutes. Avance jusqu’à l’heure ronde, puis additionne le temps restant.|8 h 45|9 h (+15)|9 h 10 (+10)|Durée de 8 h 45 à 9 h 10 ?|25 min|65 min']
math.forEach((s,k)=>sheet(s,intro[k]))
const french=[
'Le présent peut dire ce qui se passe maintenant. Repère le sujet et change la terminaison selon la personne.|je parle|nous parlons|ils parlent|Nous … (finir)|finissons|finirons',
'L’imparfait décrit une habitude ou un décor passé. Prends nous au présent, enlève -ons et ajoute ais, ais, ait, ions, iez ou aient. Pour être, pars de ét-. Devant a, écris je mangeais et je plaçais. Devant i, écris nous mangions et vous placiez. Garde les deux i dans nous criions.|nous jouons|jou-|tu jouais|Avant, vous … (jouer)|jouiez|jouions',
'Le futur simple situe une action à venir. Le radical se termine par r. Ajoute ai, as, a, ons, ez ou ont.|partir|partir + ons|partirons|Demain, je … (finir)|finirai|finissais',
'Un temps composé se construit avec un auxiliaire et un participe passé. Au passé composé, être ou avoir est au présent.|nous|avons|réussi|Elle … dormi.|a|avait',
'Le sujet commande l’accord du verbe. Remplace tout le groupe par un pronom, puis vérifie avec « c’est … qui » ou « ce sont … qui ».|Les deux chats|→ ils|dorment|Le chat de Zoé dort. Sujet ?|Le chat de Zoé|Zoé',
'Change le temps de la phrase. Le verbe conjugué change. Au passé composé, repère les deux mots.|Il court|Il courait|Il courra|Le vent souffle. Verbe ?|souffle|vent',
'Le COD complète le verbe directement. On peut souvent le remplacer par le, la ou les devant le verbe.|Léo lit|le livre|Léo le lit|Elle lave son pull. COD ?|son pull|Elle',
'Dans un groupe nominal, le nom commande les accords. Avec être, le participe passé des verbes étudiés suit le sujet. Avec avoir, cherche le COD.|une fleur|des fleurs|rouges|Des maisons …|blanches|blanc',
'Des homophones ont le même son. Remplace le mot par un autre de même nature. Le verbe avoir peut changer de temps.|Il a faim|Il avait faim|a sans accent|Emma … un vélo.|a|à',
'La nature est la classe du mot. Un déterminant introduit un nom. L’adjectif décrit le nom. Un adverbe peut préciser une action.|un|petit|chat|Nature de petit ?|adjectif|verbe',
'Un synonyme donne un sens proche. Un antonyme exprime le contraire. Une famille de mots partage une base et un sens.|chanter|chant|chanteur|Contraire de lent ?|rapide|calme',
'Le passé simple raconte une action achevée dans un récit. Compare les troisièmes personnes. Il chanta, ils chantèrent. Il finit, ils finirent.|Il dormait|soudain|il cria|Ils … soudain. (entrer)|entrèrent|entraient',
'Le plus-que-parfait exprime un fait déjà accompli à un moment passé. Conjugue être ou avoir à l’imparfait puis ajoute le participe.|Quand il arriva|elle avait|déjà fini|Elle … déjà mangé quand il arriva.|avait|a',
'Premier groupe en -er sauf aller. Deuxième en -ir avec nous en -issons. Les autres, dont partir et aller, sont du troisième groupe. Être et avoir sont étudiés à part.|finir|nous finissons|2e groupe|Partir, nous partons.|3e groupe|2e groupe',
'Pour former le participe passé, essaie « il a … » ou « il est … ». Au premier groupe, remplace -er par -é. Au deuxième, -ir par -i. Au troisième, apprends les formes comme vu, écrit, fait, pris.|choisir|il a choisi|choisi|Participe passé de faire ?|fait|faire',
'Lis toute la phrase, puis cherche le mot qui commande l’accord. Pour les verbes, remplace le sujet par un pronom. Vérifie les lettres muettes.|Les chats|→ ils|dorment|Les enfants …|jouent|joue',
'Dans ces phrases avec être, le participe passé s’accorde avec le sujet en genre et en nombre.|Tom est parti|Léa est partie|Elles sont parties|Elles sont …|venues|venu',
'Avec avoir, le participe passé s’accorde avec le COD seulement si le COD est placé avant lui. Compare « Il a lavé les vestes » et « les vestes qu’il a lavées ».|les vestes|qu’il a|lavées|Elle a … les sacs.|porté|portés',
'Pour choisir entre -er et -é, remplace le verbe par vendre ou vendu. Vendre indique l’infinitif. Vendu indique le participe.|Il va vendre|Il va jouer|Il a joué|Je veux …|marcher|marché']
skills[1].forEach((s,k)=>sheet(s,french[k]))
sheet('Dictée mémoire','Lis une fois pour comprendre puis repère les chaînes d’accord. Revois les mots dans ta tête et vérifie les terminaisons.|Les|petits|oiseaux|Les oiseaux …|chantent|chante')
sheet('Lecture','Distingue ce qui est écrit de ce que tu déduis. Si tu imagines une explication, retrouve les mots du récit qui la justifient.|Sol mouillé|Parapluie ouvert|Pluie probable|Une cape trempée prouve-t-elle qu’il neige ?|Non|Oui')
const world=[
'La République repose sur des lois et des représentants élus. La gratuité de l’école publique et l’obligation d’instruction permettent à davantage d’enfants d’apprendre.|1870|1881|1882|Une loi s’applique-t-elle uniquement à son auteur ?|Non|Oui',
'Au XIXᵉ siècle, la vapeur entraîne des machines. Les usines attirent des ouvriers en ville. Les trains transportent plus vite marchandises et voyageurs.|charbon|vapeur|locomotive|Où extrait-on le charbon ?|mine|gare',
'Deux conflits mondiaux marquent le XXᵉ siècle. Après 1945, des États européens cherchent à éviter un nouveau conflit par la coopération.|1914–1918|1939–1945|1957|Quel conflit commence en premier ?|1914–1918|1939–1945',
'Au Moyen Âge, le travail de la terre nourrit une grande partie de la population. Des artisans transforment les récoltes.|blé|farine|pain|Que produit le moulin à blé ?|farine|pain',
'Les Européens cherchent de nouvelles routes maritimes. Les conquêtes ont des conséquences graves pour les peuples déjà installés.|Europe|Atlantique|Antilles|Ces îles étaient-elles habitées en 1492 ?|Oui|Non',
'Dans une monarchie, un roi ou une reine règne. Versailles devient un centre du pouvoir royal.|palais|cour|roi|Louis XIV était-il élu président ?|Non|Oui',
'En 1789, les privilèges sont abolis. En 1792, la royauté prend fin et le temps de la République commence.|1789|1792|République|Lequel vient avant 1792 ?|1789|1804',
'Un trajet relie un départ à une destination. La légende explique les symboles et l’échelle donne les distances. À 1 cm pour 2 km, 3 cm valent 6 km.|🚲 Maison|🚆 Gare|🏫 École|Deux modes de transport utilisés ?|Oui|Non',
'Internet relie des réseaux. Les messages circulent sous forme de données entre appareils et serveurs, souvent par des fibres optiques.|ordinateur|réseau|serveur|Une fibre transporte un signal…|lumineux|sonore',
'Les surfaces végétalisées offrent de l’ombre et laissent souvent pénétrer l’eau. Les déchets organiques peuvent nourrir le sol après compostage.|feuilles|compost|sol|Composter une peau de banane ?|Oui|Non',
'La matière change d’état. Dans un mélange, on filtre les grains solides mais le sel dissous traverse un filtre à café. Une lampe exige un circuit fermé et une source d’énergie.|glace|eau liquide|vapeur|La glace qui fond devient…|liquide|gazeuse',
'Les plantes vertes produisent leur matière grâce à la lumière, au dioxyde de carbone, à l’eau et aux sels minéraux. Les animaux mangent d’autres êtres vivants.|herbe|lapin|renard|Qui mange l’herbe ?|lapin|renard',
'La Terre tourne sur elle-même en environ un jour. Elle fait le tour du Soleil en un an. Sa face éclairée est dans le jour.|Soleil|lumière|Terre|Une rotation dure environ…|24 h|1 an',
'Repère le premier mot de la question. Where demande un lieu, when un moment, how old un âge. Under signifie sous.|Where ?|under|the table|Where demande…|un lieu|un âge',
'Avant d’agir, pense aux conséquences pour les autres. Protège la vie privée et cherche un adulte de confiance en cas de problème.|observer|écouter|aider|Une rumeur est-elle une preuve ?|Non|Oui',
'En musique, le tempo donne la vitesse. En danse, les mouvements peuvent suivre la même pulsation. En dessin, le premier plan est le plus proche.|1 · 2|3 · 4|ensemble|Le tempo indique…|la vitesse|le volume']
;[2,3,4,6,7,8].flatMap(i=>skills[i]).forEach((s,k)=>sheet(s,world[k]))
function visual(items){return '<div class=steps>'+items.map(x=>'<b>'+x+'</b>').join('<span>→</span>')+'</div>'}
function diagram(s,ex){
 const bar=(n,k)=>'<div class=bars>'+Array.from({length:n},(_,i)=>'<b style="background:'+(i<k?'#81d6bc':'#fbe1ad')+'">5</b>').join('')+'</div>'
 if(s==='Fractions')return bar(4,3)+'<small>Trois parts vertes sur quatre · 3 × 5 = 15</small>'
 if(s==='Multiplication')return '<div style="text-align:center;letter-spacing:5px;color:#137a73">'+('●●●●<br>'.repeat(6))+'</div>'+visual(ex)
 if(s==='Géométrie')return '<svg viewBox="0 0 280 140" width="100%" aria-label="Rectangle de quatre colonnes et trois lignes"><path fill="#ace6ce" stroke="#283c79" stroke-width="3" d="M75 26H215V131H75Z"/><path stroke="#283c79" d="M110 26V131 M145 26V131 M180 26V131 M75 61H215 M75 96H215"/><text x="128" y="19">4 cm</text><text x="28" y="80">3 cm</text></svg>'
 if(s==='Problèmes CM2')return visual(['6 places','6 places','1 élève'])+'<small>Deux véhicules pleins et un dernier pour la personne restante.</small>'
 if(s==='Terre et espace')return '<svg viewBox="0 0 300 110" width="100%"><circle fill="#ffc252" cx="47" cy="50" r="35"/><path d="M90 50H180L165 40M180 50L165 60" fill="none" stroke="#cb8036" stroke-width="3"/><circle cx="235" cy="50" r="40" fill="#263861"/><path d="M235 10A40 40 0 0 0 235 90Z" fill="#80d7cb"/><text x="189" y="108">jour</text><text x="247" y="108">nuit</text></svg>'
 return visual(ex)
}
function keyFor(s){return s.startsWith('Table de ')?'Multiplication':sheets[s]?s:'Lecture'}
function lesson(s=cur[5],i=cur[4],inGame=true,browse=false){
 if(inGame&&!done)used=true
 silence()
 let key=keyFor(s),[rule,a,b,c,q,right,wrong]=sheets[key]
 let detail=inGame&&!browse?'<aside><b>Pour ton exercice</b><br>'+cur[2]+'</aside>':''
 let more=i===2?'<details><summary>Repère historique</summary>'+eras[epochFor(s)][3]+'</details>':''
 let memory=btn('Je vérifie ma mémoire','recall()','go')
 let text='<h2>'+s+'</h2>'+(i===0&&typeof lucas==='function'?lucas(s):'')+'<div id=rule><b>Je retiens</b><p>'+rule+'</p>'+diagram(key,[a,b,c])+detail+more+'<p>'+memory+'</p></div><div id=remember hidden><p>'+q+'</p>'+shuffle([right,wrong]).map(x=>btn(x,'verifyRecall('+(x===right)+')')).join(' ')+'<aside id=recallResult hidden></aside></div>'
 let back=inGame?btn('Revenir à mon exercice','pop.close()'):''
 if(inGame){pop.innerHTML=back+choiceLinks(cur[4])+text+lessonLinks(i,true)+back;pop.classList.add('lesson');pop.onclose=()=>{pop.classList.remove('lesson');pop.onclose=null};if(!pop.open)pop.showModal();pop.scrollTop=0}
 else show('<section>'+lessonLinks(i,false)+btn('M’entraîner',i===5?'books()':s==='Dictée mémoire'?"levelsFor(1,0,0,'memory')":'levelsFor('+i+','+skills[i].indexOf(key)+')','go')+text+lessonLinks(i,false)+' '+(i===2?btn('Sur la frise','timeline('+epochFor(s)+')'):i===4?btn('Expérimenter','lab()'):i===1?btn('Les verbes','lex()'):'')+'</section>')
 window.recall=()=>{$('#rule').hidden=true;$('#remember').hidden=false}
 window.verifyRecall=ok=>{let e=$('#recallResult');e.hidden=false;e.innerHTML=(ok?'Oui ! '+right+'.':'Relis la règle puis essaie encore.')+' '+btn('Revoir la leçon','reviewRule()')}
 window.reviewRule=()=>{$('#rule').hidden=false;$('#remember').hidden=true;$('#recallResult').hidden=true}
}
function lessonLinks(i,inside=true){
 const name=names[i].toLowerCase()
 const open=inside?'browseLessons':'notebook'
 return '<div class=routes>'+btn('← Leçons '+(/^[aeiou]/.test(name)?'d’':'de ')+name,open+'('+i+')')+btn('Toutes les leçons',open+'()')+'</div>'
}
function subjects(i){return i===5?['Lecture']:i===1?[...skills[i],'Dictée mémoire']:skills[i]}
function catalogue(i,inside){
 const all=i==null
 let result=all?'<h2>Toutes les leçons</h2>':btn('← Toutes les leçons',inside?'browseLessons()':'notebook()')+'<h2>'+names[i]+'</h2>'
 if(all)return result+'<div class=grid>'+names.map((n,j)=>btn(n,(inside?'browseLessons':'notebook')+'('+j+')','tile')).join('')+'</div>'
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
function special(i){return '<p>'+({1:btn('Les trois groupes · 48 verbes','lex()','go')+' '+btn('Dictée mémoire',"levelsFor(1,0,0,'memory')")+' '+btn('Dictées à trous','levelsFor(1,'+skills[1].indexOf('Dictées à trous')+')'),2:btn('Frise illustrée','timeline()','go'),4:btn('Expériences commentées','lab()','go')}[i]||'')+'</p>'}
function unit(i,s,lessonText,items){sheet(s,lessonText);rows(i,s,items)}
unit(3,'Se nourrir','Les aliments suivent un trajet du producteur au consommateur. Les cultures dépendent du sol, du climat et des techniques. Les habitudes diffèrent selon les régions et les familles.|champ|moulin|boulangerie|Qui cultive le blé ?|agriculteur|meunier','D’où vient la farine de blé ?|des céréales|du lait|de la viande|Le blé est une plante cultivée.;Pourquoi irriguer une culture ?|apporter de l’eau|accélérer le transport|récolter le grain|Les racines absorbent de l’eau.;Quel est le circuit le plus direct ?|vente à la ferme|vente après trois grossistes|vente après deux centrales|Compte les intermédiaires.;Que fait le meunier ?|il moud les grains|il pêche|il trait les vaches|Son outil est le moulin.')
unit(3,'Inégalités dans le monde','La distance et les équipements changent l’accès aux services. Compare le temps de trajet et les moyens disponibles. Dans un même pays, les situations varient.|maison|trajet|école|Deux villages du même pays ont-ils toujours les mêmes services ?|Non|Oui','Qui passe le plus de temps en chemin ?|Lina, 50 minutes|Sam, 15 minutes|Noé, 25 minutes|Compare les durées.;Quel équipement facilite l’accès aux soins ?|dispensaire|stade|cinéma|On y consulte un soignant.;Que rend possible une conduite d’eau potable ?|un accès à l’eau chez soi|un train plus rapide|un meilleur signal mobile|Elle transporte de l’eau.;Quel indice mesure un accès difficile à l’école ?|deux heures de trajet|la couleur des murs|la taille du tableau|Observe la durée.')
unit(4,'Objets et signaux','Un objet répond à un besoin. Le capteur reçoit une information, une commande est traitée puis une action a lieu. Un signal peut être lumineux ou sonore.|détecter|traiter|agir|Un feu rouge est un signal…|lumineux|sonore','Un réveil sonne. Quel signal reçoit-on ?|sonore|lumineux|thermique|Quel sens utilises-tu ?;Quel dispositif détecte une présence ?|un capteur|une roue|un levier|Détecter est sa fonction.;Quel besoin satisfait un vélo ?|se déplacer|réfrigérer|mesurer la pluie|Pense à son usage principal.;Une porte automatique détecte une personne. Quelle action suit ?|elle s’ouvre|elle mesure le vent|elle chauffe|Cherche le mouvement.')
unit(4,'Mouvement','On décrit le mouvement par rapport à un repère. La trajectoire est le chemin suivi. À durée égale, le mobile le plus rapide parcourt la plus grande distance.|départ|trajet|arrivée|La nacelle d’une grande roue suit un…|cercle|segment droit','Une bille suit une ligne droite. Sa trajectoire est…|rectiligne|circulaire|immobile|Cherche le sens de recti.;À durée égale, qui va le plus vite ?|20 m parcourus|12 m parcourus|5 m parcourus|Compare les distances.;Assis dans un bus qui roule, tu es immobile par rapport…|à ton siège|à l’arrêt de bus|à la route|La distance à cet objet reste constante.;Un vélo accélère. Sa vitesse…|augmente|diminue|reste la même|Accélérer signifie aller plus vite.')
unit(8,'Arts visuels','Le premier plan paraît proche. L’arrière-plan est loin. Pour suggérer la distance, le peintre peut superposer des formes et réduire la taille apparente des objets lointains.|🌷 fleurs|🏡 maison|⛰ montagne|Quel plan paraît le plus loin ?|arrière-plan|premier plan','Quel genre représente une personne ?|portrait|paysage|nature morte|Pense au visage.;Quelle couleur évoque souvent le froid ?|bleu|orange|rouge|Pense aux glaciers.;Deux arbres identiques à des distances différentes. Le plus loin paraît…|plus petit|plus grand|plus proche|Pense à la perspective.;Comment s’appelle la ligne où mer et ciel semblent se rejoindre ?|horizon|verticale|contour|Regarde au loin.')
unit(8,'Musique','La pulsation est un battement régulier. Le tempo est sa vitesse. L’intensité correspond à la force du son et le timbre permet de reconnaître une voix ou un instrument.|♩ ♩|♩ ♩|♩ ♩|Quel mot désigne la vitesse ?|tempo|timbre','Le son devient plus fort. Que change-t-on ?|intensité|tempo|durée|Pense au volume.;On reconnaît une flûte et un piano jouant la même note grâce au…|timbre|tempo|silence|Chaque instrument a sa couleur sonore.;Chanter tous ensemble la même mélodie, c’est chanter…|à l’unisson|en alternance|en silence|Les voix se rejoignent.;Quel instrument comporte des cordes ?|violon|tambour|flûte|On les frotte avec un archet.')
unit(8,'EPS et coopération','Un relais est une course collective. Les coureurs se répartissent le trajet et se transmettent le témoin. En sport collectif, on aide un partenaire en se rendant disponible.|observer|se placer|coopérer|Dans un relais, le résultat est…|collectif|individuel','En jeu collectif, où te placer pour recevoir une passe ?|dans un espace libre|derrière un adversaire|hors du terrain|Ton partenaire doit te voir.;Sur une carte, que consulter pour comprendre les symboles ?|la légende|la date|le titre seul|Chaque figuré a un sens.;Pour courir longtemps, quelle stratégie choisir ?|une allure régulière adaptée|un sprint au départ|des accélérations maximales|Pense à répartir ton effort.;En danse, les partenaires démarrent le même geste en décalé. C’est…|un canon|un unisson|un arrêt|Le second suit le premier.')
for(const [s,q,a,b,c,h] of [
['Vie au Moyen Âge','Où les artisans vendent-ils leurs produits ?','au marché','dans la réserve du moulin','dans les champs uniquement','Les marchands s’y rassemblent.'],
['Explorations','Quelle région Colomb atteint-il en 1492 ?','les Antilles','l’Australie','le Japon','Il a traversé l’Atlantique.'],
['Monarchie','Comment nomme-t-on l’entourage du roi à Versailles ?','la cour','la mairie','la commune','Les courtisans y vivent.'],
['Révolution','Quel texte est adopté en août 1789 ?','la Déclaration des droits de l’homme et du citoyen','le traité de Rome','le Code civil','Il proclame la liberté et l’égalité en droits.']
])add(2,s,q,a,h,b,c)
