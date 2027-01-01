/* V31 : les conversations personnelles ne dépendent ni de Ministral ni d'une fiche.
   Tests synthétiques, aucune donnée d'enfant. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=process.argv[2]||path.join(__dirname,'..');
const read=n=>fs.readFileSync(path.join(root,n),'utf8');
const env=vm.createContext({setTimeout,clearTimeout,Date,console});
vm.runInContext(read('lilo-conversation.js')+'\n'+read('music-voice.js')+'\nglobalThis.L=liloConversation; globalThis.A=stitchAI',env);
const {L,A}=env;
const K={fiches:()=>[
 {id:'dino',g:'CM,6e',s:'Sciences',title:'Dinosaures',rule:'Les dinosaures ont vécu il y a très longtemps.',ex:'',alias:'dinosaure'},
 {id:'tyran',g:'CM,6e',s:'Sciences',title:'Tyrannosaure',rule:'Le tyrannosaure était un dinosaure carnivore.',ex:''},
 {id:'angers',g:'CM,6e',s:'Histoire',title:'Cathédrale Saint-Maurice d’Angers',rule:'La cathédrale est située à Angers.',ex:''}
],besoin:x=>/il me frappe/.test(x),createSession:()=>({answer:()=>({text:'Va voir un adulte de confiance immédiatement.'})})};
(async()=>{
 assert.equal(await A.chatAvailable(),false);
 const say=async(text,scope='p')=>A.dialogue({text,scope,grade:'CM2',knowledge:K});
 const a=await say('je t’aime Lilo');
 assert.equal(a.status,'ok');assert.match(a.text,/Merci/);assert.match(a.text,/journée/);assert(!/fiche/.test(a.text));
 assert(A.chatHistory('p'));
 const b=await say('j’ai passé une bonne journée');assert.match(b.text,/plaisir/);
 const c=await say('j’ai joué au ballon');assert.match(c.text,/moment préféré/);
 const d=await say('avec mes amis');assert.match(d.text,/ensuite/);
 const e=await say('et toi ?');assert.match(e.text,/fonctionne bien/);
 const q="Qu'elle est le dinausore le plus d’angere";
 assert.match(L.normalizeQuestion(q),/Quel est le dinosaure le plus dangereux/);
 assert.equal(L.normalizeQuestion("La cathédrale d’Angers"),"La cathédrale d’Angers");
 const f=await say(q);assert.match(f.text,/dinosaure/);assert(!/cathédrale|Angers/.test(f.text));assert.match(f.text,/tyrannosaure/);
 const g=await say('parle-moi du tyrannosaure');assert.match(g.text,/tyrannosaure/i);assert(!/Angers/.test(g.text));
 assert(!L.eligible('je t’aime',{activeQuiz:true,knowledge:K,hasHistory:true}));
 assert(!L.eligible('ouvre les mathématiques',{knowledge:K,hasHistory:true}));
 assert(!L.eligible('il me frappe',{knowledge:K,hasHistory:true}));assert.match(L.supportReply('il me frappe',K),/adulte/);
 assert(!L.eligible('calcule 7 fois 4',{knowledge:K,hasHistory:true}));
 assert(!A.chatHistory('autre'));A.resetChat();assert(!A.chatHistory('p'));
 if(fs.existsSync(path.join(root,'index.html')))for(const page of ['index.html','college.html']){
  const s=read(page);assert(s.includes('stitchAI.dialogue({text,scope,'),page+' : pont local');
  assert(s.includes('liloConversation.priority(text)||stitchAI?.chatSocial('),page+' : priorité dialogue');
  assert(s.includes('liloConversation.normalizeQuestion(text)'),page+' : correction ASR');
 }
 console.log('V31 dialogue : échanges successifs hors modèle, correction ASR, sujet, commandes et protections OK');
})().catch(e=>{console.error(e);process.exitCode=1});

vm.runInContext(read('tess-wake.js')+'\nglobalThis.W=tessWake',env);
assert.equal(L.normalizeQuestion("l'îlot je t'aime"),"Lilo je t'aime");
assert.equal(L.normalizeQuestion("lhloo je t’aime"),"Lilo je t’aime");
assert.equal(L.normalizeQuestion("Je t'aime l’îlot"),"Je t'aime Lilo");
assert.equal(L.normalizeQuestion("L’îlot est entouré d’eau."),"L’îlot est entouré d’eau.");
assert.equal(env.W.match("coucou lhloo"),"");
assert.equal(env.W.match("l'îlot je t'aime"),"je t'aime");
assert.equal(env.W.match("L’îlot est entouré d’eau."),null);
console.log('Variantes du prénom : correction contextuelle et protection du nom commun OK');
