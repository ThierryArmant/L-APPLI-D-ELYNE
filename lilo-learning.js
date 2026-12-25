/* Suivi pédagogique local. Seulement des compteurs d'exercices et des titres de notions.
 * Ni transcriptions, ni voix, ni diagnostic de troubles, ni identifiants externes. */
const liloLearning=(()=>{
 const grades=['CM1','CM2','6e','5e','4e','3e'], delays=[1,3,7,14,30], dayMs=86400000;
 const day=t=>{const d=new Date(t);return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/dayMs)};
 const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
 const validProfile=p=>/^[0-3]$/.test(String(p)),key=p=>'lilo:learning:v1:'+p;
 const legacy='stitch:progress:v1', text=(s,n)=>String(s||'').slice(0,n);
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function create({storage,clock=()=>Date.now(),backup=()=>{}}={}){
  const mem=new Map();
  function load(p){if(!validProfile(p))return [];try{const raw=storage?.getItem(key(p));if(raw){const d=JSON.parse(raw);if(d.version===1&&Array.isArray(d.rows))return d.rows}}catch{}return mem.get(String(p))||[]}
  function put(p,rows){mem.set(String(p),rows);const raw=JSON.stringify({version:1,rows});try{storage?.setItem(key(p),raw)}catch{}try{backup(key(p),raw)}catch{}}
  function legacyRows(p){try{const d=JSON.parse(storage?.getItem(legacy)||'{}');return Array.isArray(d['p'+p])?d['p'+p]:[]}catch{return []}}
  const same=(a,g,s,t)=>a.grade===g&&norm(a.subject)===norm(s)&&norm(a.topic)===norm(t);
  function record(p,g,s,t,ok,solo){
   if(!validProfile(p)||!grades.includes(g)||!String(t||'').trim()||typeof ok!=='boolean'||typeof solo!=='boolean')return;
   const now=clock(),today=day(now),rows=load(p),subject=text(s,60),topic=text(t,100);let r=rows.find(x=>same(x,g,subject,topic));
   if(!r){r={grade:g,subject,topic,total:0,correct:0,solo:0,stage:0,due:today,lastDay:-1,lastSuccessDay:-1,streak:0,recent:[],days:{}};rows.push(r)}
   r.total++;r.correct+=Number(ok);r.solo+=Number(ok&&solo);r.recent=[...r.recent,ok?(solo?'S':'A'):'R'].slice(-8);
   const v=r.days[today]||[0,0,0];v[0]++;v[1]+=Number(ok);v[2]+=Number(ok&&solo);r.days[today]=v;
   for(const k of Object.keys(r.days))if(+k<today-34)delete r.days[k];
   if(!ok||!solo){r.stage=0;r.streak=0;r.due=today}
   else if(r.lastSuccessDay!==today){
    // Une série répétée le même jour ne suffit jamais à démontrer une mémorisation durable.
    if(r.streak>0&&today>=r.due)r.stage=Math.min(delays.length-1,r.stage+1);
    r.streak++;r.lastSuccessDay=today;r.due=Math.max(r.due,today+delays[r.stage]);
   }else if(r.due<=today)r.due=today+1;
   r.lastDay=today;r.at=now;put(p,rows.sort((a,b)=>b.at-a.at).slice(0,2000));
  }
  function review(p,g){if(!validProfile(p)||!grades.includes(g))return [];const today=day(clock()),rows=load(p).filter(x=>x.grade===g);
   const due=rows.filter(x=>x.due<=today).map(x=>({...x,priority:(x.recent.slice(-3).some(y=>y==='R')?8:x.recent.slice(-3).some(y=>y==='A')?6:3)+Math.min(3,Math.max(0,today-x.due)/7),reason:x.recent.at(-1)==='R'?'Reprendre une étape':x.recent.at(-1)==='A'?'Réessayer sans aide':'Vérifier la mémorisation'}));
   for(const old of legacyRows(p)){if(old.grade!==g||rows.some(x=>same(x,g,old.subject,old.topic))||!old.recent?.length)continue;const recent=old.recent.slice(-3),d=day(Number(old.at)||0);if(recent.some(x=>x!=='S')||today-d>=7)due.push({...old,priority:recent.some(x=>x==='R')?5:recent.some(x=>x==='A')?4:2,reason:'Revoir une notion déjà travaillée'})}
   return due.sort((a,b)=>b.priority-a.priority||a.at-b.at).slice(0,3)
  }
  function weekly(p,g){const today=day(clock()),r={attempts:0,correct:0,solo:0,activeDays:0,topics:0,subjects:{}};const active=new Set();for(const x of load(p)){if(x.grade!==g)continue;let n=0;for(const [k,v] of Object.entries(x.days)){if(+k<today-6||+k>today)continue;r.attempts+=v[0];r.correct+=v[1];r.solo+=v[2];n+=v[0];active.add(k)}if(n){r.topics++;r.subjects[x.subject]=(r.subjects[x.subject]||0)+n}}r.activeDays=active.size;return r}
  function clear(p,gs){if(validProfile(p))put(p,gs?load(p).filter(x=>!gs.includes(x.grade)):[])}
  function snapshot(p){return {version:1,rows:load(p),legacy:legacyRows(p)}}
  return {record,review,weekly,clear,snapshot};
 }
 let storage;try{storage=localStorage}catch{}
 const engine=create({storage,backup:(k,v)=>{if(typeof liloPersistence!=='undefined')liloPersistence.saveState(k,v)}});
 function syncLegacy(){try{const raw=storage?.getItem(legacy);if(raw&&typeof liloPersistence!=='undefined')liloPersistence.saveState(legacy,raw)}catch{}}
 function attach(progress){if(!progress||progress.liloLearningAttached)return;const record=progress.record.bind(progress),clear=progress.clear.bind(progress),review=progress.review.bind(progress);progress.record=(...a)=>{record(...a);try{engine.record(...a)}catch{}syncLegacy()};progress.clear=(...a)=>{clear(...a);try{engine.clear(...a)}catch{}syncLegacy()};progress.review=(...a)=>{try{return engine.review(...a)}catch{return review(...a)}};progress.liloLearningAttached=true;syncLegacy()}
 function panel(p,g){let w,due;try{w=engine.weekly(p,g);due=engine.review(p,g)}catch{return ''}
  return '<section class="panel familyPanel" style="border:1px solid #a9bbe2;border-radius:16px;padding:14px;margin:12px 0"><h2>Mon programme de révision</h2>'+(due.length?'<ul>'+due.map(x=>'<li><b>'+esc(x.topic)+'</b> · '+esc(x.reason)+'</li>').join('')+'</ul><p>Dis à Lilo : « Que dois-je réviser ? »</p>':'<p>Aucune révision prioritaire pour le moment. Continue tranquillement ton entraînement.</p>')+'<details><summary>Bilan des 7 derniers jours</summary>'+(w.attempts?'<p>'+w.activeDays+' jour(s) d’activité · '+w.topics+' notion(s) · '+w.attempts+' réponses évaluées.</p><p>'+w.solo+' réussites sans aide · '+(w.correct-w.solo)+' réussites avec aide · '+(w.attempts-w.correct)+' réponses à reprendre.</p>':'<p>Le suivi détaillé commence avec cette version. Tes anciens progrès sont conservés.</p>')+'<small>Ce bilan mesure uniquement les réponses évaluées, pas un niveau scolaire ni un diagnostic.</small><p><button type="button" onclick="liloLearning.exportProfile('+Number(p)+')">Exporter mon bilan</button></p></details></section>'
 }
 async function exportProfile(p){if(!validProfile(p))return;const report=engine.snapshot(p),filename='Lilo-revisions-profil-'+p+'.json';try{if(typeof liloPersistence!=='undefined'&&liloPersistence.available){if(await liloPersistence.exportJson(filename,report))alert('Bilan enregistré.');return}const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}catch{alert('Export non terminé. Réessaie.')}}
 return {create,attach,panel,exportProfile,snapshot:engine.snapshot,weekly:engine.weekly,review:engine.review};
})();
if(typeof stitchKnowledge!=='undefined')liloLearning.attach(stitchKnowledge.progress);
