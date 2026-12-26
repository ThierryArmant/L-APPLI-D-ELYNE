(() => {
  const $=id=>document.getElementById(id);
  const channel=window.FamilyNative,waiting=new Map();let serial=0;
  let call=null,profile=null,contacts=[],running=true,busy=false,polling=false,disconnectAt=0,lastGood=0;
  let actions=Promise.resolve(),adminOpen=false,directorySignature="",ignoredCall=null,capabilities=null;
  function api(op,body={}){
    return new Promise((resolve,reject)=>{
      if(!channel){reject(Error('Application Android nécessaire'));return}
      const id='r'+(++serial),timer=setTimeout(()=>{waiting.delete(id);reject(Error('Connexion interrompue'))},12000);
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
  const ring=on=>api('ring',{on}).catch(()=>{});
  function status(s,online){$('network').textContent=s;$('network').dataset.online=online?'yes':'no'}
  function showCall(){
    $('enroll').hidden=true;$('directory').hidden=true;$('calling').hidden=false;adminOpen=false;$('parent').hidden=true;$('adminList').replaceChildren();$('inviteCode').value='';$('inviteResult').hidden=true;
    $('peer').textContent=call.peer.name;$('callAvatar').textContent=call.peer.name.slice(0,1).toUpperCase();
    $('answer').hidden=!(call.role==='callee'&&call.state==='ringing');
    $('hangup').textContent=call.state==='ringing'&&call.role==='callee'?'Refuser':'Raccrocher';
    if(call.state==='ringing')$('callStatus').textContent=call.role==='caller'?'Appel en cours…':'Appel entrant';
  }
  async function readCapabilities(){
    try{
      capabilities=await api('capabilities');
      const el=$('delivery');
      if(!capabilities.configured){el.textContent='Serveur familial non configuré. Demande à un parent.';el.hidden=false}
      else if(!capabilities.pushConfigured){el.textContent='Appels entrants uniquement quand Lilo Famille est ouverte. Notifications à configurer.';el.hidden=false}
      else if(!capabilities.notifications){el.textContent='Pour recevoir un appel hors écran, autorise les notifications.';el.hidden=false}
      else{el.textContent='Notifications autorisées. La réception dépend du réseau et des réglages Android.';el.hidden=false}
      $('enableNotifications').hidden=!capabilities.pushConfigured||capabilities.notifications||!profile;
    }catch{}
  }
  $('enableNotifications').addEventListener('click',()=>api('enableNotifications').then(()=>readCapabilities()).catch(()=>{}));
  window.familyPermissionChanged=readCapabilities;
  function showDirectory(){
    $('calling').hidden=true;$('enroll').hidden=true;
    if(adminOpen&&profile?.role==='owner'){$('directory').hidden=true;$('parent').hidden=false;return}
    $('parent').hidden=true;$('directory').hidden=false;$('manage').hidden=profile?.role!=='owner';
    $('identity').textContent=profile?.name||'Famille';
    const list=$('contacts');const signature=JSON.stringify(contacts)+String(busy);if(signature===directorySignature)return;directorySignature=signature;list.replaceChildren();
    for(const c of contacts){const b=document.createElement('button');b.className='contact';b.type='button';
      const a=document.createElement('span');a.className='avatar';a.textContent=c.name.slice(0,1).toUpperCase();
      const n=document.createElement('strong');n.textContent=c.name;
      const l=document.createElement('small');l.textContent='Appeler';
      b.append(a,n,l);b.disabled=busy;b.addEventListener('click',()=>act(async()=>{
        if(call)return;const x=await api('dial',{to:c.id});engine.consent(x.call.id);await updateCall(x.call);
      }));list.append(b)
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
    if(!adminOpen||call)return;$('inviteCode').value=result.invite;$('inviteResult').hidden=false;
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
      try{await engine.apply(next)}catch{
        const id=call?.id;call=null;engine.end('Impossible de joindre le correspondant.',false);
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
    const id=call.id;engine.consent(id);ring(false);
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
    const input=$('invite'),invite=input.value.trim();input.value='';
    if(!/^[A-Za-z0-9_-]{43}$/.test(invite)){msg('Code invalide.');return}
    await api('enroll',{invite});msg('Appareil relié.');await readCapabilities();
  })});
  async function poll(){
    if(!running||polling)return;polling=true;
    try{
      const data=await api('state');
      if(!running)return;
      status('Connecté',true);lastGood=Date.now();disconnectAt=0;const previous=profile?.id;profile=data.self;contacts=data.contacts||[];if(previous!==profile.id)readCapabilities();
      // Don't race a user action waiting for the server response (e.g. accept).
      if(!busy)await updateCall(data.call);
    }catch(e){
      if(!running)return;
      if(e.code===401){profile=null;call=null;adminOpen=false;$('parent').hidden=true;$('adminList').replaceChildren();$('inviteCode').value='';$('inviteResult').hidden=true;engine.end('Appareil non autorisé',false);ring(false);$('calling').hidden=true;$('directory').hidden=true;$('enroll').hidden=false;status('Non relié',false)}
      else{status('Hors connexion',false);if(!disconnectAt)disconnectAt=Date.now();
        if(call&&Date.now()-lastGood>10000){const id=call.id;call=null;engine.end('Connexion interrompue',false);ring(false);api('hangup',{call:id}).catch(()=>{})}
      }
    }finally{polling=false;if(running)setTimeout(poll,call?700:2000)}
  }
  window.familySuspend=()=>{running=false;const id=call?.id;call=null;engine.end('Appel terminé',false);ring(false);if(id)api('hangup',{call:id}).catch(()=>{})};
  readCapabilities();poll();
})();
