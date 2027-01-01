const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=process.argv[2]||'.',S=require(path.resolve(root,'lilo-series.js')),read=n=>fs.readFileSync(path.join(root,n),'utf8');
const answers=(n)=>Array.from({length:5},(_,i)=>({q:'q'+i,solo:i<n}));
for(let x=0;x<=5;x++)for(let n=0;n<=5;n++){
 const d=S.decide(answers(n),x,5);assert.equal(d.next,Math.max(0,Math.min(5,x+(n>=4?1:n<=2?-1:0))));
}
assert.equal(S.decide(answers(5).slice(0,4),2,5).complete,false);
assert.equal(S.decide(answers(5).map(a=>({...a,q:'same'})),2,5).next,2);
assert.equal(S.decide(answers(5),0,2,false).next,0);
for(const skill of ['Addition','Soustraction','Multiplication','Division','Problèmes CE2','Problèmes CM1','Problèmes CM2']){
 const max=S.maxStage(skill);
 for(let l=0;l<=2;l++)assert.equal(S.oldLevel(S.stageFor({l},max),max),l);
 for(let stage=0;stage<=max;stage++){
  const found=new Set();
  for(let i=0;i<200;i++){
   const v=S.question(skill,stage);found.add(v.q);assert(Number.isInteger(Number(v.x))&&Number(v.x)>=0);assert(v.h&&v.e);
   if(!skill.startsWith('Problèmes')){const a=v.q.replaceAll('×','*').replaceAll('÷','/').replaceAll('−','-');assert.match(a,/^[0-9+* /-]+$/);assert.equal(Number(v.x),Function('return '+a)());}
   assert.equal(S.stageFor({l:S.oldLevel(stage,max),seriesStage:stage},max),stage);
  }
  assert(found.size>=5,skill+' stage '+stage);
 }
}
const p=read('index.html'),c=read('college.html'),sw=read('sw.js');
for(const html of [p,c])assert(html.includes('lilo-series.js?v=1'));
assert(sw.includes("'lilo-series.js'"));
assert(p.includes('if(roundAnswers.length!==5||series.result)return'));
assert(p.includes('liloSeries.decide(roundAnswers,series.stage,series.max,eligible&&!series.adapted)'));assert(p.includes('if(series.adapted)'));
assert(p.includes('if(st.results.length===5)'));
assert(c.includes('s.level=s.manual??s.adaptedLevel??s.initial'));assert(c.includes('s.results.length===5&&s.adaptedLevel==null'));assert(c.includes('s.adaptedLevel=s.level-1'));
console.log('Séries : verrouillage du palier, montée/repli/stabilité, unicité, fractions, migration et générateurs maths : OK');
