/* Journal privé, sans stockage WebView ni réseau. Tout contenu écrit passe au coffre natif. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const p=Number(new URL(location.href).searchParams.get('p')||0);
const native=globalThis.StitchJournal;
const profile=Number.isInteger(p)&&p>=0&&p<=3?p:0;
let serial=0,epoch=0,opened=false,mode='unlock',firstPin='',spread=0,penColor='#4b2c70',erase=false,selected=0,busy=false,pages=[],pending=new Map(),saving=Promise.resolve();
if(native)native.onmessage=e=>{try{const m=JSON.parse(e.data),r=pending.get(m.id);if(!r)return;pending.delete(m.id);clearTimeout(r.timer);r.resolve(m)}catch{}};
function request(action,fields={}){
 if(!native)return Promise.reject(Error('Coffre indisponible'));
 return new Promise((resolve,reject)=>{
  const id='journal-'+Date.now().toString(36)+'-'+(++serial);
  const timer=setTimeout(()=>{pending.delete(id);reject(Error('Coffre indisponible'))},10000);
  pending.set(id,{resolve,reject,timer});
  try{native.postMessage(JSON.stringify({id,profile,action,...fields}))}catch(e){clearTimeout(timer);pending.delete(id);reject(e)}
 });
}
const ink=['#4b2c70','#8f5cc1','#c04b8b','#c77080','#a76c2b','#214b82','#244638'];
const positions=['0 0','100% 0','0 100%','100% 100%'];
const status=t=>{$('authStatus').textContent=t};
function authMode(m){
 mode=m;firstPin='';$('pin').value='';$('recoveryInput').value='';$('recoveryInput').hidden=m!=='recover';
 $('authTitle').textContent=m==='create'?'Choisis ton code':m==='recover'?'Retrouver mon journal':'Ton code secret';
 $('authHelp').textContent=m==='create'?'Quatre chiffres que toi seule connais.':m==='recover'?'Avec la clé de secours, choisis un nouveau code à quatre chiffres.':'';
 $('forgot').hidden=m!=='unlock';status('');
}
async function openCover(){
 if(busy)return;busy=true;const e=++epoch;
 try{const r=await request('status');if(e!==epoch)return;if(r.status!=='ok')throw Error();authMode(r.exists?'unlock':'create');$('auth').hidden=false}
 catch{if(e===epoch)$('closedStatus').textContent='Le coffre privé est indisponible.'}
 finally{busy=false}
}
function key(k){
 if(busy)return;const el=$('pin');
 if(k==='⌫')el.value=el.value.slice(0,-1);
 else if(el.value.length<4)el.value+=k;
}
for(const k of ['1','2','3','4','5','6','7','8','9','0','⌫']){
 const b=document.createElement('button');b.type='button';b.textContent=k;b.onclick=()=>key(k);$('keypad').append(b);
}
$('auth').addEventListener('keydown',e=>{if(e.target===$('recoveryInput'))return;if(/^[0-9]$/.test(e.key)){key(e.key);e.preventDefault()}else if(e.key==='Backspace'){key('⌫');e.preventDefault()}else if(e.key==='Enter'){validate();e.preventDefault()}});
$('openBtn').onclick=openCover;$('forgot').onclick=()=>authMode('recover');$('cancel').onclick=()=>{$('auth').hidden=true;$('pin').value='';$('recoveryInput').value='';firstPin='';epoch++};
async function validate(){
 const pin=$('pin').value;if(busy||!/^[0-9]{4}$/.test(pin)){status('Saisis les quatre chiffres.');return}
 if((mode==='create'||mode==='recover')&&!firstPin){firstPin=pin;$('pin').value='';status('Saisis une seconde fois ton nouveau code.');return}
 if(firstPin&&pin!==firstPin){firstPin='';$('pin').value='';status('Les codes ne correspondent pas. Recommence.');return}
 const e=epoch;busy=true;const recovery=$('recoveryInput').value.trim();$('pin').value='';firstPin='';
 try{
  const r=await request(mode,{pin,...(mode==='recover'?{recovery}:{})});
  if(e!==epoch)return;
  if(r.status!=='ok'){status(r.wait?'Réessaie dans '+r.wait+' secondes.':r.status==='denied'?'Code incorrect.':'Le journal ne peut pas être ouvert.');return}
  $('auth').hidden=true;$('recoveryInput').value='';
  if(r.recovery){$('recoveryCode').textContent=r.recovery;$('recoveryNotice').hidden=false;return}
  await openBook(e);
 }catch{if(e===epoch)status('Impossible de déverrouiller le journal.')}
 finally{busy=false}
}
$('validate').onclick=validate;
$('recoveryDone').onclick=()=>{$('recoveryCode').textContent='';$('recoveryNotice').hidden=true;openBook(epoch)};
function readPage(i){return request('get',{page:i}).then(r=>{if(r.status!=='ok')throw Error();const v=JSON.parse(r.value);if(!Array.isArray(v.strokes))throw Error();return {date:String(v.date||'').slice(0,32),strokes:v.strokes}})}
async function openBook(e){
 if(e!==epoch)return;opened=true;$('closed').hidden=true;$('back').hidden=true;$('book').hidden=false;spread=0;await loadSpread(e)
}
function render(page){
 const c=page.canvas,x=c.getContext('2d');const w=c.width,h=c.height;
 x.clearRect(0,0,w,h);x.strokeStyle='#b9a2c9';x.lineWidth=1.5;
 for(let y=53;y<h;y+=53){x.beginPath();x.moveTo(6,y);x.lineTo(w-6,y);x.stroke()}
 x.strokeStyle='#b79ac5';x.beginPath();x.moveTo(33,0);x.lineTo(33,h);x.stroke();
 // Ink and erasing are drawn on a separate layer so the ruled paper is never erased.
 const layer=page.layer,g=layer.getContext('2d');g.clearRect(0,0,w,h);g.lineCap='round';g.lineJoin='round';
 for(const st of page.data.strokes){
  if(!Array.isArray(st.points)||!st.points.length)continue;
  g.globalCompositeOperation=st.erase?'destination-out':'source-over';g.strokeStyle=ink.includes(st.color)?st.color:ink[0];g.fillStyle=g.strokeStyle;g.lineWidth=st.erase?25:3.3;
  const a=st.points[0];g.beginPath();g.moveTo(a[0]*w,a[1]*h);
  for(const z of st.points.slice(1))g.lineTo(z[0]*w,z[1]*h);
  if(st.points.length===1){g.lineTo(a[0]*w+.1,a[1]*h+.1)}
  g.stroke();
 }
 g.globalCompositeOperation='source-over';x.drawImage(layer,0,0);
}
function enqueue(page){
 if(!opened||page.dirty!==true)return saving;
 page.dirty=false;const value=JSON.stringify(page.data),e=epoch,version=(page.version||0)+1;page.version=version;
 $('saveStatus').textContent='Enregistrement…';
 // Submit immediately: native FIFO drains already submitted strokes before locking on pause.
 const write=request('put',{page:page.index,value}).then(r=>{
  if(r.status!=='ok')throw Error('Écriture refusée');
  if(e===epoch&&page.version===version)$('saveStatus').textContent='Enregistré';
 }).catch(e2=>{if(e===epoch&&page.version===version){page.dirty=true;$('saveStatus').textContent='Non enregistré — réessaie.'}throw e2});
 saving=Promise.allSettled([saving,write]).then(results=>{if(results[1].status==='rejected'&&page.version===version)throw results[1].reason});
 saving.catch(()=>{});return saving;
}
function makePage(index,data){
 const el=document.createElement('article');el.className='page';
 const photo=document.createElement('div');photo.className='photo';photo.style.backgroundPosition=positions[index%positions.length];el.append(photo);
 const label=document.createElement('label');label.textContent='Date :';const date=document.createElement('input');date.value=data.date;date.maxLength=32;date.placeholder='';label.append(date);el.append(label);
 const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=870;canvas.setAttribute('aria-label','Page manuscrite '+(index+1));el.append(canvas);const footer=document.createElement('div');footer.className='pagefoot';footer.textContent=String(index+1);el.append(footer);
 const layer=document.createElement('canvas');layer.width=canvas.width;layer.height=canvas.height;
 const page={el,canvas,layer,index,data,dirty:false};
 date.onchange=()=>{data.date=date.value;page.dirty=true;enqueue(page)};
 let stroke=null,ptr=null;
 function point(e){const r=canvas.getBoundingClientRect();return [Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))].map(x=>Math.round(x*10000)/10000)}
 canvas.onpointerdown=e=>{
  if(!opened||ptr!==null||!e.isPrimary||(e.pointerType==='touch'&&Date.now()-lastPen<400))return;
  if(e.pointerType==='pen')lastPen=Date.now();
  if(data.strokes.length>=2500){$('saveStatus').textContent='Page pleine : continue à la page suivante.';return}
  e.preventDefault();selected=index;ptr=e.pointerId;canvas.setPointerCapture(ptr);stroke={color:penColor,erase,points:[point(e)]};data.strokes.push(stroke);render(page);
 };
 canvas.onpointermove=e=>{if(e.pointerId!==ptr||!stroke)return;if(e.pointerType==='pen')lastPen=Date.now();if(stroke.points.length<2000){for(const v of (e.getCoalescedEvents?.()||[e])){if(stroke.points.length<2000)stroke.points.push(point(v))}render(page)}};
 const finish=e=>{if(e.pointerId!==ptr)return;ptr=null;stroke=null;page.dirty=true;enqueue(page)};
 canvas.onpointerup=finish;canvas.onpointercancel=finish;canvas.onlostpointercapture=finish;
 render(page);return page
}
let lastPen=0;
async function loadSpread(e){
 $('spread').replaceChildren();pages=[];$('pageInfo').textContent=(spread*2+1)+'–'+(spread*2+2);$('prev').disabled=spread===0;$('next').disabled=spread>=2499;
 try{const values=await Promise.all([readPage(spread*2),readPage(spread*2+1)]);if(e!==epoch||!opened)return;pages=values.map((v,i)=>makePage(spread*2+i,v));$('spread').replaceChildren(...pages.map(p=>p.el));selected=spread*2}
 catch{if(e===epoch)$('saveStatus').textContent='Lecture impossible : aucune page ne sera écrasée.'}
}
async function flush(){for(const p of pages)if(p.dirty)enqueue(p);await saving;if(pages.some(p=>p.dirty))throw Error('Page non enregistrée')}
async function changeSpread(n){if(!opened||busy||n<0||n>2499)return;busy=true;try{await flush();spread=n;await loadSpread(epoch)}catch{}finally{busy=false}}
$('prev').onclick=()=>changeSpread(spread-1);$('next').onclick=()=>changeSpread(spread+1);
for(const c of ink){const b=document.createElement('button');b.className='swatch'+(c===penColor?' selected':'');b.style.background=c;b.setAttribute('aria-label','Couleur '+c);b.onclick=()=>{penColor=c;erase=false;tool();$('colors').querySelectorAll('button').forEach(x=>x.classList.toggle('selected',x===b))};$('colors').append(b)}
function tool(){$('pen').classList.toggle('activeTool',!erase);$('eraser').classList.toggle('activeTool',erase)}
$('pen').onclick=()=>{erase=false;tool()};$('eraser').onclick=()=>{erase=true;tool()};
$('undo').onclick=()=>{const p=pages.find(x=>x.index===selected);if(p&&p.data.strokes.length){p.data.strokes.pop();p.dirty=true;render(p);enqueue(p)}};
function lock(){
 epoch++;opened=false;pages=[];saving=Promise.resolve();$('spread').replaceChildren();$('book').hidden=true;$('closed').hidden=false;$('back').hidden=false;$('auth').hidden=true;$('recoveryNotice').hidden=true;$('recoveryCode').textContent='';$('pin').value='';$('recoveryInput').value='';firstPin='';request('lock').catch(()=>{})
}
window.journalLock=lock;
$('closeBook').onclick=async()=>{if(busy)return;busy=true;try{await flush();lock()}catch{$('saveStatus').textContent='Enregistrement en échec. Réessaie avant de fermer.'}finally{busy=false}};
$('back').onclick=()=>{lock();location.href='index.html'};
document.addEventListener('visibilitychange',()=>{if(document.hidden)lock()});
window.addEventListener('pagehide',lock);
if(!native){$('openBtn').disabled=true;$('closedStatus').textContent='Disponible dans le carnet Android.'}
})();
