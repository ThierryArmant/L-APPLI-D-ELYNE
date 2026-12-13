let support=false,choosing=false
const skillName=s=>['Appui CM1','CM2 guidé','CM2 autonome'][record(s).l]
function updateSkill(r,q,ok){
 let solo=ok&&!tries&&!used
 if(solo)r.solo=(r.solo||0)+1
 if(used)r.help=(r.help||0)+1
 r.history=[...(r.history||[]),solo?'✓':ok?'a':'×'].slice(-4)
 r.good=solo?[...new Set([...(r.good||[]),q])]:[]
 r.run=r.good.length
 r.support=!solo
 if(!solo)r.due=Date.now()+86400000
 else if(r.due&&Date.now()>=r.due)r.due=0
 if(r.history.slice(-3).filter(x=>x!=='✓').length>=2&&!solo){
 r.l=Math.max(0,r.l-1);r.history=[];r.good=[];r.run=0
 }else if(r.run>=3){
 if(r.l===2)r.ready=true
 r.l=Math.min(2,r.l+1);r.run=0;r.good=[];r.history=[]
 }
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
