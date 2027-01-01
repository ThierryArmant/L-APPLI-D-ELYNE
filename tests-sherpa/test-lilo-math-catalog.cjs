const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=process.argv[2]||'.',read=n=>fs.readFileSync(path.join(root,n),'utf8'),env=vm.createContext({});
vm.runInContext(read('lilo-math-catalog.js')+'\nglobalThis.M=liloMathCatalog;',env);const M=env.M;
const p=read('index.html'),c=read('college.html');const primary=vm.runInNewContext(p.match(/const math=(\[[^\n]*\])/)[1]);
assert.equal(M.fundamentals.length,5);assert.deepEqual(Array.from(M.fundamentals,x=>x.route),['addition','soustraction','multiplication','division','tables']);
const visible=M.groups(primary).flatMap(g=>g.items);assert.equal(visible.length+4,primary.length);assert.equal(new Set(visible).size,visible.length);
for(const [title,group] of [['Géométrie','geometry'],['Fractions','numbers'],['Durées','measure'],['Problèmes CM2','problems'],['Probabilités','data'],['Logique','logic'],['Calcul littéral','numbers'],['Théorème de Thalès','geometry'],['Proportionnalité et pourcentages','problems']])assert.equal(M.domain(title),group,title);
const collection=vm.runInNewContext(c.slice(c.indexOf('const M=[')+'const M='.length,c.indexOf('\nfunction mathQ')) .trim().replace(/;$/,''));for(const grade of [6,5,4,3]){const rows=collection.filter(x=>x[0]===grade).map((x,i)=>({title:x[1],kind:x[2],id:'m'+i}));const g=M.groups(rows).flatMap(v=>v.items);assert.equal(g.length,rows.length);assert.equal(new Set(g.map(v=>v.id)).size,rows.length)}
const html=M.foundations(f=>"primary('calcul-"+f.route+"')",()=> 'Révision')+M.catalog(primary,{action:t=>'open('+primary.indexOf(t)+')',subtitle:()=> 'Je découvre'});assert(html.indexOf('Mes automatismes')<html.indexOf('Géométrie'));assert.equal((html.match(/class="mathCatalogTile"/g)||[]).length,primary.length+2);assert(html.includes('Je pars en mission'));assert(html.includes('liloMathCatalog.missionMenu()'));assert(html.includes('primary(&#39;calcul-tables&#39;)'));
assert(p.includes("work==='calcul-'+x.route")&&c.includes("primary('calcul-"));
console.log('Maths : cinq automatismes prioritaires, toutes les notions classées une fois par domaine, routes existantes conservées : OK');
