/* Banc d'essai de la causerie avec le vrai modèle, sur ordinateur (jamais dans la tablette).
   LLAMA=http://127.0.0.1:8080 node tests-sherpa/banc-causerie.cjs <dossier> <nouveau|avant> <sortie.md>
   Les dialogues sont inventés. La mise en forme du message reproduit celle de PilotActivity.kt. */
const fs=require('fs'),path=require('path');
const R=path.resolve(process.argv[2]||'.'),mode=process.argv[3]||'nouveau',sortie=process.argv[4],U=process.env.LLAMA||'http://127.0.0.1:8080';
const S=['tess-study.js','stitch-remediation.js','stitch-dialogue.js','stitch-knowledge.js','lilo-conversation.js'].map(f=>fs.readFileSync(path.join(R,f),'utf8')).join('\n');
const {K,C,V}=new Function(S+';return {K:stitchKnowledge,C:liloConversation,V:liloVikidia}')();
V.charger(JSON.parse(fs.readFileSync(path.join(R,'vikidia-fiches.json'),'utf8')));V.autoriser(true);
const net=(t,n)=>String(t||'').slice(0,n).replace(/[\u0000-\u001f\u007f<>\[\]]/g,' ');
const ANCIENNE=(fs.readFileSync(path.join(R,'tests-sherpa/PilotActivity.kt'),'utf8').match(/val system="(Tu es Lilo, une tutrice[^"]*)"/)||[])[1]||'';
const NOUVELLE=fs.readFileSync(path.join(R,'outils/ministral/consigne.txt'),'utf8').trim();
function message(m){
 if(mode==='avant')return 'Contexte scolaire : '+['grade','subject','topic','mode'].map(k=>net(m.context[k],90)+' ; ').join('')+'\nSources locales : '+m.sources.slice(0,3).map(c=>net(c.title,75)+' : '+(c.recit?net(c.recit,900):net(c.rule+' '+c.ex,350))+'\n').join('')+'Derniers échanges :\n'+m.history.slice(-4).map(h=>(h.role==='user'?'Élève':'Lilo')+' : '+net(h.text,180)+'\n').join('')+'Question actuelle : '+m.text;
 return 'SAVOIRS\n'+m.sources.slice(0,3).map(c=>net(c.title,75)+' : '+net(c.recit||c.rule+' '+c.ex,900)+'\n').join('')+(m.history.length?'\nCONVERSATION\n'+m.history.slice(-6).map(h=>(h.role==='user'?'Elle':'Lilo')+' : '+net(h.text,420)+'\n').join(''):'')+(m.context.absent?'\nATTENTION : SAVOIRS ne contient pas la réponse. Commence par « Ça, je ne sais pas ».\n':'')+'\nElle : '+m.text+'\nLilo :';
}
const D=JSON.parse(fs.readFileSync(path.join(R,process.env.DIALOGUES||'outils/ministral/dialogues.json'),'utf8'));
(async()=>{const O=[],M=[];const dit=x=>{O.push(x);console.log(x)};
 for(const d of D){dit('\n## '+d.nom);const s=K.createSession(),sc=d.nom;let req=null;const ctl=C.create({post:m=>{if(m.action==='chat')req=m}});
  for(const t of d.dits){req=null;const h=ctl.hasHistory(sc);let school=K.isRequest(t)||s.accepts(t,'6e',1)?s.answer(t,'6e',1):null,out='',par='';
   const passe=C.prefere?.(t,school,h);if(passe)school=null;
   const direct=school&&(school.reserve||school.calcul||school.precision||school.vikidia||school.suite||school.sansFiche||school.outil||school.geo!==undefined||school.jeu||school.besoin);
   if(direct){out=school.text;par='réponse toute faite'}
   else if(C.directRecit(t,school)){ctl.rememberDirect({scope:sc,text:t,school,grade:'6e',knowledge:K});out=school.text;par='fiche lue'}
   else if(C.eligible(t,{school,hasHistory:h})){
    const p=ctl.run({text:t,scope:sc,grade:'6e',subject:school?.card?.s,topic:school?.card?.title,card:school?.card,school,knowledge:K});
    if(req){const a=Date.now(),id=req.id,r=await fetch(U+'/v1/chat/completions',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({messages:[{role:'system',content:mode==='avant'?ANCIENNE:NOUVELLE},{role:'user',content:message(req)}],max_tokens:req.maxTokens,temperature:Number(process.env.TEMP||.25),top_k:30,top_p:.9,seed:7,cache_prompt:true})}).then(r=>r.json());
     const x=r.choices?.[0]?.message?.content||'';M.push({ms:Date.now()-a,entree:r.usage?.prompt_tokens,sortie:r.usage?.completion_tokens,relus:r.timings?.prompt_n,fin:r.choices?.[0]?.finish_reason});
     ctl.accept({id,type:'delta',text:x});ctl.accept({id,type:'done',status:'ok'});const q=await p;out=q.text||'(filtré) '+x;par='Ministral'+(req.context.absent?', réponse absente':'')+', '+req.sources.map(c=>c.title).join(' + ')+(x.trim()!==out.trim()?')_\n\n_(brut : '+x.replace(/\s+/g,' '):'')}
    else{const q=await p;out=q.text||'(rien)';par=q.text?'réponse immédiate, sans modèle':'refus'}}
   else{out=school?.text||'Je peux ouvrir un atelier, une leçon ou tes devoirs…';par=school?'fiche':'hors conversation'}
   dit(`\n**Elle :** ${t}\n\n**Lilo :** ${out}\n\n_(${par})_`)}}
 const moy=k=>Math.round(M.reduce((a,m)=>a+(m[k]||0),0)/M.length);
 dit(`\n---\nRéponses de Ministral : ${M.length}. Moyennes : ${moy('entree')} jetons lus (dont ${moy('relus')} non réutilisés), ${moy('sortie')} écrits, ${moy('ms')} ms sur la machine d'essai. Maximum lu : ${Math.max(...M.map(m=>m.entree||0))}. Réponses coupées par la limite : ${M.filter(m=>m.fin==='length').length}.`);
 if(sortie)fs.writeFileSync(sortie,O.join('\n'))})();
