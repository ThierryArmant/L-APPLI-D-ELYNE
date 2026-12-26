// Le voyage des problèmes : chaque histoire tirée doit être juste, complète et résoluble avec les nombres de l'énoncé.
const fs=require('fs'),path=require('path'),assert=require('assert');const rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const {K,P,J}=new Function(['tess-study.js','stitch-remediation.js','stitch-dialogue.js','stitch-knowledge.js'].map(rd).join('\n')+';return {K:stitchKnowledge,P:liloProblemes,J:liloJeux}')();
let n=0;const eg=(a,b)=>Math.abs(a-b)<1e-9;
P.mondes().forEach((M,m)=>{for(let k=0;k<400;k++){const L=P.tirer(m);assert.equal(L.length,5,M.n);assert.equal(new Set(L.map(p=>p.t)).size,5);for(const p of L){n++;const o=M.n+' : '+p.t+' '+p.q;const tout=[p.t,p.q,p.f,p.i,P.phrase(p),...Object.values(p.x||{}),...(p.fin?[p.fin.q,p.fin.e,p.fin.non]:[]),p.e||''].join(' ');assert.doesNotMatch(tout,/undefined|NaN|null|Infinity|\b(?:de|le|la) [aeiouéè]\w+s\b/,o+'\n'+tout);assert.match(p.q,/\?$/);assert.ok(p.m?.k&&p.i,o);
 if(p.etat){assert.equal(4*p.m.l+2*(p.m.n-p.m.l),p.m.but,o);continue}
 if(p.choix){assert.ok(p.choix.faux.length>=2&&!p.choix.faux.includes(p.choix.ok),o);continue}
 assert.ok(p.r.length,o);const fins=new Set();for(const r of p.r){const dispo=P.nombres(p);for(const [a,op,b,v,z] of r){assert.ok(dispo.some(q=>eg(q,a))&&dispo.some(q=>eg(q,b)),'nombre absent : '+o+JSON.stringify(r));if(z!==undefined){assert.equal(a,b*v+z,o);assert.ok(z>0&&z<b,o)}else assert.ok(eg(P.cal(a,op,b),v),o+JSON.stringify(r));assert.ok(v>0,o+JSON.stringify(r));dispo.push(v)}fins.add(Math.round(r.at(-1)[3]*1e6))}assert.equal(fins.size,1,'chemins différents : '+o);
 if(p.inutile)assert.ok(!p.r.flat().some(s=>s[0]===p.inutile||s[2]===p.inutile),o);if(p.fin)assert.ok(new Set([p.fin.ok,...p.fin.faux]).size>=2&&!p.fin.faux.includes(p.fin.ok),o+JSON.stringify(p.fin))}}});
for(const [q,id] of [['je veux jouer aux problèmes','problemes'],['jeu de problèmes','problemes'],['le voyage des problèmes','problemes'],['je veux faire des problèmes de maths','problemes'],['j’ai un problème',null],['j’ai un problème à l’école',null],['j’ai des problèmes avec une copine',null]])assert.equal(J.demande(q),id,q);
assert.notEqual(K.createSession().answer('j’ai un problème à l’école','CM2',1)?.jeu,'problemes');
console.log(`Voyage des problèmes : ${P.mondes().length} mondes, ${n} histoires vérifiées : OK`);
