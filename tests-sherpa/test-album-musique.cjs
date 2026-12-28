// Album de cartes, jeux de musique et désélection. Tests logiciels sous Node : ni son joué, ni tablette.
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),root=path.join(__dirname,'..'),lis=f=>fs.readFileSync(path.join(root,f),'utf8'),src=lis('stitch-knowledge.js');
const {A,J,K,D,V}=new Function(['tess-study.js','stitch-remediation.js','stitch-dialogue.js'].map(lis).join('\n')+'\n'+src+';return {A:liloAlbum,J:liloJeux,K:stitchKnowledge,D:liloDessins,V:liloVikidia}')();
// Toutes les fiches sont rangées, illustrées, et une collection n'est jamais vide.
V.charger(JSON.parse(lis('vikidia-fiches.json')));const C=A.collections(),vues=new Set(C.flatMap(c=>A.cartes(c.nom)));
for(const c of C)assert(c.nombre>=10,c.nom);for(const c of K.fiches()){if(c.s==='Allemand'){assert(!vues.has(c.title),'allemand dans l’album actif : '+c.title);continue;}assert(vues.has(c.title),'non rangée : '+c.title);assert(D.draw(c),'sans dessin : '+c.title)}
assert(A.cartes('Dinosaures').length>=48);assert.equal(A.cartes('Capitales').length,81);assert(A.cartes('Départements').length>=100);
// Sujets réservés au collège : absents de l'encyclopédie feuilletable. Coupure parentale respectée.
const reserves=JSON.parse(lis('vikidia-fiches.json')).articles.filter(a=>a[2]==='c').map(a=>a[0]);for(const t of reserves)assert(!A.cartes('Encyclopédie de A à Z').includes(t),t);
V.autoriser(false);assert(!A.collections().some(c=>c.nom.startsWith('Encyclopédie')));V.autoriser(true);
for(const [q,n] of [['montre-moi tous les dinosaures','Dinosaures'],['je veux voir les dinosaures','Dinosaures'],['toutes les cartes des animaux','Animaux'],['montre-moi les planètes','Planètes et espace'],['ouvre l’album',''],['fais voir toutes les cartes',''],['parle-moi des dinosaures',null],['montre-moi le tricératops',null],['montre-moi une carte de France',null],['montre-moi les fractions',null],['ouvre les maths',null],['ouvre mes jeux',null],['montre-moi les maths',null],['ouvre l’album des dinosaures','Dinosaures'],['les cartes de maths','Mathématiques'],['montre-moi les cartes des rois','Rois de France']])assert.equal(A.demande(q),n,q);
assert.equal(J.demande('je veux écouter de la musique classique'),'x-ecouter');
// Musique : chaque son annoncé existe, chaque question a une seule bonne réponse et des fausses distinctes.
const fichiers=new Set(fs.readdirSync(path.join(root,'audio/musique')).map(f=>f.replace(/\.mp3$/,''))),jeux=J.jeux().filter(j=>['entendre','relieson','echo','frappe','portee','clavier','orchestre','phono'].includes(j.m));assert.equal(jeux.length,19);let n=0;
for(const j of jeux.filter(j=>j.m==='entendre'))for(let k=0;k<200;k++)for(const q of j.d.g){const cle=c=>(c.t||'')+(c.al||'');if(typeof q.son==='string')assert(fichiers.has(q.son),q.son);else assert(q.son.coups||q.son.notes.every(z=>z[0]>=0&&z[0]<=24),j.id);assert(q.faux.length>=1&&q.faux.every(Boolean),j.id);assert.equal(new Set([q.ok,...q.faux].map(cle)).size,q.faux.length+1,j.id);assert(q.i&&q.e,j.id);n++}
for(const s of ['notes','tac','tic',...['violon','violoncelle','flute','hautbois','trompette','cor','tambour','timbales'].map(x=>'orc-'+x)])assert(fichiers.has(s),s);
assert(src.includes('c===sel&&!A.fige?repose():touche(c)'),'jeu d’association : la carte choisie peut être reposée');
console.log(`Album : ${C.length} collections, ${vues.size} cartes ; musique : ${jeux.length} jeux, ${fichiers.size-1} sons, ${n} questions tirées : OK`);
