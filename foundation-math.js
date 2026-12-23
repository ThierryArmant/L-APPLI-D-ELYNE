// Les premières tâches vérifient le partage, la lecture et la fraction d'une petite collection.
function fractionTraining(level,step=0,attempt=0){
 const n=[2,3,4,5,6,8][attempt%6],d=[2,3,4,5,6][attempt%5],p=1+attempt%(d-1);
 const item=(q,x,h,e,extra={})=>({q,x:String(x),h,e,...extra});
 if(level===0){
  switch(step%5){
   case 0:return item('En combien de parts égales est partagée cette bande ?',n,'Compte toutes les parts, colorées ou non.','La bande est divisée en '+n+' parts égales.',{visual:[n,1],foundationStep:0});
   case 1:return item('Combien de parts sont colorées ?',p,'Compte uniquement les parts vertes.','Il y a '+p+' parts vertes sur '+d+' parts.',{visual:[d,p],foundationStep:1});
   case 2:return item('Quelle fraction représente les parts colorées ?',p+'/'+d,'Le nombre du haut compte les parts colorées. Le nombre du bas compte toutes les parts.','Il y a '+p+' parts colorées sur '+d+' : '+p+'/'+d+'.',{visual:[d,p],choices:[p+'/'+d,d+'/'+p,(p+1)+'/'+d],foundationStep:2});
   case 3:{const a=2+attempt%4;return item('Combien font la moitié de '+2*a+' jetons ?',a,'Partage les jetons en deux groupes égaux.','Une moitié = une part sur deux. '+2*a+' ÷ 2 = '+a+'.',{visual:[2*a,0,true],foundationStep:3});}
   case 4:{const a=2+attempt%3;return item('Combien font un quart de '+4*a+' cartes ?',a,'Partage les cartes en quatre groupes égaux.','Un quart = une part sur quatre. '+4*a+' ÷ 4 = '+a+'.',{visual:[4*a,0,true],foundationStep:4});}
  }
 }
 if(level===1){
  const b=[2,3,4,5][attempt%4],a=2+attempt%4,c=1+attempt%(b-1),total=a*b;
  switch(step%5){
   case 0:return item('Combien font 1/'+b+' de '+total+' ?',a,'Partage '+total+' en '+b+' parts égales.',total+' ÷ '+b+' = '+a+'.');
   case 1:return item('Combien font '+c+'/'+b+' de '+total+' ?',a*c,'Calcule une part ; prends ensuite '+c+' parts.',total+' ÷ '+b+' = '+a+' ; '+a+' × '+c+' = '+a*c+'.');
   case 2:return item('Quelle fraction est égale à 1/'+b+' ?',2+'/'+(2*b),'Multiplie le haut et le bas par le même nombre.','1/'+b+' = 2/'+(2*b)+'.',{choices:['2/'+(2*b),'1/'+(2*b),'2/'+b]});
   case 3:{const k=1+attempt%3;return item('Quelle fraction est la plus grande ?', (k+1)+'/5','Les deux fractions ont le même dénominateur. Compare les nombres du haut.',(k+1)+'/5 est plus grand que '+k+'/5.',{choices:[k+'/5',(k+1)+'/5']});}
   case 4:return item('Sur '+total+' images, '+c+'/'+b+' sont rouges. Combien sont rouges ?',a*c,'Trouve la valeur d’une part avant de multiplier.',total+' ÷ '+b+' × '+c+' = '+a*c+'.');
  }
 }
 const b=3+attempt%5,a=3+attempt%10,c=1+attempt%(b-1),total=a*b;
 switch(step%4){
  case 0:return item('Sur '+total+' pages, Léa a lu '+c+'/'+b+' du livre. Combien de pages lui reste-t-il à lire ?',total-a*c,'Calcule le nombre de pages lues, puis retire-le du total.',total+' ÷ '+b+' = '+a+' ; '+a+' × '+c+' = '+a*c+' ; '+total+' − '+a*c+' = '+(total-a*c)+'.');
  case 1:return item('Combien vaut '+(b+c)+'/'+b+' de '+total+' ?',a*(b+c),'Une fraction peut être supérieure à 1. Divise par le dénominateur, puis multiplie par le numérateur.',total+' ÷ '+b+' × '+(b+c)+' = '+a*(b+c)+'.');
  case 2:return item('Quel nombre manque : '+c+'/'+b+' = …/'+b*3+' ?',c*3,'Multiplie les deux nombres par 3.',c+' × 3 = '+c*3+' et '+b+' × 3 = '+b*3+'.');
  default:return item('Quel est le numérateur de la somme '+c+'/'+b+' + 1/'+b+' ?',c+1,'Garde le dénominateur commun et additionne les numérateurs.',c+'/'+b+' + 1/'+b+' = '+(c+1)+'/'+b+'.');
 }
}
function fractionGraphic(visual){
 if(!visual)return '';
 const [n,p,objects]=visual;
 if(objects)return '<div class="fractionVisual objects" role="img" aria-label="'+n+' jetons">'+Array.from({length:n},()=>'<span aria-hidden="true">●</span>').join('')+'</div>';
 return '<div class="fractionVisual" role="img" aria-label="Bande de '+n+' parts égales dont '+p+' colorées"><div class="fractionBand" style="--parts:'+n+'">'+Array.from({length:n},(_,i)=>'<span class="'+(i<p?'filled':'')+'" aria-hidden="true"></span>').join('')+'</div></div>';
}
// Nombres contenus et une seule opération pour les bases du primaire ; transition progressive ensuite.
function primaryMathTraining(k,l,seed){
 const a=2+seed%(l?8:4),b=2+Math.floor(seed/4)%(l?7:4),c=1+Math.floor(seed/12)%4,m=a*b;
 const v=(q,x,h,e)=>[q,String(x),h,[],0,undefined,undefined,e];
 if(k===0)return v((l?10+a:a)+' + '+b,(l?10+a:a)+b,'Ajoute une quantité à l’autre.',(l?10+a:a)+' + '+b+' = '+((l?10+a:a)+b));
 if(k===1)return v((a+b+(l?10:0))+' − '+b,a+(l?10:0),'Retire la deuxième quantité.',(a+b+(l?10:0))+' − '+b+' = '+(a+(l?10:0)));
 if(k===2)return v(a+' × '+b,m,'Imagine '+a+' groupes de '+b+'.',a+' × '+b+' = '+m);
 if(k===3)return v(m+' ÷ '+a,b,'Partage '+m+' en '+a+' groupes égaux.',m+' ÷ '+a+' = '+b);
 if(k<=6){const style=seed%3;
  if(l&&k>=5)return v('Il y a '+a+' boîtes de '+b+' crayons. On en retire '+c+'. Combien en reste-t-il ?',m-c,'Calcule d’abord le nombre de crayons, puis retire '+c+'.',a+' × '+b+' − '+c+' = '+(m-c));
  if(style===0)return v('Lina a '+a+' billes et en reçoit '+b+'. Combien en a-t-elle ?',a+b,'Réunis les deux quantités.',a+' + '+b+' = '+(a+b));
  if(style===1)return v('Lina a '+(a+b)+' billes et en donne '+b+'. Combien en garde-t-elle ?',a,'Retire les billes données.',(a+b)+' − '+b+' = '+a);
  return v('Il y a '+a+' sachets de '+b+' biscuits. Combien de biscuits ?',m,'Compte '+a+' groupes de '+b+'.',a+' × '+b+' = '+m)
 }
 switch(k){
 case 8:return l?v(a+',2 + 0,'+b,(a+b/10+.2).toFixed(1).replace('.',','),'Additionne les dixièmes, puis les unités.',a+',2 + 0,'+b+' = '+(a+b/10+.2).toFixed(1).replace('.',',')):v('Combien de dixièmes dans 0,'+a+' ?',a,'Le premier chiffre après la virgule compte les dixièmes.','0,'+a+' = '+a+'/10.');
 case 9:return l?v('Aire en cm² d’un rectangle de '+a+' cm sur '+b+' cm ?',m,'Multiplie longueur et largeur.',a+' × '+b+' = '+m):v('Périmètre en cm d’un carré de côté '+a+' cm ?',4*a,'Additionne les quatre côtés.',a+' × 4 = '+4*a);
 case 10:return l?v(a+' m et '+b+' cm font combien de centimètres ?',a*100+b,'Un mètre vaut 100 cm.',a+' × 100 + '+b+' = '+(a*100+b)):v(a+' m font combien de centimètres ?',a*100,'Un mètre vaut 100 cm.',a+' × 100 = '+a*100);
 case 11:return l?v(a+' objets coûtent '+m+' €. Combien coûtent '+(a+1)+' objets ?',b*(a+1),'Trouve le prix d’un objet.',m+' ÷ '+a+' × '+(a+1)+' = '+b*(a+1)):v('Un cahier coûte '+a+' €. Combien coûtent '+b+' cahiers ?',m,'Multiplie le prix d’un cahier par leur nombre.',a+' × '+b+' = '+m);
 case 12:return v('Continue : '+a+', '+(a+b)+', '+(a+2*b)+', …',a+3*b,'Observe le nombre ajouté à chaque fois.','On ajoute '+b+' : '+(a+2*b)+' + '+b+' = '+(a+3*b));
 case 13:return v('Un sac contient '+a+' jetons rouges et '+b+' bleus. Combien de chances sur '+(a+b)+' de tirer un rouge ?',a,'Compte les jetons de la couleur demandée.',a+' jetons rouges sur '+(a+b)+'.');
 case 14:return l?v('De 9 h 45 à 10 h '+String(a*5).padStart(2,'0')+', combien de minutes ?',15+a*5,'Compte 15 minutes jusqu’à 10 h, puis ajoute le reste.',15+' + '+a*5+' = '+(15+a*5)):v('De 9 h 00 à 9 h '+String(a*5).padStart(2,'0')+', combien de minutes ?',a*5,'Les deux horaires sont dans la même heure.',a*5+' minutes.');
 }
}
// Pré-requis au collège avant de demander une procédure complète.
function collegeFoundation(t,n,step=0){
 const a=2+n%4,b=2+Math.floor(n/4)%4,c=1+n%3, mk=(p,x,h,e,choices=null)=>({p,x:String(x),h,e,choices});
 switch(t.kind){
 case 'decimal':return mk('Quel chiffre est au rang des dixièmes dans '+a+','+b+c+' ?',b,'Les dixièmes sont juste après la virgule.','Le chiffre est '+b+'.',[String(b),String(b+1),String(b-1)]);
 case 'ops':return mk(a+' × '+b,a*b,'Calcule le produit avant de combiner des opérations.',a+' × '+b+' = '+a*b);
 case 'div':return mk(a*b+' ÷ '+a,b,'Cherche la multiplication inverse.',a+' × '+b+' = '+a*b);
 case 'fraction':{const v=fractionTraining(0,step,n);return {...v,p:v.q,choices:v.choices||[v.x,String(Number(v.x)+1)]}}
 case 'fracadd':return mk('Quel numérateur manque ? '+a+'/8 + '+b+'/8 = …/8',a+b,'Les dénominateurs sont identiques.',a+' + '+b+' = '+(a+b));
 case 'fracmul':return mk('Quel numérateur manque ? '+a+'/8 × '+b+'/9 = …/72',a*b,'Multiplie les deux nombres du haut.',a+' × '+b+' = '+a*b);
 case 'relative':return mk('Quel nombre est le plus grand : '+a+' ou −'+b+' ?',String(a),'Un nombre positif est à droite de zéro.',a+' est positif, −'+b+' est négatif.',[String(a),'−'+b]);
 case 'percent':return mk('50 % de '+(2*a*5),a*5,'50 % signifie la moitié.',2*a*5+' ÷ 2 = '+a*5);
 case 'ratio':return mk('Un objet coûte '+a+' €. Combien coûtent '+b+' objets ?',a*b,'Multiplie le prix unitaire par le nombre d’objets.',a+' × '+b+' = '+a*b);
 case 'literal':return mk('Si x = '+a+', combien vaut '+b+'x ?',a*b,'Remplace x par '+a+'.',b+' × '+a+' = '+a*b);
 case 'equation':return mk('x + '+a+' = '+(a+b)+'. Quelle est la valeur de x ?',b,'Enlève '+a+' des deux côtés.',(a+b)+' − '+a+' = '+b);
 case 'angle':return mk('Un triangle rectangle a un angle à 90° et un angle à '+a*10+'°. Combien vaut le troisième ?',90-a*10,'Les deux autres angles totalisent 90°.',90+' − '+a*10+' = '+(90-a*10));
 case 'pyth':if(step===0)return mk('Dans un triangle rectangle, comment appelle-t-on le côté opposé à l’angle droit ?', 'hypoténuse','Repère le côté le plus long.','Le côté opposé à l’angle droit est l’hypoténuse.',['hypoténuse','rayon','diamètre']);if(step%2)return mk('Calcule '+a+'².',a*a,'Multiplie le nombre par lui-même.',a+' × '+a+' = '+a*a);return mk('Quel nombre positif a pour carré '+b*b+' ?',b,'Cherche la racine carrée.',b+' × '+b+' = '+b*b);
 case 'cos':if(step===0)return mk('Pour calculer un cosinus, on divise le côté adjacent par quel côté ?', 'hypoténuse','Cosinus = adjacent ÷ hypoténuse.','Le dénominateur est l’hypoténuse.',['hypoténuse','côté opposé','périmètre']);return mk('Côté adjacent '+a+' cm, hypoténuse '+2*a+' cm. Quel est le quotient adjacent ÷ hypoténuse ?', '0,5','Divise la longueur du côté adjacent par celle de l’hypoténuse.',a+' ÷ '+2*a+' = 0,5.');
 case 'speed':return mk('Un vélo parcourt '+a*b+' km en '+b+' h. Combien de km en 1 h à vitesse constante ?',a,'Divise la distance par la durée.',a*b+' ÷ '+b+' = '+a);
 case 'power':return mk('Combien vaut '+a+'² ?',a*a,'Multiplie le nombre par lui-même.',a+' × '+a+' = '+a*a);
 case 'gcd':return mk('Parmi ces choix, quel nombre divise à la fois '+a*b+' et '+a*(b+1)+' ?',a,'Cherche un facteur commun.',a*b+' et '+a*(b+1)+' sont des multiples de '+a+'.',[String(a),String(a*b+1)]);
 default:return null
 }
}
