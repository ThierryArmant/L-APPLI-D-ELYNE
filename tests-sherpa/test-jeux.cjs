// Contrôle des données de la salle de jeux : chaque partie doit être jouable et sans ambiguïté.
const fs=require('fs'),path=require('path'),assert=require('assert');
const src=fs.readFileSync(path.join(__dirname,'../stitch-knowledge.js'),'utf8');
const {J,C}=new Function(src+';return {J:liloJeux,C:liloCartes}')();const L=J.jeux(),ids=new Set();let n=0;
for(const j of L){assert(!ids.has(j.id),'doublon '+j.id);ids.add(j.id);assert(!C.jeu(j.id),j.id+' existe déjà dans les cartes');const d=j.d,o=j.id;assert(j.titre&&j.ic&&j.mat,o);
 if(j.m==='tri'&&d.l){d.p.forEach((_,k)=>assert(d.l.some(z=>z[1]===k),o+' panier vide '+k));const v=new Set();for(const z of d.l){assert(z[0]&&z[2]&&z[1]>=0&&z[1]<d.p.length,o+' '+z);assert(!v.has(z[0]),o+' doublon '+z[0]);v.add(z[0]);n++}assert(d.l.length>=8,o)}
 if(j.m==='frise'){assert(d.l.length>=7,o);for(const z of d.l){assert(Number.isFinite(z[0])&&z[1]&&z[2],o+' '+z);n++}}
 if(j.m==='paires'&&d.l){const t=d.l.flat();assert.equal(new Set(t).size,t.length,o+' carte en double : '+t.filter((x,k)=>t.indexOf(x)!==k));assert(d.l.length>=6,o);n+=d.l.length}
 if(j.m==='ordre')for(const t of d.l){const w=t.split('|')[0].split(' ');assert(w.length>=3&&!w.includes(''),o+' '+t);n++}
 if(j.m==='axe'&&d.l)for(const [t,v] of d.l){assert(v>=d.min&&v<=d.max,o+' '+t);n++}
 if(j.m==='legende'){const D=J.dessins()[d.d];assert(D,o+' sans dessin');D.p.forEach((p,a)=>D.p.slice(a+1).forEach(q=>assert(Math.hypot(p[1]-q[1],p[2]-q[2])>32,o+' points trop proches '+p[0]+'/'+q[0])));n+=D.p.length}
 if(j.m==='equation')for(const t of d.l){assert(/^[\w ()+]+ = [\w ()+]+$/.test(t),o+' '+t);n++}}
for(const [q,id] of [['je veux faire des jeux de géographie','menu:Géographie'],['je veux jouer aux capitales du pmonde','mo-capitales'],['j’ai envie de jouer','menu'],['mes voyages dans l’histoire','menu:Histoire'],['jeu d’histoire','menu:Histoire'],['des jeux de maths','menu:Mathématiques'],['je veux jouer à un jeu d’anglais','menu:Anglais'],['jeux de français','menu:Français'],['un jeu de physique-chimie','menu:Physique-chimie'],['jeux','menu'],['je veux faire un jeu','menu'],['jeu des fractions','m-fractions'],['jouer à l’horloge','m-horloge'],['jeu du compte est bon','m-compte'],['joue de la musique',null],['joue-moi une chanson',null],['je veux jouer au foot',null],['c’est quoi un jeu de mots',null],['les jeux olympiques',null],['quelle heure est-il',null]])assert.equal(J.demande(q),id,q);
for(const z of J.accueil())assert(J.titre(z.id)&&z.titre&&z.ic,z.id);
console.log(`Salle de jeux : ${L.length} jeux, ${n} éléments contrôlés, ${new Set(L.map(j=>j.mat)).size} matières : OK`);
