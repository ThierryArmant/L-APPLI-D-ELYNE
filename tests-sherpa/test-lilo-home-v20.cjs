const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=process.argv[2]||path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8'),calls=[];
const context=vm.createContext({Intl,leisure:{ask:q=>calls.push(['primary','ask',q]),game:id=>calls.push(['primary','game',id])},collegeTess:{ask:q=>calls.push(['college','ask',q]),game:id=>calls.push(['college','game',id])}});
vm.runInContext(['stitch-remediation.js','stitch-dialogue.js','stitch-knowledge.js','lilo-home-v20.js','lilo-v19.js'].map(read).join('\n')+'\nglobalThis.H=liloHomeV20;globalThis.G=liloJeux;globalThis.C=liloCartes;globalThis.V=liloV19;',context);
const H=context.H,G=context.G,V=context.V;
for(const q of ['je veux jouer au compte est bon','je veux jouer au compte et bon','je veux jouer au conte est bon',"bonjour lilo je veux jouer au compte est bon s'il te plaît"])assert.equal(V.gameId(q),'m-compte',q);
assert.equal(V.gameId('je veux faire des jeux de géographie'),'menu:Géographie');
for(const q of ["c'est quoi un compte bancaire","explique-moi le compte est bon","je veux jouer au badminton"])assert.equal(V.gameId(q),null,q);
for(const route of ['primary','college']){
 const games=H.games(route);
 for(const m of new Set([...G.jeux().map(x=>x.mat),'Géographie']))assert.ok(games.includes('menu:'+m),m);
 assert.match(games,/Tous les jeux/);
 assert.match(H.explore(route),/Vikidia/);
 assert.match(H.explore(route),/liloHomeV20\.submit/);
 assert.ok(!H.explore(route).includes('http'));
 const lessons=H.lessons(route,'<b>cours existants</b>');
 for(const label of ['Addition','Soustraction','Multiplication','Division','Tables','cours existants'])assert.ok(lessons.includes(label),label);
 H.play('menu:Géographie',route);H.ask('C’est quoi un aqueduc ?',route);
 assert.deepEqual(calls.splice(0),[[route,'game','menu:Géographie'],[route,'ask','C’est quoi un aqueduc ?']]);
 const html=read(route==='college'?'college.html':'index.html');
 const home=html.slice(html.indexOf('function home(initialWorld'),html.indexOf('\nfunction ',html.indexOf('function home(initialWorld')+10));
 assert.match(home,/liloHomeV20\.worlds\(/);
 const worlds=H.worlds(route,'<b>cours existants</b>',{journalAvailable:true,lessonsExtra:'<b>devoirs</b>'});
 assert.equal((worlds.match(/class="lh-world-card"/g)||[]).length,4);
 assert.equal((worlds.match(/aria-expanded="false"/g)||[]).length,4);
 assert.equal((worlds.match(/role="region" aria-labelledby="lh-world-[^"]+" hidden/g)||[]).length,4);
 for(const label of ['Je travaille mes leçons','J’explore le monde','J’apprends en jouant','Mon espace personnel','Mon journal secret','Mon karaoké','Ma musique','Mes lectures plaisir','Mes récompenses','Suivi de mes progrès','devoirs','cours existants'])assert.ok(worlds.includes(label),label);
 assert.match(html,/ask:(?:async )?text=>/);assert.match(html,/game:id=>openGame/);
 for(const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi))if(m[1].trim())new vm.Script(m[1]);
}
assert.match(read('sw.js'),/lilo-home-v20\.js/);
console.log('Accueil V30 : quatre univers repliés, raccourcis personnels, 10 domaines de jeu, fondamentaux, routage local, scripts CM et collège : OK (test structurel).');

