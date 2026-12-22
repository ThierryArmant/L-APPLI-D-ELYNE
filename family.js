// Uniquement des compteurs journaliers, sans phrase ni tracé du stylet.
function familyDay(offset=0){
 const day=new Date()
 day.setDate(day.getDate()-offset)
 return [day.getFullYear(),String(day.getMonth()+1).padStart(2,'0'),String(day.getDate()).padStart(2,'0')].join('-')
}
function logFamilyAttempt(r,ok,attempts,assisted){
 const today=familyDay(),start=familyDay(27)
 const days=Object.fromEntries(Object.entries(r.days||{}).filter(([k,v])=>k>=start&&k<=today&&validDay(v)))
 const counts=days[today]||[0,0,0,0]
 counts[!ok?3:attempts?2:assisted?1:0]++
 days[today]=counts
 r.days=days
}
function validDay(v){return Array.isArray(v)&&v.length===4&&v.every(n=>Number.isSafeInteger(n)&&n>=0)}
function familyDashboard(rows){
 const groups=[[],[],[]],weeks=Array.from({length:4},()=>[0,0,0,0])
 const days=Array.from({length:28},(_,n)=>familyDay(n))
 for(const [s,r] of rows){
  const v=rates(r.recent)
  const status=r.support||v.n>=3&&v.errors>=.5?0:r.ready&&r.l===2&&v.n>=5&&v.independent>=.8?2:1
  const destination=familyRoute(s)
  groups[status].push('<li><b>'+progressText(s)+'</b> · '+(v.n?v.solo+'/'+v.n+' sans aide au premier essai':'Bilan à compléter')+' '+destination+'</li>')
  days.forEach((day,j)=>{
   const values=r.days?.[day]
   if(validDay(values))values.forEach((n,k)=>weeks[3-Math.floor(j/7)][k]+=n)
  })
 }
 const chart=weeks.map((counts,j)=>{
  const n=counts.reduce((a,b)=>a+b,0)
  const label=day=>day.slice(8)+'/'+day.slice(5,7)
  const dates=label(days[27-j*7])+' au '+label(days[21-j*7])
  return '<div class="weekRow"><span>'+dates+'</span><progress aria-label="Autonomie du '+dates+'" max="'+(n||1)+'" value="'+counts[0]+'"></progress><b>'+(n?counts[0]+' / '+n:'—')+'</b></div>'
 }).join('')
 const classifications=groups.map((items,j)=>'<details '+(!j?'open':'')+'><summary>'+['À reprendre','En cours','Acquis en autonomie'][j]+' · '+items.length+'</summary>'+(items.length?'<ul>'+items.join('')+'</ul>':'<p>Aucune notion dans cette catégorie.</p>')+'</details>').join('')
 const ink=Array.isArray(d.penResults)?d.penResults.filter(a=>a&&typeof a.title==="string"):[]
 return '<section class="familyPanel"><details><summary>Tableau de bord familial · '+nameMarkup(active)+'</summary>'+
 '<h3>Autonomie sur quatre semaines</h3><p>Réponses justes dès le premier essai sans aide / questions terminées, tous niveaux confondus.</p>'+chart+
 '<small>Les dates sont enregistrées depuis cette mise à jour. Un tiret indique une période sans résultat daté.</small>'+
 '<h3>Notions travaillées</h3><p>Le classement suit les essais évalués par le mode adaptatif. Une notion est acquise quand le dernier niveau est validé avec au moins 80 % de réussite autonome sur les derniers essais.</p>'+classifications+
 '<h3>Dictées au stylet</h3>'+(Array.isArray(ink)&&ink.length?ink.slice(0,10).map(a=>'<p>'+progressText(a.day)+' · '+progressText(a.title)+' · '+progressText(a.result)+'</p>').join(''):'<p>Aucune dictée terminée.</p>')+
 '<small>Les dictées au stylet sont suivies séparément. Les tracés et les textes saisis ne sont pas sauvegardés.</small></details></section>'
}
function familyRoute(s){
 if(s==='Dictée mémoire')return btn('Reprendre','flash()')
 const t=/^Table de (10|[1-9])$/.exec(s)
 if(t)return btn('Reprendre','start(0,2,'+t[1]+')')
 const i=skills.findIndex(a=>a.includes(s))
 if(i>=0)return btn('Reprendre','start('+i+','+skills[i].indexOf(s)+')')
 const j=stories.findIndex(([title])=>title===s)
 return j<0?'':btn('Relire','readBook('+j+')')
}
