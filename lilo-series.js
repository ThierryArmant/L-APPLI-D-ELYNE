/* Offline five-question mastery blocks. No account or network dependency. */
(function(root){
'use strict';
const maxStage=s=>/^Problèmes CE2$/.test(s)?3:/^Problèmes CM1$/.test(s)?4:/^(Addition|Soustraction|Multiplication|Division|Problèmes CM2)$/.test(s)?5:2;
const clamp=(x,max)=>Math.max(0,Math.min(max,Math.floor(Number(x)||0)));
function oldLevel(stage,max){return max===2?clamp(stage,2):Math.min(2,Math.floor(stage*3/(max+1)))}
function stageFor(record,max){return Number.isInteger(record.seriesStage)&&oldLevel(clamp(record.seriesStage,max),max)===(record.l||0)?clamp(record.seriesStage,max):Math.ceil(clamp(record.l,2)*(max+1)/3)}
function decide(results,stage,max,eligible=true){
 stage=clamp(stage,max);
 const solo=results.filter(a=>a.solo).length,unique=new Set(results.filter(a=>a.solo).map(a=>a.q??a.p)).size;
 if(results.length!==5)return {next:stage,direction:0,solo,unique,complete:false};
 const direction=solo>=4&&unique>=4&&eligible?1:solo<=2?-1:0;
 const next=clamp(stage+direction,max);
 return {next,direction:next-stage,solo,unique,complete:true,mastered:direction===1&&stage===max};
}
function question(skill,stage,rand=Math.random){
 const n=(a,b)=>a+Math.floor(rand()*(b-a+1));
 const q=(p,x,h,e)=>({q:p,x:String(x),h,e});
 stage=clamp(stage,maxStage(skill));
 if(skill==='Addition'){
  const [a,b]=[[n(1,9),n(1,9)],[n(11,89),n(2,9)],[n(21,99),n(11,99)],[n(102,999),n(100,999)],[n(1001,9999),n(1000,9999)],[n(100,999),n(100,999)]][stage];
  if(stage===5){const c=n(100,999);return q(a+' + '+b+' + '+c,a+b+c,'Regroupe deux termes, puis ajoute le troisième.',a+' + '+b+' = '+(a+b)+'. '+(a+b)+' + '+c+' = '+(a+b+c)+'.')}
  return q(a+' + '+b,a+b,'Additionne les unités puis les dizaines et les autres rangs, avec les retenues.',a+' + '+b+' = '+(a+b)+'.')
 }
 if(skill==='Soustraction'){
  const a=[n(2,9),n(20,99),n(30,99),n(200,999),n(1000,9999),n(3000,9999)][stage];
  const b=n(stage<2?1:stage===2?10:stage===3?100:1000,a-1);
  if(stage===5){const c=n(1,a-b);return q(a+' − '+b+' − '+c,a-b-c,'Retire les deux quantités successivement.',a+' − '+b+' = '+(a-b)+'. '+(a-b)+' − '+c+' = '+(a-b-c)+'.')}
  return q(a+' − '+b,a-b,'Retire les unités, puis les dizaines. Si nécessaire, échange une dizaine contre dix unités.',a+' − '+b+' = '+(a-b)+'.')
 }
 if(skill==='Multiplication'||skill==='Division'){
  const a=[n(2,5),n(2,9),n(2,12),n(12,99),n(12,99),n(100,999)][stage];
  const b=[n(2,5),n(2,9),n(2,12),n(2,9),n(11,29),n(11,49)][stage];
  return skill==='Multiplication'?q(a+' × '+b,a*b,'Décompose un facteur puis multiplie chaque partie.',a+' × '+b+' = '+a*b+'.'):q(a*b+' ÷ '+b,a,'Cherche combien de groupes de '+b+' sont contenus dans '+a*b+'.',a+' × '+b+' = '+a*b+'. Donc '+a*b+' ÷ '+b+' = '+a+'.')
 }
 if(/^Problèmes /.test(skill)){
  let a=n(12,49),b=n(5,Math.min(19,a-1)),c=n(2,9),d=n(2,9),k=n(2,5);
  switch(stage){
   case 0:
    if(n(0,1))return q('Lina a '+a+' perles et en reçoit '+b+'. Combien a-t-elle de perles maintenant ?',a+b,'La quantité augmente. Quelle opération permet de réunir ?',a+' + '+b+' = '+(a+b)+' perles.');
    return q('Il y a '+a+' livres sur une étagère. On en emprunte '+b%a+'. Combien en reste-t-il ?',a-b%a,'La quantité diminue. Cherche le reste.',a+' − '+b%a+' = '+(a-b%a)+' livres.');
   case 1:
    if(n(0,1))return q('On partage '+c*b+' cartes équitablement entre '+c+' enfants. Combien de cartes reçoit chaque enfant ?',b,'Les groupes doivent être égaux. Cherche le nombre dans un groupe.',c*b+' ÷ '+c+' = '+b+' cartes.');
    return q('Une classe prépare '+c+' sachets de '+b+' billes chacun. Combien faut-il de billes ?',c*b,'Chaque sachet contient la même quantité. Cherche le total.',c+' × '+b+' = '+c*b+' billes.');
   case 2:
    if(n(0,1))return q('Un club possède '+(c*a)+' balles et en achète '+(c*b)+' nouvelles. Il répartit toutes les balles dans '+c+' sacs identiques. Combien de balles par sac ?',a+b,'Réunis les balles puis partage le total en parts égales.',c*a+' + '+c*b+' = '+c*(a+b)+' balles. '+c*(a+b)+' ÷ '+c+' = '+(a+b)+' balles par sac.');
    return q('La bibliothèque reçoit '+c+' cartons de '+a+' livres. Elle en donne '+b+' à une école. Combien lui en reste-t-il ?',c*a-b,'Calcule d’abord le nombre reçu, puis le nombre restant.',c+' × '+a+' = '+c*a+' livres reçus. '+c*a+' − '+b+' = '+(c*a-b)+' livres restants.');
   case 3:return q('Un car de '+a+' places et un car de '+(a+b)+' places transportent ensemble '+(a+b+c)+' élèves. Combien de places restent libres au total ?',a-c,'Calcule les places disponibles dans les deux cars, puis compare au nombre d’élèves.',a+' + '+(a+b)+' = '+(2*a+b)+' places. '+(2*a+b)+' − '+(a+b+c)+' = '+(a-c)+' places libres.');
   case 4:return q('Une sortie dispose de '+(c*a+d*b+20+k)+' euros. Elle achète '+c+' billets à '+a+' euros chacun et '+d+' goûters à '+b+' euros chacun. Combien reste-t-il d’euros ?',20+k,'Calcule séparément les deux dépenses, additionne-les, puis soustrais du budget.',c+' × '+a+' = '+c*a+' euros. '+d+' × '+b+' = '+d*b+' euros. '+c*a+' + '+d*b+' = '+(c*a+d*b)+' euros dépensés. Il reste '+(20+k)+' euros.');
   case 5:return q('Une association reçoit '+c+' caisses de '+(a*k)+' cahiers et '+d+' caisses de '+(b*k)+' cahiers. Elle conserve '+(k*2)+' cahiers puis partage le reste également entre '+k+' écoles. Combien de cahiers reçoit chaque école ?',c*a+d*b-2,'Trouve les deux quantités, leur somme, retire les cahiers conservés puis partage le reste.',c+' × '+(a*k)+' = '+c*a*k+'. '+d+' × '+(b*k)+' = '+d*b*k+'. Total : '+(c*a+d*b)*k+' cahiers. Après le retrait, il reste '+(c*a+d*b-2)*k+' cahiers. '+(c*a+d*b-2)*k+' ÷ '+k+' = '+(c*a+d*b-2)+' cahiers par école.');
  }
 }
 return null;
}
const api={maxStage,oldLevel,stageFor,decide,question};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.liloSeries=api;
})(typeof globalThis!=='undefined'?globalThis:this);
