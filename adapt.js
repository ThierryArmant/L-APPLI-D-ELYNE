let support=false,choosing=false
function skillName(s){
 const r=record(s)
 if(!r.n)return 'Départ CM2'
 return ['Bases à revoir','CM2 guidé','CM2 autonome'][r.l]
}
function rates(results=[]){
 const n=results.length, count=c=>results.filter(x=>x===c).length
 const solo=count('S'),help=count('A'),retry=count('R'),miss=count('X')
 return {n,solo,help,retry,miss,success:n?(n-miss)/n:0,independent:n?solo/n:0,errors:n?(retry+miss)/n:0}
}
function report(s,r){
 const v=rates(r.recent),pct=n=>Math.round(100*n)+' %'
 return '<section style="margin:12px 0;padding:16px"><b>'+s+' · '+skillName(s)+'</b><br><small>Depuis le début · '+r.ok+' sur '+r.n+' réussis</small>'+(v.n?
 '<p>Sur les '+v.n+' derniers exercices évalués</p><progress aria-label="Réussite autonome" max="1" value="'+v.independent+'"></progress><b>'+pct(v.independent)+' sans aide au premier essai</b><br>'+pct(v.success)+' réussis au total · '+pct(v.errors)+' avec au moins une erreur<p>'+v.solo+' sans aide · '+v.help+' avec aide dès le premier essai · '+v.retry+' après erreur · '+v.miss+' avec corrigé</p>'+(r.support?'Un exercice plus simple est prévu.':r.ready?'Prêt pour les défis de cette notion.':'La prochaine série poursuit cet entraînement.'):'Les prochains exercices préciseront ton niveau.')+'</section>'
}
function updateSkill(r,q,ok){
 const solo=ok&&!tries&&!used
 if(solo)r.solo=(r.solo||0)+1
 if(used)r.help=(r.help||0)+1
 const result=!ok?'X':tries?'R':used?'A':'S'
 r.recent=[...(r.recent||[]),result].slice(-10)
 r.window=[...(r.window||[]),result].slice(-10)
 r.good=solo?[...new Set([...(r.good||[]),q])].slice(-10):r.good||[]
 const v=rates(r.window)
 r.support=!ok||tries>=2||(!solo&&v.n>=3&&v.errors>=.5)
 if(!solo){r.due=Date.now()+86400000;r.ready=false}
 else if(r.due&&Date.now()>=r.due)r.due=0
 if(v.n<5)return
 const up=v.independent>=.8&&r.good.length>=3
 const down=v.errors>.5&&result!=='A'
 if(up||down){
  r.ready=up&&r.l===2
  r.l=Math.max(0,Math.min(2,r.l+(up?1:-1)))
  r.window=[];r.good=[];r.support=false
 }
}
function extraMath(k,l){
 let a=3+rand(l===2?24:9),b=2+rand(7),c=1+rand(b-1),m=a*b
 let [q,x,h]=[
 ['Il y a '+a+' albums avec '+b+' photos chacun. Combien de photos en tout ?',m,'Chaque album contient autant de photos.'],
 ['Une équipe a '+m+' points et en gagne '+b+'. Elle partage le total entre '+b+' joueurs. Combien de points chacun ?',a+1,'Ajoute les points avant de partager.'],
 ['La classe prépare '+a+' sachets de '+b+' biscuits. Elle veut en offrir '+(m+c)+' en tout. Combien de biscuits manque-t-il ?',c,'Compare le nombre préparé et le nombre souhaité.'],
 ['Sur '+m+' pages, Léa a lu '+c+'/'+b+' du livre. Combien de pages lui reste-t-il à lire ?',m-a*c,'Cherche la valeur d’une part puis compte les parts restantes.'],
 ['Une corde mesure '+a+',8 m. On coupe '+c+',9 m. Quelle longueur reste en mètres ?',a-c-.1,'Compte en dixièmes, puis remets la virgule.'],
 ['Un rectangle mesure '+a+' cm sur '+b+' cm. Quel est son périmètre en cm ?',2*(a+b),'Additionne les longueurs des quatre côtés.'],
 [a+' kg et '+b+' g font combien de grammes ?',1000*a+b,'Un kilogramme vaut mille grammes.'],
 ['Pour '+b+' personnes, il faut '+m+' g de farine. Combien de grammes pour '+c+' personnes ?',a*c,'Calcule la quantité pour une personne.'],
 ['Quel nombre manque dans la suite régulière '+(a+3*b)+', '+(a+2*b)+', …, '+a+' ?',a+b,'De combien diminue-t-on à chaque pas ?'],
 ['Une roue a '+(b+c)+' secteurs égaux dont '+c+' verts. Combien de chances sur '+(b+c)+' de ne pas tomber sur le vert ?',b,'Compte les secteurs qui ne sont pas verts.'],
 ['Un train part à '+b+' h 45 et arrive à '+(b+1)+' h '+String(a).padStart(2,'0')+'. Combien de minutes dure le trajet ?',15+a,'Combien de minutes avant l’heure suivante ? Ajoute celles qui restent.']
 ][k-4]
 if(k===8){const whole=a+c;q='Une corde mesure '+whole+',8 m. On coupe '+c+',9 m. Quelle longueur reste en mètres ?';x=(a-.1).toFixed(1).replace('.',',')}
 return [q,String(x),h,[],0]
}
function foundation(s,i){
 let a=sheets[keyFor(s)],b=a.slice(1,4)
 return [a[4],a[5],a[0],[a[6]],i,s]
}
function selectItem(i,s,l){
 let pool=bank.filter(a=>a[5]===s)
 if(i===1&&times.includes(s)){
 const k=times.indexOf(s),vs=Object.keys(verbs).filter(v=>l===0?['être','avoir','chanter','finir','jouer','aller'].includes(v):l===1?verbs[v].g!==3||['prendre','faire','dire','voir','venir','aller','vouloir','pouvoir'].includes(v):true)
 pool=vs.flatMap(v=>(k===3?[2,5]:[0,1,2,3,4,5]).map(j=>verbTask(v,k,j)))
 }
 if(l===0&&i===1&&s==='Accord avec avoir')pool=pool.filter(x=>x[0].startsWith('Léa'))
 if(l===0&&i===1&&s==='Dictées à trous')pool=pool.slice(0,9)
 if(l===0&&i!==1)pool.push(foundation(s,i))
 return shuffle(pool).sort((a,b)=>(d.seen[a[0]]||0)-(d.seen[b[0]]||0))[0]
}
function bridge(k,l){
 let a=3+rand(l?10:5),b=2+rand(4),c=1+rand(4),x=a*b
 const task=[
 ['Une boîte contient '+a+' perles. On ajoute '+b+' perles. Combien maintenant ?',a+b,'Réunis les deux quantités.'],
 ['Il y a '+b+' équipes de '+a+' enfants. Combien d’enfants ?',x,'Chaque équipe compte autant d’enfants.'],
 ['On partage '+x+' cartes entre '+b+' joueurs. Combien chacun ?',a,'Cherche le même nombre de cartes pour chacun.'],
 ['Quelle est la moitié de '+2*a+' ?',a,'Fais deux parts égales.'],
 ['Combien font '+a+',2 + 0,3 ?',a+',5','Ajoute les dixièmes entre eux.'],
 ['Périmètre en cm d’un carré de côté '+b+' cm ?',4*b,'Compte les quatre côtés.'],
 [a+' m en centimètres ?',a*100,'Un mètre vaut cent centimètres.'],
 ['Un cahier coûte '+b+' €. Combien coûtent '+a+' cahiers en euros ?',x,'Le même prix se répète.'],
 ['Continue : '+a+', '+(a+2)+', '+(a+4)+', …',a+6,'Compare deux nombres voisins.'],
 ['Sur '+x+' jetons, '+b+' sont jaunes. Combien de chances sur '+x+' de tirer un jaune au hasard ?',b,'Compte les jetons jaunes.'],
 ['De 10 h 00 à 10 h '+(a+10)+', combien de minutes ?',a+10,'Les deux horaires ont la même heure.']
 ][k-4]
 if(k===6&&l===1)return ['Un club reçoit '+b+' lots de '+a+' raquettes. Il en prête '+c+'. Combien en reste-t-il ?',String(x-c),'Calcule le total avant de retirer les prêts.',[],0]
 return [task[0],String(task[1]),task[2],[],0]
}
function closeSupport(){choosing=false;$('#answers').hidden=false;$('#feed').innerHTML='<aside>Prends le temps de vérifier ta réponse.</aside>';let f=$('#answers input, #answers textarea');if(f)f.select()}
function correctionChoice(){
 choosing=true;$('#answers').hidden=true
 $('#feed').innerHTML='<aside><b>Tu veux essayer encore ?</b><p>'+btn('Tenter une autre réponse','closeSupport()','go')+' '+btn('Voir le corrigé','finishAnswer(false)')+'</p>'+btn('Revoir la leçon','lesson()')+'</aside>'
}
function mayOpen(date=new Date()){return date>=new Date(2027,4,25)&&record(math[6]).ready&&record(math[6]).l===2}
function challenge(){
 if(!mayOpen())return
 again=challenge;bookId=null
 let p=120+rand(12),a=350+5*rand(15)
 begin([{q:['Une sortie réunit '+p+' élèves et 8 adultes. Chaque car de 53 places coûte '+a+' €. La mairie paie deux cinquièmes du transport. Combien reste-t-il à payer en euros ?',String(3*a*3/5),'Il faut 3 cars. Calcule leur coût, puis les trois cinquièmes restant à payer.',[],0,math[6]]}])
}
function plan(){
 let pool=[0,1,2,3,4,6,7,8].flatMap(i=>skills[i].map((s,k)=>({s,i,k})))
 let due=shuffle(pool).filter(x=>d.log[x.s]?.due<=Date.now()&&d.log[x.s].due>0)
 let chosen=due.slice(0,2)
 const weak=shuffle(pool).filter(x=>!chosen.includes(x)&&(d.log[x.s]?.recent?.length||0)>=3&&rates(d.log[x.s].recent).independent<.6).sort((a,b)=>rates(d.log[a.s].recent).independent-rates(d.log[b.s].recent).independent)
 if(weak.length)chosen.push(weak[0])
 for(let i of [0,1,pick([2,3,4,6,7,8]),0,1]){
 if(chosen.length>=5)break
 const options=shuffle(pool.filter(x=>x.i===i&&!chosen.includes(x)&&!(i===0&&x.k===4)))
 const avail=options.length?options:pool.filter(x=>x.i===i&&!chosen.includes(x))
 if(avail.length)chosen.push(avail.sort((a,b)=>(d.log[a.s]?.n||0)-(d.log[b.s]?.n||0))[0])
 }
 return chosen
}
function reviewCM1(i){
 const allowed=skills[i].map((s,k)=>k).filter(k=>i===2?k>=3:i===0?k!==4:i!==1||![11,12,17].includes(k))
 let ks=shuffle(allowed)
 again=()=>reviewCM1(i);bookId=null
 begin(Array.from({length:5},(_,j)=>({i,k:ks[j%ks.length],base:true})))
}

// Les phrases varient tout en gardant un seul sujet et un seul verbe conjugué.
for(const [subject,other,verb,place] of [
 ['Les enfants','L’enfant','jouent','dans le jardin'],
 ['Le renard','Les renards','avance','entre les arbres'],
 ['Les hirondelles','Une hirondelle','volent','au-dessus du lac'],
 ['La chorale','Les chorales','chante','dans la cour'],
 ['Mes cousins','Mon cousin','arrivent','à la gare'],
 ['Le chat','Les chats','dort','sur le fauteuil'],
 ['Les sportives','La sportive','courent','sur la piste'],
 ['La tortue','Les tortues','marche','vers la mer'],
 ['Les abeilles','Une abeille','butinent','dans le pré'],
 ['Notre équipe','Nos équipes','gagne','à domicile'],
 ['Les musiciens','Le musicien','répètent','dans la salle'],
 ['Mon amie','Mes amies','dessine','sous le préau']
]){
 const infinitive={jouent:'jouer',avance:'avancer',volent:'voler',chante:'chanter',arrivent:'arriver',dort:'dormir',courent:'courir',marche:'marcher',butinent:'butiner',gagne:'gagner',répètent:'répéter',dessine:'dessiner'}[verb]
 const sentence=subject+' '+verb+' '+place+'.'
 add(1,'Sujet','Quel est le sujet du verbe « '+verb+' » ? '+sentence,subject,'Demande-toi « Qui est-ce qui '+verb+' ? »',place,verb)
 add(1,'Verbe','Quel mot est le verbe conjugué ? '+sentence,verb,'Mets cette phrase au futur et observe quel mot change.',subject,place)
 add(1,'Accords','Quel sujet convient ? … '+verb+' '+place+'.',subject,'Observe si le verbe est au singulier ou au pluriel.',other)
 add(1,'Dictées à trous',subject+' … '+place+'. ('+infinitive+' au présent)',verb,'Accorde le verbe avec le sujet.',verb==='courent'?'court':verb.endsWith('ent')?verb.slice(0,-2):verb==='dort'?'dorment':verb+'nt',infinitive)
}
