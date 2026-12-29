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
function message(m){return m.sources[0].recit+'\n'+(m.history.length?'\nJuste avant :\n'+m.history.slice(-2).map(h=>(h.role==='user'?'L’élève':'Lilo')+' : '+net(h.text,160)).join('\n')+'\n':'')+'\nSujet : '+(m.context.topic||'libre')+'\nL\'élève dit : '+m.text+'\nRéponse :'}
const D=JSON.parse(fs.readFileSync(path.join(R,process.env.DIALOGUES||'outils/ministral/dialogues.json'),'utf8'));
(async()=>{const O=[],M=[];const dit=x=>{O.push(x);console.log(x)};
 for(const d of D){dit('\n## '+d.nom);const s=K.createSession(),sc=d.nom;let req=null;const ctl=C.create({post:m=>{if(m.action==='chat')req=m}});
  for(const t of d.dits){req=null;const h=ctl.hasHistory(sc);let school=K.isRequest(t)||s.accepts(t,'6e',1)?s.answer(t,'6e',1):null,out='',par='';
   const passe=C.prefere?.(t,school,h);if(passe)school=null;
   const direct=school&&(school.quiz||school.reserve||school.calcul||school.precision||school.vikidia||school.suite||school.sansFiche||school.outil||school.geo!==undefined||school.jeu||school.besoin);
   if(direct){if(school.vikidia)ctl.rememberDirect({scope:sc,text:t,school,grade:'6e',knowledge:K});out=school.text;par='réponse toute faite'}
   else if(C.directRecit(t,school)){ctl.rememberDirect({scope:sc,text:t,school,grade:'6e',knowledge:K});out=school.text;par='fiche lue'}
   else if(C.eligible(t,{school,hasHistory:h})){
    const p=ctl.run({text:t,scope:sc,grade:'6e',subject:school?.card?.s,topic:school?.card?.title,card:school?.card,school,knowledge:K});
    if(req){const a=Date.now(),id=req.id,r=await fetch(U+'/v1/chat/completions',{method:'POST',signal:AbortSignal.timeout(90000),headers:{'content-type':'application/json'},body:JSON.stringify({messages:[{role:'system',content:NOUVELLE},{role:'user',content:message(req)}],max_tokens:req.maxTokens,temperature:Number(process.env.TEMP||.25),top_k:30,top_p:.9,seed:7,cache_prompt:true})}).then(r=>r.json()).catch(e=>({choices:[{message:{content:''},finish_reason:'panne'}]}));
     const x=r.choices?.[0]?.message?.content||'';M.push({ms:Date.now()-a,entree:r.usage?.prompt_tokens,sortie:r.usage?.completion_tokens,relus:r.timings?.prompt_n,fin:r.choices?.[0]?.finish_reason});
     ctl.accept({id,type:'delta',text:x});ctl.accept({id,type:'done',status:'ok'});const q=await p;out=q.text||'(filtré) '+x;const v=C.estRelue(K,out);par='choix de Ministral : '+x.trim().replace(/\s+/g,' ')+' sur '+req.sources[0].recit.split('\n').length+(v.ok?'':' ; NON RELU : '+v.reste.join(' / '));if(!v.ok)process.exitCode=2;O.push('\n<details>\n'+req.sources[0].recit+'\n</details>')}
    else{const q=await p;out=q.text||'(rien)';par=q.text?'réponse immédiate, sans modèle':'refus'}}
   else{out=school?.text||'Je peux ouvrir un atelier, une leçon ou tes devoirs…';par=school?'fiche':'hors conversation'}
   dit(`\n**Elle :** ${t}\n\n**Lilo :** ${out}\n\n_(${par})_`)}}
 const moy=k=>Math.round(M.reduce((a,m)=>a+(m[k]||0),0)/M.length);
 dit(`\n---\nRéponses de Ministral : ${M.length}. Moyennes : ${moy('entree')} jetons lus (dont ${moy('relus')} non réutilisés), ${moy('sortie')} écrits, ${moy('ms')} ms sur la machine d'essai. Maximum lu : ${Math.max(...M.map(m=>m.entree||0))}. Réponses coupées par la limite : ${M.filter(m=>m.fin==='length').length}.`);
 if(sortie)fs.writeFileSync(sortie,O.join('\n'))})();
