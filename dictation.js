const penTexts=[
 ['Le tutu','La petite danseuse|enfile ses chaussons roses.'],
 ['Au pré','Les poneys blancs|galopent dans le pré.'],
 ['La partie','Mon frère avance un pion|et protège son roi.'],
 ['La scène','Les enfants chantent|et dansent sur la scène.'],
 ['Le goûter','Je donne une pomme|à ma jument.'],
 ['Les pièces','Les deux tours noires|sont sur la même ligne.'],
 ['Ensemble','Lina et sa sœur|choisissent une musique douce|puis commencent leur danse.'],
 ['Au manège','Hier, les jeunes cavalières|brossaient leurs poneys|avant la promenade.'],
 ['Le tournoi','Demain, tu joueras contre une amie|et tu déplaceras tes pièces|avec soin.'],
 ['Les rubans','Les rubans que porte la danseuse|sont légers et brillants.'],
 ['La balade','On a suivi le sentier|où les chevaux ont laissé|des traces profondes.'],
 ['La stratégie','Ces deux cavaliers|se déplacent en formant un angle droit|et sautent par-dessus les pièces.'],
 ['Le spectacle','Quand les rideaux se sont ouverts,|les danseuses étaient déjà prêtes|à entrer en scène.'],
 ['La clairière','Les juments que nous avions aperçues|au bord de la forêt|ont rejoint leurs poulains.'],
 ['La finale','Les deux joueuses réfléchissaient en silence|car chacune avait préparé|une attaque différente.'],
 ['En coulisses','Les petites étoiles dorées|que la couturière a cousues sur les robes|brillent sous les projecteurs.'],
 ['Le retour','Lorsque nous sommes rentrées à cheval,|les dernières lueurs du jour|éclairaient encore les collines.'],
 ['Échec et mat','Si tu avais observé la diagonale,|tu aurais vu le fou|qui menaçait ta reine.']
]
let penSession
function stopPen(){if(penSession&&window.speechSynthesis)speechSynthesis.cancel()}
window.addEventListener?.('pagehide',stopPen)
function dictations(){
 show(btn('← Accueil','home()')+'<h1>Mes dictées au stylet</h1><p>Écoute, écris, puis relis ta phrase. Choisis une dictée.</p>'+['Accords simples','Verbes et homophones','Accords et temps composés'].map((name,k)=>'<section class="familyPanel"><h2>Niveau '+(k+1)+' · '+name+'</h2><div class=row>'+penTexts.slice(k*6,k*6+6).map(([title],j)=>btn(title,'penStart('+(k*6+j)+')')).join('')+'</div></section>').join(''))
 penSession=null
}
function penStart(j){
 const [title,line]=penTexts[j]
 show('<section class=dictation>'+btn('← Dictées','dictations()')+'<h1>'+title+'</h1><div class=row>'+btn('▶ Toute la phrase','penSpeak(true)','go')+btn('◀ Avant','penSpeak(false,-1)')+btn('Écouter le groupe','penSpeak(false)')+btn('Suite ▶','penSpeak(false,1)')+btn('Stop','stopPen()')+'<label><input id=slowPen type=checkbox checked> Lentement</label></div><p role=status id=penStatus>Commence par écouter toute la phrase.</p><h2>Mon cahier</h2><p>Écris sur les lignes et compare avec le modèle. Ton tracé disparaît en quittant la page.</p>'+scratchPaper(1).replace('<details ','<details open ').replace('Mon brouillon','Mon écriture libre').replace(/<small>.*?<\/small>/,'')+btn('Comparer mon tracé au modèle','penModel()')+'<div id=inkModel></div><details><summary>Correction automatique avec le clavier manuscrit</summary><p>Écris dans le panneau manuscrit de ton clavier ou tape ta phrase. Vérifie les mots reconnus avant de valider. Les accents comptent, les majuscules et la ponctuation sont à relire sur le modèle.</p><textarea id=penInput rows=4 style="width:100%;font:inherit" aria-label="Ma phrase" spellcheck=false autocapitalize=off autocomplete=off autocorrect=off></textarea>'+btn('Corriger mon texte','penCheck()','go')+'<div id=penFeedback role=status></div></details><div id=penEnd role=status></div>'+videoHelp('Dictée mémoire',1)+'</section>')
 penSession={title,parts:line.split('|'),k:0,tries:0,done:false}
}
function penSpeak(all,step=0){
 const p=penSession,label=$('#penStatus')
 stopPen()
 if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){label.textContent='Voix indisponible sur cet appareil.';return}
 p.k=Math.max(0,Math.min(p.parts.length-1,p.k+step))
 const u=new SpeechSynthesisUtterance(all?p.parts.join(' '):p.parts[p.k])
 u.lang='fr-FR';u.rate=$('#slowPen').checked?.75:1
 const local=speechSynthesis.getVoices().find(v=>v.localService&&/^fr/i.test(v.lang))
 if(local)u.voice=local
 label.textContent=all?'Phrase complète':'Groupe '+(p.k+1)+' sur '+p.parts.length
 u.onerror=e=>{if(!['interrupted','canceled'].includes(e.error))label.textContent='Lecture impossible. Vérifie la voix française de la tablette.'}
 speechSynthesis.speak(u)
}
function penFinish(result){
 const p=penSession
 if(p.done)return
 p.done=true
 d.penResults=[{day:familyDay(),title:p.title,result},...(Array.isArray(d.penResults)?d.penResults:[])].slice(0,60)
 save()
 $('#penEnd').innerHTML='<p><b>'+result+'</b> · Bilan dans Progrès.</p>'+btn('Nouvelle dictée','dictations()','go')
}
function penModel(){
 const p=penSession
 p.revealed=true
 $('#inkModel').innerHTML='<h3>Modèle</h3><p>'+p.parts.join(' ')+'</p>'+(p.done?'':btn('J’ai réussi','penFinish(\'Autoévaluation réussie\')')+btn('À retravailler','penFinish(\'Autoévaluation à reprendre\')'))
}
function penWords(t){return t.normalize('NFC').toLowerCase().match(/[\p{L}\d]+/gu)||[]}
function penCheck(){
 const p=penSession,out=$('#penFeedback'),model=p.parts.join(' '),expected=penWords(model),actual=penWords($('#penInput').value)
 if(!actual.length){out.textContent='Écris d’abord ta phrase.';return}
 const first=expected.findIndex((w,i)=>w!==actual[i])
 const good=first<0&&expected.length===actual.length
 if(!good&&!p.tries++&&!p.revealed){out.textContent=first<0?'Il reste des mots en trop.':'Relis à partir du mot numéro '+(first+1)+'. Réécoute et essaie encore.';return}
 out.innerHTML='<p>'+(good?'Bravo pour les mots !':'Vérifie les mots, les accords et les accents.')+'</p><b>Modèle</b><p>'+model+'</p>'
 penFinish(p.revealed?'Avec modèle':good?p.tries?'Réussie au second essai':'Réussie au premier essai':'À reprendre')
}
