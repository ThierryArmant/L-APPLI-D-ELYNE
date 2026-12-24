/* TESS_NAME_RELEASE_75 */
// Les consignes restent dans le stockage local du profil.
function schoolNotes(){
 try{return JSON.parse(readKey('schoolNotes'+active)||'[]')}catch{return []}
}
function setNotes(notes){
 writeKey('schoolNotes'+active,JSON.stringify(notes.sort((a,b)=>a.date.localeCompare(b.date))))
 homework()
}
function homework(){
 const notes=schoolNotes()
 show(btn('← Accueil','home()')+'<h1>Mes devoirs</h1><section class="familyPanel"><h2>Le cahier de textes de la classe</h2><p><a href="https://oneconnect.edifice.io/timeline/timeline" target="_blank" rel="noopener noreferrer">Ouvrir le fil de ONE ↗</a></p><p>Utilise ton compte élève. Pour les alertes, ouvre ONE Pocket → Mon compte → Notifications mobile → Cahier de textes.</p></section>'+
 (typeof tessDay==='undefined'?'':'<section class="tessTutor"><strong>🎧 Tess</strong><p>'+progressText(tessDay.summary(tessLocalDay('CM2')))+(tessLocalDay('CM2').complete?' Pourquoi ne pas lire quelques pages pour le plaisir ?':' Les devoirs t’aident à comprendre et à devenir autonome, à ton rythme.')+'</p>'+btn('Parler à Tess','leisure.open(\'CM2\')')+(tessLocalDay('CM2').complete?' '+btn('Choisir une lecture','readingLibrary()','go'):'')+'</section>')+
 '<h2>Mon pense-bête</h2><p>Mes notes restent sur cet appareil, sans synchronisation avec ONE. Cocher une tâche ne prévient pas la maîtresse.</p>'+
 (notes.map(({date,task,done},j)=>'<article class="familyPanel"><label><input type=checkbox '+(done?'checked':'')+' onchange="markNote('+j+',this.checked)"> '+date.split('-').reverse().join('/')+' · '+(done?'Terminé':'À faire')+'</label><p style="white-space:pre-wrap;overflow-wrap:anywhere">'+progressText(task)+'</p>'+btn('Supprimer','removeNote('+j+')')+'</article>').join('')||'<p>Aucun devoir ajouté ici.</p>')+
 '<form class="familyPanel" onsubmit="event.preventDefault();addNote()"><label>Pour le <input id=dueNote type=date value="'+familyDay()+'" required></label><p><label>Consigne avec la matière<textarea rows=3 maxlength=3000 required id=schoolTask placeholder="Écris ou colle la consigne ici." style="width:100%;font:inherit"></textarea></label></p><button class=go>Ajouter</button></form><details><summary>Transférer mes notes entre appareils</summary><p>Le fichier contient tes consignes en clair. Garde-le privé. L’import ajoute les nouvelles consignes sans effacer les précédentes.</p>'+btn('Exporter mes devoirs','exportNotes()')+'<label> Importer <input type=file accept=".json" onchange="importNotes(this.files[0])"></label></details>')
}
function addNote(){
 const task=$('#schoolTask').value.trim(),date=$('#dueNote').value
 if(task&&date)setNotes([...schoolNotes(),{date,task,done:false}])
}
function markNote(j,done){const a=schoolNotes();a[j].done=done;setNotes(a)}
function removeNote(j){if(confirm('Supprimer cette note ?'))setNotes(schoolNotes().filter((_,i)=>i!==j))}
function exportNotes(){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({devoirs:schoolNotes()})],{type:'application/json'}))
 a.download='Mes-devoirs.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
async function importNotes(f){
 if(!f)return
 const owner=active
 try{
  if(f.size>2000000)throw Error()
  const {devoirs}=JSON.parse(await f.text())
  if(owner!==active)return
  if(!Array.isArray(devoirs)||devoirs.length>1000)throw Error()
  const a=schoolNotes()
  for(const {date,task,done} of devoirs){
   if(typeof date!=='string'||!/^\d{4}-\d\d-\d\d$/.test(date)||new Date(date).toISOString().slice(0,10)!==date||typeof task!=='string'||!task.trim()||task.length>3000)throw Error()
   if(!a.some(x=>x.date===date&&x.task===task))a.push({date,task,done:done===true})
  }
  setNotes(a)
 }catch{alert('Fichier de devoirs non reconnu.')}
}


