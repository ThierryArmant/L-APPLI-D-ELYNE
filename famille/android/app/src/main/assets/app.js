(() => {
  const $=id=>document.getElementById(id);
  const channel=window.FamilyNative,waiting=new Map();let serial=0;
  let call=null,profile=null,contacts=[],running=true,busy=false,polling=false,disconnectAt=0,lastGood=0;
  let actions=Promise.resolve(),adminOpen=false,directorySignature="",missedSignature="",ignoredCall=null,capabilities=null,serverDelivery=null,missed=[],applying=false;
  function api(op,body={}){
    return new Promise((resolve,reject)=>{
      if(!channel){reject(Error('Application Android nécessaire'));return}
      const id='r'+(++serial),timer=setTimeout(()=>{waiting.delete(id);reject(Error('Connexion interrompue'))},op==='prepareMicrophone'?120000:op==='push/test'?30000:12000);
      waiting.set(id,{resolve,reject,timer});
      try{channel.postMessage(JSON.stringify({id,op,body}))}catch(e){clearTimeout(timer);waiting.delete(id);reject(e)}
    });
  }
  if(channel)channel.onmessage=e=>{
    try{const x=JSON.parse(e.data),p=waiting.get(x.id);if(!p)return;waiting.delete(x.id);clearTimeout(p.timer);
      x.ok?p.resolve(x.data):p.reject(Object.assign(Error(x.error||'Service indisponible'),{code:x.code}));}
    catch{}
  };
  const msg=s=>{$('message').textContent=s||''};
  const normalizeCode=s=>String(s||'').replace(/\s/g,'');
  const validCode=s=>/^[A-Za-z0-9_-]{43}$/.test(s);
  function enrollmentMessage(s,error=false){$('enrollFeedback').textContent=s||'';$('enrollFeedback').dataset.error=error?'yes':'no'}
  function updateCodeLength(){$('inviteLength').textContent=normalizeCode($('invite').value).length+' / 43'}
  $('invite').addEventListener('input',updateCodeLength);
  $('showInvite').addEventListener('click',()=>{const input=$('invite'),show=input.type==='password';input.type=show?'text':'password';$('showInvite').textContent=show?'Masquer':'Afficher';$('showInvite').setAttribute('aria-pressed',String(show))});
  $('pasteInvite').addEventListener('click',async()=>{try{const r=await api('pasteInvite');$('invite').value=r.code;updateCodeLength();enrollmentMessage('Code collé. Appuie sur Connecter cet appareil.')}catch(e){enrollmentMessage(e.message,true)}});
  $('copyInvite').addEventListener('click',async()=>{try{const code=$('inviteCode').value;if(!validCode(code))throw Error('Invitation indisponible');await api('copyInvite',{code});$('copyFeedback').textContent='Code copié. Partage-le uniquement avec le proche invité.'}catch(e){$('copyFeedback').textContent=e.message}});
  async function ensureMic(){
    const caps=await api('capabilities');if(caps.microphone)return;
    const r=await api('prepareMicrophone');await readCapabilities();
    if(!r.granted)throw Error('Microphone non autorisé. Active-le dans Son et notifications, puis rappelle.');
  }
  $('micSetup').addEventListener('click',()=>act(async()=>{await ensureMic();msg('Microphone autorisé. Aucun son n’est enregistré.')}));
  $('notificationSettings').addEventListener('click',()=>api('openNotificationSettings').catch(e=>msg(e.message)));
  $('appSettings').addEventListener('click',()=>api('openAppSettings').catch(e=>msg(e.message)));
  $('incomingScreen').addEventListener('change',async()=>{
    const control=$('incomingScreen');control.disabled=true;
    try{capabilities=await api('setIncomingScreen',{enabled:control.checked})}
    catch(e){msg(e.message)}finally{control.disabled=false;renderCapabilities()}
  });
  $('incomingScreenSettings').addEventListener('click',()=>api('openIncomingScreenSettings').catch(e=>msg(e.message)));

  $('testPush').addEventListener('click',async()=>{
    const button=$('testPush');if(button.disabled||call||busy)return;button.disabled=true;
    try{const r=await api('push/test');msg(r.status==='accepted'?'Notification envoyée à Android. Vérifie sa réception.':r.status==='unconfigured'?'Serveur de notifications non configuré.':'Envoi refusé par le service de notifications.')}
    catch(e){msg(e.message)}finally{button.disabled=false}
  });
  async function dialContact(c){if(call)return;await ensureMic();if(call)return;const x=await api('dial',{to:c.id});engine.consent(x.call.id);await updateCall(x.call)}
  const ring=on=>api('ring',{on}).catch(()=>{});
  function status(s,online){$('network').textContent=s;$('network').dataset.online=online?'yes':'no'}
  function showCall(){
    $('enroll').hidden=true;$('directory').hidden=true;$('calling').hidden=false;adminOpen=false;$('parent').hidden=true;$('adminList').replaceChildren();$('inviteCode').value='';$('inviteResult').hidden=true;
    $('peer').textContent=call.peer.name;$('callAvatar').textContent=call.peer.name.slice(0,1).toUpperCase();
    $('answer').hidden=!(call.role==='callee'&&call.state==='ringing');
    $('hangup').textContent=call.state==='ringing'&&call.role==='callee'?'Refuser':'Raccrocher';
    if(call.state==='ringing')$('callStatus').textContent=call.role==='caller'?'Appel en cours…':'Appel entrant';
  }
  function renderCapabilities(){
    if(!capabilities)return;
    const el=$('delivery'),parts=[];
    if(!capabilities.configured)parts.push('Serveur familial non configuré.');
    else if(!capabilities.pushConfigured)parts.push('Notifications non configurées dans cette application.');
    else if(!capabilities.notifications)parts.push('Notifications Android désactivées.');
    else parts.push('Notifications Android autorisées.');
    if(capabilities.pushConfigured&&profile){
      if(serverDelivery?.registered===false)parts.push('Inscription au serveur en attente.');
      if(serverDelivery?.status==='failed')parts.push('Dernier envoi Firebase refusé.');
      if(serverDelivery?.status==='unconfigured')parts.push('Service Firebase serveur non configuré.');
      if(serverDelivery?.status==='accepted')parts.push('Dernier envoi accepté par Firebase (réception non garantie).');
    }
    if(capabilities.vibrate)parts.push('Mode vibreur.');
    else if(capabilities.silent)parts.push('Téléphone en silencieux ou sonnerie à zéro.');
    if(capabilities.dnd)parts.push('Ne pas déranger est actif.');
    if(capabilities.batteryRestricted)parts.push('Vérifie les restrictions batterie si les appels verrouillés ne sonnent pas.');
    if(capabilities.callChannelBlocked)parts.push('Canal Appels de la famille désactivé.');
    else if(capabilities.callChannelSilent)parts.push('Son du canal Appels de la famille désactivé.');
    el.textContent=parts.join(' ');
    $('micStatus').textContent=capabilities.microphone?'Microphone autorisé, utilisé seulement pendant un appel accepté.':'Microphone non autorisé. Prépare-le avant le premier appel.';
    $('enableNotifications').hidden=!capabilities.pushConfigured||capabilities.notifications||!profile;
    $('micSetup').hidden=capabilities.microphone||!profile;
    $('testPush').hidden=!profile||!capabilities.pushConfigured||!capabilities.notifications||serverDelivery?.registered!==true;
    $('incomingScreenPanel').hidden=!profile||typeof capabilities.incomingScreenEnabled!=='boolean';
    $('incomingScreen').checked=capabilities.incomingScreenEnabled===true;
    $('incomingScreenStatus').textContent=!capabilities.incomingScreenEnabled?'Notification classique uniquement.':capabilities.incomingScreenAllowed?'Alerte d’appel sur l’écran verrouillé, selon les réglages Android.':'Android n’autorise pas encore l’affichage plein écran. La notification classique reste disponible.';
    $('incomingScreenSettings').hidden=!(capabilities.incomingScreenAndroidSetting&&capabilities.incomingScreenEnabled&&!capabilities.incomingScreenAllowed);

  }
  async function readCapabilities(){try{capabilities=await api('capabilities');renderCapabilities()}catch{}}
  $('enableNotifications').addEventListener('click',()=>api('enableNotifications').then(()=>readCapabilities()).catch(()=>{}));
  window.familyPermissionChanged=readCapabilities;
  function showMissed(){
    $('missedPanel').hidden=missed.length===0;
    const signature=JSON.stringify(missed)+String(busy);if(signature===missedSignature)return;missedSignature=signature;
    const list=$('missedList');list.replaceChildren();
    for(const entry of missed){const row=document.createElement('div');row.className='missedRow';const label=document.createElement('div'),name=document.createElement('strong'),when=document.createElement('small');
      name.textContent=entry.peer.name;when.textContent=new Date(entry.at).toLocaleString('fr-FR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});label.append(name,when);
      const button=document.createElement('button');button.textContent='Rappeler';button.disabled=busy;button.addEventListener('click',()=>act(()=>dialContact(entry.peer)));row.append(label,button);list.append(row)}
  }
  $('clearMissed').addEventListener('click',()=>act(async()=>{const ids=missed.map(x=>x.id);if(!ids.length)return;await api('missed/ack',{ids});missed=[];showMissed()}));
  function showDirectory(){
    $('calling').hidden=true;$('enroll').hidden=true;
    if(adminOpen&&profile?.role==='owner'){$('directory').hidden=true;$('parent').hidden=false;return}
    $('parent').hidden=true;$('directory').hidden=false;$('manage').hidden=profile?.role!=='owner';
    $('identity').textContent=profile?.name||'Famille';showMissed();renderCapabilities();
    const list=$('contacts');const signature=JSON.stringify(contacts)+String(busy);if(signature===directorySignature)return;directorySignature=signature;list.replaceChildren();
    for(const c of contacts){const b=document.createElement('button');b.className='contact';b.type='button';
      const a=document.createElement('span');a.className='avatar';a.textContent=c.name.slice(0,1).toUpperCase();
      const n=document.createElement('strong');n.textContent=c.name;
      const l=document.createElement('small');l.textContent='Appeler';
      b.append(a,n,l);b.disabled=busy;b.addEventListener('click',()=>act(()=>dialContact(c)));list.append(b)
    }
    if(!contacts.length){const p=document.createElement('p');p.textContent='Aucun autre appareil autorisé pour le moment.';list.append(p)}
  }
  async function loadAdmin(){
    if(profile?.role!=='owner'||!adminOpen)return;
    const r=await api('admin/state');
    if(!adminOpen||call||profile?.role!=='owner')return;
    const list=$('adminList');list.replaceChildren();
    for(const c of r.contacts){
      const f=document.createElement('form'),title=document.createElement('h3');title.textContent=c.name;f.append(title);
      const n=document.createElement('input');n.value=c.name;n.maxLength=40;n.required=true;n.setAttribute('aria-label','Nom de la touche '+c.name);
      const p=document.createElement('input');p.type='tel';p.value=c.phone||'';p.maxLength=40;p.setAttribute('aria-label','Numéro associé à '+c.name);
      const row=document.createElement('div');row.className='adminActions';
      const save=document.createElement('button');save.textContent='Enregistrer';row.append(save);
      if(c.id!==profile.id){const revoke=document.createElement('button');revoke.type='button';revoke.className='danger';revoke.textContent='Retirer';
        revoke.addEventListener('click',()=>{if(revoke.textContent!=='Confirmer le retrait'){revoke.textContent='Confirmer le retrait';return}
          act(async()=>{await api('admin/revoke',{id:c.id});await loadAdmin();msg('Appareil retiré.')})});row.append(revoke)}
      f.append(n,p,row);f.addEventListener('submit',e=>{e.preventDefault();act(async()=>{await api('admin/modify',{id:c.id,name:n.value,phone:p.value});await loadAdmin();msg('Contact enregistré.')})});list.append(f);
    }
    for(const pending of r.invitations){const p=document.createElement('p');p.textContent=pending.name+' : invitation en attente';list.append(p)}
  }
  $('manage').addEventListener('click',()=>act(async()=>{if(profile?.role!=='owner')return;adminOpen=true;showDirectory();await loadAdmin()}));
  $('backDirectory').addEventListener('click',()=>{adminOpen=false;$('adminList').replaceChildren();$('inviteCode').value='';$('inviteResult').hidden=true;showDirectory()});
  $('inviteContact').addEventListener('submit',e=>{e.preventDefault();act(async()=>{
    if(profile?.role!=='owner'||!adminOpen)return;
    const name=$('contactName').value,phone=$('contactPhone').value,role=$('contactRole').value;
    const result=await api('admin/invite',{name,phone,role});
    if(!adminOpen||call)return;$('inviteCode').value=result.invite;$('inviteResult').hidden=false;$('copyFeedback').textContent='';$('inviteResult').scrollIntoView({block:'nearest'});
    $('contactName').value='';$('contactPhone').value='';await loadAdmin();
  })});
  const engine=new FamilyCallEngine({
    api,rtc:cfg=>new RTCPeerConnection(cfg),micro:cfg=>navigator.mediaDevices.getUserMedia(cfg),
    remote:e=>{
      const a=$('audio');if(!e){a.pause();a.srcObject=null;$('listen').hidden=true;return}
      a.srcObject=e.streams?.[0]||new MediaStream([e.track]);a.play().catch(()=>{$('listen').hidden=false});
    },
    onStatus:s=>{$('callStatus').textContent=s},
    onEnded:s=>{if(!running)return;call=null;ring(false);msg(s);if(profile)showDirectory()}
  });
  async function updateCall(next){
    if(next?.id===ignoredCall){api('hangup',{call:ignoredCall}).catch(()=>{});return}
    if(!next)ignoredCall=null;
    const same=call?.id===next?.id;
    if(!next){if(call||engine.id){call=null;engine.end('Appel terminé',false);ring(false)}if(profile)showDirectory();return}
    if(call&&!same){engine.end('Appel précédent terminé',false);ring(false)}
    call=next;showCall();
    ring(next.role==='callee'&&next.state==='ringing');
    if(next.state==='accepted'){
      if(!engine.authorized.has(next.id)){
        // An old accepted session cannot restart microphone capture after a process restart.
        await api('hangup',{call:next.id}).catch(()=>{});call=null;engine.end('Relance l’appel pour utiliser le micro.',false);return;
      }
      try{await engine.apply(next)}catch(e){
        if(call?.id!==next.id)return;
        const id=call?.id;call=null;const micFailure=['NotAllowedError','PermissionDeniedError','NotFoundError','NotReadableError'].includes(e?.name);engine.end(micFailure?'Microphone indisponible. Vérifie son autorisation.':'Impossible de joindre le correspondant. Vérifie le réseau.',false);
        if(id)api('hangup',{call:id}).catch(()=>{});ring(false);
      }
    }
  }
  function act(fn){
    if(busy||!running)return;busy=true;msg('');
    actions=actions.catch(()=>{}).then(fn).catch(e=>{msg(e.message||'Action impossible')}).finally(()=>{busy=false;if(profile&&!call)showDirectory()});
  }
  $('answer').addEventListener('click',()=>act(async()=>{
    if(!call||call.role!=='callee'||call.state!=='ringing')return;
    const id=call.id;await ensureMic();if(call?.id!==id)return;engine.consent(id);ring(false);
    try{const x=await api('accept',{call:id});await updateCall(x.call)}
    catch(e){engine.authorized.delete(id);throw e}
  }));
  $('hangup').addEventListener('click',()=>{
    const id=call?.id;if(!id)return;
    // The local microphone stops before any network request.
    ignoredCall=id;call=null;engine.end('Appel terminé',false);ring(false);api('hangup',{call:id}).catch(()=>{});
  });
  $('listen').addEventListener('click',()=>{$('audio').play().then(()=>{$('listen').hidden=true}).catch(()=>msg('Le son n’a pas pu démarrer.'))});
  $('enrollForm').addEventListener('submit',e=>{e.preventDefault();act(async()=>{
    const input=$('invite'),invite=normalizeCode(input.value);
    if(!validCode(invite)){enrollmentMessage('Code invalide : vérifie les 43 caractères.',true);return}
    const button=$('connectDevice');button.disabled=true;enrollmentMessage('Association en cours…');
    try{const r=await api('enroll',{invite});input.value='';updateCodeLength();enrollmentMessage('Appareil relié.');profile=r.self;contacts=[];showDirectory();msg('Appareil relié. Prépare le microphone dans Son et notifications.');$('deviceTools').open=true;await readCapabilities()}
    catch(e){enrollmentMessage(e.message||'Association impossible. Réessaie.',true)}finally{button.disabled=false}
  })});
  async function poll(){
    if(!running||polling)return;polling=true;const requestedFor=profile?.id;
    try{
      const data=await api('state');
      if(!running)return;
      status('Connecté',true);lastGood=Date.now();disconnectAt=0;const previous=profile?.id;profile=data.self;contacts=data.contacts||[];missed=data.missed||[];serverDelivery=data.delivery||null;renderCapabilities();if(previous!==profile.id)readCapabilities();
      // Stop any pending microphone request and tracks even if WebRTC is in progress.
      if(call&&(!data.call||data.call.id!==call.id)){call=null;engine.end('Appel terminé',false);ring(false)}
      // Keep heartbeats flowing even while WebRTC/Android permission is awaiting a response.
      if(!busy&&!applying){applying=true;updateCall(data.call).catch(e=>msg(e.message||'Connexion interrompue')).finally(()=>{applying=false})}
    }catch(e){
      if(!running)return;
      if(e.code===401){
        if(profile&&profile.id!==requestedFor)return; // stale response from before enrollment
        const wasEnrolled=!!profile;if(call||engine.id){call=null;engine.end('Appareil non autorisé',false);ring(false)}
        profile=null;contacts=[];missed=[];serverDelivery=null;adminOpen=false;$('parent').hidden=true;$('adminList').replaceChildren();$('inviteCode').value='';$('inviteResult').hidden=true;
        $('calling').hidden=true;$('directory').hidden=true;$('enroll').hidden=false;status('Non relié',false);
        if(wasEnrolled)enrollmentMessage('Cet appareil n’est plus associé. Demande une nouvelle invitation.',true);
      }
      else{status('Hors connexion',false);if(!disconnectAt)disconnectAt=Date.now();
        if(call&&Date.now()-lastGood>10000){const id=call.id;call=null;engine.end('Connexion interrompue',false);ring(false);api('hangup',{call:id}).catch(()=>{})}
      }
    }finally{polling=false;if(running)setTimeout(poll,call?700:2000)}
  }
  window.familySuspend=()=>{running=false;const id=call?.id;call=null;engine.end('Appel terminé',false);ring(false);if(id)api('hangup',{call:id}).catch(()=>{})};
  readCapabilities();poll();
})();
