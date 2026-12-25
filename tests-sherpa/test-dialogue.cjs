const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=process.argv[2]||'.',read=n=>fs.readFileSync(path.join(root,n),'utf8');
const env=vm.createContext({});vm.runInContext(['tess-study.js','stitch-remediation.js','stitch-dialogue.js','stitch-knowledge.js'].map(read).join('\n')+'\nglobalThis.d=stitchDialogue;globalThis.k=stitchKnowledge;',env);
const {d,k}=env,s=k.createSession();
assert.match(s.answer('Tu peux m’expliquer les heures minutes secondes ?', 'CM2', 0).text,/secondes/);
assert.match(s.answer('Ça sert à quoi ?', 'CM2', 0).text,/trajet/);
assert.match(s.answer('oui','CM2',0).text,/exercice|heure|minute/);
assert.match(s.answer('oui','CM2',0).text,/9 h 45/);
assert.match(s.answer('corrige mon entraînement','CM2',0).text,/30 minutes/);
assert.match(s.answer('je n’ai pas entendu','CM2',0).text,/30 minutes/);
assert.match(s.answer('j’ai pas compris','CM2',0).text,/horloge|ligne du temps/);
assert.match(s.answer('et ensuite','CM2',0).text,/heure ronde/);
const uncertain=s.answer('je ne comprends pas ce calcul','CM2',0);assert.ok(uncertain.plan?.options.length>=4);s.noteReply(uncertain.plan.options[0].text);assert.equal(s.answer('répète','CM2',0).text,uncertain.plan.options[0].text);
assert.match(s.answer('pose-moi une question','CM2',0).text,/Combien de minutes/);
assert.match(s.answer('merci','CM2',0).text,/Combien de minutes/);
assert.match(s.answer('60','CM2',0).text,/Bravo/);
assert.equal(s.accepts('oui','CM2',1),false);
assert.equal(s.answer('oui','CM2',1),null);
assert.equal(s.context(),null);
assert.match(s.answer('c’est quoi un trou noir','CM2',1).text,/pas trouvé/);
assert.match(s.answer('je voudrais comprendre les fractions','CM2',1).text,/dénominateur/);
assert.match(s.answer('à quoi ça sert','CM2',1).text,/partager/);
assert.equal(s.answer('ouvre les mathématiques','CM2',1),null);
assert.equal(s.context(),null);
const questions=[
 ['CM2','explique les heures minutes secondes','durées'],['CM2','explique les fractions','fractions'],
 ['CM2','explique les nombres décimaux','décimaux'],['CM2','explique la division','division'],
 ['CM2','explique le COD','COD'],['CM2','explique les homophones','homophones'],
 ['4e','explique le théorème de Pythagore','Pythagore'],['4e','explique la mondialisation','mondialisation'],
 ['3e','explique la loi d Ohm','Ohm'],['6e','explique la photosynthèse','photosynthèse']
];
let scenarios=0;
for(const [grade,q,topic] of questions){
 for(const follow of ['je n’ai pas entendu','tu peux répéter','plus simple','je n’ai pas compris','je bloque','pas à pas','et ensuite','pourquoi','à quoi ça sert','un exemple','un exercice','merci','non']){
  const t=k.createSession();const first=t.answer(q,grade,0);assert(first?.card,topic);
  assert(t.accepts(follow,grade,0),topic+' '+follow);
  const a=t.answer(follow,grade,0);assert.ok(a?.text?.length>5,topic+' '+follow);assert.equal(t.context()?.title,first.card.title);scenarios++;
 }
}
assert.equal(s.answer('joue Santa','CM2',1),null);
assert.equal(d.intent('ouvre ma musique'),null);
console.log('V12 : '+scenarios+' scénarios de continuité sur 10 notions + quiz, correction, répétition et isolation des profils : OK');
