
/* Tester le moteur réel des phrases avec des tuiles DOM minimales. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=process.argv[2]||path.resolve(__dirname,'..');
const source=fs.readFileSync(path.join(root,'stitch-knowledge.js'),'utf8');
const start=source.indexOf(' /* Phrase à remettre en ordre */');
const end=source.indexOf(' /* Dessin à légender */',start);
assert(start>=0&&end>start,'moteur ordre introuvable');
function node(){
 const n={children:[],style:{},textContent:'',parent:null,
  append(...items){for(const x of items){if(x.parent){x.parent.children=x.parent.children.filter(y=>y!==x)}x.parent=n;n.children.push(x)}},
  replaceChildren(...items){for(const x of n.children)x.parent=null;n.children=[];n.append(...items)}
 };return n;
}
const ordre=new Function('mele','h','bt','return ({'+source.slice(start,end)+'}).ordre')(
 list=>[...list].reverse(),()=>node(),(text,click)=>Object.assign(node(),{textContent:text,click})
);
function setup(mat,t){
 const wins=[],messages=[],A={j:{mat},langue:mat!=='Français',zone:node(),main:node(),fige:false,
  gagne(...args){wins.push(args);A.fige=true},msg(...args){messages.push(args)},
  secoue(){},survol(){},apercu(){},ecoute(fn){A.audio=fn;return []}
 };
 ordre(A,{l:[t]}); A.tour(0);
 return {A,wins,messages,line:A.zone.children[1],bag:A.zone.children[2]};
}
function clickWord(bag,w){const b=bag.children.find(b=>b.textContent===w);assert(b,'tuile '+w);b.click()}
const fixtures=[
 ['Espagnol','¿ Cómo estás ?|Comment vas-tu ?', ['Cómo','estás'],'¿Cómo estás?'],
 ['Espagnol','¡Hola, Juan!|Bonjour Juan !',['Hola','Juan'],'¡Hola, Juan!'],
 ['Anglais','Can you help me , please ?|Peux-tu m’aider ?',['Can','you','help','me','please'],'Can you help me, please?'],
 ['Anglais',"I don't like fish .",['I',"don't",'like','fish'],"I don't like fish."],
 ['Français','As-tu fini tes devoirs ?',['As-tu','fini','tes','devoirs'],'As-tu fini tes devoirs ?'],
 ['Français','Hier , nous avons visité un château .',['Hier','nous','avons','visité','un','château'],'Hier, nous avons visité un château.'],
 ['Anglais','I see what I see .',['I','see','what','I','see'],'I see what I see.']
];
for(const [mat,t,words,model] of fixtures){
 const {A,wins,bag}=setup(mat,t);
 assert.deepEqual(bag.children.map(b=>b.textContent).sort(),[...words].sort());
 if(A.langue)assert.equal(A.audio(),model);
 for(const w of words)clickWord(bag,w);
 assert.equal(wins.length,1);assert.equal(wins[0][1],true);assert.equal(wins[0][3],model);
}
const wrong=setup('Espagnol','¿ Cómo estás ?');
clickWord(wrong.bag,'estás');clickWord(wrong.bag,'Cómo');
assert.equal(wrong.wins.length,0,'ordre des mots toujours obligatoire');
assert.match(wrong.messages.at(-1)[0],/mot qui commence/);
clickWord(wrong.bag,'Cómo');clickWord(wrong.bag,'estás');
assert.equal(wrong.wins.length,1);assert.equal(wrong.wins[0][1],false);
// Tous les exemples du catalogue, pas seulement la question signalée.
let total=0;
for(const [id,mat] of [['a-phrases','Anglais'],['e-phrases','Espagnol'],['f-phrases','Français']]){
 const row=source.split('\n').find(line=>line.trimStart().startsWith("['"+id+"',"));
 assert(row,id);const entry=new Function('return '+row.trim().replace(/,$/,''))();
 for(const t of entry[5].l){
  const {A,wins,bag}=setup(mat,t);
  assert(bag.children.length>=2);
  assert(bag.children.every(b=>/[\p{L}\p{N}]/u.test(b.textContent)));
  const solution=A.sol();assert.equal(solution.length,bag.children.length);
  for(const x of solution)x.el.click();
  assert.equal(wins.length,1,t);total++;
 }
}
console.log('Phrases : 7 scénarios, erreur d’ordre et '+total+' phrases du catalogue réussis, aucune tuile de ponctuation.');
