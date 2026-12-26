#!/usr/bin/env python3
"""Second stage, after route-language-voices.py. Explicit bilingual games.
Does not download, compile or install anything. Fail closed on changed anchors."""
from pathlib import Path
import argparse

def one(s,a,b):
    if s.count(a)!=1: raise ValueError(f'Anchor count {s.count(a)}: {a[:110]}')
    return s.replace(a,b,1)

def page(s,primary):
    a="options=languageVoiceOptions(d.langue,d.lent);"
    b="options=languageGameOptions(d);"
    s=one(s,a,b)
    # Display text from segments when a full bilingual sequence is requested.
    a="const text=typeof d.texte==='string'?d.texte.trim().slice(0,500):'';"
    b="const text=options.parts?options.parts.map(p=>p.text).join(' '):typeof d.texte==='string'?d.texte.trim().slice(0,500):'';"
    s=one(s,a,b)
    if primary:
        s=one(s,"suspendWake();tessReply(text,()=>{},options)","suspendWake();tessReply(text,()=>{if(liloV19.active())d.done?.()},options)")
        # Above optional call requires only a function, not arbitrary event data.
        s=one(s,"if(liloV19.active())d.done?.()","if(liloV19.active()&&typeof d.done==='function')d.done()")
    else:
        s=one(s,"suspend();reply(text,options)","suspend();reply(text,{...options,onComplete:()=>{if(liloV19.active()&&typeof d.done==='function')d.done()}})")
        a="else schedule()};if(!$('ctSpoken').checked)"
        s=one(s,a,"else schedule();options.onComplete?.()};if(!$('ctSpoken').checked)")
    return s

def english(s):
    a="function languageSpeechParts(text,meta){"
    b="""function languageGameOptions(detail){
 if(!Array.isArray(detail?.parts))return languageVoiceOptions(detail?.langue,detail?.lent);
 const valid=['fr-FR','en-GB','en-US','es-ES','es-MX'],parts=detail.parts;
 if(!parts.length||parts.length>5||parts.some(p=>!p||!valid.includes(p.locale)||typeof p.text!=='string'||!p.text.trim()||p.text.length>500))return null;
 return {parts:parts.map(p=>({text:p.text.trim(),locale:p.locale,slow:p.slow===true}))};
}
"""+a
    return one(s,a,b)

def sound(s):
    s=one(s,'locale:job.locale,slow:job.slow})','locale:job.locale,slow:job.slow,parts:job.parts})')
    s=one(s,"slow:!!options.slow,text:String(text||'')","slow:!!options.slow,parts:options.parts,text:String(text||'')")
    return s

def worker(s):
    s=one(s,"{id,text,type,locale='fr-FR',slow=false}=e.data","{id,text,type,locale='fr-FR',slow=false,parts}=e.data")
    a="if(!cancelled.has(id))await speak(text,id,locale,slow);"
    b="""if(!cancelled.has(id)){
    if(parts!==undefined){
     if(!Array.isArray(parts)||!parts.length||parts.length>5||parts.some(p=>!p||!supportedLocales.has(p.locale)||typeof p.text!=='string'||!p.text.trim()||p.text.length>500))throw Error('Séquence de langues non valide');
     for(const p of parts){if(cancelled.has(id))break;await speak(p.text,id,p.locale,p.slow===true)}
    }else await speak(text,id,locale,slow);
   }"""
    return one(s,a,b)

def tutor(s):
    a="""  // Keep the tutor busy across voice switches; no rearming between segments.
  const next=(error=null)=>{
   if(state!==st||epoch!==token)return;
   if(error||!parts.length){st.speaking=false;notify();if(error)st.b3Info.textContent=error;follow(st);return}
   const part=parts.shift();
   tessSound.speak(part.text,next,message=>{if(state===st&&epoch===token)st.b3Info.textContent=message},{locale:part.locale});
  };next();"""
    b="""  // Single cancellable playback job; one wake suspension, no gap between voices.
  const options=parts.length===1?{locale:parts[0].locale}:{parts};
  tessSound.speak(text,error=>{if(state===st&&epoch===token){st.speaking=false;notify();if(error)st.b3Info.textContent=error;follow(st)}},message=>{if(state===st&&epoch===token)st.b3Info.textContent=message},options);"""
    return one(s,a,b)

def knowledge(s):
    if s.count('const liloJeux=')!=1: raise ValueError('Game module changed')
    prefix,s=s.split('const liloJeux=',1)
    a=" function boite(){fermer();dlg=h('dialog',"
    b=""" // Instructions and translations checked per game; no language detection or network.
 const INTRO_LANG={
  'a-animaux':['Les animaux. Associe chaque image au mot anglais.','Animals. Match each picture with the correct English word.'],
  'a-nourriture':['La nourriture. Associe chaque image au mot anglais.','Food. Match each picture with the correct English word.'],
  'a-maison':['À la maison et à l’école. Associe chaque image au mot anglais.','At home and at school. Match each picture with the correct English word.'],
  'a-phrases':['Construis la phrase. Touche les mots dans le bon ordre.','Build the sentence. Tap the words in the correct order.'],
  'a-irreguliers':['Les verbes irréguliers. Associe chaque verbe à sa forme au prétérit.','Irregular verbs. Match each verb with its past simple form.'],
  'a-pronoms':['Les pronoms personnels. Choisis le pronom qui remplace le mot ou le groupe de mots. Glisse la carte dans le bon panier, ou touche le panier.','He, she, it or they? Choose the correct pronoun. Drag the card to the correct box, or tap the box.'],
  'e-mots':['Mes premiers mots. Associe chaque image au mot espagnol.','Mis primeras palabras. Une cada imagen con la palabra correcta en español.'],
  'e-phrases':['Construis la phrase. Touche les mots dans le bon ordre.','Construye la frase. Toca las palabras en el orden correcto.']
 };
 const TR_LANG={en:{
 'he':'il','she':'elle','it':'il ou elle (chose, animal ou situation)','they':'ils ou elles',
 'my brother':'mon frère','mr brown':'monsieur Brown','my grandfather':'mon grand-père','my sister':'ma sœur','mrs smith':'madame Smith','the queen':'la reine','the book':'le livre','the weather':'le temps (météo)','the car':'la voiture','tom and lucy':'Tom et Lucy','the birds':'les oiseaux','my parents':'mes parents',
 'dog':'chien','cat':'chat','horse':'cheval','cow':'vache','pig':'cochon','sheep':'mouton','rabbit':'lapin','bird':'oiseau','fish':'poisson','mouse':'souris','bear':'ours','duck':'canard','elephant':'éléphant','snake':'serpent',
 'apple':'pomme','bread':'pain','cheese':'fromage','egg':'œuf','strawberry':'fraise','carrot':'carotte','milk':'lait','chicken':'poulet','cake':'gâteau','rice':'riz','onion':'oignon','grapes':'raisins',
 'bed':'lit','chair':'chaise','door':'porte','window':'fenêtre','books':'livres','pencil':'crayon','scissors':'ciseaux','schoolbag':'cartable','clock':'horloge','key':'clé','teddy bear':'ours en peluche','fork and knife':'fourchette et couteau',
 'go':'aller','went':'est allé(e)','see':'voir','saw':'a vu','eat':'manger','ate':'a mangé','drink':'boire','drank':'a bu','take':'prendre','took':'a pris','give':'donner','gave':'a donné','come':'venir','came':'est venu(e)','write':'écrire','wrote':'a écrit','speak':'parler','spoke':'a parlé','buy':'acheter','bought':'a acheté','think':'penser','thought':'a pensé','make':'faire','made':'a fait','have':'avoir','had':'avait / a eu','run':'courir','ran':'a couru','swim':'nager','swam':'a nagé','sleep':'dormir','slept':'a dormi',
 'lilo':'Lilo (prénom)','london':'Londres','my':'mon / ma / mes','name':'nom / prénom','is':'est','i':'je','got':'obtenu (have got : avoir)','a':'un / une','what':'quoi / quel','time':'heure / temps','playing':'en train de jouer','in':'dans','the':'le / la / les','garden':'jardin','do':'auxiliaire ou faire','not':'ne… pas','like':'aimer','where':'où','you':'tu / vous','live':'habiter','there':'là / il y a (there are)','are':'sont','three':'trois','birds':'oiseaux','tree':'arbre','to':'à / vers','last':'dernier','summer':'été','can':'pouvoir','help':'aider','me':'me / moi','please':'s’il te plaît','we':'nous','going':'en train d’aller','visit':'visiter','museum':'musée','and':'et'
 },es:{
 'el perro':'le chien','el gato':'le chat','la casa':'la maison','el sol':'le soleil','la luna':'la lune','el agua':'l’eau','el pan':'le pain','la manzana':'la pomme','el libro':'le livre','hola':'bonjour','gracias':'merci','el pez':'le poisson','el árbol':'l’arbre','el coche':'la voiture',
 'lilo':'Lilo (prénom)','me':'me / moi','llamo':'j’appelle (me llamo : je m’appelle)','tengo':'j’ai','diez':'dix','años':'ans','cómo':'comment','estás':'tu es / tu vas','gusta':'plaît (me gusta : j’aime)','mucho':'beaucoup','la':'la','música':'musique','vivo':'j’habite','en':'dans','una':'une','casa':'maison','pequeña':'petite','mi':'mon / ma','hermana':'sœur','tiene':'a','un':'un','gato':'chat','negro':'noir','dónde':'où','está':'est / se trouve','playa':'plage'
 }};
 function traduireJeu(t,mat){
  const k=propre(t).toLowerCase().replace(/[.,!?¿¡]+$/g,'').trim(),lg=mat==='Anglais'?'en':'es';if(!k)return '';
  if(Object.hasOwn(TR_LANG[lg],k))return TR_LANG[lg][k];
  for(const j of JEUX)if(j.mat===mat&&j.m==='ordre')for(const ligne of j.d.l||[]){const [x,fr]=ligne.split('|');if(propre(x).toLowerCase().replace(/ +([.,!?])/g,'$1').replace(/[.,!?¿¡]+$/g,'').trim()===k)return fr;}
  const course=lg==='en'?(typeof EN_COURSE==='undefined'?[]:EN_COURSE):(typeof ES_COURSE==='undefined'?[]:ES_COURSE);
  for(const c of course)for(const [x,fr] of c.rows||[])if(propre(x).toLowerCase().replace(/[.,!?¿¡]+$/g,'').trim()===k)return fr;
  return '';
 }
 function suiteLangue(mat,parts,done){
  const langue=LANGUE[mat];if(!langue)return false;
  const seg=parts.filter(p=>p.text&&p.text.trim()).map(p=>({text:p.text.trim(),locale:p.locale}));
  if(!seg.length)return false;
  try{return !document.dispatchEvent(new CustomEvent('lilo-jeu-prononce',{cancelable:true,detail:{langue,parts:seg,done}}))}catch{return false}
 }
"""+a
    s=one(s,a,b)
    a="haut.append(bt('‹ Jeux',()=>menu(j.mat)),score,x);"
    s=one(s,a,"haut.append(bt('‹ Jeux',()=>menu(j.mat)),score,...(LANGUE[j.mat]?[bt('🔊 Consigne',()=>A.intro(),'font-size:14px;padding:0 10px')]:[]),x);")
    a="bas.append(A.dit,A.main);"
    s=one(s,a,"A.trad=h('div','min-height:0;font-size:16px;color:#304060;text-align:center');A.trad.setAttribute('aria-live','polite');A.trad.hidden=true;bas.append(A.dit,A.trad,A.main);")
    a="  A.msg=(t,k,etr)=>{A.dit.textContent=t;A.dit.style.color=k==='oui'?'#0b7a43':k==='non'?'#b3261e':'#1d2145';if(etr&&A.langue)prononce(etr,j.mat);else dire(t)};"
    b="""  let introFait=false;
  A.intro=()=>{const p=INTRO_LANG[j.id];if(!p)return false;introFait=true;A.dit.textContent=p[0];return suiteLangue(j.mat,[{text:p[0],locale:'fr-FR'},{text:p[1],locale:LANGUE[j.mat]}])};
  A.traduction=t=>{if(!A.langue)return;const mot=propre(t),fr=traduireJeu(t,j.mat);A.trad.textContent=fr?mot+' — '+fr:'';A.trad.hidden=!fr};
  A.apercu=t=>{if(!A.langue||!propre(t).match(/[\\p{L}\\p{N}]/u))return;A.traduction(t);prononce(t,j.mat)};
  // Mouse/stylus hover does not choose an answer. One short dwell, no repeats on movement.
  A.survol=(el,t,visible=()=>true)=>{if(!A.langue)return;let timer=null;el.addEventListener('pointerenter',e=>{if(!['mouse','pen'].includes(e.pointerType)||!visible())return;clearTimeout(timer);timer=setTimeout(()=>{if(A.vivant()&&visible())A.apercu(typeof t==='function'?t():t)},300)});el.addEventListener('pointerleave',()=>clearTimeout(timer));el.addEventListener('pointerdown',()=>clearTimeout(timer))};
  A.msg=(t,k,etr,done)=>{A.dit.textContent=t;A.dit.style.color=k==='oui'?'#0b7a43':k==='non'?'#b3261e':'#1d2145';
   if(A.langue&&!introFait&&INTRO_LANG[j.id]){if(A.intro())return}
   if(etr&&A.langue){const phrase=propre(etr),retour=k==='oui'?'Bravo !':k==='non'?'Réessaie tranquillement.':'';
    if(phrase&&suiteLangue(j.mat,[{text:phrase,locale:LANGUE[j.mat]},{text:retour,locale:'fr-FR'}],done))return;
    if(phrase)prononce(phrase,j.mat);
   }else dire(t)
  };"""
    s=one(s,a,b)
    a="A.msg(txt,'oui',etr);A.fete();A.apres(()=>A.suivant(),t)"
    b="""if(etr&&A.langue){let fini=false;const suite=()=>{if(fini||!A.vivant())return;fini=true;A.apres(()=>A.suivant(),250)};A.msg(txt,'oui',etr,suite);A.fete();A.apres(suite,8000)}else{A.msg(txt,'oui',etr);A.fete();A.apres(()=>A.suivant(),t)}"""
    s=one(s,a,b)
    # Sorting: hover pronoun; touch word card does not select. Pronounce selected pronoun
    # (including wrong answers), not the correct answer prematurely.
    s=one(s,"b._s=s;b.onclick=()=>pose(k);","b._s=s;A.survol(b,p,()=>!A.fige);b.onclick=()=>pose(k);")
    s=one(s,"const pose=k=>{if(A.fige)return;if(k===cur[1]){","const pose=k=>{if(A.fige)return;A.traduction(P[k]);if(k===cur[1]){")
    s=one(s,"!er,1300,cur[0]+'. '+P[k]+'.');return}er++;","!er,1300,P[k]+'. '+cur[0]+'.');return}er++;")
    s=one(s,"A.msg('Pas dans ce panier. Essaie encore !','non');else{A.msg(cur[2]+' Touche le bon panier.','non',cur[0]+'. '+P[cur[1]]+'.');","A.msg('Pas dans ce panier. Essaie encore !','non',A.langue?P[k]:undefined);else{A.msg(cur[2]+' Touche le bon panier.','non',A.langue?P[k]:undefined);")
    s=one(s,"if(k>=0)pose(k)});A.main.replaceChildren(e,...(A.langue?A.ecoute(cur[0]):[]));","if(k>=0)pose(k)},{tape:A.langue?()=>A.apercu(cur[0]):undefined});A.survol(e,()=>cur[0],()=>!A.fige);A.main.replaceChildren(e,...(A.langue?A.ecoute(cur[0]):[]));")
    # Matching: visible text only — no hidden memory card disclosure on hover.
    s=one(s,"b.dataset.k=k;g.append(b);return c","b.dataset.k=k;A.survol(b,t,()=>!A.fige&&(visible||c.ok||c===sel||c.vu));g.append(b);return c")
    s=one(s,"if(A.langue&&!(sel&&sel.k===c.k))prononce(c.t,A.j.mat);if(!sel){sel=c;return tout()}","if(A.langue)A.traduction(c.t);if(!sel){sel=c;if(A.langue)A.apercu(c.t);return tout()}")
    s=one(s,"A.msg('Ces deux-là ne vont pas ensemble.','non');","A.msg('Ces deux-là ne vont pas ensemble.','non',A.langue&&propre(c.t)?c.t:undefined);")
    # Sentence ordering: read the actual word tapped; final whole sentence remains read.
    s=one(s,"if(mis.includes(z)){if(z.fixe)return;mis=mis.filter(q=>q!==z);sac.append(b)}else{mis.push(z);ligne.append(b);if(mis.length===M.length)juge()}","if(mis.includes(z)){if(z.fixe)return;mis=mis.filter(q=>q!==z);sac.append(b);if(A.langue)A.apercu(z.w)}else{mis.push(z);ligne.append(b);if(mis.length===M.length)juge();else if(A.langue)A.apercu(z.w)}")
    s=one(s,"z.b=b;return b});sac.replaceChildren(...C);","z.b=b;A.survol(b,z.w,()=>!A.fige);return b});sac.replaceChildren(...C);")
    # A user can always repeat the translated instruction or the exact model.
    s=one(s,"if(!prononce(typeof t==='function'?t():t,j.mat,lent))","const mot=typeof t==='function'?t():t;A.traduction(mot);if(!prononce(mot,j.mat,lent))")
    # Do not let end-of-game summary interrupt the final matching pronunciation.
    s=one(s,"A.apres(()=>A.fin(),1300)}return}er++;c.vu","A.apres(()=>A.fin(),A.langue?4500:1300)}return}er++;c.vu")
    return prefix+'const liloJeux='+s

def main():
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('root',type=Path);p=parser.parse_args().root
    transforms={'index.html':lambda x:page(x,True),'college.html':lambda x:page(x,False),'english-course.js':english,'tess-sound.js':sound,'tess-engine-worker.js':worker,'tess-tutor.js':tutor,'stitch-knowledge.js':knowledge}
    out={}
    for name,f in transforms.items():
        try: out[name]=f((p/name).read_text(encoding='utf-8'))
        except ValueError as e: raise SystemExit(f'{name}: {e}; no files changed')
    for name,s in out.items(): (p/name).write_text(s,encoding='utf-8')
    print('Bilingual instructions, local voices, hover translations, and one cancellable speech job enabled.')
if __name__=='__main__':main()
