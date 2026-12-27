// Atelier de piano : morceaux justes en durée, notes bien placées, sons présents, inventions jouables. Sans son joué, ni tablette.
const fs=require('fs'),path=require('path'),assert=require('assert/strict'),root=path.join(__dirname,'..'),lis=f=>fs.readFileSync(path.join(root,f),'utf8');
const {P,J}=new Function(['tess-study.js','stitch-remediation.js','stitch-dialogue.js','stitch-knowledge.js'].map(lis).join('\n')+';return {P:liloPiano,J:liloJeux}')(),E=P.essai,eg=(a,b)=>Math.abs(a-b)<1e-6;
for(let m=36;m<=96;m+=3)assert.ok(fs.statSync(path.join(root,`audio/piano/p${m}.mp3`)).size>8000,m);assert.match(lis('audio/piano/LICENCE.txt'),/Alexander Holm[\s\S]*Attribution 3\.0/);
// Repères : do du milieu, sol de la clé de sol, fa de la clé de fa.
assert.equal(E.nomDe(60),'do');assert.equal(E.nomDe(66),'fa dièse');assert.equal(E.nomDe(66,true),'sol bémol');assert.equal(E.nomDe(70,true),'si bémol');assert.equal(E.rang(60),35);
assert.match(E.ou(67,'s'),/deuxième ligne/);assert.match(E.ou(53,'f'),/quatrième ligne/);assert.match(E.ou(60,'s'),/petite ligne, sous/);assert.match(E.ou(60,'f'),/petite ligne, au-dessus/);assert.match(E.ou(64,'s'),/première ligne/);assert.match(E.ou(77,'s'),/cinquième ligne/);assert.match(E.ou(65,'s'),/entre la première et la deuxième/);
for(let m=36;m<97;m++)if(![1,3,6,8,10].includes(m%12))assert.equal(E.deRang(E.rang(m)),m);
assert.equal(E.accord([60,64,67]),'Accord de do majeur');assert.equal(E.accord([64,67,72]),'Accord de do majeur');assert.equal(E.accord([57,60,64]),'Accord de la mineur');
let n=0;for(const p of E.morceaux()){const D=E.lire(p.d),G=E.lire(p.g);assert.ok(eg(D.fin,G.fin),`${p.t} : ${D.fin} et ${G.fin} temps`);const r=(D.fin-(p.lev||0))/p.temps;assert.ok(eg(r,Math.round(r))||p.lev&&eg(D.fin/p.temps,Math.round(D.fin/p.temps))||p.gamme,`${p.t} : mesures ${r}`);
 // Aucune note ne passe par-dessus une barre de mesure, sauf si elle dure exactement plusieurs mesures.
 for(const [Q,main] of [[D,'droite'],[G,'gauche']])for(const z of Q.L){n++;assert.ok(z.m>=36&&z.m<=96,p.t);assert.ok(z.f>=0&&z.f<=5);if(!p.gamme){const a=(z.t-(p.lev||0))/p.temps+1e-6,b=(z.t+z.d-(p.lev||0))/p.temps-1e-6;assert.equal(Math.floor(a),Math.floor(b),`${p.t}, main ${main}, temps ${z.t}`)}}
 const R=E.partition(p);assert.equal(R.V.length,D.L.length+G.L.length);assert.doesNotMatch(R.svg,/NaN|undefined/,p.t)}
for(const [t,L] of E.paliers()){assert.ok(L.length>=3,t);for(const [c,m] of L)assert.doesNotMatch(E.petite([{m,c}],{clef:c}),/NaN|undefined/)}
for(const u of E.humeurs())for(let k=0;k<400;k++){const i=E.invente(u),d=E.versTexte(i.N),g=E.accompagne(i.N,i.T,i.st),D=E.lire(d),G=E.lire(g);assert.ok(eg(D.fin,G.fin)&&eg(D.fin,8*i.T),u);assert.ok(D.L.every(z=>z.m>=60&&z.m<=79)&&G.L.every(z=>z.m>=36&&z.m<=64),u);assert.ok([60,69,72].includes(D.L.at(-1).m));const s=D.L.slice(1).filter((z,q)=>Math.abs(z.m-D.L[q].m)>12).length;assert.equal(s,0,u)}
// Accompagnement d'une mélodie quelconque, même incomplète.
for(let k=0;k<500;k++){const T=k%2?3:4,N=[...Array(1+k%17)].map(()=>({m:Math.random()<.15?null:48+Math.floor(Math.random()*37),d:[4,2,1,.5,1.5][Math.floor(Math.random()*5)]})),f=N.reduce((s,z)=>s+z.d,0);assert.ok(eg(E.lire(E.accompagne(N,T,['simple','arpege','valse','pompe'][k%4])).fin,f),JSON.stringify(N))}
for(const [q,r] of [['ouvre le piano',''],['je veux jouer du piano',''],['Lilo, je voudrais faire du piano',''],['je veux apprendre mes notes','notes'],['je veux composer une musique','composer'],['faire mes gammes','morceaux'],['c’est quoi un piano',null],['le piano',null],['qui joue du piano',null]])assert.equal(P.demande(q),r,q);
assert.equal(J.demande('je veux jouer du piano'),'piano:');
console.log(`Piano : ${E.morceaux().length} morceaux, ${n} notes ; ${E.paliers().length} étapes de lecture ; ${E.humeurs().length*400} inventions : OK`);
