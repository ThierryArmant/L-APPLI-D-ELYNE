/* Stitch : agenda, suggestions de loisirs et choix musicaux du profil local.
   Ne consulte jamais l'ENT ni aucun service extérieur. */
const tessDay=(()=>{
 const norm=v=>String(v||'').toLowerCase().replace(/æ/g,'ae').replace(/œ/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 function notes(items, today){
  const all=Array.isArray(items)?items.filter(x=>x&&typeof x.task==='string'&&typeof x.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x.date)):[],pending=all.filter(x=>x.done!==true).sort((a,b)=>a.date.localeCompare(b.date));
  return {total:all.length,pending,urgent:pending.filter(x=>x.date<=today).length,complete:all.length>0&&pending.length===0};
 }
 function summary(info){
  if(!info.total)return 'Aucun devoir noté ici. Vérifie ton agenda de classe.';
  if(info.complete)return 'Tous les devoirs notés sont cochés. Et si on choisissait une lecture ?';
  return info.pending.length+' devoir'+(info.pending.length>1?'s':'')+' à faire'+(info.urgent?' · '+info.urgent+' pour aujourd’hui ou en retard':'')+'.';
 }
 function intent(value){
  const q=norm(value).replace(/^(?:stitch|stich|stitche|stiche|stick|stik|tess)\b\s*/,'').replace(/\s+(?:stitch|stich|stitche|stiche|tess)$/,'');
  if(/\b(devoirs?|agenda|cahier de textes|travail scolaire)\b/.test(q)){
   if(/\b(pourquoi|important|sert|utilite|avenir)\b/.test(q))return {type:'why'};
   if(/\b(fini|termine|fait|finis)\b/.test(q))return {type:'done'};
   return {type:'homework'};
  }
  if(/\b(lectures?|lire|livres?|contes?|fables?|bd|bande dessinee|histoire a lire|une histoire|perrault|mille et une nuits)\b/.test(q)&&!/\b(chanson|musique|titre)\b/.test(q))return {type:'reading',kind:/\bbd\b|bande dessinee/.test(q)?'bd':/\bfables?\b/.test(q)?'fables':/\bmille et une nuits\b/.test(q)?'nuits':/\bperrault\b|contes?/.test(q)?'perrault':'all'};
  if(/\b(triste|peur|inquiete|colere|fatiguee|calme|douce|reconfortante|reconfort|repos|detendre|relax|apaise|dormir|suis fatiguee)\b/.test(q))return {type:'mood',mood:'calm',support:/\b(triste|peur|inquiete|colere)\b/.test(q)};
  if(/\b(danse|danser|dynamique|bouger|energie|energetique|en forme|joyeuse|contente|heureuse|me defouler|motivation)\b/.test(q))return {type:'mood',mood:'energy'};
  return null;
 }
 const moodTitles={calm:['paradis','chanter le monde','generique de fin','i say a little prayer','your song saved my life'],energy:['briller','likey','roa','wellerman','recommence moi','the neverending story','the never ending story','let s go crazy','a sky full of stars','could have been me','break free','thunder']};
 function reading(value,context=false){
  const q=norm(value);if(!context&&/\b(exercices?|ateliers?|lecons?|cours|reviser|travailler|entrainement|entrainer|fluence|comprehension|questionnaire)\b/.test(q))return null;
  if(context&&/^(?:(?:je veux|je voudrais|j aimerais|plutot) )?(?:un |le |des |les )?comptes?$|^(?:un |le |des |les )?comtes?$/.test(q))return {type:'reading',kind:'perrault'};
  const i=intent(value);return i?.type==='reading'?i:null;
 }
 function readingTitle(value,items){
  const strip=x=>norm(x).replace(/^(?:je veux lire |je voudrais lire |j aimerais lire |ouvre moi |ouvre |je veux |je voudrais |choisis |plutot )/,'').replace(/^(?:le |la |les |l |un |une |des )/,'').trim();
  const q=strip(value);if(q.length<3)return null;
  const exact=items.filter(x=>strip(x.title)===q);if(exact.length===1)return exact[0];
  const partial=items.filter(x=>strip(x.title).includes(q));return partial.length===1?partial[0]:null;
 }
 function choices(tracks,mood){const terms=moodTitles[mood]||[];return tracks.map((t,i)=>({i,title:norm(t.title)})).filter(t=>terms.some(s=>t.title===s||t.title.startsWith(s+' '))).map(t=>t.i)}
 function chooseSong(tracks,mood,excluded=[],favorite=[],random=Math.random){
  const ids=tracks.map((_,i)=>i),matches=mood==='any'?ids:choices(tracks,mood);
  if(!matches.length)return -1;
  let candidates=matches.filter(i=>!excluded.includes(i));if(!candidates.length)candidates=matches;
  const liked=candidates.filter(i=>favorite.includes(i));if(liked.length)candidates=liked;
  return candidates[Math.min(candidates.length-1,Math.floor(random()*candidates.length))];
 }
 function nextSong(tracks,mood,exclude=-1){let candidates=choices(tracks,mood).filter(i=>i!==exclude);return candidates.length?candidates[Math.floor(Math.random()*candidates.length)]:-1}
 const why='Les devoirs t’aident à revoir ce que tu as appris, à mémoriser et à comprendre ce qui est encore difficile. Petit à petit, tu deviens plus autonome et tu auras davantage de choix pour tes études et tes projets. L’important, c’est d’essayer et de progresser, pas d’être parfaite.';
 return {notes,summary,intent,reading,readingTitle,nextSong,chooseSong,why};
})();
