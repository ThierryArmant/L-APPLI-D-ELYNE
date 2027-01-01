const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=process.argv[2]||'.',read=n=>fs.readFileSync(path.join(root,n),'utf8');
const timers=[],spoken=[],mic={starts:0,start(){this.starts++},cancel(){},dispose(){},check(){}};
const nodes=new Map();
const section={isConnected:true,setAttribute(){},querySelector(k){if(!nodes.has(k))nodes.set(k,{checked:true,textContent:'',disabled:false});return nodes.get(k)},querySelectorAll(){return []},scrollIntoView(){},contains(){return true}};
const ctx=vm.createContext({console,document:{hidden:false,addEventListener(){},dispatchEvent(){return true},createElement(){return section}},Event:class{},CustomEvent:class{},setTimeout(fn){timers.push(fn);return timers.length},clearTimeout(){},musicVoice:{create(){return mic}},tessSound:{setup(){},stop(){},speak(t,done){spoken.push(t);done()}},tessDay:{summary(){return ''},intent(){return null}}});
vm.runInContext(['tess-wake.js','tess-study.js','stitch-remediation.js','stitch-dialogue.js','stitch-knowledge.js','tess-tutor.js'].map(read).join('\n')+'\nglobalThis.K=stitchKnowledge;globalThis.T=tessTutor;globalThis.W=tessWake;',ctx);
const {K,T,W}=ctx;
for(const q of ['stop','Lilo arrête','arrête de parler','je veux arrêter','c’est bon','j’ai fini','ça suffit','on arrête']){assert.equal(W.dialogueControl(q),'stop',q);assert.equal(W.exerciseControl(q),'exit',q)}
for(const q of ['autre chose','je veux faire autre chose','on passe à autre chose','change de matière'])assert.equal(W.exerciseControl(q),'home',q);
assert.equal(W.dialogueControl('arrête la musique'),null);
assert.equal(W.exerciseControl('pause'),'pause');
for(const q of ['explique moi les heures','explique moi les minutes','explique moi les secondes','explique moi la différence entre les heures les minutes et les secondes','tu peux m expliquer les heures']){
 const a=K.createSession().answer(q,'CM2',1);assert.equal(a?.card?.title,'Heures, minutes et secondes',q);
}
assert.match(K.createSession().answer('explique moi le temps','CM2',1).text,/lire l’heure/);
assert.match(T.sideQuestion('Lilo c est quoi une planète','CM2').text,/planèt|Soleil/i);
for(const [raw,want] of [['elles jouaient a i e n t','jouaient'],['j epelle a i e n t','jouaient'],['a i s','jouais'],['elles jouaient',null]])assert.equal(T.oralCandidate(raw,{choices:['jouaient','jouais']}),want,raw);
let finished=false,next=0,helps=0,submitted=[],exits=[];
T.armGuide();T.mount({host:{insertAdjacentElement(){}},topic:'Imparfait',subject:'Français',grade:'CM2',question:()=> 'Jouer avec elles.',markHelp(){helps++},isDone:()=>finished,safe:T.guard('jouaient'),onNext(){next++},onExit(a){exits.push(a)},oralAnswer(raw){const v=T.oralCandidate(raw,{choices:['jouaient','jouais']});if(v){submitted.push(v);return true}return false}});
assert(T.isGuided());
timers.shift()();assert.match(spoken.at(-1),/Jouer avec elles/);
T.startVoice('Edmond');assert.equal(helps,1);assert(!/Tu veux que je t’aide/.test(spoken.at(-1)));assert.equal(nodes.get('.tessVoiceInfo').textContent,'J’ai compris : « aide-moi »');
assert.equal(W.match('Lilo Edmond'),'aide-moi');assert.equal(W.match('Edmond Dantès'),null);
T.startVoice('Lilo c est quoi une planète');assert.match(spoken.at(-1),/Reprenons notre exercice/);assert.match(spoken.at(-1),/Jouer avec elles/);
T.startVoice('elles jouaient a i e n t');assert.deepEqual(submitted,['jouaient']);
finished=true;T.feedback(true,true);assert.match(spoken.at(-1),/question suivante/);assert(T.available());T.startVoice('question suivante');assert.equal(next,1);T.startVoice('stop');assert.deepEqual(exits,['exit']);assert.deepEqual(submitted,['jouaient']);
assert.ok(read('index.html').includes('tessTutor.armGuide()'));
assert.ok(read('college.html').includes('tessTutor.armGuide()'));
assert.ok(read('index.html').includes('tableQuiz(i,true)'));
console.log('V15 : demandes naturelles, clarification, question interdisciplinaire, épellation, aide mal transcrite et poursuite orale : OK');

vm.runInContext(read('lilo-math-catalog.js')+'\nglobalThis.M=liloMathCatalog;',ctx);
const M=ctx.M,mission=M.missions[2],q=mission.steps[1],steps=M.coachPlans[2][1];
for(const [i,m] of M.missions.entries())for(const [j,question] of m.steps.entries()){
 const answer=Array.isArray(question[1])?question[1][question[2]]:String(question[1]);
 assert.ok(M.coachPlans[i][j].length);
 for(const step of M.coachPlans[i][j])for(const field of ['question','clue','explanation','returnTo'])if(step[field])assert.ok(T.guard(answer)(step[field]),'Aide non divulguante '+i+'/'+j+'/'+field);
}
let attempts=[];
T.mount({host:{insertAdjacentElement(){}},topic:'Problèmes',subject:'Mathématiques',question:()=>mission.story+' '+q[0],markHelp(){},isDone:()=>false,safe:T.guard('7'),coachSteps:steps,oralAnswer(raw){attempts.push(raw);return true}});
T.startVoice('je ne comprends pas');assert.match(spoken.at(-1),/un élève dans chaque équipe/);
T.startVoice('je comprends toujours pas');assert.match(spoken.at(-1),/un, deux, trois, quatre/);
T.startVoice('quatre élèves');assert.match(spoken.at(-1),/deux tours/);
T.startVoice('huit');assert.match(spoken.at(-1),/jusqu’à 28/);
assert.deepEqual(attempts,[]);
T.startVoice('sept');assert.deepEqual(attempts,['sept']);
T.unmount();
console.log('Tutorat progressif : six missions, incompréhension répétée, réponses intermédiaires non notées : OK');
