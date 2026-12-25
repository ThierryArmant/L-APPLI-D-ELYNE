#!/usr/bin/env python3
"""Add optional native Estelle transport to the assembled tess-sound.js.
Non-Android and other languages continue to use the original worker.
"""
from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def replace(old,new):
    global s
    # Android build normalises the displayed name Tess to Lilo before invoking this patch.
    if s.count(old)==0 and 'Tess' in old and s.count(old.replace('Tess','Lilo'))==1:
        old=old.replace('Tess','Lilo');new=new.replace('Tess','Lilo')
    if s.count(old)!=1: raise RuntimeError(f'Sound anchor count {s.count(old)}: {old[:130]}')
    s=s.replace(old,new,1)
replace(' const notify=()=>document.dispatchEvent', ''' const nativeVoice=globalThis.StitchVoice;
 let nativeJob=null,nativePrepared=false,nativeStatusTarget=null;
 const voiceReason=reason=>({memory:'mémoire disponible insuffisante',storage:'espace libre insuffisant',assets:'fichiers non disponibles',unavailable:'moteur non disponible',timeout:'temps de réponse trop long',micro_busy:'microphone encore actif',audio:'lecture audio indisponible'}[reason]||'moteur indisponible');
 const nativeSend=message=>nativeVoice.postMessage(JSON.stringify(message));
 // Verbalisation mathématique, jamais de modification du texte affiché ni de l'accent.
 function spokenNative(text){return String(text)
  .replace(/(?<=\\d)[.,](?=\\d)/g,' virgule ')
  .replace(/(^|[\\s(=])[-−]\\s*(?=\\d)/g,'$1moins ')
  .replace(/(\\d)\\s*×\\s*(?=\\d|[a-z])/g,'$1 fois ')
  .replace(/(\\d)\\s*÷\\s*(?=\\d)/g,'$1 divisé par ')
  .replace(/(\\d|[a-z])\\s*\\+\\s*(?=\\d|[a-z])/g,'$1 plus ')
  .replace(/(\\d|[a-z])\\s*=\\s*(?=\\d|[a-z])/g,'$1 égale ')
  .replace(/\\bcm²/g,'centimètres carrés').replace(/\\bm²/g,'mètres carrés')
  .replace(/\\b([a-z])²/g,'$1 au carré').replace(/(\\d)([xyz])\\b/g,'$1 $2')
  .replace(/\\bCM1\\b/g,'C M un').replace(/\\bCM2\\b/g,'C M deux')
  .replace(/\\bCOD\\b/g,'C O D').replace(/\\bCOI\\b/g,'C O I').replace(/\\bSVT\\b/g,'S V T')
  .trim().slice(0,2500)}
 const notify=()=>document.dispatchEvent''')
replace('  if(a){stopNodes(a);try{a.done?.(null)}catch{}}', '''  if(a){
   stopNodes(a);
   // Unlike Piper nodes, native stop completion is asynchronous. Do not resolve until AudioTrack is flushed.
   if(nativeJob===a){try{nativeSend({action:'stop',id:a.id})}catch{nativeJob=null;try{a.done?.(null)}catch{}}}
   else try{a.done?.(null)}catch{}
  }''')
replace("job.status?.('Voix locale · hors connexion')", "job.status?.(job.fallbackReason?'Estelle indisponible ('+voiceReason(job.fallbackReason)+') · voix de secours locale':'Voix locale · hors connexion')")
replace(" function prepare(){unlock();installed().then(ok=>{if(!ok||document.hidden)return;try{ensureWorker();if(!warmed){warmed=true;worker.postMessage({type:'warmup'})}}catch{}})}", ''' if(nativeVoice)nativeVoice.onmessage=e=>{
  let m;try{m=JSON.parse(e.data)}catch{return}
  if(m.type==='status'){
   if(nativeStatusTarget&&!active)nativeStatusTarget.textContent=m.reason==='ready'?'Estelle FP32 · prête hors connexion':m.reason==='preparing'?'Préparation de la voix Estelle…':'Estelle indisponible ('+voiceReason(m.reason)+') · voix de secours';
   if(m.reason!=='ready'&&m.reason!=='preparing')nativePrepared=false;
   return;
  }
  const job=nativeJob;if(!job||m.id!==job.id)return;
  if(m.type==='started'){if(active===job){job.started=true;indicator('replying');job.status?.('Estelle FP32 · hors connexion')}return}
  if(!['done','cancelled','error'].includes(m.type))return;
  nativeJob=null;
  if(active!==job){try{job.done?.(null)}catch{};dispatch();return}
  if(m.type==='done'||m.type==='cancelled'){end(job,null);dispatch();return}
  if(job.started){end(job,'Lecture Estelle interrompue. Le texte reste disponible.');dispatch();return}
  job.wantNative=false;job.fallbackReason=m.reason||'unavailable';fallback(job);
 };
 function prepare(){
  unlock();
  if(nativeVoice){if(!nativePrepared&&!document.hidden){nativePrepared=true;try{nativeSend({action:'prepare',id:++sequence})}catch{nativePrepared=false}}return}
  installed().then(ok=>{if(!ok||document.hidden)return;try{ensureWorker();if(!warmed){warmed=true;worker.postMessage({type:'warmup'})}}catch{}})
 }''')
replace('  if(inFlight!==null||!pending)return;\n  const job=pending;pending=null;if(active!==job)return;', '''  if(nativeJob||!pending)return;
  const job=pending;if(active!==job){pending=null;return}
  if(job.wantNative&&nativeVoice){
   pending=null;
   // Do not keep a second TTS model and its WASM heap resident during Estelle.
   if(worker){worker.terminate();worker=null;warmed=false;inFlight=null}
   nativeJob=job;
   try{job.status?.('Estelle prépare sa réponse…');nativeSend({action:'say',id:job.id,text:spokenNative(job.text),slow:job.slow})}
   catch{nativeJob=null;job.wantNative=false;job.fallbackReason='unavailable';fallback(job)}
   return;
  }
  if(inFlight!==null)return;
  pending=null;''')
replace('startTime:performance.now()};active=job;indicator(\'thinking\');\n  installed().then(ok=>{', '''startTime:performance.now(),wantNative:!!nativeVoice&&(options.locale||'fr-FR')==='fr-FR'};active=job;indicator('thinking');
  if(job.wantNative){pending=job;dispatch();return}
  fallback(job);
 }
 function fallback(job){
  installed().then(ok=>{''')
replace("if(!ok){end(job,'Installe la voix B3 pour écouter Tess.');return}","if(!ok){end(job,job.fallbackReason?'Estelle indisponible ('+voiceReason(job.fallbackReason)+'). Installe la voix B3 de secours.':'Installe la voix B3 pour écouter Tess.');return}")
replace("   status?.('Tess prépare sa réponse…');pending=job;dispatch();", "   job.status?.(job.fallbackReason?'Estelle indisponible ('+voiceReason(job.fallbackReason)+') · voix de secours locale':'Tess prépare sa réponse…');pending=job;dispatch();")
replace("  const update=()=>installed().then(ok=>{button.textContent=ok?'✓ Voix B3 installée':'Installer la voix B3';button.disabled=ok});", '''  if(nativeVoice)nativeStatusTarget=status;
  const update=()=>installed().then(ok=>{button.textContent=nativeVoice?(ok?'✓ Voix de secours B3 installée':'Installer la voix de secours B3'):(ok?'✓ Voix B3 installée':'Installer la voix B3');button.disabled=ok});''')
p.write_text(s)
