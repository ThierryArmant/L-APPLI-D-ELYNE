const eras=[
['Préhistoire',0,'Peindre une grotte','À Lascaux, les représentations animales datent du Paléolithique. Les traces de pigments permettent de savoir comment on peignait. Leur signification reste discutée.','Pourquoi ne peut-on pas connaître toutes les intentions des artistes ?','Les images sont des traces. Les artistes ne nous ont pas laissé d’explication écrite.'],
['Iᵉʳ siècle',1,'Orange, une ville romaine','Au théâtre antique d’Orange, les spectateurs s’installent sur des gradins autour de la scène. Comme les routes et les aqueducs, cet édifice témoigne de la présence romaine en Gaule.','À quoi servaient les gradins ?','Ils permettaient au public de voir les spectacles.'],
['XIᵉ – XIIIᵉ siècles',-1,'Au village médiéval','Les paysans cultivent des terres dans une seigneurie. Ils versent des redevances et doivent parfois des journées de travail au seigneur. Le moulin transforme le grain en farine. Les villes rassemblent aussi des marchands et des artisans.','Que relie le trajet du grain ?','Le champ, le moulin et le four. Chacun a une fonction différente.'],
['1492',-2,'Des continents déjà habités','Christophe Colomb traverse l’Atlantique et atteint les Antilles, déjà peuplées. Les conquêtes européennes bouleversent la vie des peuples autochtones. Maladies, violences et travail forcé font de très nombreuses victimes. La traite atlantique déporte ensuite des millions d’Africains réduits en esclavage.','Pourquoi éviter de dire que ces terres étaient nouvelles pour tout le monde ?','Des peuples y vivaient bien avant l’arrivée des Européens.'],
['1682',2,'La cour à Versailles','Louis XIV installe durablement la cour et le gouvernement à Versailles. Le palais, les jardins et les cérémonies montrent la puissance du roi. Dans la monarchie absolue, le roi concentre les pouvoirs.','Que raconte la taille du château ?','Elle met en scène la richesse et la puissance du roi.'],
['1789',3,'Une année révolutionnaire','Le 14 juillet, des Parisiens prennent la Bastille, prison royale. En août, l’Assemblée met fin aux privilèges et adopte la Déclaration des droits de l’homme et du citoyen. La France reste une monarchie jusqu’en 1792.','La prise de la Bastille crée-t-elle immédiatement la République ?','Non. La Première République commence en septembre 1792.'],
['XIXᵉ siècle',5,'Du charbon aux chemins de fer','La chaleur produite par le charbon transforme l’eau en vapeur. Dans une locomotive, la vapeur met en mouvement des pistons reliés aux roues. Le chemin de fer rapproche les villes. Près des usines, les quartiers ouvriers se développent. Les journées de travail sont souvent longues.','Quels changements le train apporte-t-il ?','Le transport des personnes et des marchandises devient plus rapide sur de longues distances.'],
['1870 – 1905',4,'L’école de la République','La IIIᵉ République est proclamée en 1870. En 1881, l’école primaire publique devient gratuite. En 1882, l’instruction devient obligatoire de 6 à 13 ans et l’enseignement primaire public devient laïque. En 1905, la loi sépare les Églises et l’État.','Pourquoi la gratuité facilite-t-elle l’accès à l’école ?','Les familles n’ont plus à payer les frais de scolarité de l’école primaire publique.'],
['1914 – 1918',6,'Une lettre du front','Pendant la Première Guerre mondiale, des soldats vivent dans les tranchées. Les lettres relient le front aux familles. Les civils participent à l’effort de guerre et subissent aussi les violences. Le 11 novembre 1918, un armistice arrête les combats sur le front occidental.','Une lettre suffit-elle pour raconter la guerre entière ?','Elle apporte un point de vue. On la compare à d’autres témoignages et documents.'],
['1939 – 1945',-3,'Occupation, persécutions et Résistance','En 1940, l’Allemagne nazie occupe une partie de la France. Le régime de Vichy collabore. Les nazis et leurs complices organisent le génocide des Juifs, la Shoah, et celui des Roms et des Sinti. Des personnes résistent, cachent des familles ou diffusent des journaux clandestins. En 1943, Jean Moulin réunit le Conseil national de la Résistance.','Pourquoi imprimer des journaux en secret ?','Pour contourner la censure et informer malgré les interdictions.'],
['1944 – 1945',7,'Un bulletin dans l’urne','Le 21 avril 1944, les Françaises obtiennent le droit de voter et de se présenter aux élections. Le 29 avril 1945, elles votent pour la première fois aux élections municipales.','Pourquoi retenir deux dates ?','Le droit est reconnu en 1944 et exercé pour la première fois en 1945.'],
['1957 – 1993',8,'Construire la paix en Europe','Après deux guerres mondiales, des États décident de coopérer. En 1957, six pays signent les traités de Rome. En 1993, le traité de Maastricht entre en vigueur et crée l’Union européenne. L’Europe est un continent. Tous ses pays ne font pas partie de cette union.','Pourquoi travailler ensemble ?','Les États souhaitent préserver la paix et faciliter les échanges.']
]
const events=[
['Vie au Moyen Âge','Qui transforme le grain en farine ?','le meunier','le forgeron','le tisserand','Pense à la fonction du moulin.',2],
['Explorations','Quel océan traverse Colomb en 1492 ?','Atlantique','Pacifique','Indien','Situe les Antilles par rapport à l’Europe.',3],
['Monarchie','Quel roi installe sa cour à Versailles en 1682 ?','Louis XIV','Louis XVI','François Ier','Il est surnommé le Roi-Soleil.',4],
['Révolution','Quelle prison est prise le 14 juillet 1789 ?','la Bastille','Versailles','le Louvre','C’est un symbole du pouvoir royal.',5]]
for(let [s,q,a,b,c,h,j] of events){
 add(2,s,q,a,h,b,c)
 let extra=[
 ['Qui cultive les terres de la seigneurie ?','les paysans','les chevaliers','les orfèvres','Pense aux travaux des champs.'],
 ['Qui vit aux Antilles avant les Européens ?','des peuples autochtones','personne','des colons européens','Les îles étaient déjà habitées.'],
 ['Que symbolisent les jardins de Versailles ?','la puissance royale','la République','la vie en usine','Observe qui commande les travaux.'],
 ['En quelle année commence la Première République ?','1792','1789','1804','Trois années après la prise de la Bastille.']][j-2]
 add(2,s,extra[0],extra[1],extra[4],extra[2],extra[3])
}
const epochFor=s=>({'La République':7,'Âge industriel':6,'Guerres et Europe':8}[s]??events.find(x=>x[0]===s)?.[6]??0)
function historicArt(n){
 if(n>=0)return '<div role=img aria-label="'+eras.find(a=>a[1]===n)[2]+'" class=epoch style="background-position:'+n%3*50+'% '+Math.floor(n/3)*50+'%"></div>'
 return visual([null,['🌾 Champ','⚙ Moulin','🥖 Four'],['Europe','⛵ Atlantique','Antilles'],['✍ Écrire','📰 Imprimer','Diffuser']][-n])
}
function historyTimeline(j=2){
 let [date,n,title,story,q,a]=eras[j]
 show(btn('← Histoire','openTopic(2)')+'<h1>Voyager dans le temps</h1><small>Repères dans l’ordre du temps · intervalles non proportionnels</small><div class=rail>'+eras.map(([t],i)=>btn(t,'historyTimeline('+i+')',i===j?'go':'')).join('')+'</div><section><small>'+date+' · '+(j+1)+' / '+eras.length+'</small><h2>'+title+'</h2>'+(typeof videoButton==='function'?videoButton([eraVideos[j]]):'')+'<div class=spread><div>'+historicArt(n)+'<small>'+(n<0?'Schéma explicatif':'Illustration reconstituée, créée pour la leçon')+'</small></div><div>'+story+'<aside><b>'+q+'</b><details><summary>Vérifier mon idée</summary>'+a+'</details></aside></div></div><div class=row>'+(j?btn('← Avant','historyTimeline('+(j-1)+')'):'')+(j<eras.length-1?btn('Après →','historyTimeline('+(j+1)+')','go'):'')+'</div></section>')
 let rail=$('.rail');rail.scrollLeft=rail.querySelector('.go').offsetLeft-rail.clientWidth/3
}

