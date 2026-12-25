/* STITCH_INDICATOR_RELEASE_75 — état du micro, sans parole ni historique. */
const tessIndicator=(()=>{
 const sources=new Map();
 let wakeState={enabled:false,phase:'off'},speech='off',host=null,root=null,menu,button,label,micToggle,talk,portrait,openMenu=false,frame=0;
 const settings={};
 function getState(){
  if(speech==='replying')return ['replying','Je te réponds'];
  if(speech==='thinking')return ['thinking','Je prépare ma réponse'];
  if([...sources.values()].includes('listening'))return ['listening','Je t’écoute'];
  if([...sources.values()].includes('thinking'))return ['thinking','Je comprends ta demande'];
  if([...sources.values()].includes('starting'))return ['starting','Micro en préparation'];
  if(wakeState.enabled&&wakeState.phase==='dialogue')return ['listening','Dialogue actif · Je t’écoute'];
  if(wakeState.enabled&&wakeState.phase==='on')return ['standby','En veille · Dis Tess'];
  if(wakeState.enabled&&wakeState.phase==='heard')return ['starting','J’ai entendu ta demande'];
  if(wakeState.enabled&&wakeState.phase==='starting')return ['starting','Préparation de la veille'];
  if(wakeState.enabled)return ['paused','Veille en pause'];
  return ['off','Micro coupé'];
 }
 function update(){
  if(!root)return;
  let visible=false;try{visible=!document.hidden&&settings.visible()}catch{}
  const activeDialog=[...document.querySelectorAll('dialog[open]')].at(-1);
  const target=activeDialog||document.body;
  if(root.parentNode!==target)target.append(root);
  if(root.hidden===visible)root.hidden=!visible;
  if(!visible){openMenu=false;if(!menu.hidden)menu.hidden=true;return}
  const [phase,text]=getState();
  root.dataset.phase=phase;
  if(label.textContent!==text)label.textContent=text;
  button.setAttribute('aria-label','Tess · '+text+' · Menu');
  const micText=wakeState.enabled?'■ Couper la veille':'🎙 Activer la veille';
  if(micToggle.textContent!==micText)micToggle.textContent=micText;
  const talkText=phase==='listening'?'✓ J’ai terminé de parler':'🎙 Parler à Tess';
  if(talk.textContent!==talkText)talk.textContent=talkText;
  if(menu.hidden===openMenu)menu.hidden=!openMenu;button.setAttribute('aria-expanded',String(openMenu));
 }
 function refresh(){if(frame)return;frame=requestAnimationFrame(()=>{frame=0;update()})}
 function setMic(key,phase){if(phase==='off')sources.delete(key);else sources.set(key,phase);refresh()}
 function setSpeech(phase){speech=phase;refresh()}
 function wake(state){wakeState=state;refresh()}
 function mount(opts){
  if(root)return;Object.assign(settings,opts);
  const style=document.createElement('style');style.textContent=`
   #stitchFloat{position:fixed;right:max(12px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));z-index:2147483640;font-family:system-ui,sans-serif;max-width:min(290px,calc(100vw - 24px));}
   #stitchFloat[hidden],#stitchMenu[hidden]{display:none!important}
   #stitchFloat button{font:inherit;cursor:pointer}
   #stitchBell{display:flex;align-items:center;gap:10px;border:2px solid #bfd0dd;background:#fff;color:#203b52;border-radius:26px;padding:5px 13px 5px 5px;max-width:100%;margin-left:auto;box-shadow:0 6px 26px #142c4850;text-align:left}
   #stitchPortrait{display:grid;place-items:center;flex:none;width:52px;height:52px;border-radius:50%;background:#c9e8f9;color:#235d96;overflow:hidden;font-size:26px;box-shadow:0 0 0 3px #dce5ec}
   #stitchPortrait img{width:100%;height:100%;object-fit:cover}#stitchPortrait .stitchDefaultPortrait{transform:scale(1.48);transform-origin:50% 12%}
   #stitchBell strong{display:block;font-size:14px;line-height:1.15}
   #stitchPhase{display:block;font-size:12px;line-height:1.3;margin-top:3px;color:#425366;white-space:normal}
   #stitchFloat[data-phase="listening"] #stitchBell{border-color:#087646;background:#e4faeb;color:#064b31}
   #stitchFloat[data-phase="standby"] #stitchBell{border-color:#348667}
   #stitchFloat[data-phase="listening"] #stitchPortrait{outline:3px solid #15954a;animation:stitchPulse 1s infinite alternate}
   #stitchFloat[data-phase="replying"] #stitchBell{border-color:#6545a0;background:#f0eafa}
   #stitchFloat[data-phase="replying"] #stitchPortrait{outline:3px solid #7957ba;animation:stitchPulse 1s infinite alternate}
   #stitchFloat[data-phase="thinking"] #stitchBell,#stitchFloat[data-phase="starting"] #stitchBell{border-color:#b67b13;background:#fff7e2}
   #stitchFloat[data-phase="off"] #stitchPortrait{opacity:.82}
   #stitchMenu{background:#fff;color:#21374d;border:1px solid #c9d4df;border-radius:13px;box-shadow:0 8px 26px #142c4850;padding:10px;display:grid;gap:5px;margin-bottom:8px;min-width:210px}
   #stitchMenu button{border:1px solid #d5dfe6;background:#f7fafc;color:#21374d;border-radius:10px;text-align:left;padding:9px 13px;font-size:13px}
   @keyframes stitchPulse{from{transform:scale(.97)}to{transform:scale(1.04)}}
   @media (prefers-reduced-motion:reduce){#stitchPortrait{animation:none!important}}
  `;document.head.append(style);
  root=document.createElement('div');root.id='stitchFloat';
  root.innerHTML='<div id="stitchMenu" hidden><button type="button" id="stitchTalk">🎙 Parler à Tess</button><button type="button" id="stitchToggle">🎙 Activer la veille</button><button type="button" id="stitchChooseImage">Choisir son image</button><input id="stitchImageInput" type="file" accept="image/*" hidden></div><button type="button" id="stitchBell" aria-expanded="false" aria-controls="stitchMenu"><span id="stitchPortrait" aria-hidden="true"><img src="stitch-avatar.webp" alt="" class="stitchDefaultPortrait"></span><span><strong>Tess</strong><small id="stitchPhase" role="status" aria-live="polite">Micro coupé</small></span></button>';
  document.body.append(root);button=root.querySelector('#stitchBell');portrait=root.querySelector('#stitchPortrait');label=root.querySelector('#stitchPhase');menu=root.querySelector('#stitchMenu');micToggle=root.querySelector('#stitchToggle');talk=root.querySelector('#stitchTalk');
  const input=root.querySelector('#stitchImageInput');
  function setPortrait(data){
   if(!/^data:image\/(?:png|jpeg|webp);base64,/.test(data||''))return;
   const img=document.createElement('img');img.alt='';img.src=data;portrait.replaceChildren(img);
  }
  try{setPortrait(localStorage.getItem('stitch-indicator-avatar-v1'))}catch{}
  root.querySelector('#stitchChooseImage').onclick=()=>input.click();
  input.onchange=()=>{const file=input.files?.[0];input.value='';if(!file||!file.type.startsWith('image/')||file.size>20_000_000)return;const url=URL.createObjectURL(file),img=new Image();img.onload=()=>{try{const canvas=document.createElement('canvas');canvas.width=192;canvas.height=192;const c=canvas.getContext('2d'),side=Math.min(img.naturalWidth,img.naturalHeight);if(side>0){c.drawImage(img,(img.naturalWidth-side)/2,(img.naturalHeight-side)/2,side,side,0,0,192,192);const data=canvas.toDataURL('image/jpeg',.9);localStorage.setItem('stitch-indicator-avatar-v1',data);setPortrait(data)}}catch{}finally{URL.revokeObjectURL(url)}};img.onerror=()=>URL.revokeObjectURL(url);img.src=url};
  button.onclick=()=>{openMenu=!openMenu;update()};
  talk.onclick=()=>{openMenu=false;update();settings.talk?.()};
  micToggle.onclick=()=>{openMenu=false;update();settings.toggle?.()};
  document.addEventListener('visibilitychange',refresh);
  document.addEventListener('pointerdown',e=>{if(openMenu&&!root.contains(e.target)){openMenu=false;refresh()}});
  new MutationObserver(refresh).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open','hidden','inert']});
  update();
 }
 return {mount,setMic,setSpeech,wake};
})();
