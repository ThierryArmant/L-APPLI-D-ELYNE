/* V16 : savoirs, recherche de sources, formulations d'enfants et orientation vers un adulte.
   Tests logiciels sous Node, sans micro, sans Ministral et sans tablette. */
const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert/strict');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const env=vm.createContext({Intl});
vm.runInContext(['tess-study.js','stitch-remediation.js','stitch-dialogue.js','stitch-knowledge.js'].map(read).join('\n').replace('return {createMemory,','return {toutes:cards,createMemory,')+'\nglobalThis.K=stitchKnowledge;globalThis.R=stitchRemediation;globalThis.V=liloDessins;',env);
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
{let n=0;for(const c of K.toutes.slice(530)){if(!c.qa.length)continue;const g=c.g.split(',').pop().replace('CM','CM2'),s=K.createSession();let r=s.answer('interroge moi sur '+c.title,g,1);if(r?.card!==c){verifie(false,'quiz : '+c.title+' → '+r?.card?.title);continue}
 for(let i=0;i<c.qa.length;i++){const x=c.qa.find(([q])=>r.text.endsWith(q));if(!x){verifie(false,'question perdue : '+c.title);break}r=s.answer(x[1],g,1);n++;verifie(/^Bravo/.test(r?.text||''),'réponse juste refusée : '+c.title+' / '+x[0]+' / '+x[1]+' → '+(r?.text||'').slice(0,80));if(!/^Bravo/.test(r?.text||''))break}}
 assert.ok(n>500)}
// Chaque fiche a son dessin, sans lien externe, sans script et sans valeur manquante.
for(const c of K.toutes){const d=env.V.draw(c);verifie(d.length>300,'sans image : '+c.title);verifie(!/<script|<image|href=| on[a-z]+=|NaN|undefined/.test(d),'dessin suspect : '+c.title)}
// Pendant un quiz, l'image est retenue : elle pourrait donner la réponse.
{const s=K.createSession(),r=s.answer('interroge moi sur la capitale de l’Espagne','CM2',1);assert.equal(r.quiz,true);assert.equal(!!K.createSession().answer('parle moi de saturne','CM2',1).quiz,false)}
// Aides ciblées
for(const [q,t] of [['je confonds les b et les d','confusion de lettres'],['je confonds la gauche et la droite','gauche et droite'],['j’arrive pas à retenir mes tables','tables qui ne rentrent pas'],['je suis nulle','peur de se tromper'],['je comprends pas la consigne','longues consignes'],['j’ai du mal avec le compas','instruments de géométrie']])verifie(R.support(q)?.title===t,'aide : '+q+' → '+R.support(q)?.title);
if(erreurs.length){console.error(erreurs.join('\n'));console.error(erreurs.length+' écart(s)');process.exit(1)}
console.log('V16 : '+K.toutes.length+' fiches, '+S.attendus.length+' formulations d’enfants, '+S.commandes.length+' commandes préservées, '+S.inconnus.length+' questions sans source, confidences et aides : OK');
