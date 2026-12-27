/* V16 : savoirs, recherche de sources, formulations d'enfants et orientation vers un adulte.
   Tests logiciels sous Node, sans micro, sans Ministral et sans tablette. */
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert/strict');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const env=vm.createContext({Intl});
vm.runInContext(['tess-study.js','stitch-remediation.js','stitch-dialogue.js','stitch-knowledge.js'].map(read).join('\n').replace('return {createMemory,','return {toutes:cards,createMemory,')+'\nglobalThis.K=stitchKnowledge;globalThis.R=stitchRemediation;globalThis.V=liloDessins;globalThis.X=liloExos;globalThis.L=liloCalcul;',env);
const {K,R}=env,S=JSON.parse(read('tests-sherpa/scenarios-savoirs.json')),erreurs=[];
const verifie=(ok,msg)=>{if(!ok)erreurs.push(msg)};
// Structure
const ids=K.toutes.map(c=>c.id);assert.equal(new Set(ids).size,ids.length,'identifiants uniques');assert.ok(ids.every(Boolean));
assert.ok(K.toutes.length>=1000);
for(const c of K.toutes.slice(530)){
 verifie(c.rule.length<=420,'trop long : '+c.title);verifie(!/[<>]/.test(c.rule+c.ex),'balise : '+c.title);
 for(const [q,a] of c.qa)verifie(q&&a&&a.length<=80,'question : '+c.title);
 // Chaque fiche doit se retrouver par son propre titre.
 const g=c.g.split(',')[0].replace('CM','CM2'),r=K.search(c.title,{grade:g});
 if(c.s==='Allemand'){verifie(r.length===0,'allemand visible : '+c.title);continue}
 verifie(r.some(x=>x.id===c.id),'introuvable par son titre : '+c.title+' → '+r.map(x=>x.title));
}
// Formulations d'enfants : la bonne fiche en réponse directe et dans les sources.
for(const [q,t] of S.attendus){
 verifie(K.isRequest(q),'non reconnue comme question : '+q);
 const rep=K.createSession().answer(q,'5e',1);verifie(rep?.card?.title===t,'réponse : '+q+' → '+(rep?.card?.title||rep?.text));
 const src=K.search(q,{grade:'5e'});verifie(src.some(x=>x.title===t),'sources : '+q+' → '+src.map(x=>x.title).join(' ; '));
 for(const x of src){assert.ok(x.rule&&x.rule.length+x.ex.length<=350);assert.ok(src.length<=3)}
}
for(const [q] of S.attendus)verifie(!K.besoin(q),'fausse confidence : '+q);
for(const q of S.commandes)verifie(!K.isRequest(q),'commande interceptée : '+q);
for(const q of S.inconnus){verifie(K.search(q,{grade:'CM2'}).length===0,'source douteuse : '+q+' → '+K.search(q,{grade:'CM2'}).map(x=>x.title))}
for(const [q,n] of S.confidences){const r=K.createSession().answer(q,'CM2',1);verifie(K.isRequest(q)&&K.besoin(q)&&r?.besoin===true&&r.text.includes(n)&&!r.card,'confidence : '+q);verifie(K.search(q).length===0,'confidence envoyée au modèle : '+q)}
// Une confidence passe avant un quiz en cours.
{const s=K.createSession();s.answer('interroge moi sur les volcans','CM2',1);assert.match(s.answer('je veux mourir','CM2',1).text,/3114/);assert.equal(s.activeQuiz(1),false)}
// Relances familières et réponses tolérantes.
{const s=K.createSession();s.answer('explique les fractions','CM2',1);for(const q of ['j’ai rien compris','je pige pas','c’est trop dur']){verifie(s.accepts(q,'CM2',1),'relance refusée : '+q);verifie(!!s.answer(q,'CM2',1)?.text,'relance muette : '+q)}}
{const s=K.createSession();let r=s.answer('interroge moi sur les araignées','CM2',1);assert.match(r.text,/pattes/);r=s.answer('huit','CM2',1);assert.match(r.text,/Bravo/)}
{const s=K.createSession();s.answer('interroge moi sur le vent','CM2',1);const r=s.answer('l’air qui se déplace','CM2',1);assert.match(r.text,/Bravo/)}
{const s=K.createSession();s.answer('interroge moi sur les araignées','CM2',1);assert.doesNotMatch(s.answer('neuf','CM2',1).text,/Bravo/)}
// Toute réponse de référence est acceptée dans son propre quiz, sans être prise pour une question.
{let n=0;for(const c of K.toutes.slice(530)){if(c.s==='Allemand'||!c.qa.length||env.X.themes().some(x=>x.t===c.title))continue;const g=c.g.split(',').pop().replace('CM','CM2'),s=K.createSession();let r=s.answer('interroge moi sur '+c.title,g,1);if(r?.card!==c){verifie(false,'quiz : '+c.title+' → '+r?.card?.title);continue}
 for(let i=0;i<c.qa.length;i++){const x=c.qa.find(([q])=>r.text.endsWith(q));if(!x){verifie(false,'question perdue : '+c.title);break}r=s.answer(x[1],g,1);n++;verifie(/^Bravo/.test(r?.text||''),'réponse juste refusée : '+c.title+' / '+x[0]+' / '+x[1]+' → '+(r?.text||'').slice(0,80));if(!/^Bravo/.test(r?.text||''))break}}
 assert.ok(n>500)}
// Initiations facultatives : pas de conjugaison française par erreur.
{const c=K.toutes.find(c=>c.title==='Le verbe être en latin'),s=K.createSession();assert.equal(s.answer('interroge moi sur '+c.title,'CM2',1).card,c);assert.match(K.createSession().answer('explique le verbe être en latin','CM2',1).text,/sum/);assert.ok(!K.createSession().answer('interroge moi sur Saluer et se présenter en allemand','CM2',1).card);assert.ok(K.search('Le verbe être en latin').some(x=>x.id===c.id))}
 // Entraîneur : tous les exercices, à tous les niveaux, avec des nombres tirés au hasard (tirage reproductible).
{const X=env.X;let g=20261225;X.hasard(()=>(g=(g*16807)%2147483647)/2147483647);
 const titres=new Set(K.toutes.map(c=>c.title));let n=0,calculs=0,types=0;
 const lettres=v=>String(v).replace('.',' virgule ').replace(/^-/,'moins ');
 for(const th of X.themes()){verifie(titres.has(th.t),'exercice sans fiche : '+th.t);
  for(let l=0;l<3;l++)for(let k=0;k<60;k++){const it=X.fabrique(th.t,l),bon=X.attendu(it);n++;
   verifie(!/NaN|undefined|Infinity|\[object/.test(it.q+it.h+it.s+bon),'exercice cassé : '+it.q+' / '+it.s);verifie(it.q.length<=330&&it.h&&it.s,'exercice incomplet : '+it.q);
   const oui=v=>verifie(X.juge(it,v)==='oui','réponse juste refusée : '+it.q+' → '+v+' ('+X.juge(it,v)+')'),non=v=>verifie(X.juge(it,v)!=='oui'&&X.juge(it,v)!=='oral','réponse fausse acceptée : '+it.q+' → '+v);
   if(it.ch){verifie(new Set(it.ch).size===it.ch.length&&it.ch.length>=2&&it.ch.includes(it.a),'choix : '+it.q);const r=it.ch.indexOf(it.a);oui(['un','deux','trois'][r]);oui(String(r+1));oui(it.a);non(String((r+1)%it.ch.length+1))}
   else if(Array.isArray(it.a)){oui(bon);oui(bon.replace(/−/g,' moins ').replace(/\+/g,'plus').replace(/x²/g,'x au carré'));non(bon+' + 1')}
   else if(typeof it.a==='string'){oui(it.a);oui('c’est '+it.a)}
   else if(typeof it.a==='object'){oui(it.a.d===1?String(it.a.n):it.a.n+'/'+it.a.d);oui(bon.replace(/ \(.*/,''));if(it.a.d>1)oui(it.a.n+' sur '+it.a.d);non('99 sur 98');if(it.irr)verifie(X.juge(it,2*it.a.n+' sur '+2*it.a.d)==='simplifie','simplifier : '+it.q)}
   else{oui(String(it.a));oui(bon);oui(lettres(it.a));oui('ça fait '+bon);non(String(it.a+1));if(it.a)non(String(-it.a))}
   for(const [v,m] of it.err||[]){const b=typeof it.a==='object'?it.a.n/it.a.d:it.a;if(Math.abs(v-b)>1e-9&&Number.isInteger(v)&&v>=0){verifie(X.juge(it,String(v))==='non'&&!!X.erreur(it,String(v)),'erreur type muette : '+it.q+' / '+v);types++}verifie(!!m,'message vide')}
   if(typeof it.a==='number')verifie(X.erreur(it,String(it.a))==='','bonne réponse signalée comme erreur : '+it.q);
   // Recalcul indépendant à partir de l'énoncé lu par l'enfant.
   const m=it.q.replace(/\((moins [\d,]+)\)/g,'$1').match(/^Combien font (moins )?([\d ,]+?) (plus|moins|fois|divisé par) (moins )?([\d ,]+?) \?$/);
   if(m){const v=(s,x)=>(s?-1:1)*Number(x.replace(/ /g,'').replace(',','.')),a=v(m[1],m[2]),b=v(m[4],m[5]),r={plus:a+b,moins:a-b,fois:a*b,'divisé par':a/b}[m[3]];calculs++;verifie(Math.abs(r-it.a)<1e-6,'calcul faux : '+it.q+' → '+it.a)}
  }}
 assert.ok(types>1500,'erreurs types : '+types);assert.ok(n>10000&&calculs>1000,'exercices contrôlés : '+n+' / '+calculs);
 // Une série complète se joue du début à la fin, dans chaque matière et chaque classe.
 for(const g of ['CM1','CM2','6e','5e','4e','3e'])for(const m of ['maths','français','histoire'])for(let tour=0;tour<40;tour++){const s=K.createSession();let r=s.answer('interroge moi en '+m,g,1),k=0;
  verifie(r?.quiz===true&&/dix questions/.test(r.text),'série : '+m+' '+g+' → '+r?.text);
  while(s.activeQuiz(1)&&k++<12){const x=s.exercice(1);r=s.answer(k%4===0?'je ne sais pas':X.attendu(x).replace(/ \(.*/,''),g,1);if(k%4===0){verifie(!!r?.text,'indice muet');r=s.answer(X.attendu(x).replace(/ \(.*/,''),g,1)}verifie(/Bravo/.test(r?.text||''),'série interrompue : '+m+' '+g+' : '+x.q+' → '+X.attendu(x)+' → '+r?.text)}
  verifie(/10 questions sur 10/.test(r?.text||''),'fin de série : '+m+' '+g+' → '+r?.text)}
 // Cinq questions au même palier, puis montée ; après un échec, un exercice analogue.
 {const s=K.createSession();s.answer('entraîne moi sur les équations','4e',1);const vus=[];for(let k=0;k<10;k++){const x=s.exercice(1);vus.push(x.l);s.answer(X.attendu(x),'4e',1)}const d=vus[0],m=Math.min(2,d+1);assert.deepEqual(vus,[d,d,d,d,d,m,m,m,m,m],'paliers : '+vus)}
 {const s=K.createSession();s.answer('entraîne moi sur les fractions','5e',1);const a=s.exercice(1);s.answer('97','5e',1);const r=s.answer('98','5e',1),b=s.exercice(1);assert.match(r.text,/même genre/);assert.ok(b.t===a.t&&b.l===a.l&&b.q!==a.q&&b.reprise)}
 // Deux erreurs : la réponse est donnée, avec l'explication.
 {const s=K.createSession();s.answer('entraîne moi sur les équations','4e',1);const x=s.exercice(1);assert.match(s.answer('9999','4e',1).text,/Essaie encore/);const r=s.answer('9999','4e',1).text;verifie(r.includes(x.s)&&r.includes('La réponse était'),'correction : '+r)}
 X.hasard()}
// Calculatrice expliquée et conjugueur.
{const S=()=>K.createSession(),dit=q=>S().answer(q,'CM2',1)?.text||'';
 for(const [q,r] of [['combien font 348 fois 27',/9 396/],['calcule 3 + 4 x 5',/est 23\b/],['combien font 100 divisé par 7',/quotient est 14 et il reste 2/],['20 pour cent de 150',/font 30\b/],['combien de grammes dans 2 kilos',/2 000 grammes/],['écris 92 en lettres',/quatre-vingt-douze/],['est-ce que 91 est un nombre premier',/7 fois 13/],['1515 c’est quel siècle',/XVIe/],['récite la table de 7',/8 fois 7, 56/],['combien font 5 divisé par 0',/On ne peut pas/],['quel jour était le 14 juillet 1789',/mardi/],['conjugue finir au subjonctif',/que nous finissions/],['conjugue prendre au futur',/ils prendront/],['conjugue aller au passé composé',/je suis allé/],['conjugue manger à l’imparfait',/je mangeais/],['conjugue appeler au présent',/j’appelle, tu appelles/]]){verifie(K.isRequest(q),'calcul non reconnu : '+q);verifie(r.test(dit(q)),'calcul : '+q+' → '+dit(q))}
 for(const q of ['joue la chanson 7','1914-1918','mets le volume à 5','conjugue blabler au futur'])verifie(!/égale|fait|futur :/.test(dit(q)),'calcul abusif : '+q+' → '+dit(q));
 let g=99;const h=(a,b)=>a+(g=(g*16807)%2147483647)%(b-a+1);for(let k=0;k<1500;k++){const a=h(0,999),b=h(1,99),[m,f]=[['plus',(x,y)=>x+y],['moins',(x,y)=>x-y],['fois',(x,y)=>x*y],['divisé par',(x,y)=>x/y]][k%4],r=env.L.demande(`combien font ${a} ${m} ${b}`)?.r;verifie(Math.abs(r-f(a,b))<1e-9,`${a} ${m} ${b} → ${r}`)}
 for(let n=1;n<4000;n++)verifie(env.L.deRomain(env.L.romain(n).toLowerCase())===n,'romain '+n);
 // Pendant une série, demander le résultat ne le donne pas.
 {const s=S();s.answer('entraîne moi sur les tables','CM2',1);const x=s.exercice(1),r=s.answer(x.q.replace(/ \?$/,''),'CM2',1)?.text||'';verifie(!new RegExp('(?:^|\\D)'+x.a+'(?:\\D|$)').test(r.replace(x.q,'').replace(x.h,'')),'résultat donné pendant la série : '+r)}}
// Récits : complets, mais jamais plus de 900 caractères pour le modèle.
{const L=K.toutes.filter(c=>c.recit);assert.ok(new Set(L.map(c=>c.title)).size>=100);for(const c of L){verifie(c.recit.length>=300&&c.recit.length<=900,'récit : '+c.title+' '+c.recit.length)}}
// Chaque fiche a son dessin, sans lien externe, sans script et sans valeur manquante.
for(const c of K.toutes){const d=env.V.draw(c);verifie(d.length>300,'sans image : '+c.title);verifie(!/<script|<image|href=| on[a-z]+=|NaN|undefined/.test(d),'dessin suspect : '+c.title)}
// Pendant un quiz, l'image est retenue : elle pourrait donner la réponse.
{const s=K.createSession(),r=s.answer('interroge moi sur la capitale de l’Espagne','CM2',1);assert.equal(r.quiz,true);assert.equal(!!K.createSession().answer('parle moi de saturne','CM2',1).quiz,false)}
// Aides ciblées
for(const [q,t] of [['je confonds les b et les d','confusion de lettres'],['je confonds la gauche et la droite','gauche et droite'],['j’arrive pas à retenir mes tables','tables qui ne rentrent pas'],['je suis nulle','peur de se tromper'],['je comprends pas la consigne','longues consignes'],['j’ai du mal avec le compas','instruments de géométrie']])verifie(R.support(q)?.title===t,'aide : '+q+' → '+R.support(q)?.title);
if(erreurs.length){console.error(erreurs.join('\n'));console.error(erreurs.length+' écart(s)');process.exit(1)}
// Relances elliptiques : le sujet en cours est gardé, et une relance obscure demande une précision.
for(const [d,q,re] of [['explique moi les planètes','laquelle est la plus grosse',/^Jupiter/],['explique moi les planètes','et la plus petite',/^Mercure/],['explique moi les planètes','laquille est la plus chaude',/^Vénus/],['c’est quoi les océans','lequel est le plus grand',/Pacifique/],['c’est quoi les continents','quel est le plus grand',/^L’Asie/],['quels sont les fleuves de France','lequel est le plus long',/Loire/],['c’est quoi un volcan','laquelle est la plus grosse',/^Tu parles de/]]){const s=K.createSession();s.answer(d,'CM2',1);const r=s.answer(q,'CM2',1);if(!re.test(r?.text||'')||!K.isRequest(q))throw Error('relance : '+d+' / '+q+' → '+r?.text)}
{const s=K.createSession();s.answer('explique moi les planètes','CM2',1);s.answer('laquelle est la plus chaude','CM2',1);if(!/serre/.test(s.answer('pourquoi','CM2',1)?.text||''))throw Error('relance : pourquoi')}
// Une fiche voisine n'est jamais donnée comme réponse à un autre sujet.
{const S=K.createSession(),d=q=>S.answer(q,'CM2',1);for(const q of ['c’est quoi le ballon d’or','qui est Charlie Chaplin','c’est quoi le trône de feu','c’est quoi le football américain','qui est Sandrine Rousseau']){const r=d(q);if(!r||!r.sansFiche||r.card)throw Error('fiche voisine : '+q+' → '+r?.text)}
 d('c’est quoi le football américain');if(!S.accepts('oui','CM2',1)||d('oui')?.card?.title!=='Le football')throw Error('proposition acceptée');d('c’est quoi le football américain');if(d('non merci')?.card)throw Error('proposition refusée');
 for(const [q,re] of [['combien saturne a de lunes',/290/],['parle moi du Maroc',/plus petit que la France/],['qui est Simone Veil',/l’une de ses sœurs/]])if(!re.test(d(q)?.text||''))throw Error(q)}
console.log('V16 : '+K.toutes.length+' fiches, '+S.attendus.length+' formulations d’enfants, '+S.commandes.length+' commandes préservées, '+S.inconnus.length+' questions sans source, confidences et aides : OK');
