// Barrière locale de confidentialité pour les personnes qui partagent le navigateur.
// Le contenu du carnet n'est pas chiffré. Aucun secret dans les exports.
const profileLock=(()=>{
 const key='carnetCM2.locks.v1',attemptKey=key+'.attempts'
 let config=null,box=null,epoch=0,locked=false,ready=false,familyTrip=null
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
 // Native numeric keyboards can pan WebView even on readonly dialogs.
 // A fixed, integrated keypad makes code entry independent of the Android IME.
 const panelCss=`
 dialog#pinPanel{
  position:fixed;inset:0;margin:auto;transform:none;box-sizing:border-box;
  width:min(640px,calc(100vw - 24px));max-width:calc(100vw - 24px);
  height:max-content;max-height:calc(100vh - 24px);max-height:calc(100dvh - 24px);
  overflow:auto;overscroll-behavior:contain;padding:16px;text-align:left;
 }
 #pinPanel #pinTitle{margin:0 0 8px;font-size:clamp(20px,3vw,26px);line-height:1.2}
 #pinPanel form{margin:0;display:grid;grid-template-columns: minmax(0,1fr) minmax(0,1fr);gap:10px 18px;align-items:center}
 #pinPanel #pinTitle,#pinPanel [role=alert],#pinPanel .pinActions{grid-column:1/-1}
 #pinPanel .pinFields{min-width:0}
 #pinPanel .pinFields label{display:block;font-size:.95rem;line-height:1.25}
 #pinPanel .pinFields p{margin:4px 0 8px;line-height:1.35}
 #pinPanel .pinFields small{display:block;line-height:1.35}
 #pinPanel input{box-sizing:border-box;min-width:0;width:100%;margin:4px 0 8px;padding:8px 10px;min-height:44px}
 #pinPanel input[data-pin-active]{outline:3px solid #6b4592;outline-offset:1px}
 #pinPanel .pinPad{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;align-content:center}
 #pinPanel .pinPad button{margin:0;padding:7px;min-height:44px;font-size:1.2rem}
 #pinPanel .pinPad button:last-child{grid-column:span 2}
 #pinPanel [role=alert]{margin:0;font-size:.9rem;line-height:1.3}
 #pinPanel [role=alert]:empty{display:none}
 #pinPanel .pinActions{justify-content:flex-end;gap:8px}
 #pinPanel .pinActions button{margin:0;min-height:44px}
 @media(max-width:540px){#pinPanel form{grid-template-columns:minmax(0,1fr);gap:8px}
  #pinPanel .pinPad{grid-template-columns:repeat(6,minmax(0,1fr));gap:5px}
  #pinPanel .pinPad button:last-child{grid-column:span 1}
  #pinPanel .pinPad button{min-height:40px}
  dialog#pinPanel{padding:12px}}
 `
 function installPanelStyle(){
  if(document.getElementById('pinViewportStyles'))return
  const style=document.createElement('style');style.id='pinViewportStyles';style.textContent=panelCss
  document.head.append(style)
 }
 function install(){
  config=read()
  installPanelStyle()
  ready=true
  window.addEventListener('storage',e=>{if(e.key===key||e.key===null)location.reload()})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)hiddenLock()})
  window.addEventListener('pagehide',lock)
  refresh()
 }
 function refresh(){const b=$('#lockNow');b.hidden=false;b.textContent=has(active)?'🔒 Verrouiller':'🔒 Protéger'}
 function dismiss(){
  epoch++
  if(box){box.close();box.remove();box=null}
 }
 function field(title,id,n){
  return '<label>'+title+'<input autocomplete="off" type=password inputmode=none readonly required id="'+id+'" maxlength="'+n+'" pattern="[0-9]{'+(n===0?'4,6':n)+'}"></label>'
 }
 function panel(title,body,action,submit,cancel){
  dismiss()
  const turn=epoch
  const el=box=document.createElement('dialog')
  el.id='pinPanel'
  el.setAttribute('aria-labelledby','pinTitle')
  el.innerHTML='<form autocomplete=off><h2 id=pinTitle>'+title+'</h2><div class=pinFields>'+body+'</div><div class=pinPad aria-label="Pavé numérique"></div><p role=alert></p><div class="row pinActions"><button type=submit class=go>'+action+'</button><button type=button>'+ (locked?'Retour au carnet verrouillé':'Annuler')+'</button></div></form>'
  document.body.append(el)
  const form=el.querySelector('form'),error=el.querySelector('[role=alert]'),go=el.querySelector('.go')
  const leave=()=>{if(locked)location.reload();else{dismiss();cancel?.()}}
  el.oncancel=e=>{e.preventDefault();if(!locked)leave()}
  el.querySelector('.pinActions [type=button]').onclick=leave
  form.onsubmit=async e=>{
   e.preventDefault()
   if(go.disabled)return
   // Readonly inputs intentionally suppress the native IME; validate manually.
   for(const input of fields){
    if(!new RegExp('^(?:'+input.pattern+')$').test(input.value)){
     select(input,true);error.textContent='Vérifie le nombre de chiffres du code.';return
    }
   }
   go.disabled=true
   error.textContent='Vérification…'
   try{await submit(id=>el.querySelector('#'+id).value,msg=>{error.textContent=msg},turn)}
   catch{error.textContent='Vérification impossible. Vérifie le stockage du navigateur et la connexion HTTPS.'}
   finally{go.disabled=false}
  }
  const fields=Array.from(el.querySelectorAll('input'));
  let current=fields[0];
  function select(input,focus=false){
   for(const f of fields)f.toggleAttribute('data-pin-active',f===input)
   current=input;if(focus)input.focus({preventScroll:true})
  }
  function digit(k){
   if(go.disabled||!current)return
   if(k==='⌫')current.value=current.value.slice(0,-1)
   else if(current.value.length<current.maxLength)current.value+=k
  }
  for(const f of fields){f.addEventListener('focus',()=>select(f));f.addEventListener('click',()=>select(f))}
  const pad=el.querySelector('.pinPad')
  for(const k of ['1','2','3','4','5','6','7','8','9','0','⌫']){
   const button=document.createElement('button');button.type='button';button.textContent=k
   if(k==='⌫')button.setAttribute('aria-label','Effacer le dernier chiffre')
   button.addEventListener('pointerdown',e=>e.preventDefault())
   button.onclick=()=>digit(k);pad.append(button)
  }
  el.addEventListener('keydown',e=>{
   if(/^[0-9]$/.test(e.key)){e.preventDefault();digit(e.key)}
   else if(e.key==='Backspace'){e.preventDefault();digit('⌫')}
   else if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();form.requestSubmit()}
  })
  // Focus the first field for accessible hardware entry, but no software keyboard.
  el.showModal();select(current,true);el.scrollTop=0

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
  panel('Déverrouiller mon carnet',field('Code du profil (4 chiffres) ou code parent (6 chiffres)','access',6).replace('{6}','{4,6}'),'Ouvrir',async(get,report,turn)=>{
   if(!await verify(get('access'),i,report,turn))return
   locked=false;dismiss();onSuccess()
  },onCancel)
 }
 // The native carnet opens the verified family activity for a result.
 // Keep the ordinary automatic lock while away. Only a verified return may
 // dismiss that exact automatically-created lock, never a manual one.
 function beginFamily(){
  if(!ready||!opened||locked||box||!has(active)||document.hidden)return false
  familyTrip={profile:active,deadline:Date.now()+30*60*1000,phase:'armed',lockEpoch:null}
  return true
 }
 function hiddenLock(){
  const trip=familyTrip
  if(trip&&trip.profile===active&&trip.phase==='armed'&&Date.now()<=trip.deadline&&!locked&&!box){
   lockCore();trip.phase='locked';trip.lockEpoch=epoch;return
  }
  lock()
 }
 function endFamily(verified){
  const trip=familyTrip;familyTrip=null
  if(!trip)return false
  if(verified!==true||active!==trip.profile||Date.now()>trip.deadline||!opened){
   if(!locked&&opened&&has(active))lockCore()
   return false
  }
  if(trip.phase==='locked'&&locked&&box&&epoch===trip.lockEpoch){
   locked=false;dismiss();refresh();return true
  }
  return trip.phase==='armed'&&!locked&&!box
 }
 function lock(){familyTrip=null;lockCore()}
 function lockCore(){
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
 return {install,enter,lock,beginFamily,endFamily,has,manage,remove,tile,controls,configured:()=>!!config,canEdit:i=>!has(i)||opened&&active===i&&!locked}
})()


