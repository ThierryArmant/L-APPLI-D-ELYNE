// Barrière locale de confidentialité pour les personnes qui partagent le navigateur.
// Le contenu du carnet n'est pas chiffré. Aucun secret dans les exports.
const profileLock=(()=>{
 const key='carnetCM2.locks.v1',attemptKey=key+'.attempts'
 let config=null,box=null,epoch=0,locked=false,ready=false
 const encode=a=>Array.from(new Uint8Array(a),v=>v.toString(16).padStart(2,'0')).join('')
 async function verifier(pin,salt=encode(crypto.getRandomValues(new Uint8Array(16)))){
  const bytes=new TextEncoder()
  const k=await crypto.subtle.importKey('raw',bytes.encode(pin),'PBKDF2',false,['deriveBits'])
  const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:bytes.encode(salt),iterations:600000},k,256)
  return {salt,hash:encode(bits)}
 }
 function read(){
  const raw=localStorage.getItem(key)
  if(raw===null)return null
  const obj=JSON.parse(raw)
  if(!obj.parent||!obj.children||![obj.parent,...Object.values(obj.children)].every(v=>v&&/^[a-f0-9]{32}$/.test(v.salt)&&/^[a-f0-9]{64}$/.test(v.hash)))throw Error()
  return obj
 }
 const has=i=>!!config?.children[i]
 function install(){
  config=read()
  ready=true
  window.addEventListener('storage',e=>{if(e.key===key||e.key===null)location.reload()})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)lock()})
  window.addEventListener('pagehide',lock)
  refresh()
 }
 function refresh(){$('#lockNow').hidden=!has(active)}
 function dismiss(){
  epoch++
  if(box){box.close();box.remove();box=null}
 }
 function field(title,id,n){
  return '<label>'+title+'<input autocomplete="off" type=password inputmode=numeric required id="'+id+'" maxlength="'+n+'" pattern="[0-9]{'+(n===0?'4,6':n)+'}"></label>'
 }
 function panel(title,body,action,submit,cancel){
  dismiss()
  const turn=epoch
  const el=box=document.createElement('dialog')
  el.id='pinPanel'
  el.setAttribute('aria-labelledby','pinTitle')
  el.innerHTML='<form autocomplete=off><h2 id=pinTitle>'+title+'</h2>'+body+'<p role=alert></p><div class=row><button type=submit class=go>'+action+'</button><button type=button>'+ (locked?'Changer de profil':'Annuler')+'</button></div></form>'
  document.body.append(el)
  const form=el.querySelector('form'),error=el.querySelector('[role=alert]'),go=el.querySelector('.go')
  const leave=()=>{if(locked)location.reload();else{dismiss();cancel?.()}}
  el.oncancel=e=>{e.preventDefault();if(!locked)leave()}
  el.querySelector('[type=button]').onclick=leave
  form.onsubmit=async e=>{
   e.preventDefault()
   if(go.disabled)return
   go.disabled=true
   error.textContent='Vérification…'
   try{await submit(id=>el.querySelector('#'+id).value,msg=>{error.textContent=msg},turn)}
   catch{error.textContent='Vérification impossible. Vérifie le stockage du navigateur et la connexion HTTPS.'}
   finally{go.disabled=false}
  }
  el.showModal()
  el.querySelector('input')?.focus()
 }
 async function verify(pin,i,report,turn){
  const tries=JSON.parse(localStorage.getItem(attemptKey)||'{}')
  const wait=()=>Math.ceil((tries.until-Date.now())/1000)
  if(wait()>0){report('Réessaie dans '+wait()+' s.');return false}
  const record=pin.length===6?config.parent:config.children[i]
  const valid=record&&(await verifier(pin,record.salt)).hash===record.hash
  if(turn!==epoch)return false
  if(!valid){
   const count=(tries.count||0)+1
   localStorage.setItem(attemptKey,JSON.stringify(count>=5?{count:0,until:Date.now()+30000}:{count}))
   report(count>=5?'Patiente 30 secondes avant de réessayer.':'Code incorrect. Réessaie.')
   return false
  }
  localStorage.removeItem(attemptKey)
  return true
 }
 function request(i,onSuccess,onCancel){
  if(!has(i))return onSuccess()
  panel('Profil '+(i+1),field('Code du profil (4 chiffres) ou code parent (6 chiffres)','access',6).replace('{6}','{4,6}'),'Ouvrir',async(get,report,turn)=>{
   if(!await verify(get('access'),i,report,turn))return
   locked=false;dismiss();onSuccess()
  },onCancel)
 }
 function lock(){
  if(!ready)return
  if(!has(active)||!opened){dismiss();return}
  stopPen();silence();leisure.pause()
  locked=true
  request(active,()=>{})
 }
 let opened=false
 function enter(i,greet){
  if(!ready||locked)return
  request(i,()=>{opened=true;openCarnet(i,greet);refresh()})
 }
 function manage(i){
  if(!ready||locked)return
  const parent=i===-1,first=!config
  if(parent&&first){
   panel('Créer le code parent','<p>Choisis un code à 6 chiffres, puis saisis-le une deuxième fois. Conserve-le en lieu sûr : il n’y a pas de récupération en ligne.</p>'+field('Code parent (6 chiffres)','parent',6)+field('Confirmer le code parent','repeat',6)+'<small>Ce code permet de gérer les profils et les vidéos. La protection est locale, sans chiffrement des données.</small>','Enregistrer',async(get,report,turn)=>{
    const pin=get('parent')
    if(!/^\d{6}$/.test(pin)||pin!==get('repeat'))return report('Les deux saisies du code doivent correspondre.')
    const cfg={parent:await verifier(pin),children:{}}
    if(turn!==epoch)return
    persist(cfg)
   })
   return
  }
  const title=parent?'Modifier le code parent':'Profil '+(i+1)+' · '+nameMarkup(i)
  const info=first?'<p>Crée un code parent commun à cet appareil. Conserve-le en lieu sûr. Il n’y a pas de récupération en ligne.</p>':''
  const fields=field(first?'Créer le code parent (6 chiffres)':'Code parent actuel (6 chiffres)','parent',6)+(first?field('Confirmer le code parent','repeat',6):'')
  const size=parent?6:4
  const child=field(parent?'Nouveau code parent (6 chiffres)':'Code du profil (4 chiffres)','next',size)+field('Confirmer ce code','confirm',size)
  panel(title,info+fields+child+'<small>Protection locale sans chiffrement des données. Utilise un code différent par enfant. Le code parent ouvre tous les profils protégés.</small>','Enregistrer',async(get,report,turn)=>{
   const pin=get('parent'),next=get('next')
   if(first&&pin!==get('repeat')||next!==get('confirm'))return report('Les deux saisies du même code doivent correspondre.')
   if(!first&&!await verify(pin,-1,report,turn))return
   const cfg=first?{parent:await verifier(pin),children:{}}:structuredClone(config)
   if(parent)cfg.parent=await verifier(next)
   else cfg.children[i]=await verifier(next)
   if(turn!==epoch)return
   persist(cfg)
  })
 }
 function remove(i){
  if(!has(i)||locked)return
  panel('Retirer le verrou du profil '+(i+1)+' ?',field('Code parent (6 chiffres)','parent',6)+'<p>Ce profil deviendra accessible sans code sur cet appareil.</p>','Retirer le verrou',async(get,report,turn)=>{
   if(!await verify(get('parent'),-1,report,turn))return
   const cfg=structuredClone(config)
   delete cfg.children[i]
   persist(cfg)
  })
 }
 function persist(cfg){
  if(JSON.stringify(read())!==JSON.stringify(config)){location.reload();return}
  localStorage.setItem(key,JSON.stringify(cfg))
  config=cfg
  dismiss();refresh();profiles()
  main.querySelector('h1').insertAdjacentHTML('afterend','<p role=status>Protection enregistrée sur cet appareil.</p>')
 }
 function tile(i){
  return '<div class="tile" style="text-align:center"><div style="max-width:145px;margin:0 auto 12px">'+portrait(i)+'</div><p>🔒 '+nameMarkup(i)+'</p>'+btn('Ouvrir','choose('+i+')','go')+'<p>'+controls(i)+'</p></div>'
 }
 function controls(i){
  return btn(has(i)?'Changer le code':'Protéger ce profil','profileLock.manage('+i+')')+(has(i)?' '+btn('Retirer le verrou','profileLock.remove('+i+')'):'')
 }
 return {install,enter,lock,has,manage,remove,tile,controls,configured:()=>!!config,canEdit:i=>!has(i)||opened&&active===i&&!locked}
})()


